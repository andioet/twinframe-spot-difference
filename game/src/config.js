// Twinframe layout, modes and scoring constants. The whole game is drawn on
// one 1280x720 canvas; the two pictures live in identical frames so a point
// in one is the same point in the other.
export const VIEW = { w: 1280, h: 720 };
export const PANEL = { w: 592, h: 452, y: 124, leftX: 36, rightX: 652 };
export const FRAME = 10; // gilt frame thickness around each picture

export const MODES = {
  relaxed: { id: 'relaxed', name: 'Relaxed', blurb: 'No clock pressure. Count up, breathe, look.', timeScale: 0, scoreScale: 0.7, hints: 5, mistakeSeconds: 0 },
  classic: { id: 'classic', name: 'Classic', blurb: 'A fair clock, three hints, mistakes cost time.', timeScale: 1, scoreScale: 1, hints: 3, mistakeSeconds: 5 },
  blitz: { id: 'blitz', name: 'Blitz', blurb: 'Short clock, fat points, two hints. No dawdling.', timeScale: 0.55, scoreScale: 1.6, hints: 2, mistakeSeconds: 8 },
};

export const SCORE = {
  findBase: 100,
  streakStep: 25,      // extra per consecutive clean find
  streakCap: 8,
  mistake: -60,
  hint: -150,
  secondLeft: 4,       // time bonus per second left on a clear
  cleanClear: 300,     // no mistakes, no hints
};

export const KEYS_HELP = [
  ['Click / tap', 'Mark a difference in either picture'],
  ['Arrows + Enter', 'Move the brass reticle, mark with Enter or Space'],
  ['Z or Shift', 'Hold for the 2x loupe'],
  ['Hold B', 'Blink-compare: flash the left picture over the right'],
  ['H', 'Hint — a ring around one unfound difference (costs points)'],
  ['P / Esc', 'Pause'], ['R', 'Restart picture'], ['M', 'Mute'], ['?', 'This help'],
];

export function panelAt(x, y) {
  for (const [side, px] of [['left', PANEL.leftX], ['right', PANEL.rightX]]) {
    if (x >= px && x < px + PANEL.w && y >= PANEL.y && y < PANEL.y + PANEL.h) {
      return { side, x: x - px, y: y - PANEL.y };
    }
  }
  return null;
}

export function fmtClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
