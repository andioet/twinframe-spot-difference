// Scenes 3-4: a night market and a glasshouse garden. Same contract as the
// coast scenes: the painter branches on the active difference ids.
import { circ, cloud, ell, figure, glow, lantern, line, poly, rng, roundTree, rr, skyGrad, stars, windowLit } from './art.js';

// ------------------------------------------------------------- night market
export const MARKET_DIFFS = [
  { id: 'lantern', x: 100, y: 140, r: 30, label: 'A string lantern went out' },
  { id: 'sign', x: 458, y: 210, r: 34, label: 'The noodle sign lost its steam swirl' },
  { id: 'umbrella', x: 300, y: 205, r: 72, label: 'The big umbrella turned teal' },
  { id: 'melons', x: 100, y: 320, r: 32, label: 'One melon left the pyramid' },
  { id: 'cat', x: 494, y: 388, r: 44, label: 'The stall cat swapped sides of the crate' },
  { id: 'hat', x: 206, y: 368, r: 30, label: 'A shopper lost her hat' },
  { id: 'buns', x: 398, y: 312, r: 30, label: 'The steamer holds one bun fewer' },
  { id: 'moon', x: 540, y: 58, r: 46, label: 'The moon shrank behind a cloud' },
  { id: 'flag', x: 356, y: 120, r: 28, label: 'A bunting flag changed colour' },
];

