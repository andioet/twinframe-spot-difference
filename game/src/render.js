// All drawing: the atelier wall, gilt frames, HUD, menu cards and overlays.
// Scenes are painted once into offscreen canvases (at 2x, so the loupe stays
// sharp) and blitted each frame; markers and effects draw on top.
import { FRAME, KEYS_HELP, MODES, PANEL, VIEW, fmtClock } from './config.js';
import { game, remaining, scene, totalStars } from './state.js';
import { SCENES } from './scenes.js';
import { circ, glow, line, rr } from './art.js';
import { star5 } from './scenes-coast.js';

export const buttons = [];
export const view = { mouse: { x: -99, y: -99 }, now: 0 };

const INK = '#f3ead8';
const DIM = '#b8c2d8';
const TEAL = '#2dd4bf';
const AMBER = '#f2b04a';
const RED = '#e4572e';

const sceneCache = new Map();
function sceneCanvas(sc, side) {
  const key = `${sc.id}:${side}`;
  if (!sceneCache.has(key)) {
    const canvas = document.createElement('canvas');
    canvas.width = PANEL.w * 2;
    canvas.height = PANEL.h * 2;
    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);
    const active = side === 'right' ? new Set(sc.diffs.map((diff) => diff.id)) : new Set();
    sc.paint(ctx, PANEL.w, PANEL.h, active);
    sceneCache.set(key, canvas);
  }
  return sceneCache.get(key);
}

// ------------------------------------------------------------- effects
const effects = [];
export function spawnFind(diff, points, now) {
  effects.push({ kind: 'ring', x: diff.x, y: diff.y, at: now });
  effects.push({ kind: 'float', x: diff.x, y: diff.y - 34, text: `+${points}`, at: now, colour: TEAL });
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 + (i % 3) * 0.3;
    effects.push({
      kind: 'spark', x: diff.x, y: diff.y,
      vx: Math.cos(a) * (46 + (i % 5) * 16), vy: Math.sin(a) * (46 + (i % 4) * 15) - 26,
      at: now, colour: i % 3 ? TEAL : AMBER,
    });
  }
}
export function spawnWrong(x, y, side, now) {
  effects.push({ kind: 'wrong', x, y, side, at: now });
  effects.push({ kind: 'float', x, y: y - 26, text: '✕', at: now, colour: RED });
}
export function clearEffects() { effects.length = 0; }

// ------------------------------------------------------------- helpers
function text(ctx, str, x, y, size, colour = INK, align = 'left', weight = 600, font = 'Georgia, serif') {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = colour;
  ctx.fillText(str, x, y);
}

function button(ctx, id, x, y, w, h, label, opts = {}) {
  const hover = view.mouse.x >= x && view.mouse.x < x + w && view.mouse.y >= y && view.mouse.y < y + h;
  rr(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = opts.primary ? (hover ? '#35e0c8' : TEAL) : hover ? 'rgba(120,150,210,0.34)' : 'rgba(70,90,140,0.30)';
  ctx.fill();
  ctx.strokeStyle = opts.primary ? 'rgba(10,60,54,0.6)' : 'rgba(184,194,216,0.45)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size ?? 17, opts.primary ? '#0b2e2a' : INK, 'center', 700, 'system-ui, sans-serif');
  buttons.push({ id, x, y, w, h });
  return hover;
}

function wall(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  g.addColorStop(0, '#182238');
  g.addColorStop(0.6, '#121a2e');
  g.addColorStop(1, '#0d1424');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.save();
  ctx.globalAlpha = 0.05;
  ctx.strokeStyle = '#c8d6f2';
  ctx.lineWidth = 1;
  for (let x = -VIEW.h; x < VIEW.w; x += 44) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + VIEW.h, VIEW.h); ctx.stroke();
  }
  ctx.restore();
  glow(ctx, VIEW.w / 2, 330, 560, 'rgba(90,130,220,0.35)', 0.32);
}

function giltFrame(ctx, x, y, w, h) {
  rr(ctx, x - FRAME, y - FRAME, w + FRAME * 2, h + FRAME * 2, 10);
  const g = ctx.createLinearGradient(x, y - FRAME, x, y + h + FRAME);
  g.addColorStop(0, '#e8c476');
  g.addColorStop(0.5, '#a97f36');
  g.addColorStop(1, '#d9b45e');
  ctx.fillStyle = g;
  ctx.fill();
  rr(ctx, x - 3, y - 3, w + 6, h + 6, 5);
  ctx.fillStyle = '#241a10';
  ctx.fill();
  for (const [cx, cy] of [[x - FRAME / 2, y - FRAME / 2], [x + w + FRAME / 2, y - FRAME / 2], [x - FRAME / 2, y + h + FRAME / 2], [x + w + FRAME / 2, y + h + FRAME / 2]]) {
    circ(ctx, cx, cy, 3.4, '#7a5a22');
  }
}

