// Procedural painting primitives shared by every scene. Everything is drawn
// with canvas paths at paint time — no image files, no network, and the same
// seed always produces the same picture on both panels.

export const PANEL_W = 604;
export const PANEL_H = 560;

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function skyGradient(ctx, stops, h = PANEL_H) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}

export function stars(ctx, rng, count, maxY, color = '#ffeec2') {
  for (let i = 0; i < count; i++) {
    const x = rng() * PANEL_W;
    const y = rng() * maxY;
    const r = 0.8 + rng() * 1.7;
    ctx.globalAlpha = 0.35 + rng() * 0.65;
    circle(ctx, x, y, r, color);
    if (rng() > 0.82) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x - r * 3, y);
      ctx.lineTo(x + r * 3, y);
      ctx.moveTo(x, y - r * 3);
      ctx.lineTo(x, y + r * 3);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}

export function moon(ctx, x, y, r, crescent = false) {
  const glow = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 3.2);
  glow.addColorStop(0, 'rgba(255,236,180,0.55)');
  glow.addColorStop(1, 'rgba(255,236,180,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - r * 3.2, y - r * 3.2, r * 6.4, r * 6.4);
  circle(ctx, x, y, r, '#f7e3ac');
  circle(ctx, x - r * 0.35, y - r * 0.2, r * 0.16, '#ecd49a');
  circle(ctx, x + r * 0.3, y + r * 0.35, r * 0.12, '#ecd49a');
  circle(ctx, x + r * 0.45, y - r * 0.45, r * 0.09, '#ecd49a');
  if (crescent) circle(ctx, x + r * 0.55, y - r * 0.3, r * 0.85, 'rgba(38,34,84,0.92)');
}

export function cloud(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  for (const [dx, dy, r] of [[0, 0, 26], [30, -8, 20], [-32, -4, 18], [58, 2, 15], [-58, 4, 13]]) {
    ctx.beginPath();
    ctx.ellipse(x + dx * s, y + dy * s, r * 1.5 * s, r * 0.62 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** A paper lantern with ribs, tassel and a warm halo. The game's signature. */
export function lantern(ctx, x, y, r, body, rib = 'rgba(90,30,20,0.35)') {
  const glow = ctx.createRadialGradient(x, y, r * 0.3, x, y, r * 2.6);
  glow.addColorStop(0, 'rgba(255,190,90,0.5)');
  glow.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - r * 2.6, y - r * 2.6, r * 5.2, r * 5.2);
  ellipse(ctx, x, y, r, r * 0.86, body);
  ctx.strokeStyle = rib;
  ctx.lineWidth = 1.4;
  for (const f of [-0.66, -0.33, 0, 0.33, 0.66]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(2, r * Math.sqrt(1 - f * f) * 0.98), r * 0.86, 0, 0, Math.PI * 2);
    ctx.save();
    ctx.clip();
    ctx.beginPath();
    ctx.moveTo(x + f * r, y - r);
    ctx.quadraticCurveTo(x + f * r * 1.25, y, x + f * r, y + r);
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = '#5b3a1e';
  ctx.fillRect(x - r * 0.34, y - r * 0.98, r * 0.68, r * 0.18);
  ctx.fillRect(x - r * 0.34, y + r * 0.8, r * 0.68, r * 0.18);
  ctx.strokeStyle = '#c94f38';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y + r * 0.98);
  ctx.lineTo(x, y + r * 1.45);
  ctx.stroke();
  circle(ctx, x, y + r * 1.5, r * 0.14, '#e8b64c');
}

/** A string of lanterns sagging between two points. Returns lantern centres. */
export function lanternString(ctx, x1, y1, x2, y2, count, colors, sag = 42, r = 15) {
  const centres = [];
  ctx.strokeStyle = 'rgba(20,16,40,0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag * 2, x2, y2);
  ctx.stroke();
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag * 2) + t * t * y2;
    ctx.strokeStyle = 'rgba(20,16,40,0.8)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y + 10);
    ctx.stroke();
    lantern(ctx, x, y + 10 + r * 0.9, r, colors[i % colors.length]);
    centres.push({ x, y: y + 10 + r * 0.9 });
  }
  return centres;
}