export function paintMarket(ctx, w, h, d) {
  skyGrad(ctx, w, h, [[0, '#171a38'], [0.5, '#33254e'], [0.78, '#5c3358']]);
  stars(ctx, w, 150, 31, 70);
  // moon — a difference (cloud covers more of it)
  glow(ctx, 540, 56, 70, 'rgba(240,240,210,0.7)', 0.5);
  circ(ctx, 540, 56, 24, '#f5efce');
  circ(ctx, 531, 48, 5, '#e3d9b4'); circ(ctx, 549, 64, 4, '#e3d9b4');
  if (d.has('moon')) cloud(ctx, 548, 66, 0.85, '#2c2450', 0.97);
  else cloud(ctx, 470, 84, 0.6, '#2c2450', 0.85);
  // rooftops behind the stalls
  const roofs = [[0, 150, 120], [104, 128, 110], [206, 158, 130], [330, 122, 116], [440, 146, 152]];
  for (const [x, y, rw] of roofs) {
    ctx.fillStyle = '#241d40'; ctx.fillRect(x, y, rw, 190);
    poly(ctx, [[x - 6, y], [x + rw + 6, y], [x + rw / 2, y - 34]], '#1a1533');
    const rand = rng(x + 3);
    for (let i = 0; i < 6; i++) {
      const wx = x + 12 + rand() * (rw - 34), wy = y + 16 + rand() * 110;
      windowLit(ctx, wx, wy, 13, 17, rand() > 0.35, '#171233');
    }
  }
  // lantern strings
  lanternString(ctx, -10, 66, 300, 128, d);
  lanternString(ctx, 292, 128, 602, 58, null);
  // bunting — one flag is a difference
  ctx.beginPath();
  ctx.moveTo(240, 96);
  ctx.quadraticCurveTo(360, 150, 480, 100);
  ctx.strokeStyle = 'rgba(230,220,255,0.5)'; ctx.lineWidth = 2; ctx.stroke();
  const bunt = ['#d64541', '#e8b33c', '#2dd4bf', '#e2703a', '#a78bfa', '#3a7bd5', '#d64541', '#e8b33c', '#2dd4bf'];
  for (let i = 0; i < bunt.length; i++) {
    const t = (i + 0.5) / bunt.length;
    const x = (1 - t) * (1 - t) * 240 + 2 * (1 - t) * t * 360 + t * t * 480;
    const y = (1 - t) * (1 - t) * 96 + 2 * (1 - t) * t * 150 + t * t * 100;
    let colour = bunt[i];
    if (d.has('flag') && i === 4) colour = '#f4f7fa';
    poly(ctx, [[x - 10, y], [x + 10, y], [x, y + 22]], colour);
  }
  // street
  ctx.fillStyle = '#2b2140';
  ctx.fillRect(0, 378, w, h - 378);
  const cobble = rng(53);
  for (let i = 0; i < 70; i++) {
    ell(ctx, cobble() * w, 386 + cobble() * 58, 13 + cobble() * 12, 5, 'rgba(120,105,170,0.35)');
  }
  glow(ctx, 300, 420, 260, 'rgba(255,170,80,0.35)', 0.35);
  // left stall: fruit
  stall(ctx, 34, 252, 168, '#c8433c', '#f3ead8');
  // melon pyramid — one melon is a difference
  const melonAt = (x, y) => { ell(ctx, x, y, 17, 13, '#3f9e4d'); line(ctx, x - 8, y - 11, x - 8, y + 11, '#2c7a3a', 3); line(ctx, x + 7, y - 11, x + 7, y + 11, '#2c7a3a', 3); };
  melonAt(66, 362); melonAt(100, 362); melonAt(134, 362); melonAt(168, 362);
  melonAt(83, 340); melonAt(117, 340); melonAt(151, 340);
  if (!d.has('melons')) melonAt(100, 318);
  melonAt(134, 318);
  for (let i = 0; i < 4; i++) circ(ctx, 178 + i * 14, 366, 7.5, '#e2703a');
  for (let i = 0; i < 4; i++) circ(ctx, 158 + i * 14, 332, 7, '#a78bfa');
  // centre umbrella stall — umbrella colour is a difference
  const umb = d.has('umbrella') ? '#1f9e94' : '#d64541';
  line(ctx, 300, 392, 300, 252, '#4a3428', 5);
  for (let i = 0; i < 8; i++) {
    const a0 = Math.PI + (i * Math.PI) / 8, a1 = Math.PI + ((i + 1) * Math.PI) / 8;
    ctx.beginPath();
    ctx.moveTo(300, 252);
    ctx.arc(300, 252, 104, a0, a1);
    ctx.closePath();
    ctx.fillStyle = i % 2 ? '#f3ead8' : umb;
    ctx.fill();
  }
  circ(ctx, 300, 146, 6, '#e8b33c');
  ctx.fillStyle = '#5c3a26'; ctx.fillRect(226, 344, 148, 14);
  ctx.fillStyle = '#4a2e1e'; ctx.fillRect(234, 358, 12, 36); ctx.fillRect(354, 358, 12, 36);
  for (let i = 0; i < 6; i++) jar(ctx, 244 + i * 24, 344, ['#e8b33c', '#c8433c', '#2dd4bf', '#e2703a', '#a78bfa', '#3f9e4d'][i]);
  // right stall: noodles, sign, steamer
  stall(ctx, 404, 258, 160, '#2f6e8f', '#f3ead8');
  rr(ctx, 424, 196, 96, 46, 8); ctx.fillStyle = '#f7e8c8'; ctx.fill();
  ctx.strokeStyle = '#a03a34'; ctx.lineWidth = 3; ctx.stroke();
  ell(ctx, 472, 222, 26, 10, '#c8433c');
  ell(ctx, 472, 218, 26, 9, '#f2d492');
  line(ctx, 452, 214, 492, 196, '#6e4a30', 3);
  line(ctx, 458, 216, 498, 198, '#6e4a30', 3);
  if (!d.has('sign')) {
    ctx.beginPath();
    ctx.arc(446, 210, 7, Math.PI * 0.2, Math.PI * 1.7);
    ctx.strokeStyle = '#a03a34'; ctx.lineWidth = 3; ctx.stroke();
  }
  // steamer stack — bun count is a difference
  for (let i = 0; i < 3; i++) {
    rr(ctx, 366, 348 - i * 17, 64, 16, 6); ctx.fillStyle = '#c8a06a'; ctx.fill();
    line(ctx, 366, 356 - i * 17, 430, 356 - i * 17, '#a37f4c', 2);
  }
  const buns = d.has('buns') ? 2 : 3;
  for (let i = 0; i < buns; i++) ell(ctx, 382 + i * 17, 308, 10, 8, '#fdf6e8');
  ctx.save(); ctx.globalAlpha = 0.55;
  circ(ctx, 392, 288, 8, '#ffffff'); circ(ctx, 404, 274, 10, '#ffffff');
  ctx.restore();
  // crate + cat — the cat swaps sides
  ctx.fillStyle = '#8a6544'; ctx.fillRect(492, 380, 52, 40);
  ctx.strokeStyle = '#5f422a'; ctx.lineWidth = 3; ctx.strokeRect(494, 382, 48, 36);
  marketCat(ctx, d.has('cat') ? 470 : 518, 384);
  // shoppers — one hat is a difference
  figure(ctx, 206, 430, 1.05, '#7a4a8f', d.has('hat') ? null : '#e8b33c');
  figure(ctx, 250, 436, 0.95, '#2f6e8f', '#33415c');
  figure(ctx, 452, 434, 1.0, '#a03a34', null);
  figure(ctx, 140, 438, 0.9, '#3f7a4d', '#f3ead8');
  // shopping bags
  ctx.fillStyle = '#e8b33c'; ctx.fillRect(222, 404, 16, 20);
  ctx.fillStyle = '#2dd4bf'; ctx.fillRect(430, 408, 15, 18);
}

