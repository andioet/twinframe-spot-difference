// Scenes 1-2: a harbour at dusk and an alpine village. Each painter takes
// the set of difference ids active in the right-hand picture (empty for the
// left) and branches on it, so the pair can never drift apart by accident.
import { circ, cloud, ell, glow, gull, lantern, line, pine, poly, rng, rr, skyGrad, stars, windowLit } from './art.js';

// ---------------------------------------------------------------- harbour
export const HARBOR_DIFFS = [
  { id: 'lamp', x: 82, y: 84, r: 36, label: 'The lighthouse lamp burns teal, not amber' },
  { id: 'gull', x: 318, y: 62, r: 34, label: 'One gull has flown off' },
  { id: 'sail', x: 275, y: 278, r: 40, label: 'The big sail carries a moon, not a sun' },
  { id: 'window', x: 526, y: 222, r: 30, label: 'A harbour-house window has gone dark' },
  { id: 'flag', x: 404, y: 150, r: 32, label: 'The boathouse flag changed colour' },
  { id: 'buoy', x: 356, y: 372, r: 30, label: 'The buoy lost its white stripe' },
  { id: 'cat', x: 148, y: 388, r: 34, label: 'The quay cat is gone' },
  { id: 'lantern', x: 548, y: 350, r: 32, label: 'The quay lantern turned violet' },
];

