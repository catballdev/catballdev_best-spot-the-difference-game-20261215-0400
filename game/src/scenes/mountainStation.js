/**
 * Stage 3 Renderer: Mountain Station
 * Draws an alpine dawn timber railway station with snow peaks, semaphore & steam express.
 */
import { createPrng, randRange } from '../prng.js';
import {
  drawSketchPolygon,
  drawSketchRect,
  drawVignetteAndPaper,
  drawWarmGlow,
  drawWatercolorCloud,
} from '../sketch.js';

export function renderMountainStation(ctx, scene, time, width, height) {
  // 1. Alpine dawn sky
  const sky = ctx.createLinearGradient(0, 0, 0, 260);
  sky.addColorStop(0, '#2a3f5c');
  sky.addColorStop(0.45, '#5f7692');
  sky.addColorStop(0.8, '#c78c6d');
  sky.addColorStop(1, '#f3ca94');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, 265);

  drawWatercolorCloud(ctx, 130, 74, 1.05, 'rgba(255, 224, 192, 0.52)', 'rgba(255, 245, 226, 0.35)');
  drawWatercolorCloud(ctx, 438, 66, 0.96, 'rgba(246, 206, 176, 0.45)', 'rgba(255, 240, 218, 0.3)');

  // 2. Snow-capped alpine peaks
  drawAlpinePeaks(ctx, width);

  // 3. Ridge pine forest (Difference: ms-pine-missing)
  drawAlpinePines(ctx, scene.extraPine);

  // 4. Railway ballast & tracks
  drawRailwayTracks(ctx, width, height);

  // 5. Timber station platform
  drawPlatform(ctx);

  // 6. Right railway semaphore signal positioned behind the train (Difference: ms-signal-light)
  drawSemaphoreSignal(ctx, scene.signal);

  // 7. Steam locomotive & passenger coach (Differences: ms-chimney-puff, ms-train-window)
  drawSteamExpress(ctx, scene.steamPuffs, scene.trainWindows, time);

  // 8. Timber depot building, station clock & hanging lanterns (Differences: ms-clock-hands, ms-lantern-drop)
  drawStationDepot(ctx, scene.clock, scene.platformLantern, time);

  // 9. Platform bench & leather suitcase (Difference: ms-suitcase-tag)
  drawBenchAndSuitcase(ctx, scene.suitcase);

  // 10. Crisp alpine paper grain & vignette
  drawVignetteAndPaper(ctx, width, height, 0.2);
}

function drawAlpinePeaks(ctx, width) {
  ctx.save();
  // Distant left peak
  drawSketchPolygon(ctx, [[-10, 268], [108, 108], [242, 268]], '#52657c', '#2b3847', 1.6, 301);
  drawSketchPolygon(ctx, [[108, 108], [154, 166], [122, 162], [104, 174], [84, 158]], '#f6ece0', '#697c91', 1.1, 302);

  // Central tall summit
  drawSketchPolygon(ctx, [[170, 268], [346, 86], [516, 268]], '#46586e', '#263240', 1.7, 303);
  drawSketchPolygon(ctx, [[346, 86], [404, 148], [362, 144], [340, 162], [308, 140]], '#faf0e4', '#5c6f85', 1.1, 304);

  // Far right peak
  drawSketchPolygon(ctx, [[414, 268], [534, 118], [width + 16, 268]], '#56697e', '#2a3745', 1.6, 305);
  drawSketchPolygon(ctx, [[534, 118], [574, 166], [542, 160], [520, 172], [502, 158]], '#f5eadb', '#6d7f92', 1.1, 306);

  // Lower forested slope
  ctx.fillStyle = '#3b5349';
  ctx.beginPath();
  ctx.moveTo(0, 290);
  ctx.lineTo(0, 240);
  ctx.quadraticCurveTo(210, 218, 390, 242);
  ctx.quadraticCurveTo(505, 224, width, 246);
  ctx.lineTo(width, 290);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawPineTree(ctx, x, y, scale, seed) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Trunk
  drawSketchRect(ctx, -4, 18, 8, 22, '#5a3c29', '#281a12', 1.2, seed);
  // 3 layered foliage tiers
  drawSketchPolygon(ctx, [[0, -40], [22, -6], [-22, -6]], '#2b5944', '#163024', 1.5, seed + 1);
  drawSketchPolygon(ctx, [[0, -24], [26, 10], [-26, 10]], '#244e3b', '#163024', 1.5, seed + 2);
  drawSketchPolygon(ctx, [[0, -8], [30, 24], [-30, 24]], '#1e4433', '#13291f', 1.5, seed + 3);
  ctx.restore();
}