function lanternString(ctx, x0, y0, x1, y1, d) {
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + 56, x1, y1);
  ctx.strokeStyle = 'rgba(20,16,36,0.9)'; ctx.lineWidth = 2.4; ctx.stroke();
  const colours = ['#e4572e', '#e8b33c', '#d64541', '#f2a65a', '#e4572e', '#e8b33c', '#d64541'];
  for (let i = 0; i < colours.length; i++) {
    const t = (i + 0.5) / colours.length;
    const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * ((x0 + x1) / 2) + t * t * x1;
    const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (Math.max(y0, y1) + 56) + t * t * y1;
    if (d && d.has('lantern') && i === 2) {
      ell(ctx, x, y + 14, 13, 15, '#4a4266'); // unlit shell
      line(ctx, x, y, x, y + 2, 'rgba(30,20,16,0.8)', 1.6);
    } else {
      lantern(ctx, x, y + 8, 0.95, colours[i]);
    }
  }
}

function stall(ctx, x, y, w, stripe, cloth) {
  line(ctx, x + 8, y + 130, x + 8, y, '#4a3428', 6);
  line(ctx, x + w - 8, y + 130, x + w - 8, y, '#4a3428', 6);
  for (let i = 0; i < 6; i++) {
    poly(ctx, [[x - 8 + (i * (w + 16)) / 6, y], [x - 8 + ((i + 1) * (w + 16)) / 6, y],
      [x + 6 + ((i + 1) * (w - 12)) / 6, y - 40], [x + 6 + (i * (w - 12)) / 6, y - 40]],
      i % 2 ? cloth : stripe);
  }
  ctx.fillStyle = '#5c3a26'; ctx.fillRect(x, y + 96, w, 14);
  ctx.fillStyle = '#4a2e1e'; ctx.fillRect(x + 6, y + 110, 12, 34); ctx.fillRect(x + w - 18, y + 110, 12, 34);
  glow(ctx, x + w / 2, y + 60, 90, 'rgba(255,180,90,0.45)', 0.4);
}

function jar(ctx, x, y, colour) {
  rr(ctx, x - 9, y - 26, 18, 26, 5); ctx.fillStyle = colour; ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x - 6, y - 22, 4, 18);
  ctx.fillStyle = '#6e4a30'; ctx.fillRect(x - 7, y - 31, 14, 6);
}

function marketCat(ctx, x, y) {
  ell(ctx, x, y, 15, 10, '#e8e2d4');
  circ(ctx, x + 13, y - 8, 8, '#e8e2d4');
  poly(ctx, [[x + 7, y - 13], [x + 10, y - 21], [x + 14, y - 14]], '#e8e2d4');
  poly(ctx, [[x + 14, y - 14], [x + 19, y - 21], [x + 21, y - 12]], '#e8e2d4');
  ell(ctx, x - 4, y - 3, 6, 4, '#c8b8a0');
  ctx.beginPath();
  ctx.moveTo(x - 14, y + 2);
  ctx.quadraticCurveTo(x - 26, y - 2, x - 24, y - 16);
  ctx.strokeStyle = '#e8e2d4'; ctx.lineWidth = 4.5; ctx.lineCap = 'round'; ctx.stroke();
  circ(ctx, x + 16, y - 9, 1.6, '#26303e');
}

