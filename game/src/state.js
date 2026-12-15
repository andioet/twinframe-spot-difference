// Game state and rules: what a find is worth, what a mistake costs, when a
// picture is cleared and how it is rated. Rendering reads this; input drives it.
import { MODES, SCORE } from './config.js';
import { SCENES } from './scenes.js';

export const game = {
  screen: 'menu', // menu | play | complete | failed
  overlay: null, // null | help | pause
  mode: MODES.classic,
  levelIndex: 0,
  unlocked: 1,
  stars: {}, // scene id -> 0..3, best kept
  bestScore: {}, // scene id -> best level score
  totalScore: 0,
  // per-picture run
  found: new Set(),
  score: 0,
  streak: 0,
  bestStreak: 0,
  mistakes: 0,
  hintsLeft: 0,
  hintsUsed: 0,
  timeLeft: 0,
  elapsed: 0,
  hintId: null,
  hintUntil: 0,
  message: '',
  messageUntil: 0,
  lastFindAt: 0,
  result: null,
  reticle: { x: 296, y: 226, visible: false },
  loupe: false,
  blink: false,
  muted: false,
  startedAt: 0,
};

export function scene() {
  return SCENES[game.levelIndex];
}

export function remaining() {
  return scene().diffs.length - game.found.size;
}

export function setMode(id) {
  game.mode = MODES[id] ?? MODES.classic;
}

export function startLevel(index, now) {
  game.levelIndex = Math.max(0, Math.min(SCENES.length - 1, index));
  game.screen = 'play';
  game.overlay = null;
  game.found = new Set();
  game.score = 0;
  game.streak = 0;
  game.bestStreak = 0;
  game.mistakes = 0;
  game.hintsLeft = game.mode.hints;
  game.hintsUsed = 0;
  game.elapsed = 0;
  game.timeLeft = game.mode.timeScale ? scene().seconds * game.mode.timeScale : Infinity;
  game.hintId = null;
  game.result = null;
  game.startedAt = now;
  say(now, `${scene().title} — find ${scene().diffs.length} differences.`, 3.2);
}

export function say(now, text, seconds = 2.4) {
  game.message = text;
  game.messageUntil = now + seconds;
}

// Mark a point (picture coordinates). Returns an event the renderer and the
// sound layer react to: {kind:'find'|'wrong'|'already', diff?, points?}.
export function mark(x, y, now) {
  if (game.screen !== 'play' || game.overlay) return { kind: 'ignore' };
  let nearest = null;
  let nearestDist = Infinity;
  for (const diff of scene().diffs) {
    const dist = Math.hypot(x - diff.x, y - diff.y);
    if (dist < nearestDist) { nearestDist = dist; nearest = diff; }
  }
  if (nearest && nearestDist <= nearest.r) {
    if (game.found.has(nearest.id)) {
      say(now, 'Already ringed — that one is yours.', 1.6);
      return { kind: 'already', diff: nearest };
    }
    game.found.add(nearest.id);
    game.streak += 1;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    game.lastFindAt = now;
    if (game.hintId === nearest.id) game.hintId = null;
    const points = Math.round(
      (SCORE.findBase + SCORE.streakStep * Math.min(game.streak - 1, SCORE.streakCap)) * game.mode.scoreScale,
    );
    game.score += points;
    const left = remaining();
    say(now, left ? `${nearest.label}. ${left} to go.` : `${nearest.label}. That was the last one!`, 2.8);
    if (left === 0) finishLevel(now, true);
    return { kind: 'find', diff: nearest, points };
  }
  game.mistakes += 1;
  game.streak = 0;
  const penalty = Math.round(SCORE.mistake * game.mode.scoreScale);
  game.score = Math.max(0, game.score + penalty);
  if (game.mode.mistakeSeconds && Number.isFinite(game.timeLeft)) {
    game.timeLeft = Math.max(0, game.timeLeft - game.mode.mistakeSeconds);
  }
  say(now, game.mode.mistakeSeconds
    ? `Not there. ${penalty} points and ${game.mode.mistakeSeconds}s gone.`
    : `Not there. ${penalty} points.`, 2.2);
  return { kind: 'wrong', x, y, points: penalty };
}