// ------------------------------------------------------------- play screen
export function draw(ctx, now) {
  view.now = now;
  buttons.length = 0;
  wall(ctx);
  if (game.screen === 'menu') drawMenu(ctx, now);
  else drawPlay(ctx, now);
  if (game.overlay === 'help') drawHelp(ctx);
  if (game.overlay === 'pause') drawPause(ctx);
}

function drawPlay(ctx, now) {
  const sc = scene();
  // header
  text(ctx, 'TWINFRAME', 36, 34, 25, INK, 'left', 800, 'Georgia, serif');
  text(ctx, `${game.levelIndex + 1} · ${sc.title} — ${sc.place}`, 36, 66, 17, DIM, 'left', 500);
  // centre counter pill: the number the whole game is about
  const left = remaining();
  const pillW = 330;
  rr(ctx, VIEW.w / 2 - pillW / 2, 14, pillW, 62, 31);
  ctx.fillStyle = left === 0 ? 'rgba(45,212,191,0.22)' : 'rgba(20,30,54,0.85)';
  ctx.fill();
  ctx.strokeStyle = left === 0 ? TEAL : 'rgba(242,176,74,0.75)';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  text(ctx, left === 0 ? 'ALL FOUND ✓' : `${left} LEFT TO FIND`, VIEW.w / 2, 38, 27, left === 0 ? TEAL : AMBER, 'center', 800, 'system-ui, sans-serif');
  text(ctx, `found ${game.found.size} of ${sc.diffs.length}`, VIEW.w / 2, 63, 14.5, DIM, 'center', 600, 'system-ui, sans-serif');
  // score / streak / clock, right
  text(ctx, `${game.score.toLocaleString()} pts`, VIEW.w - 36, 34, 25, INK, 'right', 800, 'system-ui, sans-serif');
  const streakText = game.streak >= 2 ? `🔥 streak ×${game.streak}` : game.mode.name;
  text(ctx, streakText, VIEW.w - 36, 66, 16, game.streak >= 2 ? AMBER : DIM, 'right', 700, 'system-ui, sans-serif');
  // timer bar
  const total = game.mode.timeScale ? sc.seconds * game.mode.timeScale : 0;
  const frac = total ? Math.max(0, game.timeLeft / total) : 1;
  rr(ctx, 36, 92, VIEW.w - 72, 12, 6);
  ctx.fillStyle = 'rgba(90,110,160,0.30)';
  ctx.fill();
  if (frac > 0) {
    rr(ctx, 36, 92, (VIEW.w - 72) * frac, 12, 6);
    ctx.fillStyle = frac < 0.18 ? RED : frac < 0.4 ? AMBER : TEAL;
    ctx.fill();
  }
  const clock = Number.isFinite(game.timeLeft) ? fmtClock(game.timeLeft) : fmtClock(game.elapsed);
  text(ctx, `⏱ ${clock}`, VIEW.w / 2, 98, 14, '#0d1424', 'center', 800, 'system-ui, sans-serif');
  // panels
  drawPanel(ctx, sc, 'left', PANEL.leftX, now);
  drawPanel(ctx, sc, 'right', PANEL.rightX, now);
  panelLabel(ctx, PANEL.leftX, 'ORIGINAL', DIM);
  panelLabel(ctx, PANEL.rightX, game.blink ? 'BLINK — SHOWING ORIGINAL' : 'THE TWIN', game.blink ? AMBER : DIM);
  // footer: progress dots + message + buttons
  const dotY = 622;
  sc.diffs.forEach((diff, i) => {
    const x = 52 + i * 34;
    circ(ctx, x, dotY, 11, game.found.has(diff.id) ? TEAL : 'rgba(120,140,190,0.35)');
    if (game.found.has(diff.id)) text(ctx, '✓', x, dotY + 1, 13, '#0b2e2a', 'center', 900, 'system-ui, sans-serif');
    else text(ctx, `${i + 1}`, x, dotY + 1, 12, DIM, 'center', 700, 'system-ui, sans-serif');
  });
  if (now < game.messageUntil && game.message) {
    text(ctx, game.message, 36, 664, 18.5, INK, 'left', 600);
  } else {
    text(ctx, 'Click a difference in either picture · Z loupe · hold B blink-compare · H hint', 36, 664, 16, DIM, 'left', 500);
  }
  button(ctx, 'hint', 716, 604, 132, 42, `💡 Hint ×${game.hintsLeft}`);
  button(ctx, 'loupe', 858, 604, 118, 42, game.loupe ? '🔍 Loupe on' : '🔍 Loupe');
  button(ctx, 'blink', 986, 604, 118, 42, '👁 Blink');
  button(ctx, 'pause', 1114, 604, 60, 42, '⏸');
  button(ctx, 'menu', 1184, 604, 60, 42, '☰');
  text(ctx, `mistakes ${game.mistakes} · best streak ${game.bestStreak}`, VIEW.w - 36, 664, 15, DIM, 'right', 500, 'system-ui, sans-serif');
  if (game.screen === 'complete') drawComplete(ctx, now);
  if (game.screen === 'failed') drawFailed(ctx);
}


