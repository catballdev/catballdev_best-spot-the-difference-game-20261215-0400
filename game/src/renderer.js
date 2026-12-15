/**
 * Dual-canvas synchronized renderer for Twin Lanterns.
 * Draws the original and altered scene panels side by side, plus contrast
 * found-markers with animated pulses, hint spotlights, wrong-click flashes,
 * celebration sparks, and a synchronized brass magnifying loupe cursor.
 */
import { SCENE_HEIGHT, SCENE_WIDTH } from './levels.js';
import { renderDuskMarket } from './scenes/duskMarket.js';
import { renderHarborCottage } from './scenes/harborCottage.js';
import { renderMountainStation } from './scenes/mountainStation.js';

const SCENE_RENDERERS = {
  'dusk-market': renderDuskMarket,
  'harbor-cottage': renderHarborCottage,
  'mountain-station': renderMountainStation,
};

export function renderTwinBoards(leftCanvas, rightCanvas, state) {
  renderPanel(leftCanvas, state.leftScene, state, 'left');
  renderPanel(rightCanvas, state.rightScene, state, 'right');
}

function renderPanel(canvas, sceneModel, state, side) {
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const targetW = Math.round(SCENE_WIDTH * dpr);
  const targetH = Math.round(SCENE_HEIGHT * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  ctx.save();
  ctx.scale(dpr, dpr);

  // 1. Draw the parametric stage illustration
  const drawScene = SCENE_RENDERERS[state.level.id] || renderDuskMarket;
  drawScene(ctx, sceneModel, state.simTime, SCENE_WIDTH, SCENE_HEIGHT);

  // 2. Draw synchronized contrast rings on all found differences
  for (const diff of state.level.differences) {
    const meta = state.foundMeta[diff.id];
    if (!meta) continue;
    drawFoundMarker(ctx, diff, meta, state.simTime);
  }

  // 3. Draw active hint spotlight ring on both panels
  if (state.activeHint && state.screen === 'playing') {
    drawHintRing(ctx, state.activeHint, state.simTime);
  }

  // 4. Draw wrong-click red X flashes and -5s badges
  for (const miss of state.missMarks) {
    drawMissFlash(ctx, miss, state.simTime);
  }

  // 5. Draw celebratory bursts and floating score popups
  for (const burst of state.sparkBursts) {
    drawSparkBurst(ctx, burst, state.simTime);
  }

  // 6. Draw synchronized brass loupe cursor (full loupe on active panel, twin reticle on mirror)
  if (state.cursor.active && state.screen === 'playing') {
    if (state.cursor.activeSide === side) {
      drawBrassLoupe(ctx, state.cursor.x, state.cursor.y, state.simTime);
    } else {
      drawMirrorReticle(ctx, state.cursor.x, state.cursor.y, state.simTime);
    }
  }

  // 7. Veil illustrations while paused so players cannot study while timer is stopped
  if (state.screen === 'paused') {
    ctx.fillStyle = 'rgba(24, 18, 14, 0.72)';
    ctx.fillRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
  }

  ctx.restore();
}

function drawFoundMarker(ctx, diff, meta, simTime) {
  const age = Math.max(0, simTime - meta.foundAt);
  const r = Math.max(28, Math.min(38, diff.radius - 2));

  ctx.save();
  // Continuous gentle breathing pulse + initial expanding shockwave ring
  const waveCycle = (age * 0.9) % 1;
  const waveRadius = r + 5 + waveCycle * 18;
  const waveAlpha = (1 - waveCycle) * 0.65;

  ctx.strokeStyle = `rgba(92, 232, 215, ${waveAlpha})`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, waveRadius, 0, Math.PI * 2);
  ctx.stroke();

  // Soft interior highlight tint
  const fillGrad = ctx.createRadialGradient(diff.x, diff.y, r * 0.35, diff.x, diff.y, r);
  fillGrad.addColorStop(0, 'rgba(92, 232, 215, 0.03)');
  fillGrad.addColorStop(1, 'rgba(92, 232, 215, 0.22)');
  ctx.fillStyle = fillGrad;
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
  ctx.fill();

  // Dark ink contrast outer outline so marker pops on both light and dark scenes
  ctx.strokeStyle = 'rgba(18, 24, 24, 0.88)';
  ctx.lineWidth = 7.5;
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
  ctx.stroke();

  // Primary bright teal-jade contrast circle
  ctx.strokeStyle = '#52f0dc';
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
  ctx.stroke();

  // Crisp warm-ivory inner hairline ring
  ctx.strokeStyle = 'rgba(255, 250, 236, 0.85)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, r - 4, 0, Math.PI * 2);
  ctx.stroke();

  // Small numbered check pill at top-right rim of the ring
  const bx = diff.x + r * 0.72;
  const by = diff.y - r * 0.72;
  ctx.fillStyle = '#183c39';
  ctx.strokeStyle = '#6af5e3';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(bx, by, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ebfffc';
  ctx.font = 'bold 11px "Liberation Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(meta.order), bx, by + 0.5);
  ctx.restore();
}

function drawHintRing(ctx, hint, simTime) {
  const pulse = 1 + 0.08 * Math.sin(simTime * 5.2);
  const r = hint.radius * pulse;

  ctx.save();
  // Warm golden spotlight halo
  const halo = ctx.createRadialGradient(hint.x, hint.y, r * 0.4, hint.x, hint.y, r + 20);
  halo.addColorStop(0, 'rgba(255, 214, 104, 0.05)');
  halo.addColorStop(0.7, 'rgba(255, 200, 74, 0.34)');
  halo.addColorStop(1, 'rgba(255, 200, 74, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(hint.x, hint.y, r + 20, 0, Math.PI * 2);
  ctx.fill();

  // Dark contrast dashed ring underneath
  ctx.save();
  ctx.translate(hint.x, hint.y);
  ctx.rotate(simTime * 0.7);
  ctx.setLineDash([10, 7]);
  ctx.strokeStyle = 'rgba(34, 20, 10, 0.85)';
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#ffd562';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Compact HINT tag pill above circle
  const labelY = Math.max(20, hint.y - r - 14);
  ctx.fillStyle = '#33200f';
  ctx.strokeStyle = '#ffd562';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(hint.x - 24, labelY - 10, 48, 20, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffe9a3';
  ctx.font = 'bold 10px "Liberation Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('HINT', hint.x, labelY + 0.5);
  ctx.restore();
}

function drawMissFlash(ctx, miss, simTime) {
  const progress = Math.min(1, (simTime - miss.createdAt) / 0.85);
  const alpha = 1 - progress;
  const s = 14 + progress * 5;

  ctx.save();
  ctx.globalAlpha = alpha;
  // Soft red burst circle
  ctx.fillStyle = 'rgba(226, 75, 75, 0.25)';
  ctx.beginPath();
  ctx.arc(miss.x, miss.y, 24 + progress * 10, 0, Math.PI * 2);
  ctx.fill();

  // Crisp dark-bordered crimson X
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(38, 10, 10, 0.9)';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(miss.x - s, miss.y - s);
  ctx.lineTo(miss.x + s, miss.y + s);
  ctx.moveTo(miss.x + s, miss.y - s);
  ctx.lineTo(miss.x - s, miss.y + s);
  ctx.stroke();

  ctx.strokeStyle = '#ff655b';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Floating -5s badge
  const ty = miss.y - 26 - progress * 18;
  ctx.fillStyle = '#3a1111';
  ctx.strokeStyle = '#ff7d73';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(miss.x - 19, ty - 10, 38, 20, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffd5d1';
  ctx.font = 'bold 11px "Liberation Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('-5s', miss.x, ty + 0.5);
  ctx.restore();
}

function drawSparkBurst(ctx, burst, simTime) {
  const progress = Math.min(1, (simTime - burst.createdAt) / 1.15);
  const alpha = Math.max(0, 1 - progress);
  if (alpha <= 0) return;

  ctx.save();
  ctx.globalAlpha = alpha;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + 0.2;
    const dist = 24 + progress * 34;
    const px = burst.x + Math.cos(a) * dist;
    const py = burst.y + Math.sin(a) * dist;
    ctx.fillStyle = i % 2 === 0 ? '#78fff0' : '#ffe082';
    ctx.beginPath();
    ctx.arc(px, py, 3.2 * (1 - progress * 0.5), 0, Math.PI * 2);
    ctx.fill();
  }

  // Floating score pill
  const fy = burst.y - 42 - progress * 18;
  ctx.fillStyle = 'rgba(20, 44, 41, 0.92)';
  ctx.strokeStyle = '#68f4e2';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(burst.x - 26, fy - 11, 52, 22, 11);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#e6fffb';
  ctx.font = 'bold 12px "Liberation Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(burst.label, burst.x, fy + 0.5);
  ctx.restore();
}

function drawBrassLoupe(ctx, x, y, simTime) {
  const pulse = 1 + 0.03 * Math.sin(simTime * 4);
  const r = 24 * pulse;

  ctx.save();
  ctx.translate(x, y);

  // Brass loupe handle extending bottom-right
  ctx.strokeStyle = '#2d1c10';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(r * 0.72, r * 0.72);
  ctx.lineTo(r * 1.48, r * 1.48);
  ctx.stroke();

  ctx.strokeStyle = '#d49d4c';
  ctx.lineWidth = 5;
  ctx.stroke();

  // Glass lens sheen
  ctx.fillStyle = 'rgba(255, 248, 226, 0.14)';
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  // Outer dark rim & gold brass bezel
  ctx.strokeStyle = '#2a1a0e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#f2c166';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  // Fine center crosshair
  ctx.strokeStyle = 'rgba(255, 246, 220, 0.85)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-7, 0); ctx.lineTo(-2, 0);
  ctx.moveTo(2, 0); ctx.lineTo(7, 0);
  ctx.moveTo(0, -7); ctx.lineTo(0, -2);
  ctx.moveTo(0, 2); ctx.lineTo(0, 7);
  ctx.stroke();

  ctx.restore();
}

function drawMirrorReticle(ctx, x, y, simTime) {
  const r = 18 + Math.sin(simTime * 4) * 1.2;
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = 'rgba(24, 16, 10, 0.7)';
  ctx.lineWidth = 3.5;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(244, 206, 128, 0.9)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.setLineDash([]);
  ctx.fillStyle = '#ffe5a3';
  ctx.beginPath();
  ctx.arc(0, 0, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