export function useHint(now) {
  if (game.screen !== 'play' || game.overlay) return null;
  const unfound = scene().diffs.filter((diff) => !game.found.has(diff.id));
  if (!unfound.length) return null;
  if (game.hintsLeft <= 0) {
    say(now, 'No hints left in this picture. Trust your eyes.', 2.2);
    return null;
  }
  game.hintsLeft -= 1;
  game.hintsUsed += 1;
  game.streak = 0;
  game.score = Math.max(0, game.score + SCORE.hint);
  // Hint the difference the player has been missing longest: the first
  // unfound in scene order keeps it deterministic and fair.
  game.hintId = unfound[0].id;
  game.hintUntil = now + 3.2;
  say(now, `Hint ringed for a few seconds (${SCORE.hint} points).`, 2.6);
  return unfound[0];
}

export function tick(dt, now) {
  if (game.screen !== 'play' || game.overlay) return null;
  game.elapsed += dt;
  if (Number.isFinite(game.timeLeft)) {
    const before = Math.ceil(game.timeLeft);
    game.timeLeft -= dt;
    if (game.timeLeft <= 0) {
      game.timeLeft = 0;
      finishLevel(now, false);
      return 'timeout';
    }
    const after = Math.ceil(game.timeLeft);
    if (after !== before && after <= 10) return 'tick';
  }
  return null;
}

function finishLevel(now, cleared) {
  const timeBonus = cleared && Number.isFinite(game.timeLeft)
    ? Math.round(game.timeLeft * SCORE.secondLeft * game.mode.scoreScale)
    : 0;
  const cleanBonus = cleared && game.mistakes === 0 && game.hintsUsed === 0 ? SCORE.cleanClear : 0;
  game.score += timeBonus + cleanBonus;
  let stars = 0;
  if (cleared) {
    stars = 1;
    if (game.mistakes <= 2 && game.hintsUsed <= 1) stars = 2;
    if (game.mistakes === 0 && game.hintsUsed === 0) stars = 3;
    const id = scene().id;
    game.stars[id] = Math.max(game.stars[id] ?? 0, stars);
    game.bestScore[id] = Math.max(game.bestScore[id] ?? 0, game.score);
    game.unlocked = Math.max(game.unlocked, Math.min(SCENES.length, game.levelIndex + 2));
    game.totalScore = Object.values(game.bestScore).reduce((sum, v) => sum + v, 0);
    saveProgress();
  }
  game.result = {
    cleared, stars, timeBonus, cleanBonus,
    score: game.score, elapsed: game.elapsed,
    found: game.found.size, total: scene().diffs.length,
    mistakes: game.mistakes, hintsUsed: game.hintsUsed, bestStreak: game.bestStreak,
  };
  game.screen = cleared ? 'complete' : 'failed';
}

export function totalStars() {
  return Object.values(game.stars).reduce((sum, v) => sum + v, 0);
}

const SAVE_KEY = 'twinframe-progress-v1';

export function saveProgress() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      unlocked: game.unlocked, stars: game.stars, bestScore: game.bestScore,
    }));
  } catch { /* private mode: progress simply does not persist */ }
}

export function loadProgress() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    if (Number.isFinite(data.unlocked)) game.unlocked = Math.max(1, Math.min(SCENES.length, data.unlocked));
    if (data.stars && typeof data.stars === 'object') game.stars = data.stars;
    if (data.bestScore && typeof data.bestScore === 'object') game.bestScore = data.bestScore;
    game.totalScore = Object.values(game.bestScore).reduce((sum, v) => sum + v, 0);
  } catch { /* corrupted save: start fresh */ }
}
