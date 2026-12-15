/**
 * Twin Lanterns main application orchestrator.
 * Connects DOM HUD, overlays, WebAudio synthesizer, dual-canvas renderer,
 * input handlers, and deterministic ?shot= capture mode.
 */
import { SoundEngine } from './audio.js';
import {
  applyShotPreset,
  createGameState,
  getAccuracy,
  inspectPoint,
  loadStage,
  stepSimulation,
  triggerHint,
} from './gameState.js';
import { InputController } from './input.js';
import { LEVELS } from './levels.js';
import { renderTwinBoards } from './renderer.js';

const dom = {
  canvasLeft: document.getElementById('canvas-left'),
  canvasRight: document.getElementById('canvas-right'),
  hudStageName: document.getElementById('hud-stage-name'),
  hudDifficulty: document.getElementById('hud-difficulty'),
  hudFound: document.getElementById('hud-found'),
  hudPips: document.getElementById('hud-pips'),
  hudRemainCard: document.getElementById('hud-remain-card'),
  hudRemaining: document.getElementById('hud-remaining'),
  hudTimerCard: document.getElementById('hud-timer-card'),
  hudTimer: document.getElementById('hud-timer'),
  hudTimerFill: document.getElementById('hud-timer-fill'),
  hudScore: document.getElementById('hud-score'),
  hudStreak: document.getElementById('hud-streak'),
  hudHintsLeft: document.getElementById('hud-hints-left'),
  dividerProgress: document.getElementById('divider-progress'),
  rightPanelNote: document.getElementById('right-panel-note'),
  statusToast: document.getElementById('status-toast'),
  btnHint: document.getElementById('btn-hint'),
  btnPause: document.getElementById('btn-pause'),
  btnRestart: document.getElementById('btn-restart'),
  btnMute: document.getElementById('btn-mute'),
  muteLabel: document.getElementById('mute-label'),
  overlayMenu: document.getElementById('overlay-menu'),
  stageSelector: document.getElementById('stage-selector'),
  btnStartPlay: document.getElementById('btn-start-play'),
  overlayPause: document.getElementById('overlay-pause'),
  btnResume: document.getElementById('btn-resume'),
  btnPauseRestart: document.getElementById('btn-pause-restart'),
  btnPauseMenu: document.getElementById('btn-pause-menu'),
  overlayResults: document.getElementById('overlay-results'),
  resultsKicker: document.getElementById('results-kicker'),
  resultsHeading: document.getElementById('results-heading'),
  resultsStars: document.getElementById('results-stars'),
  resultsMessage: document.getElementById('results-message'),
  resFound: document.getElementById('res-found'),
  resTime: document.getElementById('res-time'),
  resAccuracy: document.getElementById('res-accuracy'),
  resScore: document.getElementById('res-score'),
  btnNextStage: document.getElementById('btn-next-stage'),
  btnReplayStage: document.getElementById('btn-replay-stage'),
  btnResultsMenu: document.getElementById('btn-results-menu'),
};

const state = createGameState();
const audio = new SoundEngine();
let selectedMenuStage = 0;
let lastFrameTime = performance.now();
let lastPenaltyPulseSeen = -10;

function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function buildStarSvg(filled) {
  return `<svg class="star-icon" viewBox="0 0 36 36" aria-hidden="true">
    <path d="M18 3.5 L22.4 12.6 L32.4 14 L25.1 21 L26.9 31 L18 26.2 L9.1 31 L10.9 21 L3.6 14 L13.6 12.6 Z"
      fill="${filled ? '#f0b23a' : '#d8c7ab'}"
      stroke="${filled ? '#8b5714' : '#9c896d'}"
      stroke-width="1.8" stroke-linejoin="round"/>
  </svg>`;
}

function renderStageSelector() {
  dom.stageSelector.innerHTML = '';
  LEVELS.forEach((lvl, idx) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `stage-card${idx === selectedMenuStage ? ' selected' : ''}`;
    card.dataset.stage = String(idx);
    const best = state.bestStars[idx] || 0;
    const starText = best > 0 ? `${'★'.repeat(best)}${'☆'.repeat(3 - best)}` : '☆☆☆';
    card.innerHTML = `
      <div class="stage-swatch" style="background:${lvl.swatchGradient}">Stage ${idx + 1}</div>
      <div class="stage-card-title">${lvl.title}</div>
      <div class="stage-card-meta">
        <span>${lvl.difficulty}</span>
        <span>•</span>
        <span>${lvl.differences.length} Diffs</span>
        <span>•</span>
        <span>${lvl.timeLimit}s</span>
      </div>
      <div class="stage-card-stars">${starText}</div>
    `;
    card.addEventListener('click', () => {
      audio.playClick();
      selectedMenuStage = idx;
      loadStage(state, idx, false);
      renderStageSelector();
      syncHudAndOverlays();
    });
    dom.stageSelector.appendChild(card);
  });
}

