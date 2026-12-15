// Rendering for Twin Lanterns: header with the remaining counter, the twin
// panels with found markers, the pip row, buttons and overlay screens.
// Logical size is 1280 x 800; main.js scales it to the window.

import { PANEL_W, PANEL_H, rr, circle } from './paint.js';
import { SCENES } from './scenes.js';
import { currentScene, remainingCount, formatClock, gradeFor } from './state.js';

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const PANEL_Y = 118;
export const PANEL_X = [24, 652];

const INK = '#f7ecd2';
const GOLD = '#f2b13d';
const PANEL_FRAME = '#3d2f63';

export const BUTTONS = [
  { id: 'hint', label: 'Hint (G)', x: 742, y: 712, w: 118, h: 52 },
  { id: 'pause', label: 'Pause (P)', x: 872, y: 712, w: 118, h: 52 },
  { id: 'help', label: 'Help (H)', x: 1002, y: 712, w: 118, h: 52 },
  { id: 'mute', label: 'Sound (M)', x: 1132, y: 712, w: 124, h: 52 },
];

export const START_BUTTON = { id: 'start', x: 490, y: 596, w: 300, h: 64 };
export const NEXT_BUTTON = { id: 'next', x: 490, y: 538, w: 300, h: 60 };
export const AGAIN_BUTTON = { id: 'again', x: 490, y: 548, w: 300, h: 60 };

function text(ctx, str, x, y, size, color = INK, align = 'left', weight = 700) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function background(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#1d1745');
  g.addColorStop(0.6, '#241b52');
  g.addColorStop(1, '#171233');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // faint hanging lanterns in the frame margins
  for (let i = 0; i < 9; i++) {
    const x = 80 + i * 140;
    const y = 14 + Math.sin(t * 1.2 + i * 1.9) * 3;
    ctx.strokeStyle = 'rgba(247,236,210,0.25)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.globalAlpha = 0.5;
    circle(ctx, x, y + 9, 8, i % 2 ? '#e8543f' : '#f2a03d');
    ctx.globalAlpha = 1;
  }
}

function drawHeader(ctx, game, now) {
  const scene = currentScene(game);
  text(ctx, 'TWIN LANTERNS', 28, 40, 27, GOLD, 'left', 900);
  text(ctx, `Level ${game.levelIndex + 1} of ${SCENES.length} · ${scene.name}`, 28, 72, 19, '#cfc4ee', 'left', 600);

  // the big remaining counter — the heart of the HUD
  const left = remainingCount(game);
  const total = scene.differences.length;
  const pulse = 1 + Math.max(0, 0.06 - Math.abs(((now * 1.4) % 1) - 0.5) * 0.1);
  ctx.save();
  ctx.translate(640, 52);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = left === 0 ? '#2f7a4e' : '#c94f38';
  rr(ctx, -168, -34, 336, 68, 34);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 2.4;
  rr(ctx, -168, -34, 336, 68, 34);
  ctx.stroke();
  text(ctx, left === 0 ? 'ALL FOUND!' : `${left} REMAINING`, 0, -8, 34, '#ffffff', 'center', 900);
  text(ctx, `${total - left} of ${total} differences found`, 0, 19, 16, 'rgba(255,255,255,0.88)', 'center', 600);
  ctx.restore();

  // timer + score on the right
  const urgent = game.timeLeft <= 20 && game.screen === 'play';
  const blink = urgent && Math.floor(now * 2) % 2 === 0;
  text(ctx, formatClock(game.timeLeft), 1252, 36, 38, blink ? '#ff7a5c' : INK, 'right', 900);
  const frac = Math.max(0, Math.min(1, game.timeLeft / scene.time));
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  rr(ctx, 1052, 58, 200, 12, 6);
  ctx.fill();
  ctx.fillStyle = urgent ? '#e8543f' : '#7ac74f';
  if (frac > 0.01) {
    rr(ctx, 1052, 58, 200 * frac, 12, 6);
    ctx.fill();
  }
  text(ctx, `Score ${game.score}`, 1252, 92, 21, GOLD, 'right', 800);
  if (game.streak >= 2) {
    text(ctx, `Streak x${game.streak}`, 1000, 92, 19, '#ffb35c', 'right', 800);
  }
  text(ctx, `Hints ${'●'.repeat(game.hintsLeft)}${'○'.repeat(Math.max(0, scene.hints - game.hintsLeft))}`, 28, 98, 17, '#9fd8e8', 'left', 700);
}