export function paintHarbor(ctx, w, h, d) {
  skyGrad(ctx, w, h, [[0, '#2c2a55'], [0.42, '#7a4470'], [0.66, '#e2703a'], [0.72, '#f2a65a']]);
  stars(ctx, w, 120, 11, 46);
  glow(ctx, 300, 268, 150, 'rgba(255,170,80,0.8)', 0.55);
  circ(ctx, 300, 272, 34, '#ffd9a0');
  cloud(ctx, 150, 66, 1.1, '#4a3a6e', 0.85);
  cloud(ctx, 452, 44, 0.9, '#55406f', 0.8);
  cloud(ctx, 540, 104, 0.7, '#6e4468', 0.75);
  // gulls — one is a difference
  gull(ctx, 238, 84, 1, '#f6e8dc');
  gull(ctx, 276, 108, 0.8, '#f6e8dc', -1);
  if (!d.has('gull')) gull(ctx, 318, 62, 1.05, '#fff3e2');
  gull(ctx, 368, 96, 0.75, '#f6e8dc');
  gull(ctx, 196, 128, 0.65, '#e9d8e8', -1);
  // far headland
  poly(ctx, [[330, 272], [430, 216], [520, 238], [592, 258], [592, 290], [330, 290]], '#3d315f');
  // sea
  const sea = ctx.createLinearGradient(0, 272, 0, h);
  sea.addColorStop(0, '#b45a4e'); sea.addColorStop(0.25, '#5d4a7a'); sea.addColorStop(1, '#232c52');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 272, w, h - 272);
  const rand = rng(23);
  for (let i = 0; i < 90; i++) {
    const x = rand() * w, y = 282 + rand() * 150, len = 8 + rand() * 26;
    const nearSun = Math.abs(x - 300) < 70;
    line(ctx, x, y, x + len, y, nearSun ? 'rgba(255,190,110,0.75)' : 'rgba(190,200,240,0.35)', 2);
  }
  // lighthouse on its rock
  poly(ctx, [[8, 330], [52, 286], [116, 282], [158, 330], [150, 372], [16, 372]], '#2e2a44');
  poly(ctx, [[30, 330], [70, 300], [104, 330]], '#3d3760');
  for (let i = 0; i < 5; i++) {
    const y0 = 118 + i * 34, spread = i * 3.2;
    poly(ctx, [[66 - spread, y0], [98 + spread, y0], [100 + spread + 3, y0 + 34], [64 - spread - 3, y0 + 34]], i % 2 ? '#e8e2d4' : '#c8433c');
  }
  ctx.fillStyle = '#33304e';
  ctx.fillRect(58, 104, 48, 16);
  const lampColour = d.has('lamp') ? '#2dd4bf' : '#ffbe55';
  glow(ctx, 82, 88, 66, d.has('lamp') ? 'rgba(45,212,191,0.8)' : 'rgba(255,180,70,0.85)', 0.75);
  rr(ctx, 68, 72, 28, 32, 4); ctx.fillStyle = lampColour; ctx.fill();
  line(ctx, 82, 72, 82, 104, '#33304e', 3);
  poly(ctx, [[62, 72], [102, 72], [82, 50]], '#33304e');
  circ(ctx, 82, 47, 4, '#c8433c');
  windowLit(ctx, 76, 196, 12, 16, true, '#4a2430');
  windowLit(ctx, 76, 262, 12, 16, false, '#4a2430');
  // harbour houses, right shore
  const houses = [
    [372, 196, 54, 66, '#8a5a68', '#4a2f42'], [428, 182, 60, 80, '#a06a52', '#54382e'],
    [490, 200, 52, 62, '#6e5a7e', '#3c2f4e'], [540, 188, 52, 74, '#96604e', '#4e3226'],
  ];
  for (const [x, y, hw, hh, wall, roof] of houses) {
    ctx.fillStyle = wall; ctx.fillRect(x, y, hw, hh);
    poly(ctx, [[x - 5, y], [x + hw + 5, y], [x + hw / 2, y - 26]], roof);
    windowLit(ctx, x + 9, y + 14, 13, 17, true);
    windowLit(ctx, x + hw - 22, y + 14, 13, 17, !(d.has('window') && x === 490));
    ctx.fillStyle = '#3a2a30'; ctx.fillRect(x + hw / 2 - 7, y + hh - 26, 14, 26);
  }
  // boathouse flag — a difference
  line(ctx, 404, 196, 404, 138, '#2e2a3a', 3);
  poly(ctx, [[404, 138], [434, 146], [404, 156]], d.has('flag') ? '#3a7bd5' : '#d64541');
  // boats
  boat(ctx, 252, 330, 1.15, '#7a3b2e', '#f3ead8', d.has('sail') ? 'moon' : 'sun');
  boat(ctx, 452, 316, 0.72, '#33526e', '#e8ddc8', 'stripe');
  boat(ctx, 150, 306, 0.55, '#4e5e3a', '#efe6d2', 'plain');
  // buoy — a difference
  ell(ctx, 356, 384, 22, 6, 'rgba(20,24,48,0.5)');
  poly(ctx, [[342, 382], [370, 382], [362, 356], [350, 356]], '#d64541');
  if (!d.has('buoy')) { ctx.fillStyle = '#f3ead8'; ctx.fillRect(345, 366, 22, 7); }
  circ(ctx, 356, 352, 5, '#ffd97a');
  glow(ctx, 356, 352, 20, 'rgba(255,200,90,0.7)', 0.5);
  // quay foreground
  ctx.fillStyle = '#3b3148';
  ctx.fillRect(0, 398, w, 54);
  for (let x = 6; x < w; x += 46) line(ctx, x, 400, x - 8, 450, 'rgba(0,0,0,0.35)', 3);
  line(ctx, 0, 398, w, 398, '#57486a', 4);
  crate(ctx, 96, 372, 34); crate(ctx, 128, 384, 26); crate(ctx, 452, 378, 30);
  barrel(ctx, 196, 382); barrel(ctx, 222, 386);
  // cat on the crates — a difference
  if (!d.has('cat')) cat(ctx, 148, 386);
  // lantern posts
  lanternPost(ctx, 286, 398, '#ffb84d');
  lanternPost(ctx, 532, 398, d.has('lantern') ? '#a78bfa' : '#ffb84d');
  // rope coils and gull on a post
  ctx.strokeStyle = '#a98a5f'; ctx.lineWidth = 3;
  for (const r of [13, 9, 5]) { ctx.beginPath(); ctx.ellipse(352, 428, r, r * 0.45, 0, 0, Math.PI * 2); ctx.stroke(); }
  line(ctx, 44, 452, 44, 408, '#2e2a3a', 6);
  ell(ctx, 44, 400, 11, 8, '#f4f7fa');
  circ(ctx, 54, 394, 6, '#f4f7fa');
  poly(ctx, [[59, 394], [68, 397], [59, 399]], '#f59e0b');
}