function syncHudAndOverlays() {
  const total = state.level.differences.length;
  const found = state.foundIds.length;
  const remaining = total - found;

  dom.hudStageName.textContent = `Stage ${state.stageIndex + 1} · ${state.level.title}`;
  dom.hudDifficulty.textContent = state.level.difficulty;
  dom.hudDifficulty.className = `difficulty-pill ${state.level.diffClass}`;

  dom.hudFound.textContent = `${found}/${total}`;
  dom.hudRemaining.textContent = String(remaining);
  dom.hudRemainCard.classList.toggle('all-found', remaining === 0);
  dom.dividerProgress.textContent = `${found}/${total}`;
  dom.rightPanelNote.textContent = remaining === 0 ? 'All Differences Found!' : `${remaining} Still Unfound`;

  // Progress pips
  if (dom.hudPips.children.length !== total) {
    dom.hudPips.innerHTML = '';
    for (let i = 0; i < total; i++) {
      const pip = document.createElement('span');
      pip.className = 'pip';
      dom.hudPips.appendChild(pip);
    }
  }
  for (let i = 0; i < total; i++) {
    dom.hudPips.children[i].classList.toggle('found', i < found);
  }

  // Timer & visual time-pressure bar
  dom.hudTimer.textContent = formatClock(state.timeRemaining);
  const pct = Math.max(0, Math.min(100, (state.timeRemaining / state.level.timeLimit) * 100));
  dom.hudTimerFill.style.width = `${pct.toFixed(1)}%`;
  dom.hudTimerCard.classList.toggle('timer-warn', state.timeRemaining <= 25);

  if (state.penaltyPulseAt !== lastPenaltyPulseSeen) {
    lastPenaltyPulseSeen = state.penaltyPulseAt;
    dom.hudTimerCard.classList.remove('timer-penalty');
    void dom.hudTimerCard.offsetWidth;
    dom.hudTimerCard.classList.add('timer-penalty');
  }

  // Score & streak
  dom.hudScore.textContent = state.score.toLocaleString('en-US');
  if (state.streak >= 2) {
    dom.hudStreak.textContent = `x${state.streak}`;
    dom.hudStreak.classList.remove('hidden');
  } else {
    dom.hudStreak.classList.add('hidden');
  }

  // Buttons state
  dom.hudHintsLeft.textContent = String(state.hintsRemaining);
  dom.btnHint.disabled = state.screen !== 'playing' || state.hintsRemaining <= 0;
  dom.btnPause.disabled = state.screen !== 'playing' && state.screen !== 'paused';
  dom.btnRestart.disabled = state.screen === 'menu';
  dom.muteLabel.textContent = audio.muted ? 'Muted' : 'Sound On';
  dom.btnMute.setAttribute('aria-pressed', String(audio.muted));

  // Toast status line
  dom.statusToast.textContent = state.toastMessage;
  dom.statusToast.className = `status-toast${state.toastTone !== 'neutral' ? ` toast-${state.toastTone}` : ''}`;

  // Overlays
  dom.overlayMenu.classList.toggle('hidden', state.screen !== 'menu');
  dom.overlayPause.classList.toggle('hidden', state.screen !== 'paused');
  dom.overlayResults.classList.toggle('hidden', state.screen !== 'results');

  if (state.screen === 'results') {
    const hasNext = state.stageIndex < LEVELS.length - 1;
    dom.resultsKicker.textContent = state.completed ? 'STAGE COMPLETE' : 'TIME EXPIRED';
    dom.resultsHeading.textContent = state.completed
      ? `${state.level.title} Cleared!`
      : `${state.level.title} — Out of Time`;
    dom.resultsMessage.textContent = state.completed
      ? state.starsEarned === 3
        ? 'Master lantern keeper — razor-sharp eyes across every detail!'
        : 'Well spotted! Replay with fewer hints or faster pace for 3 stars.'
      : `You spotted ${found} of ${total} differences. Give the scene another pass!`;

    dom.resultsStars.innerHTML = [1, 2, 3].map((n) => buildStarSvg(n <= state.starsEarned)).join('');
    dom.resFound.textContent = `${found}/${total}`;
    dom.resTime.textContent = formatClock(state.timeElapsed);
    dom.resAccuracy.textContent = `${getAccuracy(state)}%`;
    dom.resScore.textContent = state.score.toLocaleString('en-US');

    dom.btnNextStage.classList.toggle('hidden', !state.completed || !hasNext);
    if (state.completed && !hasNext) {
      dom.resultsKicker.textContent = 'ALL 3 STAGES COMPLETE';
    }
  }
}

