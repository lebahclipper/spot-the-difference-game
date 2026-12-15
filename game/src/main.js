// Twin Lanterns boot + input: scales the 1280x800 stage to the window,
// routes mouse and keyboard into the state rules, runs the frame loop, and
// stages deterministic screenshot scenes for ?shot=cover|start|play2|end.

import { PANEL_W, PANEL_H } from './paint.js';
import { SCENES } from './scenes.js';
import {
  createGame, startRun, startLevel, nextLevel, tickClock, tryMark, useHint,
  currentScene, remainingCount,
} from './state.js';
import {
  drawGame, VIEW_W, VIEW_H, PANEL_X, PANEL_Y,
  BUTTONS, START_BUTTON, NEXT_BUTTON, AGAIN_BUTTON,
} from './render.js';
import {
  wakeAudio, setMuted, isMuted, playFound, playWrong, playHint,
  playLevelClear, playGameOver, playClick, playTick,
} from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 7) || 7;
const shot = params.get('shot');

const game = createGame(seed);
let view = { scale: 1, ox: 0, oy: 0 };
let clock = 0; // seconds since boot; frozen in screenshot mode

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  view.scale = Math.min(canvas.width / VIEW_W, canvas.height / VIEW_H);
  view.ox = (canvas.width - VIEW_W * view.scale) / 2;
  view.oy = (canvas.height - VIEW_H * view.scale) / 2;
}
window.addEventListener('resize', resize);
resize();

function announce(text) {
  statusEl.textContent = text;
}

function stageShot(name) {
  // Deterministic staged frames for the entry screenshots: real game state,
  // frozen clock, so every render of a shot is byte-identical.
  clock = 10;
  if (name === 'start') {
    game.screen = 'title';
    game.timeLeft = SCENES[0].time;
    game.hintsLeft = SCENES[0].hints;
    return;
  }
  if (name === 'play2') {
    startLevel(game, 1, clock);
    for (const d of SCENES[1].differences.slice(0, 4)) {
      game.found.add(d.id);
      game.foundAt.set(d.id, clock - 1);
    }
    game.score = 550;
    game.streak = 4;
    game.timeLeft = 121;
    game.hintsLeft = 2;
    game.message = 'The clock tells a different time!  5 to go.';
    game.messageUntil = clock + 99;
    return;
  }
  if (name === 'end') {
    startLevel(game, 2, clock);
    for (const d of SCENES[2].differences) {
      game.found.add(d.id);
      game.foundAt.set(d.id, clock - 1);
    }
    game.screen = 'victory';
    game.score = 4125;
    game.totalFound = 27;
    game.totalWrong = 3;
    game.totalHints = 1;
    game.bestStreak = 9;
    game.timeLeft = 64;
    game.hintsLeft = 1;
    return;
  }
  // cover / play: mid-hunt in Lantern Harbor, three rings already earned
  startLevel(game, 0, clock);
  for (const d of SCENES[0].differences.slice(0, 3)) {
    game.found.add(d.id);
    game.foundAt.set(d.id, clock - 1);
  }
  game.score = 375;
  game.streak = 3;
  game.timeLeft = 97;
  game.hintsLeft = 3;
  game.message = 'One lantern glows teal!  4 to go.';
  game.messageUntil = clock + 99;
}

if (shot) stageShot(shot);
else {
  game.timeLeft = SCENES[0].time;
  game.hintsLeft = SCENES[0].hints;
}

function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  const px = (event.clientX - rect.left) * (canvas.width / rect.width);
  const py = (event.clientY - rect.top) * (canvas.height / rect.height);
  return { x: (px - view.ox) / view.scale, y: (py - view.oy) / view.scale };
}

function inside(p, b) {
  return p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;
}

function panelAt(p) {
  for (let side = 0; side < 2; side++) {
    const x = p.x - PANEL_X[side];
    const y = p.y - PANEL_Y;
    if (x >= 0 && x <= PANEL_W && y >= 0 && y <= PANEL_H) return { side, x, y };
  }
  return null;
}

function markAt(x, y, side) {
  const before = game.screen;
  const result = tryMark(game, x, y, side, clock);
  if (result.kind === 'found') {
    playFound(game.streak - 1);
    announce(`${result.diff.label}. ${remainingCount(game)} remaining.`);
    if (before === 'play' && game.screen !== 'play') playLevelClear();
  } else if (result.kind === 'wrong') {
    playWrong();
    announce(`Not a difference. ${remainingCount(game)} remaining.`);
    if (game.screen === 'gameover') playGameOver();
  }
}

