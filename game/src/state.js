// Game state and rules for Twin Lanterns. Pure logic, no drawing: the
// renderer reads this, the input layer mutates it through these functions.

import { SCENES } from './scenes.js';

export const WRONG_PENALTY_SECONDS = 5;
export const HINT_COST = 150;
export const FIND_POINTS = 100;
export const STREAK_BONUS = 25;
export const TIME_BONUS_PER_SECOND = 4;

export function createGame(seed = 7) {
  return {
    seed,
    screen: 'title', // title | play | levelclear | gameover | victory
    levelIndex: 0,
    score: 0,
    totalFound: 0,
    totalWrong: 0,
    totalHints: 0,
    bestStreak: 0,
    // per-level
    found: new Set(),
    foundAt: new Map(), // diff id -> animation clock when found
    timeLeft: 0,
    hintsLeft: 0,
    streak: 0,
    wrongMarks: [], // {x, y, side, at}
    hintMark: null, // {x, y, until}
    message: '',
    messageUntil: 0,
    lastTickSecond: -1,
    levelScoreStart: 0,
    paused: false,
    helpOpen: false,
    cursor: { side: 0, x: 302, y: 280, visible: false },
    startedAt: 0,
  };
}

export function currentScene(game) {
  return SCENES[game.levelIndex];
}

export function remainingCount(game) {
  return currentScene(game).differences.length - game.found.size;
}

export function startRun(game, now) {
  game.score = 0;
  game.totalFound = 0;
  game.totalWrong = 0;
  game.totalHints = 0;
  game.bestStreak = 0;
  game.startedAt = now;
  startLevel(game, 0, now);
}

export function startLevel(game, index, now) {
  const scene = SCENES[index];
  game.levelIndex = index;
  game.screen = 'play';
  game.found = new Set();
  game.foundAt = new Map();
  game.timeLeft = scene.time;
  game.hintsLeft = scene.hints;
  game.streak = 0;
  game.wrongMarks = [];
  game.hintMark = null;
  game.paused = false;
  game.helpOpen = false;
  game.lastTickSecond = -1;
  game.levelScoreStart = game.score;
  setMessage(game, `${scene.name} — find ${scene.differences.length} differences!`, now, 3.2);
}

/** Advance the clock; returns 'timeout' when the level timer runs out. */
export function tickClock(game, dt, now) {
  if (game.screen !== 'play' || game.paused || game.helpOpen) return null;
  game.timeLeft -= dt;
  game.wrongMarks = game.wrongMarks.filter((m) => now - m.at < 0.9);
  if (game.hintMark && now > game.hintMark.until) game.hintMark = null;
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    game.screen = 'gameover';
    return 'timeout';
  }
  return null;
}

export function setMessage(game, text, now, seconds = 2.4) {
  game.message = text;
  game.messageUntil = now + seconds;
}

function distanceToDiff(diff, x, y) {
  const spots = diff.alt ? [diff, diff.alt] : [diff];
  return Math.min(...spots.map((s) => Math.hypot(x - s.x, y - s.y)));
}

/**
 * Try to mark a difference at panel-local (x, y) on either panel.
 * Returns { kind: 'found', diff, points } | { kind: 'already' } | { kind: 'wrong' }.
 */
export function tryMark(game, x, y, side, now) {
  const scene = currentScene(game);
  let nearest = null;
  let nearestDist = Infinity;
  for (const diff of scene.differences) {
    const d = distanceToDiff(diff, x, y);
    if (d < nearestDist) {
      nearestDist = d;
      nearest = diff;
    }
  }
  if (nearest && nearestDist <= nearest.r) {
    if (game.found.has(nearest.id)) {
      setMessage(game, 'Already found that one.', now, 1.6);
      return { kind: 'already', diff: nearest };
    }
    game.found.add(nearest.id);
    game.foundAt.set(nearest.id, now);
    game.totalFound += 1;
    game.streak += 1;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    const points = FIND_POINTS + (game.streak - 1) * STREAK_BONUS;
    game.score += points;
    const left = remainingCount(game);
    setMessage(
      game,
      left === 0 ? `${nearest.label}!` : `${nearest.label}!  ${left} to go.`,
      now,
      2.6,
    );
    if (left === 0) finishLevel(game, now);
    return { kind: 'found', diff: nearest, points };
  }
  game.streak = 0;
  game.totalWrong += 1;
  game.timeLeft = Math.max(0, game.timeLeft - WRONG_PENALTY_SECONDS);
  game.wrongMarks.push({ x, y, side, at: now });
  setMessage(game, `Not a difference — minus ${WRONG_PENALTY_SECONDS} seconds!`, now, 2);
  if (game.timeLeft <= 0) game.screen = 'gameover';
  return { kind: 'wrong' };
}

/** Spend a hint: ring one unfound difference for a moment, at a score cost. */
export function useHint(game, now) {
  if (game.screen !== 'play' || game.hintsLeft <= 0) return null;
  const unfound = currentScene(game).differences.filter((d) => !game.found.has(d.id));
  if (unfound.length === 0) return null;
  // Deterministic choice from progress so replays of a seed behave the same.
  const diff = unfound[(game.totalFound * 3 + game.levelIndex) % unfound.length];
  game.hintsLeft -= 1;
  game.totalHints += 1;
  game.score = Math.max(0, game.score - HINT_COST);
  game.streak = 0;
  game.hintMark = { x: diff.x, y: diff.y, r: diff.r, until: now + 1.6 };
  setMessage(game, `Hint: look inside the glowing ring. (-${HINT_COST})`, now, 2.2);
  return diff;
}

function finishLevel(game, now) {
  const timeBonus = Math.round(game.timeLeft) * TIME_BONUS_PER_SECOND;
  game.score += timeBonus;
  game.lastTimeBonus = timeBonus;
  game.screen = game.levelIndex >= SCENES.length - 1 ? 'victory' : 'levelclear';
  void now;
}

export function nextLevel(game, now) {
  startLevel(game, Math.min(game.levelIndex + 1, SCENES.length - 1), now);
}

/** Letter grade for the victory / game-over screens. */
export function gradeFor(game) {
  const max = SCENES.reduce((sum, s) => sum + s.differences.length, 0);
  const ratio = game.totalFound / max;
  if (game.screen === 'victory' && game.totalWrong === 0 && game.totalHints === 0) return 'S — Lantern Master';
  if (ratio >= 0.85) return 'A — Sharp Eyes';
  if (ratio >= 0.6) return 'B — Keen Observer';
  if (ratio >= 0.35) return 'C — Getting Warmer';
  return 'D — Keep Looking';
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