function panelLabel(ctx, px, label, colour) {
  const w = label.length * 8.6 + 26;
  rr(ctx, px + PANEL.w / 2 - w / 2, PANEL.y + 10, w, 26, 13);
  ctx.fillStyle = 'rgba(10,16,30,0.68)';
  ctx.fill();
  text(ctx, label, px + PANEL.w / 2, PANEL.y + 24, 13, colour, 'center', 700, 'system-ui, sans-serif');
}

function drawPanel(ctx, sc, side, px, now) {
  const py = PANEL.y;
  giltFrame(ctx, px, py, PANEL.w, PANEL.h);
  ctx.save();
  rr(ctx, px, py, PANEL.w, PANEL.h, 4);
  ctx.clip();
  const source = side === 'right' && game.blink ? sceneCanvas(sc, 'left') : sceneCanvas(sc, side);
  ctx.drawImage(source, px, py, PANEL.w, PANEL.h);
  // hint ring
  if (game.hintId && now < game.hintUntil) {
    const diff = sc.diffs.find((entry) => entry.id === game.hintId);
    if (diff && !game.found.has(diff.id)) {
      const pulse = 62 + Math.sin(now * 6) * 10;
      ctx.beginPath();
      ctx.arc(px + diff.x, py + diff.y, pulse, 0, Math.PI * 2);
      ctx.strokeStyle = AMBER;
      ctx.lineWidth = 3.4;
      ctx.setLineDash([10, 8]);
      ctx.stroke();
      ctx.setLineDash([]);
      glow(ctx, px + diff.x, py + diff.y, pulse, 'rgba(242,176,74,0.5)', 0.3);
    }
  }
  // found markers on both pictures
  for (const diff of sc.diffs) {
    if (!game.found.has(diff.id)) continue;
    const r = Math.min(40, Math.max(23, diff.r * 0.78));
    ctx.beginPath();
    ctx.arc(px + diff.x, py + diff.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(8,40,36,0.75)';
    ctx.lineWidth = 6.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(px + diff.x, py + diff.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = TEAL;
    ctx.lineWidth = 3.6;
    ctx.stroke();
    circ(ctx, px + diff.x + r * 0.72, py + diff.y - r * 0.72, 11, TEAL);
    text(ctx, '✓', px + diff.x + r * 0.72, py + diff.y - r * 0.72 + 1, 14, '#0b2e2a', 'center', 900, 'system-ui, sans-serif');
  }
  drawEffects(ctx, px, py, side, now);
  // keyboard reticle, mirrored
  if (game.reticle.visible && game.screen === 'play') {
    const { x, y } = game.reticle;
    ctx.beginPath();
    ctx.arc(px + x, py + y, 20, 0, Math.PI * 2);
    ctx.strokeStyle = AMBER;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    line(ctx, px + x - 28, py + y, px + x - 12, py + y, AMBER, 2.6);
    line(ctx, px + x + 12, py + y, px + x + 28, py + y, AMBER, 2.6);
    line(ctx, px + x, py + y - 28, px + x, py + y - 12, AMBER, 2.6);
    line(ctx, px + x, py + y + 12, px + x, py + y + 28, AMBER, 2.6);
    circ(ctx, px + x, py + y, 2.6, AMBER);
  }
  ctx.restore();
  if (game.loupe && game.screen === 'play') drawLoupe(ctx, sc, side, px, py);
}

function drawLoupe(ctx, sc, side, px, py) {
  const mx = view.mouse.x;
  const my = view.mouse.y;
  if (mx < px || mx >= px + PANEL.w || my < py || my >= py + PANEL.h) return;
  const R = 104;
  const zoom = 2.1;
  ctx.save();
  ctx.beginPath();
  ctx.arc(mx, my, R, 0, Math.PI * 2);
  ctx.clip();
  const source = side === 'right' && game.blink ? sceneCanvas(sc, 'left') : sceneCanvas(sc, side);
  // source canvas is 2x; map the loupe window back into it
  const sx = (mx - px) * 2 - (R / zoom) * 2;
  const sy = (my - py) * 2 - (R / zoom) * 2;
  const sw = (R * 2 / zoom) * 2;
  ctx.drawImage(source, sx, sy, sw, sw, mx - R, my - R, R * 2, R * 2);
  ctx.restore();
  ctx.beginPath();
  ctx.arc(mx, my, R, 0, Math.PI * 2);
  ctx.strokeStyle = '#e8c476';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(mx, my, R + 4, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(20,14,8,0.8)';
  ctx.lineWidth = 2;
  ctx.stroke();
  circ(ctx, mx, my, 2.6, AMBER);
  text(ctx, '2×', mx + R - 22, my + R - 18, 16, AMBER, 'center', 800, 'system-ui, sans-serif');
}

function drawEffects(ctx, px, py, side, now) {
  for (let i = effects.length - 1; i >= 0; i--) {
    const fx = effects[i];
    const age = now - fx.at;
    if (age > 1.15) { effects.splice(i, 1); continue; }
    if (fx.kind === 'wrong' && fx.side !== side) continue;
    if (fx.kind === 'ring') {
      const r = 14 + age * 130;
      ctx.beginPath();
      ctx.arc(px + fx.x, py + fx.y, r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(45,212,191,${Math.max(0, 0.9 - age * 0.95)})`;
      ctx.lineWidth = 4;
      ctx.stroke();
    } else if (fx.kind === 'spark') {
      const x = fx.x + fx.vx * age;
      const y = fx.y + fx.vy * age + 120 * age * age;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - age * 1.1);
      circ(ctx, px + x, py + y, 3.2, fx.colour);
      ctx.restore();
    } else if (fx.kind === 'float') {
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - age * 0.95);
      text(ctx, fx.text, px + fx.x, py + fx.y - age * 44, 23, fx.colour, 'center', 900, 'system-ui, sans-serif');
      ctx.restore();
    } else if (fx.kind === 'wrong') {
      const s = 15;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - age * 0.9);
      line(ctx, px + fx.x - s, py + fx.y - s, px + fx.x + s, py + fx.y + s, RED, 5.5);
      line(ctx, px + fx.x + s, py + fx.y - s, px + fx.x - s, py + fx.y + s, RED, 5.5);
      ctx.restore();
    }
  }
}

// ------------------------------------------------------------- menu
function drawMenu(ctx, now) {
  text(ctx, 'T W I N F R A M E', VIEW.w / 2, 62, 52, INK, 'center', 800, 'Georgia, serif');
  text(ctx, 'Six picture pairs hang in the atelier. Each twin hides its differences in plain sight.', VIEW.w / 2, 104, 18.5, DIM, 'center', 500);
  // mode pills
  const modes = Object.values(MODES);
  modes.forEach((mode, i) => {
    const x = VIEW.w / 2 - 330 + i * 224;
    const active = game.mode.id === mode.id;
    rr(ctx, x, 128, 212, 44, 22);
    ctx.fillStyle = active ? 'rgba(45,212,191,0.24)' : 'rgba(70,90,140,0.28)';
    ctx.fill();
    ctx.strokeStyle = active ? TEAL : 'rgba(184,194,216,0.4)';
    ctx.lineWidth = active ? 2.4 : 1.4;
    ctx.stroke();
    text(ctx, mode.name, x + 106, 150, 19, active ? TEAL : INK, 'center', 800, 'system-ui, sans-serif');
    buttons.push({ id: `mode:${mode.id}`, x, y: 128, w: 212, h: 44 });
  });
  text(ctx, game.mode.blurb, VIEW.w / 2, 192, 15.5, DIM, 'center', 500);
  // scene cards with live thumbnails of the real paintings
  SCENES.forEach((sc, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 66 + col * 392;
    const y = 216 + row * 222;
    const w = 368;
    const h = 202;
    const locked = i >= game.unlocked;
    const hover = !locked && view.mouse.x >= x && view.mouse.x < x + w && view.mouse.y >= y && view.mouse.y < y + h;
    rr(ctx, x, y, w, h, 14);
    ctx.fillStyle = hover ? 'rgba(90,120,190,0.34)' : 'rgba(38,52,88,0.55)';
    ctx.fill();
    ctx.strokeStyle = hover ? AMBER : 'rgba(184,194,216,0.35)';
    ctx.lineWidth = hover ? 2.6 : 1.4;
    ctx.stroke();
    ctx.save();
    rr(ctx, x + 10, y + 10, w - 20, 118, 9);
    ctx.clip();
    ctx.drawImage(sceneCanvas(sc, 'left'), 0, 170, PANEL.w * 2, 402, x + 10, y + 10, w - 20, 118);
    if (locked) {
      ctx.fillStyle = 'rgba(10,14,26,0.72)';
      ctx.fillRect(x + 10, y + 10, w - 20, 118);
      text(ctx, '🔒', x + w / 2, y + 66, 34, INK, 'center');
    }
    ctx.restore();
    text(ctx, `${i + 1}. ${sc.title}`, x + 16, y + 148, 20, locked ? DIM : INK, 'left', 700);
    const stars = game.stars[sc.id] ?? 0;
    for (let s = 0; s < 3; s++) star5(ctx, x + w - 74 + s * 26, y + 148, 10, s < stars ? '#ffd94d' : 'rgba(140,155,190,0.4)');
    text(ctx, locked ? 'Clear the picture before to unlock' : `${sc.diffs.length} diffs · ${fmtClock(sc.seconds)} · ${sc.blurb}`,
      x + 16, y + 178, 13.5, DIM, 'left', 500);
    if (!locked) buttons.push({ id: `level:${i}`, x, y, w, h });
  });
  text(ctx, `★ ${totalStars()} / ${SCENES.length * 3} stars · best total ${game.totalScore.toLocaleString()} pts`,
    66, 684, 17, AMBER, 'left', 700, 'system-ui, sans-serif');
  text(ctx, 'Click a picture to play · ? help · M mute', VIEW.w - 66, 684, 16, DIM, 'right', 500);
  void now;
}

// ------------------------------------------------------------- overlays
function shade(ctx) {
  ctx.fillStyle = 'rgba(8,12,22,0.72)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
}

function panelCard(ctx, w, h) {
  const x = VIEW.w / 2 - w / 2;
  const y = VIEW.h / 2 - h / 2;
  rr(ctx, x, y, w, h, 20);
  ctx.fillStyle = '#1a2440';
  ctx.fill();
  ctx.strokeStyle = 'rgba(232,196,118,0.8)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  return { x, y };
}

function drawComplete(ctx, now) {
  shade(ctx);
  const r = game.result;
  const { x, y } = panelCard(ctx, 700, 540);
  text(ctx, 'PICTURE CLEARED', VIEW.w / 2, y + 52, 36, TEAL, 'center', 800, 'Georgia, serif');
  text(ctx, `${scene().title} — every difference ringed`, VIEW.w / 2, y + 90, 18, DIM, 'center', 500);
  for (let s = 0; s < 3; s++) {
    const pop = 1 + Math.max(0, 0.35 - Math.abs(now % 3 - s * 0.4)) * 0.4;
    star5(ctx, VIEW.w / 2 - 64 + s * 64, y + 140, (s < r.stars ? 27 : 22) * pop, s < r.stars ? '#ffd94d' : 'rgba(140,155,190,0.35)');
  }
  const stats = [
    ['Score', `${r.score.toLocaleString()} pts`],
    ['Time', fmtClock(r.elapsed)],
    ['Mistakes', `${r.mistakes}`],
    ['Hints used', `${r.hintsUsed}`],
    ['Best streak', `×${r.bestStreak}`],
    ['Time bonus', `+${r.timeBonus}`],
  ];
  stats.forEach(([label, value], i) => {
    const cx = x + 120 + (i % 3) * 230;
    const cy = y + 206 + Math.floor(i / 3) * 62;
    text(ctx, label.toUpperCase(), cx, cy, 13, DIM, 'center', 700, 'system-ui, sans-serif');
    text(ctx, value, cx, cy + 27, 24, INK, 'center', 800, 'system-ui, sans-serif');
  });
  if (r.cleanBonus) text(ctx, `Clean clear bonus +${r.cleanBonus} — no mistakes, no hints.`, VIEW.w / 2, y + 348, 17, AMBER, 'center', 700);
  // the differences, named — proof the hunt was fair
  const labels = scene().diffs.map((diff) => diff.label);
  labels.forEach((label, i) => {
    const cx = x + 56 + (i % 2) * 330;
    const cy = y + 384 + Math.floor(i / 2) * 24;
    if (cy < y + 486) text(ctx, `✓ ${label}`, cx, cy, 13.5, DIM, 'left', 500);
  });
  const hasNext = game.levelIndex < SCENES.length - 1;
  if (hasNext) button(ctx, 'next', VIEW.w / 2 - 318, y + 478, 204, 46, 'Next picture →', { primary: true });
  button(ctx, 'replay', VIEW.w / 2 - (hasNext ? 102 : 216), y + 478, 204, 46, '↻ Replay');
  button(ctx, 'menu', VIEW.w / 2 + (hasNext ? 114 : 12), y + 478, 204, 46, '☰ Atelier');
}

function drawFailed(ctx) {
  shade(ctx);
  const r = game.result;
  const { y } = panelCard(ctx, 620, 420);
  text(ctx, 'TIME GONE', VIEW.w / 2, y + 58, 38, RED, 'center', 800, 'Georgia, serif');
  text(ctx, `${scene().title} keeps ${r.total - r.found} secret${r.total - r.found === 1 ? '' : 's'} a little longer.`,
    VIEW.w / 2, y + 102, 19, DIM, 'center', 500);
  text(ctx, `Found ${r.found} of ${r.total} · ${r.score.toLocaleString()} pts · best streak ×${r.bestStreak}`,
    VIEW.w / 2, y + 150, 20, INK, 'center', 700, 'system-ui, sans-serif');
  const missed = scene().diffs.filter((diff) => !game.found.has(diff.id));
  text(ctx, 'Still hiding:', VIEW.w / 2, y + 196, 16, AMBER, 'center', 700, 'system-ui, sans-serif');
  missed.slice(0, 6).forEach((diff, i) => {
    text(ctx, `· ${diff.label}`, VIEW.w / 2, y + 226 + i * 26, 16, DIM, 'center', 500);
  });
  button(ctx, 'replay', VIEW.w / 2 - 216, y + 344, 200, 46, '↻ Try again', { primary: true });
  button(ctx, 'menu', VIEW.w / 2 + 16, y + 344, 200, 46, '☰ Atelier');
}

function drawPause(ctx) {
  shade(ctx);
  const { y } = panelCard(ctx, 460, 380);
  text(ctx, 'PAUSED', VIEW.w / 2, y + 58, 36, INK, 'center', 800, 'Georgia, serif');
  text(ctx, 'The pictures wait. They are good at that.', VIEW.w / 2, y + 98, 17, DIM, 'center', 500);
  button(ctx, 'resume', VIEW.w / 2 - 130, y + 136, 260, 48, '▶ Keep looking', { primary: true });
  button(ctx, 'replay', VIEW.w / 2 - 130, y + 198, 260, 48, '↻ Restart picture');
  button(ctx, 'help', VIEW.w / 2 - 130, y + 260, 260, 48, '? How to play');
  button(ctx, 'menu', VIEW.w / 2 - 130, y + 322, 260, 48, '☰ Atelier');
}

function drawHelp(ctx) {
  shade(ctx);
  const { x, y } = panelCard(ctx, 680, 548);
  text(ctx, 'HOW TO PLAY', VIEW.w / 2, y + 52, 34, INK, 'center', 800, 'Georgia, serif');
  text(ctx, 'Two near-identical pictures. Click every difference — in either one.', VIEW.w / 2, y + 92, 17.5, DIM, 'center', 500);
  KEYS_HELP.forEach(([key, what], i) => {
    const cy = y + 138 + i * 38;
    rr(ctx, x + 56, cy - 16, 190, 32, 8);
    ctx.fillStyle = 'rgba(90,120,190,0.30)';
    ctx.fill();
    text(ctx, key, x + 151, cy + 1, 15.5, AMBER, 'center', 800, 'system-ui, sans-serif');
    text(ctx, what, x + 268, cy + 1, 16.5, INK, 'left', 500);
  });
  button(ctx, 'close-help', VIEW.w / 2 - 110, y + 486, 220, 46, 'Back to the pictures', { primary: true });
}
