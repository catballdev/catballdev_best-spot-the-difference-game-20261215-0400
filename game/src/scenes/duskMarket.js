/**
 * Stage 1 Renderer: Dusk Market
 * Draws a warm hand-painted twilight lantern alley purely from scene data.
 */
import { createPrng, randRange } from '../prng.js';
import {
  drawSketchPolygon,
  drawSketchRect,
  drawVignetteAndPaper,
  drawWarmGlow,
  drawWatercolorCloud,
} from '../sketch.js';

export function renderDuskMarket(ctx, scene, time, width, height) {
  const rng = createPrng(104729);

  // 1. Twilight sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, 290);
  sky.addColorStop(0, '#2a2a4f');
  sky.addColorStop(0.38, '#5a4264');
  sky.addColorStop(0.72, '#bd6a4c');
  sky.addColorStop(1, '#f0b76d');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, 300);

  // Subtle stars
  for (let i = 0; i < 28; i++) {
    const sx = randRange(rng, 22, width - 22);
    const sy = randRange(rng, 16, 130);
    const sr = randRange(rng, 0.8, 1.9);
    const twinkle = 0.55 + 0.45 * Math.sin(time * 2.1 + i * 1.7);
    ctx.fillStyle = `rgba(255, 245, 214, ${twinkle * 0.72})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft dusk clouds
  drawWatercolorCloud(ctx, 118, 76, 1.12, 'rgba(241, 164, 118, 0.44)', 'rgba(255, 224, 174, 0.34)');
  drawWatercolorCloud(ctx, 314, 102, 0.92, 'rgba(229, 138, 108, 0.38)', 'rgba(255, 216, 166, 0.30)');

  // Warm sunset horizon haze band
  const haze = ctx.createLinearGradient(0, 170, 0, 265);
  haze.addColorStop(0, 'rgba(248, 185, 110, 0)');
  haze.addColorStop(1, 'rgba(248, 185, 110, 0.28)');
  ctx.fillStyle = haze;
  ctx.fillRect(0, 170, width, 95);

  // 2. Moon (Difference: dm-moon-phase)
  drawMoon(ctx, scene.moon, time);

  // 3. Distant layered twilight mountains and pagoda roof silhouette
  drawDistantHills(ctx, width);

  // 4. Cobblestone lane ground
  const ground = ctx.createLinearGradient(0, 290, 0, height);
  ground.addColorStop(0, '#6a554b');
  ground.addColorStop(0.45, '#554239');
  ground.addColorStop(1, '#3b2c25');
  ctx.fillStyle = ground;
  ctx.fillRect(0, 290, width, height - 290);
  drawCobblestones(ctx, width, height);

  // 5. Left Tea Shop & Right Craft Shop architecture
  drawLeftTeaShop(ctx, scene.leftAwning);
  drawRightCraftShop(ctx, scene.rightSign);

  // 6. Central warm alley background gate & lantern posts
  drawMidAlleyGate(ctx);

  // 7. Draped lantern garland across the street (Difference: dm-lantern-color)
  drawLanternGarland(ctx, scene.lanterns, time);

  // 8. Central tasting table with teapot & cups (Difference: dm-teapot-shift)
  drawCentralTeaTable(ctx, scene.teapot);

  // 9. Bottom-left crate and napping alley cat (Difference: dm-cat-removed)
  drawLeftCrateAndCat(ctx, scene.cat, time);

  // 10. Bottom-right folding fan display stand (Difference: dm-fan-count)
  drawRightFanRack(ctx, scene.fanRack);

  // 11. Floating warm lantern embers
  drawFloatingMotes(ctx, time, width, height);

  // 12. Paper grain & warm vignette
  drawVignetteAndPaper(ctx, width, height, 0.24);
}

function drawMoon(ctx, moon, time) {
  ctx.save();
  drawWarmGlow(ctx, moon.x, moon.y, moon.radius * 2.7, 'rgba(255, 232, 166, 0.36)');
  if (moon.phase === 'full') {
    ctx.fillStyle = '#fde6a2';
    ctx.strokeStyle = '#9c6e3b';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(moon.x, moon.y, moon.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Subtle moon craters
    ctx.fillStyle = 'rgba(218, 175, 102, 0.42)';
    ctx.beginPath();
    ctx.arc(moon.x - 7, moon.y - 5, 5.5, 0, Math.PI * 2);
    ctx.arc(moon.x + 8, moon.y + 6, 4.2, 0, Math.PI * 2);
    ctx.arc(moon.x + 3, moon.y - 9, 2.8, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Slender crescent moon
    ctx.fillStyle = '#fce39c';
    ctx.beginPath();
    ctx.arc(moon.x, moon.y, moon.radius, 0.35, Math.PI * 1.65, false);
    ctx.arc(moon.x + 11, moon.y - 4, moon.radius * 0.85, Math.PI * 1.52, 0.48, true);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#9d723f';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  if (moon.companionStar) {
    const sx = moon.x - 36;
    const sy = moon.y - 12;
    const pulse = 1 + 0.08 * Math.sin(time * 3);
    ctx.save();
    ctx.translate(sx, sy);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#fff3c4';
    ctx.strokeStyle = '#b9853b';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? 11 : 4.2;
      const a = (i * Math.PI) / 4;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawDistantHills(ctx, width) {
  ctx.save();
  // Far ridge
  ctx.fillStyle = '#53455c';
  ctx.beginPath();
  ctx.moveTo(0, 295);
  ctx.lineTo(0, 224);
  ctx.quadraticCurveTo(110, 178, 225, 218);
  ctx.quadraticCurveTo(330, 162, 448, 214);
  ctx.quadraticCurveTo(530, 184, width, 216);
  ctx.lineTo(width, 295);
  ctx.closePath();
  ctx.fill();

  // Mid hill
  ctx.fillStyle = '#403445';
  ctx.beginPath();
  ctx.moveTo(0, 305);
  ctx.lineTo(0, 248);
  ctx.quadraticCurveTo(165, 212, 295, 248);
  ctx.quadraticCurveTo(435, 206, width, 250);
  ctx.lineTo(width, 305);
  ctx.closePath();
  ctx.fill();

  // Tiny distant hill pagoda spire near center-back
  ctx.fillStyle = '#332836';
  ctx.fillRect(291, 198, 18, 36);
  drawSketchPolygon(ctx, [[281, 204], [300, 190], [319, 204]], '#332836', '#241b26', 1.2, 51);
  drawSketchPolygon(ctx, [[284, 192], [300, 180], [316, 192]], '#332836', '#241b26', 1.2, 52);
  ctx.restore();
}

function drawCobblestones(ctx, width, height) {
  const rng = createPrng(99123);
  ctx.save();
  // Warm alley reflection down center
  const refl = ctx.createRadialGradient(300, 370, 20, 300, 390, 210);
  refl.addColorStop(0, 'rgba(244, 176, 98, 0.25)');
  refl.addColorStop(1, 'rgba(244, 176, 98, 0)');
  ctx.fillStyle = refl;
  ctx.fillRect(0, 290, width, height - 290);

  for (let row = 0; row < 12; row++) {
    const y = 302 + row * 21;
    const stoneW = 36 + row * 4.5;
    const offset = (row % 2) * (stoneW * 0.45);
    for (let x = -stoneW + offset; x < width + stoneW; x += stoneW + 5) {
      const shade = Math.floor(randRange(rng, -12, 14));
      const r = 92 + shade;
      const g = 73 + shade;
      const b = 62 + shade;
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.52)`;
      ctx.strokeStyle = 'rgba(35, 24, 18, 0.42)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.roundRect(x, y, stoneW, 15 + row * 0.35, 5);
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawLeftTeaShop(ctx, awning) {
  // Upper timber wall
  drawSketchRect(ctx, 8, 128, 198, 260, '#5a3c2e', '#2a1b14', 2, 101);
  // Warm upper window glow
  drawSketchRect(ctx, 32, 162, 68, 56, '#f6cc7a', '#352217', 1.8, 102);
  drawSketchRect(ctx, 114, 162, 68, 56, '#f2be6b', '#352217', 1.8, 103);
  // Shoji lattice lines
  ctx.strokeStyle = '#4e3324';
  ctx.lineWidth = 1.5;
  for (const wx of [32, 114]) {
    ctx.beginPath();
    ctx.moveTo(wx + 34, 162);
    ctx.lineTo(wx + 34, 218);
    ctx.moveTo(wx, 182);
    ctx.lineTo(wx + 68, 182);
    ctx.moveTo(wx, 200);
    ctx.lineTo(wx + 68, 200);
    ctx.stroke();
  }

  // Sloped tiled roof
  drawSketchPolygon(
    ctx,
    [[0, 140], [18, 92], [202, 102], [224, 148]],
    '#3e3338',
    '#21181c',
    2.2,
    104
  );
  // Roof tile ribs
  ctx.strokeStyle = '#5c4e55';
  ctx.lineWidth = 1.6;
  for (let tx = 20; tx < 208; tx += 18) {
    ctx.beginPath();
    ctx.moveTo(tx + 6, 98);
    ctx.lineTo(tx - 2, 142);
    ctx.stroke();
  }

  // Lower shop interior glow
  drawSketchRect(ctx, 22, 268, 174, 118, '#3b251b', '#231610', 1.8, 105);
  drawWarmGlow(ctx, 108, 326, 92, 'rgba(255, 194, 108, 0.35)');
  // Wooden tea shelves inside
  for (let sy = 294; sy <= 332; sy += 26) {
    drawSketchRect(ctx, 32, sy, 148, 6, '#7b5239', '#2b1b12', 1.2, 106 + sy);
    for (let jx = 42; jx < 166; jx += 26) {
      drawSketchRect(ctx, jx, sy - 16, 15, 16, jx % 52 === 0 ? '#4d9286' : '#c96f43', '#2e1d14', 1.2, 200 + jx);
    }
  }
  // Shop wooden counter
  drawSketchRect(ctx, 18, 356, 184, 34, '#8d5d3f', '#2c1c13', 1.8, 110);

  // Striped Tea Awning (Difference: dm-awning-stripe)
  const stripeCount = 8;
  const ax = 12;
  const ay = 232;
  const aw = 206;
  const ah = 42;
  const sw = aw / stripeCount;
  for (let i = 0; i < stripeCount; i++) {
    const sx = ax + i * sw;
    const color = i % 2 === 0 ? awning.primary : awning.secondary;
    drawSketchPolygon(
      ctx,
      [[sx + 4, ay], [sx + sw + 4, ay], [sx + sw, ay + ah], [sx, ay + ah]],
      color,
      '#2d1d15',
      1.3,
      120 + i
    );
    // Scalloped hem
    ctx.fillStyle = color;
    ctx.strokeStyle = '#2d1d15';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(sx + sw * 0.5, ay + ah, sw * 0.5, 0, Math.PI);
    ctx.fill();
    ctx.stroke();
  }
}

function drawRightCraftShop(ctx, sign) {
  // Upper timber wall
  drawSketchRect(ctx, 396, 126, 196, 266, '#573a2c', '#2a1b14', 2, 140);
  // Warm paper windows
  drawSketchRect(ctx, 414, 160, 62, 54, '#f3c575', '#342217', 1.8, 141);
  drawSketchRect(ctx, 492, 160, 74, 54, '#f6cf84', '#342217', 1.8, 142);
  ctx.strokeStyle = '#4e3324';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(445, 160); ctx.lineTo(445, 214);
  ctx.moveTo(414, 187); ctx.lineTo(476, 187);
  ctx.moveTo(529, 160); ctx.lineTo(529, 214);
  ctx.moveTo(492, 187); ctx.lineTo(566, 187);
  ctx.stroke();

  // Sloped tile roof
  drawSketchPolygon(
    ctx,
    [[378, 146], [402, 98], [584, 92], [600, 138]],
    '#3d3237',
    '#21181c',
    2.2,
    143
  );
  ctx.strokeStyle = '#5b4e54';
  ctx.lineWidth = 1.6;
  for (let tx = 398; tx < 584; tx += 18) {
    ctx.beginPath();
    ctx.moveTo(tx, 96);
    ctx.lineTo(tx + 8, 140);
    ctx.stroke();
  }

  // Lower shop interior & umbrella display
  drawSketchRect(ctx, 408, 278, 174, 114, '#38241a', '#231610', 1.8, 145);
  drawWarmGlow(ctx, 495, 330, 88, 'rgba(255, 196, 115, 0.34)');
  // Decorative paper parasols inside shop
  drawMiniParasol(ctx, 444, 326, 22, '#da5c43');
  drawMiniParasol(ctx, 504, 322, 24, '#3f998e');
  drawMiniParasol(ctx, 554, 330, 20, '#e5ac47');

  // Lower counter
  drawSketchRect(ctx, 402, 358, 186, 34, '#87583b', '#2b1b12', 1.8, 146);

  // Wooden awning beam
  drawSketchRect(ctx, 392, 226, 200, 14, '#7a4f34', '#2a1b13', 1.6, 147);

  // Hanging Shop Signboard (Difference: dm-sign-motif)
  drawRightSignboard(ctx, sign);
}

function drawMiniParasol(ctx, x, y, r, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = '#2d1c14';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 240, 210, 0.65)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    ctx.stroke();
  }
  ctx.fillStyle = '#f5d285';
  ctx.beginPath();
  ctx.arc(x, y, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawRightSignboard(ctx, sign) {
  const { x, y, motif, frameColor } = sign;
  ctx.save();
  // Hanging chains
  ctx.strokeStyle = '#2d1e17';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 24, y - 34); ctx.lineTo(x - 24, y - 22);
  ctx.moveTo(x + 24, y - 34); ctx.lineTo(x + 24, y - 22);
  ctx.stroke();

  // Sign plaque
  drawSketchRect(ctx, x - 44, y - 22, 88, 48, '#f4e3c2', frameColor, 3, 155);
  drawSketchRect(ctx, x - 38, y - 16, 76, 36, '#fbf1db', '#996d44', 1.2, 156);

  if (motif === 'lanterns') {
    // Twin crimson lantern emblem
    ctx.fillStyle = '#d7503a';
    ctx.strokeStyle = '#472518';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(x - 24, y - 9, 17, 22, 7);
    ctx.roundRect(x + 7, y - 9, 17, 22, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde6a2';
    ctx.beginPath();
    ctx.arc(x - 15.5, y + 2, 3.2, 0, Math.PI * 2);
    ctx.arc(x + 15.5, y + 2, 3.2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Stylized jade pine-crest emblem
    ctx.fillStyle = '#2b8a76';
    ctx.strokeStyle = '#1f453b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, y - 13);
    ctx.lineTo(x + 21, y + 10);
    ctx.lineTo(x - 21, y + 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#5c3c24';
    ctx.fillRect(x - 4, y + 10, 8, 7);
    // Gold diamond accent inside pine
    ctx.fillStyle = '#f2c15d';
    ctx.beginPath();
    ctx.moveTo(x, y - 4);
    ctx.lineTo(x + 5, y + 2);
    ctx.lineTo(x, y + 8);
    ctx.lineTo(x - 5, y + 2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawMidAlleyGate(ctx) {
  ctx.save();
  // Distant warm wooden archway framing the back of the market lane
  drawSketchRect(ctx, 232, 232, 12, 128, '#7c4332', '#2c1813', 1.6, 161);
  drawSketchRect(ctx, 356, 232, 12, 128, '#7c4332', '#2c1813', 1.6, 162);
  drawSketchRect(ctx, 218, 222, 164, 14, '#a24734', '#2c1813', 1.8, 163);
  drawSketchRect(ctx, 228, 244, 144, 9, '#8b3e2e', '#2c1813', 1.4, 164);

  // Small distant warm stall lamps inside gate
  drawWarmGlow(ctx, 272, 296, 30, 'rgba(255, 200, 108, 0.35)');
  drawWarmGlow(ctx, 328, 296, 30, 'rgba(255, 200, 108, 0.35)');
  drawSketchRect(ctx, 260, 294, 80, 62, '#4a3228', '#261812', 1.4, 165);
  drawSketchRect(ctx, 270, 304, 24, 24, '#f3ca7c', '#3c2519', 1.2, 166);
  drawSketchRect(ctx, 306, 304, 24, 24, '#f3ca7c', '#3c2519', 1.2, 167);

  // Pair of stone alley lantern pedestals flanking the walkway
  for (const px of [214, 386]) {
    drawSketchRect(ctx, px - 7, 362, 14, 28, '#7a6c63', '#2e2520', 1.4, 168 + px);
    drawSketchRect(ctx, px - 10, 356, 20, 6, '#8e7f74', '#2e2520', 1.2, 169 + px);
    drawWarmGlow(ctx, px, 350, 22, 'rgba(255, 216, 128, 0.45)');
    drawSketchRect(ctx, px - 6, 344, 12, 12, '#fbe098', '#332419', 1.2, 170 + px);
    drawSketchPolygon(ctx, [[px - 11, 344], [px, 336], [px + 11, 344]], '#685b53', '#2a211d', 1.3, 171 + px);
  }
  ctx.restore();
}

function drawLanternGarland(ctx, lanterns, time) {
  ctx.save();
  // Draped cord across alley
  ctx.strokeStyle = '#2d1d15';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(22, 146);
  ctx.quadraticCurveTo(300, 202, 578, 146);
  ctx.stroke();

  for (let i = 0; i < lanterns.length; i++) {
    const l = lanterns[i];
    const sway = Math.sin(time * 1.4 + i * 0.9) * 0.04;
    ctx.save();
    ctx.translate(l.x, l.y - 26 * l.size);
    ctx.rotate(sway);
    ctx.scale(l.size, l.size);

    // Glow halo
    drawWarmGlow(ctx, 0, 26, 48, l.glow);

    // Cord stub
    ctx.strokeStyle = '#2e1e15';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(0, 6);
    ctx.stroke();

    // Lantern oval body
    ctx.fillStyle = l.color;
    ctx.strokeStyle = '#331d14';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, 26, 17, 21, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner bright core
    const core = ctx.createRadialGradient(0, 25, 2, 0, 25, 16);
    core.addColorStop(0, 'rgba(255, 249, 224, 0.92)');
    core.addColorStop(1, 'rgba(255, 249, 224, 0)');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.ellipse(0, 25, 13, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rib curves
    ctx.strokeStyle = 'rgba(54, 29, 19, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(0, 26, 8, 20.5, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Top and bottom brass caps
    drawSketchRect(ctx, -9, 3, 18, 5, '#3b251b', '#1d120d', 1.1, 300 + i);
    drawSketchRect(ctx, -8, 45, 16, 5, '#3b251b', '#1d120d', 1.1, 310 + i);

    // Hanging tassel
    ctx.strokeStyle = l.tassel;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, 50);
    ctx.lineTo(0, 62);
    ctx.stroke();

    ctx.restore();
  }
  ctx.restore();
}

function drawCentralTeaTable(ctx, teapot) {
  ctx.save();
  // Table legs
  drawSketchRect(ctx, 226, 444, 14, 72, '#69432d', '#281810', 1.8, 171);
  drawSketchRect(ctx, 360, 444, 14, 72, '#69432d', '#281810', 1.8, 172);

  // Tabletop
  drawSketchPolygon(
    ctx,
    [[208, 424], [392, 424], [404, 446], [196, 446]],
    '#9a6745',
    '#2a1a12',
    2,
    173
  );
  // Embroidered runner cloth
  drawSketchPolygon(
    ctx,
    [[254, 424], [346, 424], [352, 446], [248, 446]],
    '#e9d6b3',
    '#7c5938',
    1.3,
    174
  );

  // Two porcelain teacups
  for (const cx of [234, 366]) {
    ctx.fillStyle = '#f5ebd8';
    ctx.strokeStyle = '#3b271c';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(cx - 10, 412, 20, 15, [2, 2, 7, 7]);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#c88d42';
    ctx.fillRect(cx - 7, 415, 14, 3);
  }

  // Teapot (Difference: dm-teapot-shift — position, color, orientation)
  ctx.save();
  ctx.translate(teapot.x, teapot.y);
  if (teapot.flip) ctx.scale(-1, 1);

  // Spout
  ctx.strokeStyle = '#2d1c14';
  ctx.lineWidth = 5.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(14, 4);
  ctx.quadraticCurveTo(26, 0, 27, -10);
  ctx.stroke();
  ctx.strokeStyle = teapot.color;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Handle
  ctx.strokeStyle = '#312017';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-15, 2, 10, Math.PI * 0.55, Math.PI * 1.48);
  ctx.stroke();

  // Body
  ctx.fillStyle = teapot.color;
  ctx.strokeStyle = '#2b1b13';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(0, 4, 18, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Highlight
  ctx.fillStyle = 'rgba(255, 248, 232, 0.35)';
  ctx.beginPath();
  ctx.ellipse(-5, -1, 6, 4, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // Lid & knob
  ctx.fillStyle = teapot.color;
  ctx.beginPath();
  ctx.ellipse(0, -9, 11, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = teapot.lidKnob;
  ctx.beginPath();
  ctx.arc(0, -14, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}

function drawLeftCrateAndCat(ctx, cat, time) {
  ctx.save();
  // Wooden market crate
  drawSketchRect(ctx, 48, 464, 116, 62, '#8b5c3c', '#2a1a11', 2, 181);
  // Crate planks
  ctx.strokeStyle = '#4e3120';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(48, 485); ctx.lineTo(164, 485);
  ctx.moveTo(48, 506); ctx.lineTo(164, 506);
  ctx.stroke();
  // Cushion on top of crate
  ctx.fillStyle = '#c54e3c';
  ctx.strokeStyle = '#361b14';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(58, 454, 96, 14, 7);
  ctx.fill();
  ctx.stroke();

  // Sleeping alley cat (Difference: dm-cat-removed)
  if (cat.visible) {
    const cx = cat.x;
    const cy = cat.y;
    const breathe = Math.sin(time * 2.2) * 1.1;

    // Curled body
    ctx.fillStyle = cat.furColor;
    ctx.strokeStyle = '#2d1c13';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(cx + 4, cy - 6 + breathe * 0.4, 27, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Stripes on back
    ctx.strokeStyle = '#9e5321';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx + 2, cy - 20); ctx.lineTo(cx + 6, cy - 11);
    ctx.moveTo(cx + 12, cy - 19); ctx.lineTo(cx + 15, cy - 10);
    ctx.stroke();

    // Curled tail
    ctx.strokeStyle = '#c97631';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx + 20, cy - 1, 13, -0.4, 1.8);
    ctx.stroke();

    // Head
    ctx.fillStyle = cat.furColor;
    ctx.strokeStyle = '#2d1c13';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.arc(cx - 18, cy - 14, 13.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Pointy ears
    drawSketchPolygon(ctx, [[cx - 28, cy - 22], [cx - 25, cy - 34], [cx - 17, cy - 26]], cat.furColor, '#2d1c13', 1.5, 185);
    drawSketchPolygon(ctx, [[cx - 14, cy - 26], [cx - 8, cy - 34], [cx - 5, cy - 21]], cat.furColor, '#2d1c13', 1.5, 186);

    // Cream muzzle & closed happy eyes
    ctx.fillStyle = '#fae7cb';
    ctx.beginPath();
    ctx.ellipse(cx - 18, cy - 10, 7, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2d1c13';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx - 22, cy - 15, 3, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx - 13, cy - 15, 3, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawRightFanRack(ctx, fanRack) {
  const { x, y, count, colors } = fanRack;
  ctx.save();
  // Bamboo stand frame
  drawSketchRect(ctx, x - 62, y + 26, 124, 10, '#a67b45', '#362313', 1.6, 191);
  drawSketchRect(ctx, x - 52, y - 6, 8, 56, '#b88b4f', '#362313', 1.5, 192);
  drawSketchRect(ctx, x + 44, y - 6, 8, 56, '#b88b4f', '#362313', 1.5, 193);
  drawSketchRect(ctx, x - 56, y + 6, 112, 7, '#c2975a', '#362313', 1.4, 194);

  // Folding fans (Difference: dm-fan-count — 3 vs 2)
  const positions = [-34, 0, 34];
  for (let i = 0; i < count; i++) {
    const fx = x + positions[i];
    const fy = y + 10;
    const fanColor = colors[i % colors.length];
    ctx.save();
    ctx.translate(fx, fy);
    ctx.fillStyle = fanColor;
    ctx.strokeStyle = '#2e1d14';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 28, Math.PI * 1.15, Math.PI * 1.85);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner pale arc & ribs
    ctx.strokeStyle = 'rgba(255, 245, 224, 0.72)';
    ctx.lineWidth = 1.1;
    for (let r = 0; r < 5; r++) {
      const a = Math.PI * (1.22 + r * 0.14);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 26, Math.sin(a) * 26);
      ctx.stroke();
    }
    // Pivot pin
    ctx.fillStyle = '#f2c86b';
    ctx.beginPath();
    ctx.arc(0, 0, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawFloatingMotes(ctx, time, width, height) {
  const rng = createPrng(50511);
  ctx.save();
  for (let i = 0; i < 16; i++) {
    const bx = randRange(rng, 40, width - 40);
    const by = randRange(rng, 160, height - 60);
    const x = bx + Math.sin(time * 0.9 + i * 2.1) * 8;
    const y = by + Math.cos(time * 0.7 + i * 1.6) * 6;
    const alpha = 0.25 + 0.35 * Math.sin(time * 2.2 + i);
    ctx.fillStyle = `rgba(255, 224, 150, ${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
