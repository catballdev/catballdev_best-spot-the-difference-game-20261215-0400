/**
 * Procedural warm hand-painted drawing utilities.
 * Uses deterministic seeded strokes so both panels share identical brushwork
 * except where a level difference explicitly patches scene parameters.
 */
import { createPrng, randRange } from './prng.js';

let cachedPaperPattern = null;

export function getPaperOverlayCanvas(width, height, seed = 4109) {
  if (cachedPaperPattern && cachedPaperPattern.width === width && cachedPaperPattern.height === height) {
    return cachedPaperPattern;
  }
  const off = document.createElement('canvas');
  off.width = width;
  off.height = height;
  const ctx = off.getContext('2d');
  const rng = createPrng(seed);

  // Subtle warm linen grain fibers
  ctx.clearRect(0, 0, width, height);
  for (let i = 0; i < 650; i++) {
    const x = rng() * width;
    const y = rng() * height;
    const len = randRange(rng, 4, 18);
    const angle = randRange(rng, -0.3, 0.3);
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 244, 224, 0.055)' : 'rgba(54, 34, 20, 0.045)';
    ctx.lineWidth = randRange(rng, 0.5, 1.1);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    ctx.stroke();
  }

  // Soft watercolor speckles
  for (let i = 0; i < 320; i++) {
    const x = rng() * width;
    const y = rng() * height;
    const r = randRange(rng, 0.6, 2.2);
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 240, 210, 0.06)' : 'rgba(42, 26, 16, 0.04)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  cachedPaperPattern = off;
  return off;
}

export function drawSketchRect(ctx, x, y, w, h, fillStyle, strokeStyle = '#33241b', lineWidth = 1.6, seed = 17) {
  const rng = createPrng(seed);
  const j = () => randRange(rng, -0.9, 0.9);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + j(), y + j());
  ctx.lineTo(x + w + j(), y + j());
  ctx.lineTo(x + w + j(), y + h + j());
  ctx.lineTo(x + j(), y + h + j());
  ctx.closePath();
  if (fillStyle) {
    ctx.fillStyle = fillStyle;
    ctx.fill();
  }
  if (strokeStyle && lineWidth > 0) {
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  ctx.restore();
}

export function drawSketchPolygon(ctx, points, fillStyle, strokeStyle = '#312219', lineWidth = 1.6, seed = 31) {
  if (!points || points.length < 3) return;
  const rng = createPrng(seed);
  const j = () => randRange(rng, -0.75, 0.75);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(points[0][0] + j(), points[0][1] + j());
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i][0] + j(), points[i][1] + j());
  }
  ctx.closePath();
  if (fillStyle) {
    ctx.fillStyle = fillStyle;
    ctx.fill();
  }
  if (strokeStyle && lineWidth > 0) {
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  ctx.restore();
}

export function drawWarmGlow(ctx, x, y, radius, innerColor, outerColor = 'rgba(255, 200, 110, 0)') {
  ctx.save();
  const grad = ctx.createRadialGradient(x, y, radius * 0.08, x, y, radius);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(1, outerColor);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawWatercolorCloud(ctx, x, y, scale, color, highlight = 'rgba(255,248,236,0.45)') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  const puffs = [
    [0, 2, 42, 15],
    [-25, 4, 24, 12],
    [26, 5, 25, 12],
    [-8, -7, 22, 14],
    [12, -8, 20, 13],
  ];
  for (const [px, py, rx, ry] of puffs) {
    ctx.beginPath();
    ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = highlight;
  ctx.beginPath();
  ctx.ellipse(-4, -10, 18, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(12, -10, 14, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawVignetteAndPaper(ctx, width, height, vignetteAlpha = 0.24) {
  const paper = getPaperOverlayCanvas(width, height);
  ctx.drawImage(paper, 0, 0);

  ctx.save();
  const vig = ctx.createRadialGradient(
    width * 0.5,
    height * 0.48,
    Math.min(width, height) * 0.36,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.74
  );
  vig.addColorStop(0, 'rgba(30, 18, 12, 0)');
  vig.addColorStop(1, `rgba(26, 16, 11, ${vignetteAlpha})`);
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}
