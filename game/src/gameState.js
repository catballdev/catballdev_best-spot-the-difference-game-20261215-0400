/**
 * Core game state machine, difference hit-detection, scoring, hints,
 * timer penalty, star calculation, and deterministic ?shot= presets.
 */
import { LEVELS, SCENE_HEIGHT, SCENE_WIDTH, buildAlteredScene, cloneSceneModel } from './levels.js';

export const PENALTY_SECONDS = 5;
export const HINT_COST = 150;
export const MAX_HINTS = 3;
export const HINT_DURATION = 4.2;
export const MISS_FLASH_DURATION = 0.85;
export const HIT_GRACE_RADIUS = 12;

export function createGameState() {
  return {
    screen: 'menu', // 'menu' | 'playing' | 'paused' | 'results'
    stageIndex: 0,
    level: LEVELS[0],
    leftScene: cloneSceneModel(LEVELS[0].baseScene),
    rightScene: buildAlteredScene(LEVELS[0]),
    foundIds: [],
    foundMeta: {}, // id -> { foundAt, order }
    timeRemaining: LEVELS[0].timeLimit,
    timeElapsed: 0,
    score: 0,
    streak: 0,
    clicksTotal: 0,
    clicksCorrect: 0,
    hintsRemaining: MAX_HINTS,
    hintsUsed: 0,
    activeHint: null, // { diffId, x, y, radius, expiresAt }
    missMarks: [], // { x, y, createdAt }
    sparkBursts: [], // { x, y, createdAt, label }
    cursor: { x: 300, y: 270, active: false, activeSide: 'right' },
    completed: false,
    failedTimeout: false,
    starsEarned: 0,
    bestStars: [0, 0, 0],
    toastMessage: 'Study both panels closely — click either side to circle a difference.',
    toastTone: 'neutral', // 'neutral' | 'good' | 'bad' | 'hint'
    penaltyPulseAt: -10,
    simTime: 0,
    shotFrozen: false,
  };
}

export function loadStage(state, stageIndex, startPlaying = true) {
  const idx = Math.max(0, Math.min(LEVELS.length - 1, stageIndex));
  const level = LEVELS[idx];
  state.stageIndex = idx;
  state.level = level;
  state.leftScene = cloneSceneModel(level.baseScene);
  state.rightScene = buildAlteredScene(level);
  state.foundIds = [];
  state.foundMeta = {};
  state.timeRemaining = level.timeLimit;
  state.timeElapsed = 0;
  state.score = 0;
  state.streak = 0;
  state.clicksTotal = 0;
  state.clicksCorrect = 0;
  state.hintsRemaining = MAX_HINTS;
  state.hintsUsed = 0;
  state.activeHint = null;
  state.missMarks = [];
  state.sparkBursts = [];
  state.completed = false;
  state.failedTimeout = false;
  state.starsEarned = 0;
  state.cursor = { x: SCENE_WIDTH * 0.5, y: SCENE_HEIGHT * 0.5, active: false, activeSide: 'right' };
  state.screen = startPlaying ? 'playing' : 'menu';
  state.toastMessage = `Stage ${idx + 1}: ${level.title} — find all ${level.differences.length} differences.`;
  state.toastTone = 'neutral';
}

export function getAccuracy(state) {
  if (state.clicksTotal === 0) return 100;
  return Math.round((state.clicksCorrect / state.clicksTotal) * 100);
}

export function computeStars(state) {
  if (!state.completed) return 0;
  const accuracy = getAccuracy(state);
  const ratioLeft = state.timeRemaining / state.level.timeLimit;
  if (accuracy >= 85 && state.hintsUsed <= 1 && ratioLeft >= 0.35) return 3;
  if (accuracy >= 65 && ratioLeft >= 0.15) return 2;
  return 1;
}

