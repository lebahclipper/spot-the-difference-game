// The three hand-painted scenes. Each painter draws the same picture on both
// panels; the right panel additionally applies its scene's difference set, so
// a difference is literally one branch in the painting code. Coordinates are
// panel-local (604 x 560). `t` only animates shimmer/sway, identically on
// both panels, so it can never create or hide a difference.

import {
  PANEL_W, PANEL_H, rr, circle, ellipse, skyGradient, stars, moon, cloud,
  lantern, lanternString, house, tree, pine, boat, cat, flower, bird, flag,
} from './paint.js';
import { makeRng, range, pick } from './random.js';

const LANTERN_COLORS = ['#e8543f', '#f2a03d', '#e8543f', '#f7d154', '#e8543f', '#f2a03d', '#e8543f'];

/* ------------------------------------------------------------------ */
/* Scene 1 — Lantern Harbor at dusk (7 differences, gentle)            */
/* ------------------------------------------------------------------ */

function paintHarbor(ctx, diff, seed, t) {
  const rng = makeRng(seed + ':harbor');
  skyGradient(ctx, [[0, '#232258'], [0.45, '#5a3d7a'], [0.72, '#c65d63'], [0.86, '#f2a65a'], [1, '#f7c873']]);
  stars(ctx, rng, 70, 210);
  moon(ctx, 512, 80, 32, diff.has('moon-crescent'));
  cloud(ctx, 128, 92, 1.0, 'rgba(70,52,110,0.85)');
  cloud(ctx, 352, 58, 0.75, 'rgba(88,62,122,0.8)');
  cloud(ctx, 470, 150, 0.6, 'rgba(120,74,110,0.55)');
  if (!diff.has('extra-bird')) {
    bird(ctx, 118, 66, 1, '#1d1a3d');
    bird(ctx, 166, 48, 0.8, '#1d1a3d');
  } else {
    bird(ctx, 118, 66, 1, '#1d1a3d');
    bird(ctx, 166, 48, 0.8, '#1d1a3d');
    bird(ctx, 222, 84, 0.95, '#1d1a3d');
  }

  // far hills
  ctx.fillStyle = '#3a2f63';
  ctx.beginPath();
  ctx.moveTo(0, 330);
  ctx.quadraticCurveTo(140, 262, 300, 316);
  ctx.quadraticCurveTo(450, 362, 604, 300);
  ctx.lineTo(604, 430);
  ctx.lineTo(0, 430);
  ctx.closePath();
  ctx.fill();

  // lighthouse on the rocks
  ctx.fillStyle = '#2c2450';
  ctx.beginPath();
  ctx.moveTo(492, 432);
  ctx.lineTo(604, 432);
  ctx.lineTo(604, 392);
  ctx.quadraticCurveTo(548, 372, 492, 432);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8e0cc';
  ctx.beginPath();
  ctx.moveTo(534, 396);
  ctx.lineTo(542, 300);
  ctx.lineTo(566, 300);
  ctx.lineTo(574, 396);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c94f38';
  ctx.fillRect(538, 330, 32, 20);
  ctx.fillRect(536, 364, 36, 20);
  ctx.fillStyle = '#33304f';
  ctx.fillRect(538, 282, 32, 20);
  ctx.beginPath();
  ctx.moveTo(532, 282);
  ctx.lineTo(554, 258);
  ctx.lineTo(576, 282);
  ctx.closePath();
  ctx.fill();
  if (!diff.has('lighthouse-dark')) {
    const beam = ctx.createRadialGradient(554, 292, 4, 554, 292, 90);
    beam.addColorStop(0, 'rgba(255,224,130,0.95)');
    beam.addColorStop(1, 'rgba(255,224,130,0)');
    ctx.fillStyle = beam;
    ctx.fillRect(464, 202, 180, 180);
    circle(ctx, 554, 292, 8, '#ffe082');
  } else {
    circle(ctx, 554, 292, 8, '#4a4666');
  }

  // harbour houses
  house(ctx, 28, 296, 148, 126, '#f0dfC0', '#a83e32', diff.has('window-lit') ? [0, 3, 5] : [0, 2, 3, 5], rng);
  house(ctx, 196, 310, 126, 112, '#9fc6bd', '#5d4a7a', [1, 4], rng);
  tree(ctx, 372, 428, 1.02, '#2f5d4a');
  for (let i = 0; i < 9; i++) {
    circle(ctx, 372 + range(rng, -44, 44), 428 - range(rng, 66, 138), 3.4, '#f2a03d');
  }
  pine(ctx, 462, 430, 0.9, '#274a44');
  pine(ctx, 492, 434, 0.7, '#2f5d4a');

  // string of festival lanterns across the sky
  const colors = LANTERN_COLORS.slice();
  if (diff.has('lantern-teal')) colors[2] = '#2fb3a6';
  const sway = Math.sin(t * 1.3) * 2;
  lanternString(ctx, 24, 130 + sway, 580, 114 - sway, 7, colors, 34, 16);

  // water
  const water = ctx.createLinearGradient(0, 422, 0, PANEL_H);
  water.addColorStop(0, '#7a4a72');
  water.addColorStop(0.35, '#46356e');
  water.addColorStop(1, '#262257');
  ctx.fillStyle = water;
  ctx.fillRect(0, 422, PANEL_W, PANEL_H - 422);
  for (let i = 0; i < 46; i++) {
    const x = rng() * PANEL_W;
    const y = 432 + rng() * 118;
    const w = 12 + rng() * 42;
    ctx.globalAlpha = 0.12 + rng() * 0.3;
    ctx.fillStyle = pick(rng, ['#ffd97a', '#f2a65a', '#b9c6ff']);
    const shimmer = Math.sin(t * 2 + i * 1.7) * 3;
    rr(ctx, x + shimmer, y, w, 2.6, 1.3);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // moon reflection column
  for (let i = 0; i < 12; i++) {
    ctx.globalAlpha = 0.35 - i * 0.022;
    ctx.fillStyle = '#f7e3ac';
    rr(ctx, 512 - 16 + Math.sin(t * 2.4 + i) * 5, 434 + i * 10, 32 - i, 3, 1.5);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  boat(ctx, 448, 472, 0.96, '#7a3b2e', '#f3ead2', diff.has('sail-stripe') ? '#c94f38' : null);
  lantern(ctx, 448, 392, 10, '#f2a03d');

  // dock, cat, crates
  ctx.fillStyle = '#5b4030';
  ctx.fillRect(0, 512, 300, 48);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let x = 24; x < 300; x += 36) {
    ctx.beginPath();
    ctx.moveTo(x, 512);
    ctx.lineTo(x, 560);
    ctx.stroke();
  }
  ctx.fillStyle = '#4a3325';
  ctx.fillRect(0, 512, 300, 7);
  for (const px of [36, 150, 264]) ctx.fillRect(px, 500, 10, 60);
  cat(ctx, 132, 534, 0.92, '#2b2748', diff.has('cat-collar') ? null : '#c94f38');
  // barrels
  for (const [bx, by] of [[222, 496], [254, 496]]) {
    ctx.fillStyle = '#8a5a34';
    rr(ctx, bx, by, 28, 38, 7);
    ctx.fill();
    ctx.strokeStyle = '#5b3a1e';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(bx, by + 10);
    ctx.lineTo(bx + 28, by + 10);
    ctx.moveTo(bx, by + 28);
    ctx.lineTo(bx + 28, by + 28);
    ctx.stroke();
  }
  flower(ctx, 24, 556, 0.9, '#e87a9a');
  flower(ctx, 52, 558, 0.75, '#f7d154');
  flower(ctx, 578, 556, 0.9, '#b48ce0');
  flower(ctx, 550, 558, 0.7, '#e87a9a');
}

/* ------------------------------------------------------------------ */
/* Scene 2 — The Clockwork Garden (9 differences, trickier)            */
/* ------------------------------------------------------------------ */

function butterfly(ctx, x, y, s, wing, t) {
  const flap = 0.55 + Math.abs(Math.sin(t * 6 + x)) * 0.45;
  ctx.fillStyle = wing;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(x + side * 11 * s * flap, y - 5 * s, 11 * s * flap, 7 * s, side * -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + side * 9 * s * flap, y + 5 * s, 8 * s * flap, 6 * s, side * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ellipse(ctx, x, y, 2.6 * s, 9 * s, '#33304f');
}

function topiary(ctx, x, y, balls, leaf) {
  ctx.fillStyle = '#b0613c';
  ctx.beginPath();
  ctx.moveTo(x - 20, y);
  ctx.lineTo(x + 20, y);
  ctx.lineTo(x + 15, y - 30);
  ctx.lineTo(x - 15, y - 30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a4a2c';
  ctx.fillRect(x - 21, y - 36, 42, 8);
  ctx.fillStyle = '#4a3320';
  ctx.fillRect(x - 3, y - 58, 6, 24);
  for (let i = 0; i < balls; i++) {
    circle(ctx, x, y - 76 - i * 40, 27 - i * 5, leaf);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath();
    ctx.ellipse(x - 9, y - 86 - i * 40, 13, 7, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = leaf;
  }
}

function paintGarden(ctx, diff, seed, t) {
  const rng = makeRng(seed + ':garden');
  skyGradient(ctx, [[0, '#7ec8e8'], [0.55, '#b8e4f2'], [0.8, '#e8f6da'], [1, '#fdf3d0']]);
  // sun with rays
  const sx = 84;
  const sy = 80;
  ctx.strokeStyle = '#f7b731';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const rays = diff.has('sun-rays') ? 8 : 12;
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * Math.PI * 2 + 0.2;
    ctx.beginPath();
    ctx.moveTo(sx + Math.cos(a) * 40, sy + Math.sin(a) * 40);
    ctx.lineTo(sx + Math.cos(a) * 56, sy + Math.sin(a) * 56);
    ctx.stroke();
  }
  circle(ctx, sx, sy, 34, '#ffd93d');
  circle(ctx, sx - 10, sy - 6, 4, '#e8a13a');
  circle(ctx, sx + 12, sy + 10, 3, '#e8a13a');
  cloud(ctx, 250, 74, 0.95, 'rgba(255,255,255,0.92)');
  if (!diff.has('cloud-gone')) cloud(ctx, 478, 104, 0.8, 'rgba(255,255,255,0.9)');
  cloud(ctx, 548, 52, 0.6, 'rgba(255,255,255,0.85)');
  bird(ctx, 392, 66, 0.9, '#3a5a7a');
  bird(ctx, 434, 88, 0.7, '#3a5a7a');

  // rolling lawn + path
  ctx.fillStyle = '#7fbf5a';
  ctx.beginPath();
  ctx.moveTo(0, 330);
  ctx.quadraticCurveTo(300, 282, 604, 330);
  ctx.lineTo(604, 560);
  ctx.lineTo(0, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#69a84a';
  ctx.beginPath();
  ctx.moveTo(0, 430);
  ctx.quadraticCurveTo(300, 396, 604, 430);
  ctx.lineTo(604, 560);
  ctx.lineTo(0, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8d8ae';
  ctx.beginPath();
  ctx.moveTo(272, 560);
  ctx.quadraticCurveTo(292, 470, 288, 400);
  ctx.lineTo(318, 400);
  ctx.quadraticCurveTo(316, 480, 340, 560);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(160,130,80,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(282 + i * 2, 540 - i * 32);
    ctx.lineTo(332 - i * 2, 540 - i * 32);
    ctx.stroke();
  }

  // clock tower
  ctx.fillStyle = '#c9b8a3';
  ctx.fillRect(264, 196, 76, 204);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.fillRect(326, 196, 14, 204);
  ctx.strokeStyle = 'rgba(120,95,70,0.45)';
  ctx.lineWidth = 1.6;
  for (let y = 226; y < 400; y += 30) {
    ctx.beginPath();
    ctx.moveTo(264, y);
    ctx.lineTo(340, y);
    ctx.stroke();
  }
  ctx.fillStyle = '#5d7a8a';
  ctx.beginPath();
  ctx.moveTo(252, 200);
  ctx.lineTo(302, 118);
  ctx.lineTo(352, 200);
  ctx.closePath();
  ctx.fill();
  flag(ctx, 302, 122, 0.9, diff.has('flag-color') ? '#2fb3a6' : '#e8543f');
  // clock face — hands tell a different time on the right
  circle(ctx, 302, 246, 33, '#fdf6e0');
  ctx.strokeStyle = '#5d4a2e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(302, 246, 33, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(ctx, 302 + Math.sin(a) * 26, 246 - Math.cos(a) * 26, i % 3 === 0 ? 2.8 : 1.6, '#5d4a2e');
  }
  const hourA = diff.has('clock-time') ? (7.5 / 12) * Math.PI * 2 : (4 / 12) * Math.PI * 2;
  const minA = diff.has('clock-time') ? (30 / 60) * Math.PI * 2 : 0;
  ctx.strokeStyle = '#33304f';
  ctx.lineCap = 'round';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(302, 246);
  ctx.lineTo(302 + Math.sin(hourA) * 17, 246 - Math.cos(hourA) * 17);
  ctx.stroke();
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(302, 246);
  ctx.lineTo(302 + Math.sin(minA) * 25, 246 - Math.cos(minA) * 25);
  ctx.stroke();
  circle(ctx, 302, 246, 3.6, '#c94f38');
  // tower door + window
  ctx.fillStyle = '#5b4030';
  rr(ctx, 288, 348, 28, 52, 12);
  ctx.fill();
  ctx.fillStyle = '#ffd97a';
  rr(ctx, 294, 306, 16, 22, 7);
  ctx.fill();
  ctx.strokeStyle = '#5b4030';
  ctx.lineWidth = 2.4;
  rr(ctx, 294, 306, 16, 22, 7);
  ctx.stroke();

  // trees + topiary
  tree(ctx, 96, 420, 1.25, '#4a9a52');
  tree(ctx, 512, 424, 1.15, '#3f8a4e');
  for (let i = 0; i < 12; i++) {
    circle(ctx, 96 + range(rng, -52, 52), 420 - range(rng, 78, 162), 4, '#e8543f');
    circle(ctx, 512 + range(rng, -48, 48), 424 - range(rng, 72, 148), 4, '#f2a03d');
  }
  topiary(ctx, 196, 470, diff.has('topiary-ball') ? 2 : 3, '#3f8a4e');
  topiary(ctx, 414, 470, 3, '#478f52');

  // hedge row with arch gap
  ctx.fillStyle = '#35704a';
  rr(ctx, 0, 392, 238, 44, 20);
  ctx.fill();
  rr(ctx, 368, 392, 236, 44, 20);
  ctx.fill();
  for (let i = 0; i < 26; i++) {
    const hx = rng() * PANEL_W;
    if (hx > 232 && hx < 374) continue;
    circle(ctx, hx, 396 + rng() * 34, 5 + rng() * 6, pick(rng, ['#3f8a5a', '#2f6a42', '#4a9a64']));
  }

  // fountain
  ellipse(ctx, 302, 508, 74, 20, '#9fc6d8');
  ellipse(ctx, 302, 504, 74, 20, '#cfeaf6');
  ctx.fillStyle = '#b8a888';
  ctx.fillRect(294, 462, 16, 42);
  ellipse(ctx, 302, 462, 34, 10, '#c9b8a3');
  ctx.strokeStyle = diff.has('fountain-pink') ? '#f2a0c0' : '#7ec8e8';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (const dx of [-26, -13, 0, 13, 26]) {
    ctx.beginPath();
    ctx.moveTo(302, 440);
    ctx.quadraticCurveTo(302 + dx * 1.5, 452 + Math.sin(t * 3 + dx) * 2, 302 + dx * 2.1, 500);
    ctx.stroke();
  }
  circle(ctx, 302, 436, 7, '#b8a888');

  // bench with cushion
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(52, 486, 96, 9);
  ctx.fillRect(52, 458, 96, 8);
  ctx.fillRect(56, 466, 8, 20);
  ctx.fillRect(136, 466, 8, 20);
  ctx.fillRect(58, 495, 9, 26);
  ctx.fillRect(133, 495, 9, 26);
  ctx.fillStyle = diff.has('cushion-color') ? '#2fb3a6' : '#e8543f';
  rr(ctx, 66, 472, 68, 15, 6);
  ctx.fill();

  // watering can (present only on one side)
  if (!diff.has('can-gone')) {
    ctx.fillStyle = '#5d8aa8';
    rr(ctx, 486, 502, 40, 30, 6);
    ctx.fill();
    ctx.strokeStyle = '#5d8aa8';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(486, 514);
    ctx.lineTo(462, 496);
    ctx.stroke();
    circle(ctx, 460, 494, 7, '#4a7494');
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(506, 500, 13, Math.PI, 0);
    ctx.stroke();
  }

  butterfly(ctx, 168, 300, 1.05, diff.has('butterfly-color') ? '#f2a03d' : '#8a6ae0', t);
  butterfly(ctx, 452, 268, 0.85, '#e87a9a', t + 2);

  // flower beds
  const petals = ['#e87a9a', '#f7d154', '#b48ce0', '#f28a5a', '#ffffff'];
  for (let i = 0; i < 15; i++) {
    const fx = 18 + i * 26 + range(rng, -5, 5);
    if (fx > 240 && fx < 370) continue;
    flower(ctx, fx, 556, range(rng, 0.8, 1.1), pick(rng, petals));
  }
  for (let i = 0; i < 40; i++) {
    const gx = rng() * PANEL_W;
    const gy = 446 + rng() * 106;
    ctx.strokeStyle = 'rgba(46,110,60,0.55)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + range(rng, -3, 3), gy - range(rng, 6, 13));
    ctx.stroke();
  }
}

/* ------------------------------------------------------------------ */
/* Scene 3 — Night Market (11 differences, the hard hunt)              */
/* ------------------------------------------------------------------ */

function stall(ctx, x, y, w, awningA, awningB, counter) {
  // posts
  ctx.fillStyle = '#4a3320';
  ctx.fillRect(x + 4, y - 120, 8, 168);
  ctx.fillRect(x + w - 12, y - 120, 8, 168);
  // striped awning
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? awningA : awningB;
    const ax = x - 8 + (i * (w + 16)) / 8;
    ctx.beginPath();
    ctx.moveTo(ax, y - 118);
    ctx.lineTo(ax + (w + 16) / 8, y - 118);
    ctx.lineTo(ax + (w + 16) / 8 - 6, y - 158);
    ctx.lineTo(ax + 6, y - 158);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ax + (w + 16) / 16, y - 118, (w + 16) / 16, 0, Math.PI);
    ctx.fill();
  }
  // counter
  ctx.fillStyle = counter;
  ctx.fillRect(x, y, w, 48);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(x, y, w, 7);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  for (let i = 1; i < 5; i++) ctx.fillRect(x + (i * w) / 5, y + 7, 3, 41);
}

function jar(ctx, x, y, s, body, lid) {
  ctx.fillStyle = body;
  rr(ctx, x - 11 * s, y - 30 * s, 22 * s, 30 * s, 6 * s);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  rr(ctx, x - 8 * s, y - 26 * s, 5 * s, 20 * s, 2.5 * s);
  ctx.fill();
  ctx.fillStyle = lid;
  rr(ctx, x - 12 * s, y - 37 * s, 24 * s, 8 * s, 3 * s);
  ctx.fill();
}

function fruitCrate(ctx, x, y, fruit, count) {
  ctx.fillStyle = '#8a5a34';
  ctx.fillRect(x, y, 64, 30);
  ctx.strokeStyle = '#5b3a1e';
  ctx.lineWidth = 2.4;
  ctx.strokeRect(x, y, 64, 30);
  ctx.beginPath();
  ctx.moveTo(x, y + 15);
  ctx.lineTo(x + 64, y + 15);
  ctx.stroke();
  for (let i = 0; i < count; i++) {
    const fx = x + 10 + (i % 5) * 12;
    const fy = y - 4 - Math.floor(i / 5) * 11;
    circle(ctx, fx, fy, 7, fruit);
    ctx.strokeStyle = '#3f7a4a';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(fx, fy - 6);
    ctx.quadraticCurveTo(fx + 4, fy - 11, fx + 7, fy - 9);
    ctx.stroke();
  }
}

function paintMarket(ctx, diff, seed, t) {
  const rng = makeRng(seed + ':market');
  skyGradient(ctx, [[0, '#141238'], [0.6, '#2c2158'], [1, '#4a2f63']]);
  stars(ctx, rng, 90, 260);
  moon(ctx, 74, 72, 26, false);
  cloud(ctx, 300, 60, 0.8, 'rgba(44,36,92,0.9)');
  cloud(ctx, 520, 96, 0.65, 'rgba(44,36,92,0.85)');
  if (!diff.has('shooting-star')) {
    ctx.strokeStyle = 'rgba(255,240,200,0.9)';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(438, 52);
    ctx.lineTo(478, 78);
    ctx.stroke();
    circle(ctx, 480, 79, 3, '#fff3c8');
  }

  // rooftops behind the market
  ctx.fillStyle = '#241d4a';
  ctx.fillRect(0, 236, 150, 190);
  ctx.fillRect(150, 262, 130, 164);
  ctx.fillRect(420, 244, 184, 182);
  ctx.beginPath();
  ctx.moveTo(-6, 238);
  ctx.lineTo(72, 196);
  ctx.lineTo(156, 238);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(414, 246);
  ctx.lineTo(512, 202);
  ctx.lineTo(610, 246);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 22; i++) {
    const wx = 14 + rng() * 576;
    const wy = 258 + rng() * 140;
    ctx.fillStyle = rng() > 0.4 ? 'rgba(255,205,100,0.85)' : 'rgba(90,90,140,0.6)';
    ctx.fillRect(wx, wy, 11, 15);
  }
  // one special window that goes dark
  ctx.fillStyle = diff.has('window-dark') ? '#3a3670' : '#ffd97a';
  ctx.fillRect(492, 286, 16, 22);
  ctx.strokeStyle = '#1a1640';
  ctx.lineWidth = 2;
  ctx.strokeRect(492, 286, 16, 22);

  // two strings of lights + bunting
  lanternString(ctx, 10, 150, 300, 132, 5, ['#f2a03d', '#e8543f', '#f7d154', '#e87a9a', '#f2a03d'], 30, 13);
  lanternString(ctx, 304, 132, 594, 150, 5, ['#e87a9a', '#f7d154', '#e8543f', '#f2a03d', '#e87a9a'], 30, 13);
  // bunting flags between stalls
  const bunt = ['#e8543f', '#f7d154', '#2fb3a6', '#e87a9a', '#f2a03d'];
  ctx.strokeStyle = 'rgba(10,8,30,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(196, 252);
  ctx.quadraticCurveTo(302, 292, 408, 252);
  ctx.stroke();
  for (let i = 0; i < 7; i++) {
    const bt = (i + 0.5) / 7;
    const bx = (1 - bt) * (1 - bt) * 196 + 2 * (1 - bt) * bt * 302 + bt * bt * 408;
    const by = (1 - bt) * (1 - bt) * 252 + 2 * (1 - bt) * bt * 292 + bt * bt * 252;
    ctx.fillStyle = diff.has('bunting-flag') && i === 3 ? '#8a6ae0' : bunt[i % bunt.length];
    ctx.beginPath();
    ctx.moveTo(bx - 11, by);
    ctx.lineTo(bx + 11, by);
    ctx.lineTo(bx, by + 24);
    ctx.closePath();
    ctx.fill();
  }

  // ground
  ctx.fillStyle = '#33254f';
  ctx.fillRect(0, 426, PANEL_W, 134);
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 446 + i * 18);
    ctx.lineTo(PANEL_W, 446 + i * 18);
    ctx.stroke();
  }
  for (let i = 0; i < 26; i++) {
    ellipse(ctx, rng() * PANEL_W, 436 + rng() * 116, range(rng, 12, 26), 4.5, 'rgba(255,210,130,0.07)');
  }

  // left stall — jars & preserves
  stall(ctx, 26, 428, 172, diff.has('awning-stripe') ? '#2fb3a6' : '#c94f38', '#f3ead2', '#6a4630');
  jar(ctx, 58, 428, 1, '#e87a3a', '#8a2f24');
  jar(ctx, 92, 428, 1.15, '#c94f6a', '#5d2a4a');
  jar(ctx, 128, 428, 1, '#f2b13d', '#8a5a1e');
  if (!diff.has('jar-missing')) jar(ctx, 162, 428, 0.9, '#7ab648', '#3f6a2e');
  // hanging sign with a star / moon symbol
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(112, 316);
  ctx.lineTo(112, 332);
  ctx.stroke();
  ctx.fillStyle = '#f3ead2';
  rr(ctx, 84, 332, 56, 40, 6);
  ctx.fill();
  ctx.strokeStyle = '#8a5a34';
  ctx.lineWidth = 3;
  rr(ctx, 84, 332, 56, 40, 6);
  ctx.stroke();
  if (diff.has('sign-symbol')) {
    circle(ctx, 112, 352, 11, '#5d4a7a');
    circle(ctx, 118, 348, 9, '#f3ead2');
  } else {
    ctx.fillStyle = '#e8a13a';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? 13 : 5.6;
      const px = 112 + Math.cos(a) * rad;
      const py = 352 + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  // middle noodle cart with steam
  ctx.fillStyle = '#7a3b2e';
  rr(ctx, 232, 412, 140, 64, 8);
  ctx.fill();
  ctx.fillStyle = '#f3ead2';
  ctx.fillRect(232, 412, 140, 10);
  circle(ctx, 262, 486, 15, '#2c2118');
  circle(ctx, 262, 486, 6, '#8a7a5f');
  circle(ctx, 342, 486, 15, '#2c2118');
  circle(ctx, 342, 486, 6, '#8a7a5f');
  // big pot
  ctx.fillStyle = '#9aa4b0';
  rr(ctx, 262, 378, 80, 36, 8);
  ctx.fill();
  ellipse(ctx, 302, 378, 40, 9, '#c8d2dc');
  ellipse(ctx, 302, 378, 32, 6.5, '#f2c063');
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  const wisps = diff.has('steam-wisp') ? 2 : 3;
  for (let i = 0; i < wisps; i++) {
    const wx = 282 + i * 20;
    const sway = Math.sin(t * 2.2 + i * 2) * 4;
    ctx.beginPath();
    ctx.moveTo(wx, 366);
    ctx.quadraticCurveTo(wx + sway, 346, wx - sway, 330);
    ctx.quadraticCurveTo(wx + sway, 318, wx, 306);
    ctx.stroke();
  }
  lantern(ctx, 238, 352, 13, '#e8543f');
  lantern(ctx, 366, 352, 13, '#f7d154');
  // bowls on the cart
  for (const bx of [248, 330]) {
    ctx.fillStyle = '#f3ead2';
    ctx.beginPath();
    ctx.arc(bx, 404, 13, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c94f38';
    ctx.fillRect(bx - 13, 400, 26, 4);
  }

  // right stall — fruit
  stall(ctx, 406, 428, 172, '#2f7a6a', '#f3ead2', '#5d4030');
  fruitCrate(ctx, 420, 398, diff.has('fruit-color') ? '#b48ce0' : '#e8543f', 9);
  fruitCrate(ctx, 498, 398, '#f2a03d', 8);
  fruitCrate(ctx, 458, 452, '#7ab648', 7);
  // scale on the counter
  ctx.strokeStyle = '#c8d2dc';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(552, 428);
  ctx.lineTo(552, 392);
  ctx.moveTo(528, 396);
  ctx.lineTo(576, 396);
  ctx.stroke();
  for (const px of [528, 576]) {
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(px, 396);
    ctx.lineTo(px - 9, 412);
    ctx.moveTo(px, 396);
    ctx.lineTo(px + 9, 412);
    ctx.stroke();
    ctx.fillStyle = '#9aa4b0';
    ctx.beginPath();
    ctx.arc(px, 412, 11, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
  }
  if (!diff.has('scale-weight')) circle(ctx, 528, 406, 6, '#e8b64c');

  // bicycle leaning at the left
  const bikeX = 66;
  const bikeY = 528;
  ctx.strokeStyle = '#d8dee8';
  ctx.lineWidth = 3.4;
  for (const wx of [bikeX - 34, bikeX + 38]) {
    ctx.beginPath();
    ctx.arc(wx, bikeY, 21, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(wx - Math.cos(a) * 20, bikeY - Math.sin(a) * 20);
      ctx.lineTo(wx + Math.cos(a) * 20, bikeY + Math.sin(a) * 20);
      ctx.stroke();
    }
    ctx.lineWidth = 3.4;
  }
  ctx.strokeStyle = diff.has('bike-color') ? '#2fb3a6' : '#e8543f';
  ctx.lineWidth = 4.4;
  ctx.beginPath();
  ctx.moveTo(bikeX - 34, bikeY);
  ctx.lineTo(bikeX - 6, bikeY - 34);
  ctx.lineTo(bikeX + 30, bikeY - 30);
  ctx.lineTo(bikeX + 38, bikeY);
  ctx.moveTo(bikeX - 6, bikeY - 34);
  ctx.lineTo(bikeX + 2, bikeY);
  ctx.lineTo(bikeX + 30, bikeY - 30);
  ctx.stroke();
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(bikeX - 14, bikeY - 40);
  ctx.lineTo(bikeX + 2, bikeY - 40);
  ctx.moveTo(bikeX + 30, bikeY - 30);
  ctx.lineTo(bikeX + 36, bikeY - 44);
  ctx.stroke();
  // basket with baguettes
  ctx.fillStyle = '#b07a42';
  ctx.beginPath();
  ctx.moveTo(bikeX + 30, bikeY - 38);
  ctx.lineTo(bikeX + 56, bikeY - 38);
  ctx.lineTo(bikeX + 50, bikeY - 16);
  ctx.lineTo(bikeX + 34, bikeY - 16);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#e8c88a';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bikeX + 38, bikeY - 38);
  ctx.lineTo(bikeX + 34, bikeY - 58);
  ctx.moveTo(bikeX + 48, bikeY - 38);
  ctx.lineTo(bikeX + 50, bikeY - 60);
  ctx.stroke();

  // market cat — sits by the cart, or by the fruit on the right panel
  if (diff.has('cat-moved')) cat(ctx, 540, 548, 0.9, '#e8e0cc', '#2fb3a6');
  else cat(ctx, 206, 548, 0.9, '#e8e0cc', '#2fb3a6');

  // paper lanterns on the ground
  lantern(ctx, 168, 522, 15, '#f2a03d');
  lantern(ctx, 428, 530, 13, '#e87a9a');
}

/* ------------------------------------------------------------------ */

export const SCENES = [
  {
    id: 'harbor',
    name: 'Lantern Harbor',
    tagline: 'Dusk over the water — a gentle first hunt.',
    time: 150,
    hints: 3,
    paint: paintHarbor,
    differences: [
      { id: 'moon-crescent', x: 512, y: 80, r: 42, label: 'The moon turned crescent' },
      { id: 'extra-bird', x: 222, y: 84, r: 34, label: 'An extra bird joined the flock' },
      { id: 'lantern-teal', x: 224, y: 176, r: 34, label: 'One lantern glows teal' },
      { id: 'window-lit', x: 113, y: 331, r: 32, label: 'A harbour window went dark' },
      { id: 'lighthouse-dark', x: 554, y: 292, r: 38, label: 'The lighthouse lamp is out' },
      { id: 'sail-stripe', x: 466, y: 414, r: 40, label: 'Stripes appeared on the sail' },
      { id: 'cat-collar', x: 132, y: 500, r: 36, label: 'The dock cat lost its collar' },
    ],
  },
  {
    id: 'garden',
    name: 'The Clockwork Garden',
    tagline: 'Sunshine, topiary and a tower that keeps odd time.',
    time: 180,
    hints: 3,
    paint: paintGarden,
    differences: [
      { id: 'sun-rays', x: 84, y: 80, r: 62, label: 'The sun lost four rays' },
      { id: 'cloud-gone', x: 478, y: 104, r: 52, label: 'A cloud drifted away' },
      { id: 'flag-color', x: 316, y: 94, r: 34, label: 'The tower flag changed colour' },
      { id: 'clock-time', x: 302, y: 246, r: 42, label: 'The clock tells a different time' },
      { id: 'butterfly-color', x: 168, y: 300, r: 34, label: 'A butterfly changed its wings' },
      { id: 'topiary-ball', x: 196, y: 330, r: 40, label: 'A topiary ball is missing' },
      { id: 'fountain-pink', x: 302, y: 472, r: 46, label: 'The fountain runs pink' },
      { id: 'cushion-color', x: 100, y: 480, r: 42, label: 'The bench cushion changed colour' },
      { id: 'can-gone', x: 490, y: 508, r: 42, label: 'The watering can vanished' },
    ],
  },
  {
    id: 'market',
    name: 'Night Market',
    tagline: 'Steam, jars and eleven secrets after dark.',
    time: 210,
    hints: 2,
    paint: paintMarket,
    differences: [
      { id: 'shooting-star', x: 460, y: 66, r: 40, label: 'The shooting star is gone' },
      { id: 'bunting-flag', x: 302, y: 284, r: 34, label: 'One bunting flag turned violet' },
      { id: 'window-dark', x: 500, y: 297, r: 32, label: 'An upstairs window went dark' },
      { id: 'awning-stripe', x: 112, y: 282, r: 48, label: 'The left awning changed stripes' },
      { id: 'sign-symbol', x: 112, y: 352, r: 38, label: 'The shop sign swapped its symbol' },
      { id: 'jar-missing', x: 162, y: 410, r: 34, label: 'A preserve jar is missing' },
      { id: 'steam-wisp', x: 322, y: 336, r: 40, label: 'One wisp of steam is missing' },
      { id: 'fruit-color', x: 452, y: 390, r: 42, label: 'The apples turned violet' },
      { id: 'scale-weight', x: 528, y: 406, r: 32, label: 'The brass scale weight is gone' },
      { id: 'bike-color', x: 66, y: 500, r: 52, label: 'The bicycle changed colour' },
      { id: 'cat-moved', x: 206, y: 514, r: 44, alt: { x: 540, y: 514 }, label: 'The market cat moved house' },
    ],
  },
];