function markerRing(ctx, x, y, r, now, foundAt) {
  const age = now - foundAt;
  const pop = age < 0.35 ? 1 + Math.sin((age / 0.35) * Math.PI) * 0.35 : 1;
  const rr2 = r * pop;
  ctx.strokeStyle = 'rgba(20,16,40,0.55)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(x, y, rr2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#ffd93d';
  ctx.lineWidth = 4.4;
  ctx.beginPath();
  ctx.arc(x, y, rr2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(x, y, rr2 - 4, 0, Math.PI * 2);
  ctx.stroke();
  // check badge at the ring's shoulder
  const bx = x + rr2 * 0.72;
  const by = y - rr2 * 0.72;
  circle(ctx, bx, by, 12, '#2f9e5f');
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bx - 5.5, by + 0.5);
  ctx.lineTo(bx - 1.5, by + 5);
  ctx.lineTo(bx + 6, by - 5);
  ctx.stroke();
}

function drawPanels(ctx, game, now, t, revealAll = false) {
  const scene = currentScene(game);
  const allIds = new Set(scene.differences.map((d) => d.id));
  for (let side = 0; side < 2; side++) {
    const px = PANEL_X[side];
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = PANEL_FRAME;
    rr(ctx, px - 6, PANEL_Y - 6, PANEL_W + 12, PANEL_H + 12, 16);
    ctx.fill();
    ctx.restore();
    ctx.save();
    rr(ctx, px, PANEL_Y, PANEL_W, PANEL_H, 11);
    ctx.clip();
    ctx.translate(px, PANEL_Y);
    scene.paint(ctx, side === 1 ? allIds : new Set(), game.seed, t);
    // found markers on BOTH panels
    for (const diff of scene.differences) {
      if (game.found.has(diff.id) || revealAll) {
        const foundAt = game.foundAt.get(diff.id) ?? now - 1;
        markerRing(ctx, diff.x, diff.y, Math.max(27, Math.min(diff.r, 47)), now, foundAt);
        if (diff.alt) markerRing(ctx, diff.alt.x, diff.alt.y, Math.max(27, Math.min(diff.r, 47)), now, foundAt);
      }
    }
    // hint ring
    if (game.hintMark) {
      const pulse = 1 + Math.sin(now * 9) * 0.1;
      ctx.strokeStyle = '#4fe3e0';
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.arc(game.hintMark.x, game.hintMark.y, Math.max(34, game.hintMark.r) * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    // wrong-click X marks (only on the panel that was clicked)
    for (const m of game.wrongMarks) {
      if (m.side !== side) continue;
      const age = now - m.at;
      ctx.globalAlpha = Math.max(0, 1 - age / 0.9);
      ctx.strokeStyle = '#ff4f3d';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      const s = 17;
      ctx.beginPath();
      ctx.moveTo(m.x - s, m.y - s);
      ctx.lineTo(m.x + s, m.y + s);
      ctx.moveTo(m.x + s, m.y - s);
      ctx.lineTo(m.x - s, m.y + s);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    // keyboard crosshair
    if (game.cursor.visible && game.cursor.side === side && game.screen === 'play') {
      const { x, y } = game.cursor;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(x, y, 21, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = GOLD;
      ctx.beginPath();
      for (const [dx, dy] of [[0, -30], [0, 30], [-30, 0], [30, 0]]) {
        ctx.moveTo(x + dx * 0.72, y + dy * 0.72);
        ctx.lineTo(x + dx, y + dy);
      }
      ctx.stroke();
      circle(ctx, x, y, 3, GOLD);
    }
    ctx.restore();
    ctx.fillStyle = 'rgba(13,9,36,0.55)';
    rr(ctx, px + 10, PANEL_Y + 10, side === 0 ? 104 : 62, 26, 13);
    ctx.fill();
    text(ctx, side === 0 ? 'ORIGINAL' : 'TWIN', px + 22, PANEL_Y + 24, 15, 'rgba(255,255,255,0.92)', 'left', 800);
  }
  // centre divider badge
  circle(ctx, 640, PANEL_Y + PANEL_H / 2, 25, '#c94f38');
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(640, PANEL_Y + PANEL_H / 2, 25, 0, Math.PI * 2);
  ctx.stroke();
  text(ctx, 'vs', 640, PANEL_Y + PANEL_H / 2 + 1, 21, '#ffffff', 'center', 900);
}

function drawBottomBar(ctx, game, now, muted) {
  const scene = currentScene(game);
  // found pips
  const total = scene.differences.length;
  for (let i = 0; i < total; i++) {
    const x = 44 + i * 34;
    const got = i < game.found.size;
    circle(ctx, x, 722, 12, got ? '#2f9e5f' : 'rgba(255,255,255,0.16)');
    if (got) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 5, 722);
      ctx.lineTo(x - 1.4, 726.4);
      ctx.lineTo(x + 5.4, 717);
      ctx.stroke();
    } else {
      text(ctx, '?', x, 723, 15, 'rgba(255,255,255,0.55)', 'center', 800);
    }
  }
  text(ctx, `${game.found.size} found · ${remainingCount(game)} remaining`, 44, 756, 18, '#cfc4ee', 'left', 700);

  // message line, shrunk to fit before the buttons start
  const msg = game.message && now < game.messageUntil ? game.message : 'Click a difference on either picture.';
  let msgSize = 20;
  ctx.font = `700 ${msgSize}px "Trebuchet MS", "Segoe UI", system-ui, sans-serif`;
  while (ctx.measureText(msg).width > 308 && msgSize > 13) {
    msgSize -= 1;
    ctx.font = `700 ${msgSize}px "Trebuchet MS", "Segoe UI", system-ui, sans-serif`;
  }
  text(ctx, msg, 420, 738, msgSize, game.message && now < game.messageUntil ? '#ffe9b0' : 'rgba(207,196,238,0.75)', 'left', 700);

  for (const b of BUTTONS) {
    const disabled = b.id === 'hint' && game.hintsLeft <= 0;
    ctx.fillStyle = disabled ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.13)';
    rr(ctx, b.x, b.y, b.w, b.h, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 1.8;
    rr(ctx, b.x, b.y, b.w, b.h, 12);
    ctx.stroke();
    const label = b.id === 'mute' ? (muted ? 'Muted (M)' : 'Sound (M)') : b.id === 'hint' ? `Hint ×${game.hintsLeft} (G)` : b.label;
    text(ctx, label, b.x + b.w / 2, b.y + b.h / 2 + 1, 18, disabled ? 'rgba(255,255,255,0.35)' : INK, 'center', 800);
  }
}

function overlayCard(ctx, w, h) {
  ctx.fillStyle = 'rgba(13,9,36,0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const x = (VIEW_W - w) / 2;
  const y = (VIEW_H - h) / 2;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = '#2a2160';
  rr(ctx, x, y, w, h, 24);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(242,177,61,0.65)';
  ctx.lineWidth = 2.6;
  rr(ctx, x, y, w, h, 24);
  ctx.stroke();
  return { x, y };
}

function bigButton(ctx, b, label, now) {
  const glow = 0.5 + Math.sin(now * 3.4) * 0.16;
  ctx.save();
  ctx.shadowColor = `rgba(242,177,61,${glow})`;
  ctx.shadowBlur = 22;
  ctx.fillStyle = '#c94f38';
  rr(ctx, b.x, b.y, b.w, b.h, 16);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 2.2;
  rr(ctx, b.x, b.y, b.w, b.h, 16);
  ctx.stroke();
  text(ctx, label, b.x + b.w / 2, b.y + b.h / 2 + 1, 26, '#ffffff', 'center', 900);
}

function drawTitle(ctx, game, now) {
  const { y } = overlayCard(ctx, 760, 560);
  text(ctx, 'TWIN LANTERNS', 640, y + 74, 58, GOLD, 'center', 900);
  text(ctx, '— SPOT THE DIFFERENCE —', 640, y + 122, 24, '#ffb35c', 'center', 800);
  text(ctx, 'Two pictures, almost twins. One of them is hiding changes.', 640, y + 170, 21, INK, 'center', 600);
  text(ctx, 'Click each difference on either picture before the lanterns burn out.', 640, y + 202, 21, INK, 'center', 600);
  const lines = [
    '✓  3 scenes · 7, 9 then 11 differences',
    '✓  Wrong clicks cost 5 seconds · streaks earn bonus points',
    '✓  Hints ring the hiding place (−150) · mouse or keyboard',
  ];
  lines.forEach((line, i) => text(ctx, line, 640, y + 256 + i * 36, 20, '#cfc4ee', 'center', 600));
  SCENES.forEach((s, i) => {
    text(ctx, `${i + 1}. ${s.name} — ${s.differences.length} differences · ${formatClock(s.time)}`, 640, y + 382 + i * 30, 18, '#9fd8e8', 'center', 600);
  });
  bigButton(ctx, START_BUTTON, '▶  START THE HUNT', now);
  void game;
}

function drawLevelClear(ctx, game, now) {
  const scene = currentScene(game);
  const { y } = overlayCard(ctx, 680, 430);
  text(ctx, 'SCENE CLEARED!', 640, y + 70, 46, '#7ac74f', 'center', 900);
  text(ctx, `${scene.name} — every difference found.`, 640, y + 118, 22, INK, 'center', 600);
  text(ctx, `Time bonus  +${game.lastTimeBonus ?? 0}`, 640, y + 172, 24, GOLD, 'center', 800);
  text(ctx, `Score  ${game.score}`, 640, y + 214, 30, INK, 'center', 900);
  const next = SCENES[game.levelIndex + 1];
  if (next) text(ctx, `Next: ${next.name} — ${next.differences.length} differences. ${next.tagline}`, 640, y + 262, 19, '#cfc4ee', 'center', 600);
  bigButton(ctx, NEXT_BUTTON, 'NEXT SCENE  ▶', now);
}

function drawEnd(ctx, game, now, won) {
  const { y } = overlayCard(ctx, 700, 470);
  text(ctx, won ? '🏮 LANTERN MASTER!' : 'THE LANTERNS BURNED OUT', 640, y + 68, won ? 44 : 38, won ? GOLD : '#ff8a6a', 'center', 900);
  text(
    ctx,
    won ? 'Every scene solved. The twins can hide nothing from you.' : `Time ran out in ${currentScene(game).name} with ${remainingCount(game)} still hiding.`,
    640, y + 116, 21, INK, 'center', 600,
  );
  const rows = [
    ['Differences found', `${game.totalFound} / ${SCENES.reduce((s, sc) => s + sc.differences.length, 0)}`],
    ['Wrong clicks', String(game.totalWrong)],
    ['Hints used', String(game.totalHints)],
    ['Best streak', `x${game.bestStreak}`],
    ['Final score', String(game.score)],
    ['Grade', gradeFor(game)],
  ];
  rows.forEach(([k, v], i) => {
    text(ctx, k, 470, y + 168 + i * 34, 21, '#cfc4ee', 'left', 600);
    text(ctx, v, 810, y + 168 + i * 34, 21, i === 4 ? GOLD : INK, 'right', 900);
  });
  bigButton(ctx, AGAIN_BUTTON, '↻  PLAY AGAIN', now);
}

function drawHelp(ctx) {
  const { y } = overlayCard(ctx, 720, 520);
  text(ctx, 'HOW TO PLAY', 640, y + 58, 38, GOLD, 'center', 900);
  const rows = [
    ['Mouse', 'Click a difference on either picture to mark it'],
    ['Arrow keys / WASD', 'Move the crosshair (Tab switches picture)'],
    ['Enter / Space', 'Mark at the crosshair'],
    ['G', 'Hint — rings one hiding place, costs 150 points'],
    ['P / Esc', 'Pause'],
    ['H', 'This help'],
    ['M', 'Mute sound'],
    ['R', 'Restart the whole hunt'],
  ];
  rows.forEach(([k, v], i) => {
    text(ctx, k, 420, y + 122 + i * 42, 20, '#ffb35c', 'left', 800);
    text(ctx, v, 640, y + 122 + i * 42, 19, INK, 'left', 600);
  });
  text(ctx, 'Wrong clicks cost 5 seconds. Fast finds build a streak bonus.', 640, y + 478, 19, '#cfc4ee', 'center', 600);
}

function drawPaused(ctx, now) {
  overlayCard(ctx, 520, 260);
  text(ctx, 'PAUSED', 640, 356, 48, GOLD, 'center', 900);
  text(ctx, 'The lanterns wait for you.', 640, 408, 21, INK, 'center', 600);
  text(ctx, 'Press P or click Pause to continue', 640, 452, 19, '#cfc4ee', 'center', 600);
  void now;
}

/** Draw the whole frame. `now` is the animation clock, `t` scene shimmer time. */
export function drawGame(ctx, game, now, t, muted) {
  background(ctx, t);
  const reveal = game.screen === 'gameover';
  drawPanels(ctx, game, now, t, reveal);
  drawHeader(ctx, game, now);
  drawBottomBar(ctx, game, now, muted);
  if (game.screen === 'title') drawTitle(ctx, game, now);
  else if (game.screen === 'levelclear') drawLevelClear(ctx, game, now);
  else if (game.screen === 'victory') drawEnd(ctx, game, now, true);
  else if (game.screen === 'gameover') drawEnd(ctx, game, now, false);
  else if (game.helpOpen) drawHelp(ctx);
  else if (game.paused) drawPaused(ctx, now);
}