export function inspectPoint(state, x, y, audio) {
  if (state.screen !== 'playing') return { outcome: 'ignored' };

  const clampedX = Math.max(0, Math.min(SCENE_WIDTH, x));
  const clampedY = Math.max(0, Math.min(SCENE_HEIGHT, y));

  // Ignore re-clicks inside already-found differences so players are never unfairly penalized
  for (const diff of state.level.differences) {
    if (!state.foundIds.includes(diff.id)) continue;
    const dist = Math.hypot(clampedX - diff.x, clampedY - diff.y);
    if (dist <= diff.radius) {
      state.toastMessage = `Already spotted: ${diff.name}. Keep scanning!`;
      state.toastTone = 'neutral';
      return { outcome: 'already_found', diff };
    }
  }

  state.clicksTotal += 1;

  // Find closest unfound difference within forgiving hit radius (+12px grace)
  let bestDiff = null;
  let bestDist = Infinity;
  for (const diff of state.level.differences) {
    if (state.foundIds.includes(diff.id)) continue;
    const dist = Math.hypot(clampedX - diff.x, clampedY - diff.y);
    if (dist <= diff.radius + HIT_GRACE_RADIUS && dist < bestDist) {
      bestDist = dist;
      bestDiff = diff;
    }
  }

  if (bestDiff) {
    state.clicksCorrect += 1;
    state.streak += 1;
    const order = state.foundIds.length + 1;
    state.foundIds.push(bestDiff.id);
    state.foundMeta[bestDiff.id] = { foundAt: state.simTime, order };

    const bonus = 150 + (state.streak - 1) * 40;
    state.score += bonus;

    if (state.activeHint && state.activeHint.diffId === bestDiff.id) {
      state.activeHint = null;
    }

    state.sparkBursts.push({
      x: bestDiff.x,
      y: bestDiff.y,
      createdAt: state.simTime,
      label: `+${bonus}`,
    });

    const remain = state.level.differences.length - state.foundIds.length;
    if (remain === 0) {
      finishStage(state, true, audio);
      return { outcome: 'cleared', diff: bestDiff, bonus };
    }

    state.toastMessage = `Found ${bestDiff.name}! (+${bonus} pts · ${remain} left)`;
    state.toastTone = 'good';
    if (audio) audio.playFound(state.streak);
    return { outcome: 'found', diff: bestDiff, bonus };
  }

  // Wrong click: -5s penalty and red X marker
  state.streak = 0;
  state.timeRemaining = Math.max(0, state.timeRemaining - PENALTY_SECONDS);
  state.penaltyPulseAt = state.simTime;
  state.missMarks.push({ x: clampedX, y: clampedY, createdAt: state.simTime });
  state.toastMessage = `No difference there! -${PENALTY_SECONDS}s time penalty.`;
  state.toastTone = 'bad';
  if (audio) audio.playMiss();

  if (state.timeRemaining <= 0) {
    finishStage(state, false, audio);
    return { outcome: 'timeout' };
  }

  return { outcome: 'miss' };
}

export function triggerHint(state, audio) {
  if (state.screen !== 'playing') return false;
  if (state.hintsRemaining <= 0) {
    state.toastMessage = 'No hints left on this stage — study the twin panels closely.';
    state.toastTone = 'neutral';
    return false;
  }

  const unfound = state.level.differences.find((d) => !state.foundIds.includes(d.id));
  if (!unfound) return false;

  state.hintsRemaining -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - HINT_COST);
  state.activeHint = {
    diffId: unfound.id,
    x: unfound.x,
    y: unfound.y,
    radius: unfound.radius + 8,
    expiresAt: state.simTime + HINT_DURATION,
  };
  state.toastMessage = `Hint (-${HINT_COST} pts): ${unfound.hintText}`;
  state.toastTone = 'hint';
  if (audio) audio.playHint();
  return true;
}

export function finishStage(state, won, audio) {
  state.completed = won;
  state.failedTimeout = !won;
  if (won) {
    const timeBonus = Math.round(state.timeRemaining * 8);
    state.score += timeBonus;
    state.starsEarned = computeStars(state);
    state.bestStars[state.stageIndex] = Math.max(state.bestStars[state.stageIndex], state.starsEarned);
    state.toastMessage = `${state.level.title} cleared! Time bonus +${timeBonus} pts.`;
    state.toastTone = 'good';
    if (audio) audio.playStageClear();
  } else {
    state.starsEarned = 0;
    state.toastMessage = `Time expired on ${state.level.title}. Try again!`;
    state.toastTone = 'bad';
    if (audio) audio.playTimeUp();
  }
  state.screen = 'results';
}

export function stepSimulation(state, dt, audio) {
  if (state.shotFrozen) return;
  const safeDt = Math.min(0.1, Math.max(0, dt));
  state.simTime += safeDt;

  if (state.screen === 'playing') {
    state.timeRemaining = Math.max(0, state.timeRemaining - safeDt);
    state.timeElapsed += safeDt;

    if (state.activeHint && state.simTime >= state.activeHint.expiresAt) {
      state.activeHint = null;
    }
    if (state.timeRemaining <= 0) {
      finishStage(state, false, audio);
    }
  }

  // Prune expired transient visuals
  state.missMarks = state.missMarks.filter((m) => state.simTime - m.createdAt < MISS_FLASH_DURATION);
  state.sparkBursts = state.sparkBursts.filter((b) => state.simTime - b.createdAt < 1.15);
}