// --------------------------------------------------------------- glasshouse
export const GARDEN_DIFFS = [
  { id: 'butterfly', x: 452, y: 120, r: 30, label: 'A butterfly left the glasshouse' },
  { id: 'rose', x: 120, y: 336, r: 46, label: 'The rose bush blooms yellow now' },
  { id: 'pot', x: 520, y: 392, r: 30, label: 'A terracotta pot vanished' },
  { id: 'fruit', x: 300, y: 228, r: 52, label: 'The orange tree bears lemons' },
  { id: 'frog', x: 214, y: 404, r: 30, label: 'The pond frog hopped away' },
  { id: 'can', x: 398, y: 398, r: 32, label: 'The watering can turned red' },
  { id: 'pane', x: 160, y: 110, r: 46, label: 'One glass pane fogged over' },
  { id: 'snail', x: 84, y: 420, r: 28, label: 'A snail crossed the path' },
  { id: 'birdhouse', x: 540, y: 220, r: 30, label: 'The birdhouse roof changed colour' },
  { id: 'lily', x: 316, y: 416, r: 30, label: 'A lily pad lost its flower' },
];

export function paintGarden(ctx, w, h, d) {
  skyGrad(ctx, w, h, [[0, '#bfe3d8'], [0.6, '#e4f2df'], [1, '#f2f6e2']]);
  glow(ctx, 512, 60, 110, 'rgba(255,244,190,0.9)', 0.65);
  circ(ctx, 512, 60, 26, '#fff6cf');
  // glasshouse frame: arched panes
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(26, 452); ctx.lineTo(26, 170);
  ctx.quadraticCurveTo(26, 34, 296, 30);
  ctx.quadraticCurveTo(566, 34, 566, 170);
  ctx.lineTo(566, 452); ctx.closePath();
  ctx.clip();
  skyGrad(ctx, w, h, [[0, '#cfeadf'], [1, '#eef6e0']]);
  for (let x = 26; x <= 566; x += 67.5) line(ctx, x, 20, x, 452, 'rgba(90,130,120,0.45)', 3);
  for (let y = 96; y <= 380; y += 71) line(ctx, 20, y, 572, y, 'rgba(90,130,120,0.35)', 3);
  // fogged pane — a difference
  if (d.has('pane')) {
    ctx.fillStyle = 'rgba(240,248,246,0.82)';
    ctx.fillRect(128, 76, 64, 68);
    ctx.fillStyle = 'rgba(200,225,218,0.6)';
    ctx.fillRect(128, 76, 64, 20);
  }
  // distant hedge and lawn
  ell(ctx, 110, 330, 170, 66, '#7fb069');
  ell(ctx, 480, 336, 180, 70, '#74a75e');
  ctx.fillStyle = '#8fbf6f';
  ctx.fillRect(0, 344, w, 108);
  const grass = rng(61);
  for (let i = 0; i < 130; i++) {
    const x = grass() * w, y = 350 + grass() * 96;
    line(ctx, x, y, x + 2, y - 7, 'rgba(70,130,60,0.55)', 1.8);
  }
  // stone path
  poly(ctx, [[252, 452], [348, 452], [322, 344], [282, 344]], '#ddd3ba');
  for (let i = 0; i < 5; i++) {
    ell(ctx, 300 + (i % 2 ? 8 : -8), 440 - i * 22, 34 - i * 3, 8, '#cfc2a4');
  }
  // centre orange tree — fruit colour is a difference
  roundTree(ctx, 300, 344, 1.5, '#2f7d4f', d.has('fruit') ? '#f2d13c' : '#e2703a', 12, 13);
  // rose bush — bloom colour is a difference
  bush(ctx, 120, 368, 1.15, d.has('rose') ? '#f2d13c' : '#d6456e', 17);
  bush(ctx, 472, 360, 1.0, '#a78bfa', 19);
  bush(ctx, 64, 404, 0.85, '#e2703a', 23);
  // flower beds
  flowerBed(ctx, 36, 428, 150, ['#d6456e', '#f2d13c', '#ffffff', '#e2703a'], 29);
  flowerBed(ctx, 420, 430, 150, ['#a78bfa', '#ffffff', '#d6456e', '#f2a65a'], 37);
  // pond with lily pads — one flower is a difference
  ell(ctx, 262, 420, 86, 26, '#7fc4c9');
  ell(ctx, 262, 417, 78, 21, '#9ad4d8');
  lilyPad(ctx, 224, 414, !d.has('lily') ? false : false);
  lilyPad(ctx, 316, 418, !d.has('lily'));
  lilyPad(ctx, 268, 428, false);
  // frog — a difference
  if (!d.has('frog')) frog(ctx, 214, 406);
  // watering can — a difference
  wateringCan(ctx, 398, 410, d.has('can') ? '#c8433c' : '#2f8f7a');
  // terracotta pots — one is a difference
  potPlant(ctx, 486, 414, '#c96f4a');
  if (!d.has('pot')) potPlant(ctx, 520, 420, '#b85c38');
  potPlant(ctx, 552, 412, '#c96f4a');
  // birdhouse — roof colour is a difference
  line(ctx, 540, 330, 540, 238, '#6e4a30', 6);
  ctx.fillStyle = '#a97a4e'; ctx.fillRect(520, 196, 40, 44);
  poly(ctx, [[514, 196], [566, 196], [540, 172]], d.has('birdhouse') ? '#2f6e8f' : '#c8433c');
  circ(ctx, 540, 212, 8, '#3a2c22');
  line(ctx, 532, 230, 548, 230, '#6e4a30', 4);
  circ(ctx, 540, 222, 5, '#3a7bd5');
  // butterflies — one is a difference
  butterfly(ctx, 150, 170, '#e2703a');
  butterfly(ctx, 398, 140, '#a78bfa');
  if (!d.has('butterfly')) butterfly(ctx, 452, 120, '#3a7bd5');
  butterfly(ctx, 250, 96, '#d6456e');
  // snail — appears only in the right picture
  if (d.has('snail')) snail(ctx, 84, 424);
  // hanging baskets
  for (const x of [120, 296, 472]) {
    line(ctx, x, 44, x, 84, 'rgba(90,80,60,0.8)', 2);
    poly(ctx, [[x - 26, 96], [x + 26, 96], [x + 16, 118], [x - 16, 118]], '#8a6544');
    bush(ctx, x, 100, 0.55, '#d6456e', x);
  }
  ctx.restore();
  // frame outline
  ctx.beginPath();
  ctx.moveTo(26, 452); ctx.lineTo(26, 170);
  ctx.quadraticCurveTo(26, 34, 296, 30);
  ctx.quadraticCurveTo(566, 34, 566, 170);
  ctx.lineTo(566, 452);
  ctx.strokeStyle = '#4e7a6a'; ctx.lineWidth = 7; ctx.stroke();
  circ(ctx, 296, 30, 8, '#e8b33c');
}