function boat(ctx, x, y, s, hull, sail, emblem) {
  line(ctx, x, y - 6 * s, x, y - 96 * s, '#4a3428', 4 * s);
  poly(ctx, [[x + 4 * s, y - 94 * s], [x + 4 * s, y - 14 * s], [x + 52 * s, y - 14 * s]], sail);
  poly(ctx, [[x - 4 * s, y - 88 * s], [x - 4 * s, y - 14 * s], [x - 38 * s, y - 14 * s]], sail);
  if (emblem === 'sun') { circ(ctx, x + 20 * s, y - 48 * s, 11 * s, '#e2703a'); circ(ctx, x + 20 * s, y - 48 * s, 6 * s, '#f2a65a'); }
  if (emblem === 'moon') {
    circ(ctx, x + 20 * s, y - 48 * s, 11 * s, '#33526e');
    circ(ctx, x + 26 * s, y - 52 * s, 9 * s, sail);
  }
  if (emblem === 'stripe') { ctx.fillStyle = '#c8433c'; ctx.fillRect(x + 6 * s, y - 34 * s, 34 * s, 7 * s); }
  poly(ctx, [[x - 46 * s, y - 10 * s], [x + 58 * s, y - 10 * s], [x + 42 * s, y + 14 * s], [x - 30 * s, y + 14 * s]], hull);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(x - 46 * s, y - 10 * s, 104 * s, 5 * s);
  ell(ctx, x + 4 * s, y + 20 * s, 52 * s, 6 * s, 'rgba(20,24,48,0.45)');
}

function crate(ctx, x, y, s) {
  ctx.fillStyle = '#8a6544'; ctx.fillRect(x, y, s, s);
  ctx.strokeStyle = '#5f422a'; ctx.lineWidth = 3; ctx.strokeRect(x + 2, y + 2, s - 4, s - 4);
  line(ctx, x, y, x + s, y + s, '#5f422a', 3);
  line(ctx, x + s, y, x, y + s, '#5f422a', 3);
}

function barrel(ctx, x, y) {
  rr(ctx, x - 13, y - 30, 26, 32, 7); ctx.fillStyle = '#6e4a30'; ctx.fill();
  ctx.fillStyle = '#3a3f4a';
  ctx.fillRect(x - 13, y - 24, 26, 4); ctx.fillRect(x - 13, y - 8, 26, 4);
}

function cat(ctx, x, y) {
  ell(ctx, x, y, 17, 11, '#e08a3c');
  circ(ctx, x + 15, y - 9, 9, '#e08a3c');
  poly(ctx, [[x + 8, y - 15], [x + 11, y - 24], [x + 15, y - 16]], '#e08a3c');
  poly(ctx, [[x + 16, y - 16], [x + 21, y - 24], [x + 23, y - 14]], '#e08a3c');
  ctx.beginPath();
  ctx.moveTo(x - 16, y + 2);
  ctx.quadraticCurveTo(x - 30, y - 4, x - 27, y - 20);
  ctx.strokeStyle = '#e08a3c'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.stroke();
  circ(ctx, x + 18, y - 10, 1.8, '#26303e');
  circ(ctx, x + 23, y - 10, 1.8, '#26303e');
}