function pressButton(id) {
  wakeAudio();
  if (id === 'hint') {
    const diff = useHint(game, clock);
    if (diff) {
      playHint();
      announce('Hint ring shown on both pictures.');
    }
  } else if (id === 'pause') {
    if (game.screen === 'play') {
      game.paused = !game.paused;
      playClick();
    }
  } else if (id === 'help') {
    game.helpOpen = !game.helpOpen;
    playClick();
  } else if (id === 'mute') {
    setMuted(!isMuted());
    if (!isMuted()) playClick();
  }
}

canvas.addEventListener('pointerdown', (event) => {
  wakeAudio();
  const p = toLogical(event);
  if (game.screen === 'title') {
    if (inside(p, START_BUTTON)) {
      playClick();
      startRun(game, clock);
      announce(`${currentScene(game).name}. Find ${currentScene(game).differences.length} differences.`);
    }
    return;
  }
  if (game.screen === 'levelclear') {
    if (inside(p, NEXT_BUTTON)) {
      playClick();
      nextLevel(game, clock);
    }
    return;
  }
  if (game.screen === 'victory' || game.screen === 'gameover') {
    if (inside(p, AGAIN_BUTTON)) {
      playClick();
      startRun(game, clock);
    }
    return;
  }
  if (game.helpOpen) {
    game.helpOpen = false;
    return;
  }
  for (const b of BUTTONS) {
    if (inside(p, b)) {
      pressButton(b.id);
      return;
    }
  }
  if (game.paused) return;
  const hit = panelAt(p);
  if (hit) markAt(hit.x, hit.y, hit.side);
});

const MOVE_KEYS = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
  a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1],
};

window.addEventListener('keydown', (event) => {
  wakeAudio();
  const key = event.key;
  if (key === 'Tab') {
    event.preventDefault();
    game.cursor.side = 1 - game.cursor.side;
    game.cursor.visible = true;
    return;
  }
  if (MOVE_KEYS[key] && game.screen === 'play') {
    event.preventDefault();
    const step = event.shiftKey ? 6 : 18;
    const [dx, dy] = MOVE_KEYS[key];
    game.cursor.x = Math.max(8, Math.min(PANEL_W - 8, game.cursor.x + dx * step));
    game.cursor.y = Math.max(8, Math.min(PANEL_H - 8, game.cursor.y + dy * step));
    game.cursor.visible = true;
    return;
  }
  switch (key.toLowerCase()) {
    case 'enter':
    case ' ':
      event.preventDefault();
      if (game.screen === 'title') startRun(game, clock);
      else if (game.screen === 'levelclear') nextLevel(game, clock);
      else if (game.screen === 'victory' || game.screen === 'gameover') startRun(game, clock);
      else if (game.screen === 'play' && !game.paused && !game.helpOpen) {
        game.cursor.visible = true;
        markAt(game.cursor.x, game.cursor.y, game.cursor.side);
      }
      break;
    case 'g':
      pressButton('hint');
      break;
    case 'h':
      pressButton('help');
      break;
    case 'p':
      pressButton('pause');
      break;
    case 'm':
      pressButton('mute');
      break;
    case 'r':
      playClick();
      startRun(game, clock);
      break;
    case 'escape':
      if (game.helpOpen) game.helpOpen = false;
      else if (game.screen === 'play') game.paused = !game.paused;
      break;
    default:
      break;
  }
});

let lastStamp = performance.now();
function frame(stamp) {
  const dt = Math.min(0.05, (stamp - lastStamp) / 1000);
  lastStamp = stamp;
  if (!shot) {
    clock += dt;
    const event = tickClock(game, dt, clock);
    if (event === 'timeout') {
      playGameOver();
      announce('Time ran out.');
    }
    if (game.screen === 'play' && !game.paused && game.timeLeft <= 10.5) {
      const sec = Math.ceil(game.timeLeft);
      if (sec !== game.lastTickSecond) {
        game.lastTickSecond = sec;
        playTick();
      }
    }
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#171233';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(view.scale, 0, 0, view.scale, view.ox, view.oy);
  drawGame(ctx, game, clock, shot ? 1.2 : clock, isMuted());
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