function togglePause() {
  if (state.screen === 'playing') {
    state.screen = 'paused';
    state.toastMessage = 'Game paused. Press P or Resume to continue.';
    state.toastTone = 'neutral';
    audio.playClick();
  } else if (state.screen === 'paused') {
    state.screen = 'playing';
    state.toastMessage = 'Investigation resumed — keep spotting!';
    state.toastTone = 'neutral';
    audio.playClick();
  }
  syncHudAndOverlays();
}

function startSelectedStage(idx) {
  audio.unlock();
  audio.playClick();
  selectedMenuStage = idx;
  loadStage(state, idx, true);
  syncHudAndOverlays();
}

function bindUiButtons() {
  dom.btnStartPlay.addEventListener('click', () => startSelectedStage(selectedMenuStage));
  dom.btnHint.addEventListener('click', () => {
    triggerHint(state, audio);
    syncHudAndOverlays();
  });
  dom.btnPause.addEventListener('click', togglePause);
  dom.btnResume.addEventListener('click', togglePause);
  dom.btnRestart.addEventListener('click', () => startSelectedStage(state.stageIndex));
  dom.btnPauseRestart.addEventListener('click', () => startSelectedStage(state.stageIndex));
  dom.btnReplayStage.addEventListener('click', () => startSelectedStage(state.stageIndex));
  dom.btnNextStage.addEventListener('click', () => {
    const nextIdx = (state.stageIndex + 1) % LEVELS.length;
    startSelectedStage(nextIdx);
  });
  const returnToMenu = () => {
    audio.playClick();
    state.screen = 'menu';
    renderStageSelector();
    syncHudAndOverlays();
  };
  dom.btnPauseMenu.addEventListener('click', returnToMenu);
  dom.btnResultsMenu.addEventListener('click', returnToMenu);
  dom.btnMute.addEventListener('click', () => {
    audio.toggleMute();
    syncHudAndOverlays();
  });
}

const input = new InputController(dom.canvasLeft, dom.canvasRight, {
  onMoveCursor: (x, y, side) => {
    if (state.screen !== 'playing' || state.shotFrozen) return;
    state.cursor.x = x;
    state.cursor.y = y;
    state.cursor.active = true;
    state.cursor.activeSide = side;
  },
  onPointerLeave: () => {
    if (!state.shotFrozen) {
      state.cursor.active = false;
    }
  },
  onActivateKeyboardCursor: () => {
    if (state.screen === 'playing') {
      state.cursor.active = true;
    }
  },
  onInspect: (x, y) => {
    audio.unlock();
    inspectPoint(state, x, y, audio);
    syncHudAndOverlays();
  },
  onConfirmKey: () => {
    audio.unlock();
    if (state.screen === 'menu') {
      startSelectedStage(selectedMenuStage);
    } else if (state.screen === 'playing') {
      state.cursor.active = true;
      inspectPoint(state, state.cursor.x, state.cursor.y, audio);
      syncHudAndOverlays();
    } else if (state.screen === 'results') {
      if (state.completed && state.stageIndex < LEVELS.length - 1) {
        startSelectedStage(state.stageIndex + 1);
      } else {
        startSelectedStage(state.stageIndex);
      }
    }
  },
  onHint: () => {
    triggerHint(state, audio);
    syncHudAndOverlays();
  },
  onPauseToggle: togglePause,
  onRestart: () => {
    if (state.screen !== 'menu') startSelectedStage(state.stageIndex);
  },
  onMuteToggle: () => {
    audio.toggleMute();
    syncHudAndOverlays();
  },
});

function mainLoop(now) {
  const dt = Math.min(0.05, Math.max(0, (now - lastFrameTime) / 1000));
  lastFrameTime = now;

  input.updateKeyboardCursor(state, dt);
  stepSimulation(state, dt, audio);
  renderTwinBoards(dom.canvasLeft, dom.canvasRight, state);

  if (state.screen === 'playing' && !state.shotFrozen) {
    syncHudAndOverlays();
  }
  requestAnimationFrame(mainLoop);
}

function initApp() {
  bindUiButtons();
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');

  if (shot && applyShotPreset(state, shot)) {
    selectedMenuStage = state.stageIndex;
    renderStageSelector();
    syncHudAndOverlays();
    renderTwinBoards(dom.canvasLeft, dom.canvasRight, state);
    document.documentElement.dataset.shotReady = shot;
    return;
  }

  loadStage(state, 0, false);
  renderStageSelector();
  syncHudAndOverlays();
  renderTwinBoards(dom.canvasLeft, dom.canvasRight, state);
  requestAnimationFrame(mainLoop);
}

initApp();