function lanternPost(ctx, x, y, colour) {
  line(ctx, x, y, x, y - 62, '#241f30', 5);
  line(ctx, x, y - 62, x + 16, y - 62, '#241f30', 4);
  glow(ctx, x + 16, y - 46, 42, 'rgba(255,180,80,0.65)', 0.55);
  rr(ctx, x + 8, y - 60, 16, 22, 4); ctx.fillStyle = colour; ctx.fill();
  line(ctx, x + 16, y - 60, x + 16, y - 38, 'rgba(40,26,20,0.7)', 2);
  poly(ctx, [[x + 5, y - 60], [x + 27, y - 60], [x + 16, y - 70]], '#241f30');
}

// ----------------------------------------------------------------- alpine
export const ALPINE_DIFFS = [
  { id: 'smoke', x: 222, y: 132, r: 50, label: 'The chalet chimney stopped smoking' },
  { id: 'scarf', x: 330, y: 356, r: 32, label: 'The snowman traded its red scarf for blue' },
  { id: 'skis', x: 452, y: 386, r: 34, label: 'A pair of skis vanished from the rack' },
  { id: 'window', x: 228, y: 256, r: 28, label: 'An upstairs window went dark' },
  { id: 'bird', x: 500, y: 96, r: 32, label: 'A bird left the wire' },
  { id: 'sled', x: 96, y: 392, r: 36, label: 'The sled turned green' },
  { id: 'star', x: 540, y: 236, r: 30, label: 'The pine lost its star' },
  { id: 'bell', x: 396, y: 196, r: 30, label: 'The chapel bell is missing' },
];