function bush(ctx, x, y, s, bloom, seed) {
  circ(ctx, x, y - 26 * s, 38 * s, '#3d8a54');
  circ(ctx, x - 30 * s, y - 12 * s, 26 * s, '#357a4a');
  circ(ctx, x + 31 * s, y - 13 * s, 27 * s, '#357a4a');
  circ(ctx, x - 10 * s, y - 42 * s, 22 * s, 'rgba(255,255,255,0.10)');
  const rand = rng(seed);
  for (let i = 0; i < 13; i++) {
    const a = rand() * Math.PI * 2, dist = (10 + rand() * 30) * s;
    const fx = x + Math.cos(a) * dist, fy = y - 24 * s + Math.sin(a) * dist * 0.72;
    for (let p = 0; p < 5; p++) {
      const pa = (p / 5) * Math.PI * 2;
      circ(ctx, fx + Math.cos(pa) * 4 * s, fy + Math.sin(pa) * 4 * s, 3.6 * s, bloom);
    }
    circ(ctx, fx, fy, 2.4 * s, '#fff3c4');
  }
}

function flowerBed(ctx, x, y, w, colours, seed) {
  ell(ctx, x + w / 2, y + 8, w / 2, 16, '#6e4a30');
  const rand = rng(seed);
  for (let i = 0; i < 26; i++) {
    const fx = x + 8 + rand() * (w - 16), fy = y - 4 + rand() * 14;
    line(ctx, fx, fy + 8, fx, fy, '#3d8a54', 2);
    circ(ctx, fx, fy - 3, 4.4, colours[i % colours.length]);
    circ(ctx, fx, fy - 3, 1.8, '#fff3c4');
  }
}