export function house(ctx, x, y, w, h, wall, roof, litWindows, seedRng) {
  ctx.fillStyle = wall;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(x + w - 10, y, 10, h);
  // roof
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(x - 12, y + 4);
  ctx.lineTo(x + w / 2, y - h * 0.42);
  ctx.lineTo(x + w + 12, y + 4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i++) {
    const t = i / 4;
    ctx.beginPath();
    ctx.moveTo(x - 12 + (w / 2 + 12) * t, y + 4 - h * 0.42 * t);
    ctx.lineTo(x + w + 12 - (w / 2 + 12) * t, y + 4 - h * 0.42 * t);
    ctx.stroke();
  }
  // door + windows
  ctx.fillStyle = '#4a2f1d';
  rr(ctx, x + w / 2 - 13, y + h - 52, 26, 52, 10);
  ctx.fill();
  circle(ctx, x + w / 2 + 7, y + h - 26, 3, '#e8b64c');
  const cols = Math.max(2, Math.round(w / 52));
  for (let c = 0; c < cols; c++) {
    for (let rI = 0; rI < 2; rI++) {
      const wx = x + 14 + c * ((w - 44) / Math.max(1, cols - 1 || 1));
      const wy = y + 18 + rI * (h * 0.34);
      if (rI === 1 && Math.abs(wx + 9 - (x + w / 2)) < 26) continue;
      const lit = litWindows.includes(c * 2 + rI);
      ctx.fillStyle = lit ? '#ffd97a' : '#2c3550';
      rr(ctx, wx, wy, 20, 26, 3);
      ctx.fill();
      ctx.strokeStyle = '#3a2a1c';
      ctx.lineWidth = 2.4;
      rr(ctx, wx, wy, 20, 26, 3);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(wx + 10, wy);
      ctx.lineTo(wx + 10, wy + 26);
      ctx.moveTo(wx, wy + 13);
      ctx.lineTo(wx + 20, wy + 13);
      ctx.stroke();
      if (lit) {
        ctx.fillStyle = 'rgba(255,205,100,0.20)';
        ctx.fillRect(wx - 6, wy - 6, 32, 38);
      }
    }
  }
  void seedRng;
}

export function tree(ctx, x, y, s, leaf, trunk = '#4a3320') {
  ctx.fillStyle = trunk;
  ctx.beginPath();
  ctx.moveTo(x - 7 * s, y);
  ctx.quadraticCurveTo(x - 3 * s, y - 46 * s, x - 16 * s, y - 74 * s);
  ctx.lineTo(x - 8 * s, y - 78 * s);
  ctx.quadraticCurveTo(x, y - 58 * s, x + 10 * s, y - 80 * s);
  ctx.lineTo(x + 17 * s, y - 74 * s);
  ctx.quadraticCurveTo(x + 4 * s, y - 44 * s, x + 7 * s, y);
  ctx.closePath();
  ctx.fill();
  for (const [dx, dy, r] of [[0, -104, 40], [-36, -82, 28], [36, -84, 30], [-14, -126, 26], [20, -124, 24]]) {
    circle(ctx, x + dx * s, y + dy * s, r * s, leaf);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.beginPath();
  ctx.ellipse(x - 14 * s, y - 118 * s, 30 * s, 16 * s, -0.5, 0, Math.PI * 2);
  ctx.fill();
}

export function pine(ctx, x, y, s, leaf) {
  ctx.fillStyle = '#3d2a18';
  ctx.fillRect(x - 4 * s, y - 18 * s, 8 * s, 18 * s);
  ctx.fillStyle = leaf;
  for (let i = 0; i < 3; i++) {
    const w = (44 - i * 11) * s;
    const top = y - (58 + i * 34) * s;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, top + 40 * s);
    ctx.lineTo(x, top);
    ctx.lineTo(x + w / 2, top + 40 * s);
    ctx.closePath();
    ctx.fill();
  }
}

