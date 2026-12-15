/**
 * Stage 2 Renderer: Harbor Cottage
 * Draws a sunlit coastal cove with cottage, headland lighthouse, pier & sailboat.
 */
import { createPrng, randRange } from '../prng.js';
import {
  drawSketchPolygon,
  drawSketchRect,
  drawVignetteAndPaper,
  drawWarmGlow,
  drawWatercolorCloud,
} from '../sketch.js';

export function renderHarborCottage(ctx, scene, time, width, height) {
  // 1. Coastal sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, 260);
  sky.addColorStop(0, '#4c8bc2');
  sky.addColorStop(0.55, '#86bed7');
  sky.addColorStop(1, '#f4e1ba');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, 265);

  // Soft sun glow behind clouds
  drawWarmGlow(ctx, 355, 92, 110, 'rgba(255, 245, 200, 0.45)');

  // Painterly clouds (positioned cleanly away from the gull cluster)
  drawWatercolorCloud(ctx, 78, 146, 1.15, 'rgba(255, 248, 236, 0.88)', 'rgba(255, 255, 255, 0.55)');
  drawWatercolorCloud(ctx, 346, 84, 1.05, 'rgba(255, 247, 232, 0.84)', 'rgba(255, 255, 255, 0.5)');
  drawWatercolorCloud(ctx, 504, 102, 0.88, 'rgba(252, 243, 227, 0.78)', 'rgba(255, 255, 255, 0.45)');

  // 2. Gliding sea gulls (Difference: hc-gull-extra)
  for (const gull of scene.gulls) {
    drawSeaGull(ctx, gull.x, gull.y, gull.scale, time);
  }
  if (scene.extraGull.visible) {
    drawSeaGull(ctx, scene.extraGull.x, scene.extraGull.y, scene.extraGull.scale, time + 1.1);
  }

  // 3. Distant sea horizon and cove water
  const sea = ctx.createLinearGradient(0, 245, 0, height);
  sea.addColorStop(0, '#3f7da6');
  sea.addColorStop(0.42, '#347194');
  sea.addColorStop(1, '#23526e');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 245, width, height - 245);
  drawSeaRipples(ctx, time, width, height);

  // Distant tiny sail silhouette on horizon
  drawSketchPolygon(ctx, [[362, 242], [372, 224], [374, 242]], 'rgba(252, 244, 228, 0.85)', '#4a6880', 1, 218);
  ctx.fillStyle = '#4e5d6b';
  ctx.fillRect(359, 242, 18, 3);

  // 4. Rocky headland & lighthouse (Difference: hc-lighthouse-band)
  drawHeadlandAndLighthouse(ctx, scene.lighthouse, time);

  // 5. Left coastal bluff & stone terrace
  drawCoastalGround(ctx);

  // 6. Fisherman's stone cottage (Differences: hc-chimney-smoke, hc-shutter-color)
  drawCottage(ctx, scene.chimney, scene.leftShutter, time);

  // 7. Timber pier and foreground steps
  drawTimberPier(ctx);

  // 8. Porch clay planter (Difference: hc-pot-flower)
  drawPorchPlanter(ctx, scene.porchPot);

  // 9. Floating harbor buoy (Difference: hc-buoy-shift)
  drawHarborBuoy(ctx, scene.buoy, time);

  // 10. Moored sailboat (Difference: hc-sail-stripe)
  drawMooredSailboat(ctx, scene.sailboat, time);

  // 11. Paper texture & sunlit vignette
  drawVignetteAndPaper(ctx, width, height, 0.16);
}

function drawSeaGull(ctx, x, y, scale, time) {
  const flap = Math.sin(time * 2.4 + x * 0.05) * 3;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#2d3b4a';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-16, -2 + flap);
  ctx.quadraticCurveTo(-8, -12, 0, -2);
  ctx.quadraticCurveTo(8, -12, 16, -2 + flap);
  ctx.stroke();

  ctx.strokeStyle = '#fcf8f0';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-14, -1 + flap);
  ctx.quadraticCurveTo(-7, -9, 0, -1);
  ctx.quadraticCurveTo(7, -9, 14, -1 + flap);
  ctx.stroke();
  ctx.restore();
}