export function paintAlpine(ctx, w, h, d) {
  skyGrad(ctx, w, h, [[0, '#7fb2dd'], [0.55, '#c8dff2'], [1, '#eef6fc']]);
  glow(ctx, 84, 64, 90, 'rgba(255,240,190,0.9)', 0.7);
  circ(ctx, 84, 64, 27, '#fff3c4');
  cloud(ctx, 300, 58, 1.0, '#ffffff', 0.95);
  cloud(ctx, 500, 120, 0.75, '#ffffff', 0.9);
  cloud(ctx, 140, 118, 0.65, '#f4f9fd', 0.9);
  // peaks
  poly(ctx, [[-20, 280], [120, 96], [250, 280]], '#8fa8c8');
  poly(ctx, [[120, 96], [158, 150], [132, 166], [112, 148], [92, 162]], '#ffffff');
  poly(ctx, [[180, 280], [340, 70], [500, 280]], '#7d99c0');
  poly(ctx, [[340, 70], [386, 132], [356, 150], [336, 128], [312, 146]], '#ffffff');
  poly(ctx, [[420, 280], [540, 140], [620, 280]], '#93aecf');
  poly(ctx, [[540, 140], [570, 182], [548, 194], [532, 178], [516, 190]], '#ffffff');
  // wire with birds — one is a difference
  ctx.beginPath();
  ctx.moveTo(430, 78);
  ctx.quadraticCurveTo(510, 108, 592, 84);
  ctx.strokeStyle = 'rgba(40,50,70,0.65)'; ctx.lineWidth = 2; ctx.stroke();
  birdOnWire(ctx, 468, 92);
  if (!d.has('bird')) birdOnWire(ctx, 500, 97);
  birdOnWire(ctx, 532, 96);
  // snowy ground
  ctx.fillStyle = '#f2f7fc';
  ctx.fillRect(0, 278, w, h - 278);
  ell(ctx, 120, 452, 260, 60, '#e4eef8');
  ell(ctx, 500, 458, 240, 66, '#e9f1f9');
  const rand = rng(41);
  for (let i = 0; i < 60; i++) circ(ctx, rand() * w, 292 + rand() * 150, 1.6, 'rgba(160,190,225,0.7)');
  // pines behind the village
  pine(ctx, 36, 320, 1.0, '#245c48', true);
  pine(ctx, 66, 306, 0.75, '#1e5240', true);
  pine(ctx, 566, 322, 0.95, '#245c48', true);
  pine(ctx, 318, 300, 0.6, '#2a6650', true);
  // main chalet
  chalet(ctx, 104, 226, 150, 104, '#8a5a3c', '#5f3a26', d);
  // smoke — a difference
  if (!d.has('smoke')) {
    for (let i = 0; i < 5; i++) {
      ctx.save(); ctx.globalAlpha = 0.75 - i * 0.12;
      circ(ctx, 205 + i * 13, 162 - i * 17, 9 + i * 4, '#ffffff');
      ctx.restore();
    }
  }
  // smaller chalet
  chalet(ctx, 420, 262, 104, 76, '#7a4e34', '#4e3020', null);
  // chapel with bell tower — bell is a difference
  ctx.fillStyle = '#e8e0d0'; ctx.fillRect(366, 250, 62, 74);
  poly(ctx, [[360, 250], [434, 250], [397, 218]], '#6e4a34');
  ctx.fillStyle = '#ded2bc'; ctx.fillRect(384, 176, 26, 52);
  poly(ctx, [[380, 176], [414, 176], [397, 146]], '#4e5e6e');
  line(ctx, 397, 146, 397, 132, '#4e5e6e', 3);
  line(ctx, 390, 138, 404, 138, '#4e5e6e', 3);
  rr(ctx, 389, 186, 16, 24, 7); ctx.fillStyle = '#3a4656'; ctx.fill();
  if (!d.has('bell')) {
    poly(ctx, [[391, 204], [403, 204], [400, 190], [394, 190]], '#e8b33c');
    circ(ctx, 397, 207, 3, '#c98f1e');
  }
  windowLit(ctx, 388, 272, 18, 26, true, '#6e5638');
  // decorated pine — star is a difference
  pine(ctx, 540, 372, 1.25, '#1e5c46', true);
  const orn = rng(7);
  const ornColours = ['#d64541', '#e8b33c', '#3a7bd5', '#e2703a'];
  for (let i = 0; i < 16; i++) {
    const t = orn(), y = 372 - 18 - t * 78, spread = (1 - t) * 30;
    circ(ctx, 540 + (orn() * 2 - 1) * spread, y, 3.6, ornColours[i % 4]);
  }
  if (!d.has('star')) star5(ctx, 540, 252, 11, '#ffd94d');
  // snowman — scarf is a difference
  ell(ctx, 330, 402, 34, 10, 'rgba(150,180,215,0.6)');
  circ(ctx, 330, 382, 27, '#ffffff');
  circ(ctx, 330, 342, 19, '#ffffff');
  circ(ctx, 323, 338, 2.6, '#26303e'); circ(ctx, 337, 338, 2.6, '#26303e');
  poly(ctx, [[330, 343], [352, 347], [330, 350]], '#e2703a');
  ctx.fillStyle = d.has('scarf') ? '#3a7bd5' : '#d64541';
  rr(ctx, 312, 354, 36, 10, 5); ctx.fill();
  rr(ctx, 340, 362, 10, 26, 4); ctx.fill();
  line(ctx, 306, 378, 276, 356, '#6e4a30', 4);
  line(ctx, 354, 378, 384, 352, '#6e4a30', 4);
  circ(ctx, 330, 378, 3, '#26303e'); circ(ctx, 330, 392, 3, '#26303e');
  // sled — a difference
  const sledColour = d.has('sled') ? '#2f9e6e' : '#c8433c';
  line(ctx, 58, 414, 142, 414, '#8a6544', 5);
  ctx.beginPath(); ctx.arc(146, 406, 9, Math.PI * 0.4, Math.PI * 1.5); ctx.strokeStyle = '#8a6544'; ctx.lineWidth = 5; ctx.stroke();
  for (let i = 0; i < 4; i++) { ctx.fillStyle = sledColour; ctx.fillRect(64 + i * 20, 394, 15, 7); }
  line(ctx, 70, 401, 70, 412, '#6e4a30', 4); line(ctx, 128, 401, 128, 412, '#6e4a30', 4);
  // ski rack — a difference
  line(ctx, 424, 404, 486, 404, '#6e4a30', 5);
  skiPair(ctx, 436, '#d64541');
  if (!d.has('skis')) skiPair(ctx, 456, '#3a7bd5');
  skiPair(ctx, 476, '#e8b33c');
  // path, footprints, fence, lantern
  poly(ctx, [[250, 452], [300, 452], [288, 352], [262, 352]], 'rgba(190,212,238,0.8)');
  const feet = rng(9);
  for (let i = 0; i < 8; i++) ell(ctx, 268 + (i % 2) * 14 + feet() * 4, 446 - i * 12, 4, 6, 'rgba(150,180,215,0.8)');
  for (let x = 14; x < 90; x += 18) { ctx.fillStyle = '#7a5a40'; ctx.fillRect(x, 356, 5, 26); }
  line(ctx, 10, 364, 96, 364, '#7a5a40', 4);
  lantern(ctx, 296, 318, 0.8, '#ffb84d');
  line(ctx, 296, 452, 296, 306, '#4a3a2c', 5);
}