/**
 * Deterministic ?shot= state loader for clean, reproducible captures and visual QA.
 */
export function applyShotPreset(state, shotName) {
  if (!shotName) return false;
  state.shotFrozen = true;
  state.simTime = 4.25;

  if (shotName === 'menu' || shotName === 'start') {
    loadStage(state, 0, false);
    state.bestStars = [3, 2, 0];
    state.screen = 'menu';
    state.toastMessage = 'Select a lantern scene to begin your spot-the-difference investigation.';
    return true;
  }

  if (shotName === 'cover' || shotName === 'play') {
    loadStage(state, 0, true);
    state.timeRemaining = 88;
    state.timeElapsed = 32;
    state.foundIds = ['dm-lantern-color', 'dm-cat-removed'];
    state.foundMeta = {
      'dm-lantern-color': { foundAt: 2.1, order: 1 },
      'dm-cat-removed': { foundAt: 3.9, order: 2 },
    };
    state.clicksTotal = 2;
    state.clicksCorrect = 2;
    state.streak = 2;
    state.score = 340;
    state.hintsRemaining = 3;
    state.cursor = { x: 348, y: 360, active: true, activeSide: 'right' };
    state.sparkBursts = [{ x: 104, y: 454, createdAt: 3.9, label: '+190' }];
    state.toastMessage = 'Found Missing Alley Cat! (+190 pts · 5 differences left)';
    state.toastTone = 'good';
    return true;
  }

  if (shotName === 'play2' || shotName === 'harbor') {
    loadStage(state, 1, true);
    state.timeRemaining = 64;
    state.timeElapsed = 46;
    state.foundIds = ['hc-lighthouse-band', 'hc-shutter-color', 'hc-pot-flower'];
    state.foundMeta = {
      'hc-lighthouse-band': { foundAt: 1.5, order: 1 },
      'hc-shutter-color': { foundAt: 2.6, order: 2 },
      'hc-pot-flower': { foundAt: 3.85, order: 3 },
    };
    state.clicksTotal = 4;
    state.clicksCorrect = 3;
    state.streak = 2;
    state.score = 380;
    state.hintsRemaining = 2;
    state.hintsUsed = 1;
    state.activeHint = {
      diffId: 'hc-sail-stripe',
      x: 458,
      y: 348,
      radius: 46,
      expiresAt: 12,
    };
    state.cursor = { x: 344, y: 432, active: false, activeSide: 'right' };
    state.toastMessage = 'Hint (-150 pts): Study the painted markings on the moored sailboat main sail.';
    state.toastTone = 'hint';
    return true;
  }

  if (shotName === 'play3' || shotName === 'mountain') {
    loadStage(state, 2, true);
    state.timeRemaining = 51;
    state.timeElapsed = 49;
    state.foundIds = ['ms-clock-hands', 'ms-signal-light'];
    state.foundMeta = {
      'ms-clock-hands': { foundAt: 2.4, order: 1 },
      'ms-signal-light': { foundAt: 3.9, order: 2 },
    };
    state.clicksTotal = 2;
    state.clicksCorrect = 2;
    state.streak = 2;
    state.score = 340;
    state.hintsRemaining = 3;
    state.toastMessage = 'Found Red Semaphore Signal! (+190 pts · 5 differences left)';
    state.toastTone = 'good';
    return true;
  }

  if (shotName === 'results' || shotName === 'end') {
    loadStage(state, 0, true);
    state.timeRemaining = 74;
    state.timeElapsed = 46;
    state.foundIds = state.level.differences.map((d) => d.id);
    state.level.differences.forEach((d, idx) => {
      state.foundMeta[d.id] = { foundAt: 1.2 + idx * 0.35, order: idx + 1 };
    });
    state.clicksTotal = 7;
    state.clicksCorrect = 7;
    state.streak = 7;
    state.hintsRemaining = 3;
    state.hintsUsed = 0;
    state.score = 2292;
    state.completed = true;
    state.failedTimeout = false;
    state.starsEarned = 3;
    state.bestStars[0] = 3;
    state.screen = 'results';
    state.toastMessage = 'Dusk Market cleared! All 7 differences discovered with 100% accuracy.';
    state.toastTone = 'good';
    return true;
  }

  return false;
}