export function boat(ctx, x, y, s, hull, sail, stripe = null) {
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(x - 62 * s, y);
  ctx.lineTo(x + 62 * s, y);
  ctx.lineTo(x + 42 * s, y + 24 * s);
  ctx.lineTo(x - 42 * s, y + 24 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(x - 62 * s, y, 124 * s, 5 * s);
  ctx.strokeStyle = '#3a2a1c';
  ctx.lineWidth = 4 * s;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - 96 * s);
  ctx.stroke();
  ctx.fillStyle = sail;
  ctx.beginPath();
  ctx.moveTo(x + 4 * s, y - 94 * s);
  ctx.quadraticCurveTo(x + 52 * s, y - 48 * s, x + 4 * s, y - 8 * s);
  ctx.closePath();
  ctx.fill();
  if (stripe) {
    ctx.save();
    ctx.clip();
    ctx.fillStyle = stripe;
    ctx.fillRect(x, y - 62 * s, 56 * s, 13 * s);
    ctx.fillRect(x, y - 34 * s, 56 * s, 13 * s);
    ctx.restore();
  }
  ctx.fillStyle = '#f3ead2';
  ctx.beginPath();
  ctx.moveTo(x - 4 * s, y - 88 * s);
  ctx.quadraticCurveTo(x - 38 * s, y - 50 * s, x - 4 * s, y - 10 * s);
  ctx.closePath();
  ctx.fill();
}

/** A sitting cat silhouette with ears, tail and (optionally) a collar bell. */
export function cat(ctx, x, y, s, fur, collar = null) {
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.ellipse(x, y - 16 * s, 17 * s, 20 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  circle(ctx, x, y - 44 * s, 13 * s, fur);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(x + side * 11 * s, y - 52 * s);
    ctx.lineTo(x + side * 13 * s, y - 66 * s);
    ctx.lineTo(x + side * 2 * s, y - 56 * s);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = fur;
  ctx.lineWidth = 6 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 14 * s, y - 4 * s);
  ctx.quadraticCurveTo(x + 34 * s, y - 2 * s, x + 32 * s, y - 26 * s);
  ctx.stroke();
  circle(ctx, x - 5 * s, y - 45 * s, 1.9 * s, '#ffd97a');
  circle(ctx, x + 5 * s, y - 45 * s, 1.9 * s, '#ffd97a');
  if (collar) {
    ctx.strokeStyle = collar;
    ctx.lineWidth = 4 * s;
    ctx.beginPath();
    ctx.arc(x, y - 36 * s, 11 * s, 0.25, Math.PI - 0.25);
    ctx.stroke();
    circle(ctx, x, y - 24 * s, 3.4 * s, '#e8b64c');
  }
}

export function flower(ctx, x, y, s, petal, centre = '#ffd97a') {
  ctx.strokeStyle = '#3f7a4a';
  ctx.lineWidth = 2.4 * s;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 3 * s, y - 12 * s, x, y - 22 * s);
  ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    circle(ctx, x + Math.cos(a) * 7 * s, y - 26 * s + Math.sin(a) * 7 * s, 5.4 * s, petal);
  }
  circle(ctx, x, y - 26 * s, 4.2 * s, centre);
}

export function bird(ctx, x, y, s, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.6 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 13 * s, y);
  ctx.quadraticCurveTo(x - 5 * s, y - 8 * s, x, y);
  ctx.quadraticCurveTo(x + 5 * s, y - 8 * s, x + 13 * s, y);
  ctx.stroke();
}

export function flag(ctx, x, y, s, color, flip = false) {
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - 44 * s);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  const d = flip ? -1 : 1;
  ctx.moveTo(x, y - 44 * s);
  ctx.lineTo(x + d * 30 * s, y - 36 * s);
  ctx.lineTo(x, y - 27 * s);
  ctx.closePath();
  ctx.fill();
}