function chalet(ctx, x, y, w, h, wall, roof, d) {
  ctx.fillStyle = wall; ctx.fillRect(x, y, w, h);
  for (let i = 1; i < 5; i++) line(ctx, x, y + (h / 5) * i, x + w, y + (h / 5) * i, 'rgba(0,0,0,0.18)', 2);
  poly(ctx, [[x - 14, y + 4], [x + w + 14, y + 4], [x + w / 2, y - 44]], roof);
  poly(ctx, [[x - 14, y + 4], [x + w + 14, y + 4], [x + w / 2, y - 44]], 'rgba(255,255,255,0)');
  ctx.beginPath();
  ctx.moveTo(x - 14, y + 4); ctx.lineTo(x + w / 2, y - 44); ctx.lineTo(x + w + 14, y + 4);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.fillStyle = '#6e4a34'; ctx.fillRect(x + w * 0.62, y - 52, 16, 30);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(x + w * 0.62 - 2, y - 56, 20, 6);
  const dark = d && d.has('window') && w > 120;
  windowLit(ctx, x + 16, y + 18, 20, 24, true, '#4a3424');
  windowLit(ctx, x + w - 36, y + 18, 20, 24, !dark, '#4a3424');
  windowLit(ctx, x + 16, y + h - 40, 20, 24, true, '#4a3424');
  ctx.fillStyle = '#4a3424'; ctx.fillRect(x + w / 2 - 13, y + h - 46, 26, 46);
  circ(ctx, x + w / 2 + 7, y + h - 22, 2.6, '#e8b33c');
  // window boxes
  ctx.fillStyle = '#a03a34';
  ctx.fillRect(x + 13, y + 44, 26, 7); ctx.fillRect(x + w - 39, y + 44, 26, 7);
}

function birdOnWire(ctx, x, y) {
  ell(ctx, x, y, 9, 7, '#33415c');
  circ(ctx, x + 8, y - 6, 5.5, '#33415c');
  poly(ctx, [[x + 13, y - 6], [x + 19, y - 4], [x + 13, y - 3]], '#e8b33c');
  poly(ctx, [[x - 8, y], [x - 18, y + 7], [x - 6, y + 6]], '#26334a');
  circ(ctx, x + 9, y - 7, 1.4, '#ffffff');
  line(ctx, x, y + 7, x, y + 12, '#26334a', 2);
}

function skiPair(ctx, x, colour) {
  for (const dx of [-4, 4]) {
    line(ctx, x + dx, 404, x + dx + 10, 340, colour, 4.5);
    ctx.beginPath(); ctx.arc(x + dx + 13, 338, 5, Math.PI * 0.9, Math.PI * 1.9);
    ctx.strokeStyle = colour; ctx.lineWidth = 4; ctx.stroke();
  }
}

export function star5(ctx, x, y, r, fill) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.45 : r;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
}