function lilyPad(ctx, x, y, flower) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.ellipse(x, y, 24, 9, 0, 0.35, Math.PI * 2 - 0.35);
  ctx.closePath();
  ctx.fillStyle = '#3d9e5f'; ctx.fill();
  if (flower) {
    for (let p = 0; p < 6; p++) {
      const a = (p / 6) * Math.PI * 2;
      ell(ctx, x + Math.cos(a) * 7, y - 5 + Math.sin(a) * 3, 6, 4, '#f2a7c3');
    }
    circ(ctx, x, y - 5, 3.4, '#f2d13c');
  }
}

function frog(ctx, x, y) {
  ell(ctx, x, y, 15, 10, '#4da653');
  circ(ctx, x - 7, y - 9, 5.5, '#4da653');
  circ(ctx, x + 7, y - 9, 5.5, '#4da653');
  circ(ctx, x - 7, y - 10, 2.6, '#ffffff'); circ(ctx, x + 7, y - 10, 2.6, '#ffffff');
  circ(ctx, x - 7, y - 10, 1.4, '#26303e'); circ(ctx, x + 7, y - 10, 1.4, '#26303e');
  ctx.beginPath(); ctx.arc(x, y - 2, 7, 0.25, Math.PI - 0.25);
  ctx.strokeStyle = '#2c6e35'; ctx.lineWidth = 2; ctx.stroke();
  ell(ctx, x - 15, y + 6, 8, 4.5, '#3d8a44');
  ell(ctx, x + 15, y + 6, 8, 4.5, '#3d8a44');
}

function wateringCan(ctx, x, y, colour) {
  rr(ctx, x - 20, y - 26, 40, 28, 6); ctx.fillStyle = colour; ctx.fill();
  poly(ctx, [[x - 20, y - 20], [x - 44, y - 34], [x - 38, y - 22], [x - 20, y - 10]], colour);
  ell(ctx, x - 44, y - 32, 7, 5, colour);
  ctx.beginPath(); ctx.arc(x + 24, y - 14, 12, -Math.PI / 2, Math.PI / 2);
  ctx.strokeStyle = colour; ctx.lineWidth = 5; ctx.stroke();
  ell(ctx, x, y - 27, 13, 4.5, 'rgba(0,0,0,0.25)');
}

function potPlant(ctx, x, y, colour) {
  poly(ctx, [[x - 15, y - 24], [x + 15, y - 24], [x + 11, y], [x - 11, y]], colour);
  ctx.fillStyle = colour; ctx.fillRect(x - 17, y - 30, 34, 8);
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(x, y - 28);
    ctx.quadraticCurveTo(x + i * 9, y - 52, x + i * 14, y - 62 + Math.abs(i) * 7);
    ctx.strokeStyle = '#3d8a54'; ctx.lineWidth = 4.5; ctx.lineCap = 'round'; ctx.stroke();
  }
}

function butterfly(ctx, x, y, colour) {
  ell(ctx, x - 10, y - 5, 11, 7, colour);
  ell(ctx, x + 10, y - 5, 11, 7, colour);
  ell(ctx, x - 8, y + 6, 8, 5.5, colour);
  ell(ctx, x + 8, y + 6, 8, 5.5, colour);
  ell(ctx, x, y, 3, 10, '#33302e');
  line(ctx, x, y - 9, x - 7, y - 17, '#33302e', 1.8);
  line(ctx, x, y - 9, x + 7, y - 17, '#33302e', 1.8);
  circ(ctx, x - 11, y - 6, 2.4, 'rgba(255,255,255,0.75)');
  circ(ctx, x + 11, y - 6, 2.4, 'rgba(255,255,255,0.75)');
}

function snail(ctx, x, y) {
  ell(ctx, x + 8, y, 20, 7, '#c8b88a');
  circ(ctx, x - 6, y - 12, 14, '#a97a4e');
  ctx.beginPath(); ctx.arc(x - 6, y - 12, 9, 0, Math.PI * 2);
  ctx.strokeStyle = '#7a5636'; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.arc(x - 6, y - 12, 4, 0, Math.PI * 2); ctx.stroke();
  line(ctx, x + 24, y - 4, x + 30, y - 16, '#c8b88a', 3);
  line(ctx, x + 19, y - 4, x + 22, y - 16, '#c8b88a', 3);
  circ(ctx, x + 30, y - 17, 2.6, '#8a7a52');
  circ(ctx, x + 22, y - 17, 2.6, '#8a7a52');
}