function drawSeaRipples(ctx, time, width, height) {
  const rng = createPrng(208391);
  ctx.save();
  for (let i = 0; i < 42; i++) {
    const rx = randRange(rng, 20, width - 40);
    const ry = randRange(rng, 258, height - 18);
    const rw = randRange(rng, 16, 46);
    const drift = Math.sin(time * 1.4 + i) * 3.5;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(255, 246, 224, 0.34)' : 'rgba(170, 220, 236, 0.24)';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(rx + drift, ry);
    ctx.lineTo(rx + rw + drift, ry);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHeadlandAndLighthouse(ctx, lighthouse, time) {
  const { x, y, stripeColor } = lighthouse;
  ctx.save();
  // Rocky headland cliff
  drawSketchPolygon(
    ctx,
    [[416, 260], [450, 232], [534, 226], [600, 242], [600, 276], [420, 272]],
    '#797167',
    '#342e28',
    1.8,
    210
  );
  drawSketchPolygon(
    ctx,
    [[446, 238], [526, 230], [574, 246], [520, 254], [454, 254]],
    '#7c9769',
    '#394630',
    1.2,
    211
  );

  // Lighthouse tapered tower
  drawSketchPolygon(
    ctx,
    [[x - 17, y + 58], [x - 11, y - 40], [x + 11, y - 40], [x + 17, y + 58]],
    '#f6efe2',
    '#2f2824',
    1.8,
    212
  );
  // Painted stripes (Difference: hc-lighthouse-band)
  drawSketchPolygon(
    ctx,
    [[x - 13.5, y - 16], [x + 13.5, y - 16], [x + 14.8, y + 6], [x - 14.8, y + 6]],
    stripeColor,
    '#2f2824',
    1.4,
    213
  );
  drawSketchPolygon(
    ctx,
    [[x - 15.6, y + 26], [x + 15.6, y + 26], [x + 16.6, y + 46], [x - 16.6, y + 46]],
    stripeColor,
    '#2f2824',
    1.4,
    214
  );

  // Lantern gallery & dome
  drawSketchRect(ctx, x - 14, y - 46, 28, 6, '#394654', '#222830', 1.4, 215);
  drawSketchRect(ctx, x - 9, y - 62, 18, 16, '#fbe293', '#2e2722', 1.4, 216);
  drawWarmGlow(ctx, x, y - 54, 34 + Math.sin(time * 2) * 3, 'rgba(255, 238, 164, 0.45)');
  drawSketchPolygon(
    ctx,
    [[x - 12, y - 62], [x, y - 76], [x + 12, y - 62]],
    stripeColor,
    '#2c2420',
    1.6,
    217
  );
  ctx.restore();
}

function drawCoastalGround(ctx) {
  // Grassy knoll and stone sea-wall under cottage
  drawSketchPolygon(
    ctx,
    [[0, 290], [295, 290], [326, 355], [278, 468], [0, 492]],
    '#7c9d68',
    '#324229',
    1.8,
    220
  );
  drawSketchPolygon(
    ctx,
    [[0, 444], [276, 424], [292, 474], [220, 540], [0, 540]],
    '#c7b59a',
    '#4c3e30',
    1.8,
    221
  );
}

function drawCottage(ctx, chimney, leftShutter, time) {
  ctx.save();
  // Brick chimney (Difference: hc-chimney-smoke)
  drawSketchRect(ctx, chimney.x - 12, chimney.y, 24, 48, '#b8563f', '#3a221a', 1.7, 230);
  drawSketchRect(ctx, chimney.x - 15, chimney.y - 6, 30, 8, '#8a3e2c', '#3a221a', 1.5, 231);

  if (chimney.smoking) {
    const drift = Math.sin(time * 1.5) * 4;
    ctx.fillStyle = 'rgba(252, 249, 242, 0.86)';
    ctx.strokeStyle = 'rgba(130, 140, 152, 0.45)';
    ctx.lineWidth = 1.4;
    const puffs = [
      [chimney.x + 2, chimney.y - 16, 10],
      [chimney.x + 12 + drift * 0.4, chimney.y - 31, 14],
      [chimney.x + 24 + drift * 0.8, chimney.y - 46, 17],
    ];
    for (const [px, py, pr] of puffs) {
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Main whitewashed cottage body
  drawSketchRect(ctx, 42, 248, 224, 158, '#f5ecdc', '#3c3026', 2, 232);
  // Stone foundation strip
  drawSketchRect(ctx, 42, 376, 224, 30, '#9c9387', '#3c332b', 1.6, 233);

  // Steep coastal slate-blue roof
  drawSketchPolygon(
    ctx,
    [[26, 256], [154, 176], [282, 256]],
    '#3e607c',
    '#223442',
    2.2,
    234
  );
  // Roof shingle rows
  ctx.strokeStyle = 'rgba(220, 236, 248, 0.28)';
  ctx.lineWidth = 1.2;
  for (let ry = 200; ry <= 244; ry += 14) {
    const spread = (ry - 176) * 1.45;
    ctx.beginPath();
    ctx.moveTo(154 - spread, ry);
    ctx.lineTo(154 + spread, ry);
    ctx.stroke();
  }

  // Gable circular porthole window
  ctx.fillStyle = '#5382a3';
  ctx.strokeStyle = '#36271d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(154, 224, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#f5ecdc';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(154, 209); ctx.lineTo(154, 239);
  ctx.moveTo(139, 224); ctx.lineTo(169, 224);
  ctx.stroke();

  // Arched cottage wooden door on left side
  drawSketchRect(ctx, 64, 306, 44, 86, '#965c3a', '#301d13', 1.8, 236);
  ctx.fillStyle = '#f1c764';
  ctx.beginPath();
  ctx.arc(98, 352, 3.5, 0, Math.PI * 2);
  ctx.fill();
  // Warm porch lantern beside door
  drawWarmGlow(ctx, 52, 318, 22, 'rgba(255, 214, 128, 0.5)');
  drawSketchRect(ctx, 47, 311, 10, 14, '#f8d278', '#332218', 1.2, 237);

  // Front window with color-patched wooden shutters (Difference: hc-shutter-color)
  const wx = leftShutter.x;
  const wy = leftShutter.y;
  drawSketchRect(ctx, wx - 22, wy - 24, 44, 48, '#6ca4c4', '#2e2219', 1.8, 238);
  // Reflection glare
  ctx.strokeStyle = 'rgba(255, 250, 238, 0.72)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(wx - 14, wy - 14); ctx.lineTo(wx - 4, wy - 4);
  ctx.stroke();
  // Mullions
  ctx.strokeStyle = '#f4ebda';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(wx, wy - 24); ctx.lineTo(wx, wy + 24);
  ctx.moveTo(wx - 22, wy); ctx.lineTo(wx + 22, wy);
  ctx.stroke();

  // Left and right shutter panels
  drawSketchRect(ctx, wx - 42, wy - 24, 19, 48, leftShutter.color, '#2c2017', 1.6, 239);
  drawSketchRect(ctx, wx + 23, wy - 24, 19, 48, leftShutter.color, '#2c2017', 1.6, 240);
  // Shutter slats
  ctx.strokeStyle = 'rgba(38, 28, 20, 0.45)';
  ctx.lineWidth = 1.1;
  for (let sy = wy - 16; sy <= wy + 18; sy += 8) {
    ctx.beginPath();
    ctx.moveTo(wx - 39, sy); ctx.lineTo(wx - 26, sy);
    ctx.moveTo(wx + 26, sy); ctx.lineTo(wx + 39, sy);
    ctx.stroke();
  }

  // Right small window + flower box
  drawSketchRect(ctx, 224, 292, 28, 34, '#6aa2c2', '#2e2219', 1.6, 241);
  drawSketchRect(ctx, 219, 326, 38, 10, '#8d5738', '#2e1d14', 1.3, 242);

  // Clothesline bunting beside cottage
  ctx.strokeStyle = '#3b2e26';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(266, 282);
  ctx.quadraticCurveTo(318, 304, 368, 288);
  ctx.stroke();
  const flagColors = ['#e06144', '#f2c35a', '#4ea89b', '#e88a54'];
  for (let i = 0; i < 4; i++) {
    const fx = 282 + i * 21;
    const fy = 290 + (i === 1 || i === 2 ? 5 : 1);
    drawSketchPolygon(ctx, [[fx - 6, fy], [fx + 6, fy], [fx, fy + 14]], flagColors[i], '#302218', 1.1, 250 + i);
  }
  ctx.restore();
}

function drawTimberPier(ctx) {
  ctx.save();
  // Wooden pier jutting into the cove
  drawSketchPolygon(
    ctx,
    [[230, 412], [412, 392], [428, 412], [244, 444]],
    '#a3754d',
    '#342316',
    1.8,
    260
  );
  // Pier pilings
  for (const [px, py, ph] of [[260, 434, 48], [322, 424, 46], [386, 410, 44], [416, 404, 42]]) {
    drawSketchRect(ctx, px, py, 12, ph, '#6e4b30', '#2b1b11', 1.5, 261 + px);
  }
  // Cottage front stone steps
  drawSketchRect(ctx, 56, 404, 62, 12, '#b9aa95', '#3e3329', 1.4, 265);
  drawSketchRect(ctx, 50, 416, 74, 14, '#ab9b85', '#3e3329', 1.4, 266);
  ctx.restore();
}

function drawPorchPlanter(ctx, pot) {
  const { x, y, plantType } = pot;
  ctx.save();
  // Terracotta clay pot
  drawSketchPolygon(
    ctx,
    [[x - 20, y - 6], [x + 20, y - 6], [x + 14, y + 26], [x - 14, y + 26]],
    '#c86442',
    '#3a2117',
    1.8,
    270
  );
  drawSketchRect(ctx, x - 23, y - 13, 46, 9, '#d67450', '#3a2117', 1.6, 271);

  if (plantType === 'blossom') {
    // Lush green foliage + bright red-gold blossoms
    ctx.fillStyle = '#3f8a5b';
    ctx.strokeStyle = '#1e422b';
    ctx.lineWidth = 1.5;
    for (const [lx, ly, lr] of [[-12, -20, 11], [12, -19, 11], [0, -27, 13]]) {
      ctx.beginPath();
      ctx.arc(x + lx, y + ly, lr, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    for (const [fx, fy] of [[-11, -24], [10, -23], [0, -34]]) {
      ctx.fillStyle = '#e54d3e';
      ctx.strokeStyle = '#5c1f18';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(x + fx, y + fy, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffe07c';
      ctx.beginPath();
      ctx.arc(x + fx, y + fy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Tall sculpted saguaro-style coastal cactus (distinct shape & color)
    ctx.fillStyle = '#559e66';
    ctx.strokeStyle = '#1f4428';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(x - 9, y - 48, 18, 38, 9);
    ctx.fill();
    ctx.stroke();
    // Side arms
    ctx.beginPath();
    ctx.roundRect(x - 22, y - 34, 11, 18, 5);
    ctx.roundRect(x + 11, y - 40, 11, 20, 5);
    ctx.fill();
    ctx.stroke();
    // Vertical cactus ribs
    ctx.strokeStyle = '#2d683c';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y - 44); ctx.lineTo(x, y - 14);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHarborBuoy(ctx, buoy, time) {
  const bob = Math.sin(time * 2.1) * 2.2;
  const x = buoy.x;
  const y = buoy.y + bob;
  ctx.save();
  // Water wake ring
  ctx.strokeStyle = 'rgba(235, 248, 255, 0.6)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(x, y + 12, 22, 6, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Buoy sphere with white mid-band
  ctx.fillStyle = buoy.color;
  ctx.strokeStyle = '#2c1e19';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(x, y, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f8f2e6';
  ctx.fillRect(x - 15, y - 4, 30, 8);
  ctx.strokeRect(x - 15, y - 4, 30, 8);

  // Top beacon post
  ctx.strokeStyle = '#2d2420';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x, y - 16);
  ctx.lineTo(x, y - 27);
  ctx.stroke();
  ctx.fillStyle = '#fde07c';
  ctx.beginPath();
  ctx.arc(x, y - 28, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMooredSailboat(ctx, boat, time) {
  const sway = Math.sin(time * 1.6) * 1.8;
  const x = boat.x;
  const y = boat.y + sway;
  ctx.save();

  // Water reflection beneath hull
  ctx.fillStyle = 'rgba(28, 58, 78, 0.35)';
  ctx.beginPath();
  ctx.ellipse(x + 6, y + 60, 74, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Mast
  drawSketchRect(ctx, x - 3, y - 82, 6, 126, '#6e4a2f', '#2c1c12', 1.4, 280);

  // Main sail
  drawSketchPolygon(
    ctx,
    [[x + 4, y - 78], [x + 76, y + 26], [x + 4, y + 26]],
    '#faf2e2',
    '#342920',
    1.8,
    281
  );
  // Jib sail
  drawSketchPolygon(
    ctx,
    [[x - 5, y - 66], [x - 54, y + 24], [x - 5, y + 24]],
    '#f3e6cf',
    '#342920',
    1.7,
    282
  );

  // Sail crest / stripes (Difference: hc-sail-stripe)
  if (boat.sailAccent === 'stripes') {
    ctx.fillStyle = boat.accentColor;
    ctx.beginPath();
    ctx.moveTo(x + 5, y - 28);
    ctx.lineTo(x + 40, y - 28);
    ctx.lineTo(x + 48, y - 14);
    ctx.lineTo(x + 5, y - 14);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 5, y - 4);
    ctx.lineTo(x + 56, y - 4);
    ctx.lineTo(x + 64, y + 10);
    ctx.lineTo(x + 5, y + 10);
    ctx.closePath();
    ctx.fill();
  } else {
    // Bold deep-teal diamond emblem on sail
    ctx.fillStyle = boat.accentColor;
    ctx.strokeStyle = '#1c4450';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x + 28, y - 34);
    ctx.lineTo(x + 48, y - 8);
    ctx.lineTo(x + 28, y + 18);
    ctx.lineTo(x + 8, y - 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f8e6bd';
    ctx.beginPath();
    ctx.arc(x + 28, y - 8, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Wooden boat hull
  drawSketchPolygon(
    ctx,
    [[x - 66, y + 32], [x + 84, y + 32], [x + 62, y + 58], [x - 46, y + 58]],
    '#a34b38',
    '#2e1913',
    2,
    283
  );
  // Cream hull trim stripe
  ctx.strokeStyle = '#f5e7cb';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 58, y + 40);
  ctx.lineTo(x + 76, y + 40);
  ctx.stroke();

  // Pennant at mast tip
  drawSketchPolygon(ctx, [[x + 3, y - 82], [x + 24, y - 76], [x + 3, y - 70]], '#e8b349', '#382514', 1.2, 284);
  ctx.restore();
}