function drawAlpinePines(ctx, extraPine) {
  drawPineTree(ctx, 276, 212, 0.78, 310);
  if (extraPine.visible) {
    drawPineTree(ctx, extraPine.x, extraPine.y, extraPine.scale, 315);
  }
  drawPineTree(ctx, 466, 210, 0.86, 320);
  drawPineTree(ctx, 562, 222, 0.92, 325);
}

function drawRailwayTracks(ctx, width, height) {
  ctx.save();
  // Gravel bed
  const gravel = ctx.createLinearGradient(0, 390, 0, height);
  gravel.addColorStop(0, '#6a6058');
  gravel.addColorStop(1, '#4b433d');
  ctx.fillStyle = gravel;
  ctx.fillRect(0, 390, width, height - 390);

  // Wooden sleepers
  for (let sx = 280; sx < width; sx += 26) {
    drawSketchPolygon(
      ctx,
      [[sx, 412], [sx + 13, 412], [sx - 8, 456], [sx - 21, 456]],
      '#5b4230',
      '#281b12',
      1.3,
      330 + sx
    );
  }

  // Steel rails
  ctx.strokeStyle = '#cfd5db';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(270, 418); ctx.lineTo(width, 418);
  ctx.moveTo(256, 444); ctx.lineTo(width, 444);
  ctx.stroke();

  // Foreground gravel stones
  const rng = createPrng(319827);
  for (let i = 0; i < 48; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(195, 184, 170, 0.35)' : 'rgba(42, 34, 28, 0.35)';
    ctx.beginPath();
    ctx.arc(randRange(rng, 250, width - 10), randRange(rng, 458, height - 10), randRange(rng, 1.5, 3.2), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawPlatform(ctx) {
  ctx.save();
  // Elevated concrete & stone platform on left-to-center
  drawSketchPolygon(
    ctx,
    [[0, 376], [308, 376], [268, 540], [0, 540]],
    '#cfc2ad',
    '#41372c',
    2,
    340
  );
  // Safety yellow line along platform edge
  ctx.strokeStyle = '#e4ae42';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(290, 382);
  ctx.lineTo(252, 540);
  ctx.stroke();

  // Platform vertical curb
  drawSketchPolygon(
    ctx,
    [[308, 376], [316, 386], [278, 540], [268, 540]],
    '#877c6e',
    '#342c24',
    1.6,
    341
  );
  ctx.restore();
}

function drawSteamExpress(ctx, steamPuffs, trainWindows, time) {
  ctx.save();
  // Billowing steam puffs (Difference: ms-chimney-puff — 3 vs 2 puffs)
  const drift = Math.sin(time * 1.6) * 3;
  const puffSpecs = [
    [354, 258, 13],
    [372 + drift * 0.4, 236, 18],
    [400 + drift * 0.7, 218, 22],
  ];
  for (let i = 0; i < steamPuffs.count; i++) {
    const [px, py, pr] = puffSpecs[i];
    ctx.fillStyle = 'rgba(248, 244, 236, 0.9)';
    ctx.strokeStyle = 'rgba(116, 126, 138, 0.48)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Locomotive boiler & smokestack
  drawSketchRect(ctx, 342, 272, 20, 42, '#3a4147', '#1c2024', 1.8, 350);
  drawSketchRect(ctx, 338, 266, 28, 8, '#c78c44', '#2c1e12', 1.5, 351);
  drawSketchRect(ctx, 326, 304, 88, 76, '#2f594c', '#182b25', 2, 352);
  // Brass boiler band & headlamp
  drawSketchRect(ctx, 352, 304, 8, 76, '#d8a24a', '#2b1e10', 1.2, 353);
  drawWarmGlow(ctx, 326, 328, 32, 'rgba(255, 225, 132, 0.55)');
  ctx.fillStyle = '#fde69e';
  ctx.strokeStyle = '#332417';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(326, 328, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Passenger coach body
  drawSketchRect(ctx, 404, 288, 192, 94, '#2f5d4f', '#172e27', 2, 354);
  drawSketchRect(ctx, 398, 280, 202, 12, '#4a342c', '#211612', 1.8, 355);
  // Roof brass ventilators
  for (const vx of [432, 482, 544]) {
    drawSketchRect(ctx, vx, 273, 14, 7, '#6d4e3d', '#241812', 1.3, 356 + vx);
  }
  // Cowcatcher at front of locomotive
  drawSketchPolygon(ctx, [[326, 380], [312, 402], [328, 402]], '#3a3431', '#181412', 1.5, 359);
  // Gold waist stripe
  ctx.fillStyle = '#dfb055';
  ctx.fillRect(406, 354, 188, 6);

  // Three passenger windows (Difference: ms-train-window — middle lit vs dark)
  const winXs = [416, 454, 492, 536];
  for (let i = 0; i < winXs.length; i++) {
    const wx = winXs[i];
    const isMiddle = i === 1;
    const isLit = isMiddle ? trainWindows.middleLit : true;
    const color = isLit ? trainWindows.litColor : trainWindows.darkColor;
    drawSketchRect(ctx, wx, 308, 30, 38, color, '#201914', 1.8, 360 + i);
    if (isLit) {
      drawWarmGlow(ctx, wx + 15, 327, 26, 'rgba(255, 214, 118, 0.25)');
    } else {
      // Dark window diagonal reflection
      ctx.strokeStyle = 'rgba(176, 198, 216, 0.35)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(wx + 6, 316); ctx.lineTo(wx + 22, 332);
      ctx.stroke();
    }
  }

  // Chassis & wheels
  drawSketchRect(ctx, 322, 378, 274, 18, '#2d2927', '#141210', 1.8, 366);
  for (const wx of [346, 382, 434, 480, 542]) {
    ctx.fillStyle = '#b44835';
    ctx.strokeStyle = '#1f1613';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(wx, 404, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e5b75a';
    ctx.beginPath();
    ctx.arc(wx, 404, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawStationDepot(ctx, clock, platformLantern, time) {
  ctx.save();
  // Main timber depot wall
  drawSketchRect(ctx, 18, 218, 232, 164, '#d9c29e', '#36271c', 2, 370);
  // Half-timber vertical beams
  for (const bx of [24, 108, 178, 240]) {
    drawSketchRect(ctx, bx, 218, 8, 164, '#6d4730', '#2b1b12', 1.2, 371 + bx);
  }

  // Steep pitched alpine depot roof
  drawSketchPolygon(
    ctx,
    [[4, 224], [134, 152], [286, 224]],
    '#9a4738',
    '#2f1915',
    2.2,
    375
  );
  // Platform canopy awning overhang
  drawSketchPolygon(
    ctx,
    [[14, 266], [286, 266], [298, 282], [8, 282]],
    '#7c392d',
    '#2c1713',
    1.8,
    376
  );

  // Station nameboard: PINE PASS
  drawSketchRect(ctx, 40, 286, 134, 28, '#255243', '#f2dfba', 2, 377);
  ctx.fillStyle = '#f8ecd4';
  ctx.font = 'bold 13px "Liberation Serif", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PINE PASS', 107, 300);

  // Warm ticket window & door
  drawSketchRect(ctx, 44, 326, 56, 46, '#f6d280', '#332218', 1.6, 378);
  drawWarmGlow(ctx, 72, 349, 40, 'rgba(255, 212, 118, 0.34)');
  drawSketchRect(ctx, 190, 312, 42, 70, '#784e34', '#2c1c12', 1.7, 379);

  // Round Station Clock (Difference: ms-clock-hands)
  drawStationClock(ctx, clock);

  // Two hanging platform lanterns: left fixed amber, right data-driven (Difference: ms-lantern-drop)
  drawIronPlatformLantern(ctx, 198, 294, '#f6c563', 'rgba(255,204,104,0.45)', false, time);
  drawIronPlatformLantern(
    ctx,
    platformLantern.x,
    platformLantern.y,
    platformLantern.glassColor,
    platformLantern.glow,
    platformLantern.tagVisible,
    time + 0.7
  );
  ctx.restore();
}

function drawStationClock(ctx, clock) {
  const { x, y, hourAngle, minuteAngle } = clock;
  ctx.save();
  // Brass rim & ivory dial
  ctx.fillStyle = '#b98744';
  ctx.strokeStyle = '#2e1f14';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, 25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fcf4e3';
  ctx.beginPath();
  ctx.arc(x, y, 20, 0, Math.PI * 2);
  ctx.fill();

  // 12 hour ticks
  ctx.strokeStyle = '#3c2b20';
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    const r0 = i % 3 === 0 ? 13 : 15.5;
    ctx.lineWidth = i % 3 === 0 ? 2 : 1.1;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0);
    ctx.lineTo(x + Math.cos(a) * 18.5, y + Math.sin(a) * 18.5);
    ctx.stroke();
  }

  // Hour hand
  ctx.strokeStyle = '#221813';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(hourAngle) * 11, y + Math.sin(hourAngle) * 11);
  ctx.stroke();

  // Minute hand
  ctx.strokeStyle = '#b53d2a';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(minuteAngle) * 16, y + Math.sin(minuteAngle) * 16);
  ctx.stroke();

  ctx.fillStyle = '#221813';
  ctx.beginPath();
  ctx.arc(x, y, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawIronPlatformLantern(ctx, x, y, glassColor, glowColor, tagVisible, time) {
  const sway = Math.sin(time * 1.5) * 0.035;
  ctx.save();
  ctx.translate(x, y - 12);
  ctx.rotate(sway);
  drawWarmGlow(ctx, 0, 14, 34, glowColor);

  // Iron rod
  ctx.strokeStyle = '#2a221f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(0, 2);
  ctx.stroke();

  // Lantern hood
  drawSketchPolygon(ctx, [[-12, 5], [0, -3], [12, 5]], '#2f2926', '#161311', 1.4, 385);
  // Colored glass body
  drawSketchPolygon(ctx, [[-9, 5], [9, 5], [6, 22], [-6, 22]], glassColor, '#281f1a', 1.5, 386);
  drawSketchRect(ctx, -7, 22, 14, 4, '#2f2926', '#161311', 1.2, 387);

  if (tagVisible) {
    // Hanging brass inspection tag beneath lantern
    ctx.strokeStyle = '#332419';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, 26);
    ctx.lineTo(0, 34);
    ctx.stroke();
    drawSketchRect(ctx, -6, 33, 12, 14, '#e6b852', '#3a2614', 1.3, 388);
  }
  ctx.restore();
}

function drawBenchAndSuitcase(ctx, suitcase) {
  ctx.save();
  // Wooden waiting bench
  drawSketchRect(ctx, 26, 398, 122, 10, '#8d5d3d', '#2b1b11', 1.6, 390);
  drawSketchRect(ctx, 26, 412, 122, 10, '#8d5d3d', '#2b1b11', 1.6, 391);
  drawSketchRect(ctx, 22, 428, 130, 12, '#a36f49', '#2b1b11', 1.7, 392);
  drawSketchRect(ctx, 32, 440, 10, 28, '#3b3330', '#1c1816', 1.4, 393);
  drawSketchRect(ctx, 132, 440, 10, 28, '#3b3330', '#1c1816', 1.4, 394);

  // Vintage leather suitcase (Difference: ms-suitcase-tag)
  ctx.save();
  ctx.translate(suitcase.x, suitcase.y);
  ctx.rotate(suitcase.tilt);

  // Handle
  ctx.strokeStyle = '#4a2a19';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, -18, 11, Math.PI, 0);
  ctx.stroke();

  // Leather case body
  drawSketchRect(ctx, -28, -18, 56, 40, '#8f5232', '#2c180e', 2, 395);
  // Leather straps
  drawSketchRect(ctx, -18, -18, 7, 40, '#5e331e', '#2c180e', 1.2, 396);
  drawSketchRect(ctx, 11, -18, 7, 40, '#5e331e', '#2c180e', 1.2, 397);
  // Brass/red clasps
  drawSketchRect(ctx, -19, -4, 9, 8, suitcase.claspColor, '#2c180e', 1.2, 398);
  drawSketchRect(ctx, 10, -4, 9, 8, suitcase.claspColor, '#2c180e', 1.2, 399);

  // Colorful travel sticker/tag
  ctx.fillStyle = suitcase.tagColor;
  ctx.strokeStyle = '#fff3de';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(-8, -6, 17, 20, 3);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}

function drawSemaphoreSignal(ctx, signal) {
  const { x, y, lightColor, armAngle } = signal;
  ctx.save();
  // Tall iron lattice pole
  drawSketchRect(ctx, x - 5, y - 34, 10, 198, '#3d454c', '#1c2024', 1.6, 401);
  drawSketchRect(ctx, x - 11, y - 40, 22, 8, '#2d343a', '#15181b', 1.4, 402);

  // Pivoting semaphore blade
  ctx.save();
  ctx.translate(x, y - 16);
  ctx.rotate(armAngle);
  drawSketchPolygon(
    ctx,
    [[-56, -7], [4, -5], [4, 5], [-56, 7]],
    '#d94f3c',
    '#2b1714',
    1.6,
    403
  );
  // White stripe on blade
  ctx.fillStyle = '#faf2e4';
  ctx.fillRect(-44, -6, 10, 12);
  ctx.restore();

  // Signal lamp housing & colored lens (Difference: ms-signal-light)
  drawWarmGlow(ctx, x, y + 6, 32, lightColor === '#37c98f' ? 'rgba(55, 201, 143, 0.45)' : 'rgba(226, 74, 59, 0.5)');
  ctx.fillStyle = '#252a2f';
  ctx.strokeStyle = '#111417';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(x, y + 6, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = lightColor;
  ctx.beginPath();
  ctx.arc(x, y + 6, 8.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.beginPath();
  ctx.arc(x - 2.5, y + 3.5, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
