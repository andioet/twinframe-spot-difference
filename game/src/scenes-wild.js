// Scenes 5-6: a desert oasis at sunset and an observatory hill at night —
// the two hardest pictures, with the smallest, quietest differences.
import { circ, cloud, ell, figure, glow, line, pine, poly, rng, rr, skyGrad, stars, windowLit } from './art.js';
import { star5 } from './scenes-coast.js';

// ------------------------------------------------------------------- oasis
export const OASIS_DIFFS = [
  { id: 'dates', x: 193, y: 205, r: 34, label: 'A bunch of dates is missing from the palm' },
  { id: 'camel', x: 448, y: 324, r: 54, label: 'The camel lost its saddle blanket' },
  { id: 'tent', x: 300, y: 314, r: 54, label: 'The tent stripe turned violet' },
  { id: 'jar', x: 238, y: 408, r: 32, label: 'One water jar by the pool is gone' },
  { id: 'bird', x: 500, y: 110, r: 30, label: 'A bird left the sunset sky' },
  { id: 'rug', x: 356, y: 416, r: 34, label: 'The rug pattern lost its diamond' },
  { id: 'fire', x: 168, y: 392, r: 30, label: 'The campfire burned down to embers' },
  { id: 'scarf', x: 262, y: 352, r: 28, label: 'The traveller changed scarves' },
  { id: 'cactus', x: 64, y: 330, r: 30, label: 'The cactus grew a flower' },
  { id: 'reflection', x: 420, y: 428, r: 30, label: 'A palm reflection left the pool' },
  { id: 'star', x: 84, y: 64, r: 28, label: 'The first star came out early' },
];

export function paintOasis(ctx, w, h, d) {
  skyGrad(ctx, w, h, [[0, '#4a3a6e'], [0.45, '#c65a4e'], [0.72, '#f2a65a'], [1, '#f7c873']]);
  if (d.has('star')) { star5(ctx, 84, 64, 9, '#fff3c4'); glow(ctx, 84, 64, 30, 'rgba(255,240,190,0.8)', 0.6); }
  glow(ctx, 300, 300, 170, 'rgba(255,180,90,0.85)', 0.6);
  circ(ctx, 300, 304, 42, '#ffd9a0');
  cloud(ctx, 130, 84, 1.0, '#6e4468', 0.8);
  cloud(ctx, 452, 60, 0.85, '#7a4a6e', 0.8);
  // birds — one is a difference
  for (const [x, y, s] of [[452, 128, 0.8], [500, 110, 0.95], [540, 140, 0.7]]) {
    if (d.has('bird') && x === 500) continue;
    ctx.beginPath();
    ctx.moveTo(x - 12 * s, y);
    ctx.quadraticCurveTo(x - 4 * s, y - 8 * s, x, y);
    ctx.quadraticCurveTo(x + 5 * s, y - 8 * s, x + 13 * s, y - 1 * s);
    ctx.strokeStyle = '#33254e'; ctx.lineWidth = 2.6 * s; ctx.lineCap = 'round'; ctx.stroke();
  }
  // dunes
  poly(ctx, [[0, 320], [150, 262], [330, 306], [470, 268], [592, 312], [592, 452], [0, 452]], '#d98e54');
  poly(ctx, [[0, 368], [180, 318], [380, 356], [592, 330], [592, 452], [0, 452]], '#e8a862');
  poly(ctx, [[0, 420], [220, 382], [440, 408], [592, 392], [592, 452], [0, 452]], '#f0bc7a');
  const sand = rng(71);
  for (let i = 0; i < 70; i++) {
    const x = sand() * w, y = 330 + sand() * 112;
    line(ctx, x, y, x + 10 + sand() * 18, y, 'rgba(180,110,60,0.4)', 2);
  }
  // pool
  ell(ctx, 420, 424, 128, 26, '#3a7a8f');
  ell(ctx, 420, 420, 118, 21, '#57a8b8');
  const rip = rng(73);
  for (let i = 0; i < 26; i++) {
    const x = 320 + rip() * 200, y = 408 + rip() * 26;
    line(ctx, x, y, x + 12 + rip() * 20, y, 'rgba(255,220,170,0.65)', 2);
  }
  // palm reflection — a difference
  if (!d.has('reflection')) {
    ctx.save(); ctx.globalAlpha = 0.4;
    line(ctx, 420, 406, 420, 442, '#2c5e46', 5);
    for (let i = 0; i < 5; i++) {
      const a = Math.PI * (0.15 + i * 0.18);
      line(ctx, 420, 442, 420 + Math.cos(a) * 44, 442 + Math.sin(a) * 10, '#2c5e46', 4);
    }
    ctx.restore();
  }
  // palms
  palm(ctx, 128, 368, 1.25, d);
  palm(ctx, 512, 372, 1.05, null);
  palm(ctx, 66, 392, 0.8, null);
  // tent — stripe colour is a difference
  poly(ctx, [[228, 368], [372, 368], [300, 268]], '#e8dcc0');
  poly(ctx, [[228, 368], [300, 268], [300, 368]], 'rgba(160,120,80,0.35)');
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(228, 368); ctx.lineTo(372, 368); ctx.lineTo(300, 268); ctx.closePath(); ctx.clip();
  ctx.fillStyle = d.has('tent') ? '#7a5aa8' : '#c8433c';
  ctx.fillRect(220, 322, 160, 15);
  ctx.fillStyle = '#e8b33c';
  ctx.fillRect(220, 342, 160, 8);
  ctx.restore();
  poly(ctx, [[282, 368], [318, 368], [300, 316]], '#4a3428');
  line(ctx, 300, 268, 300, 246, '#6e4a30', 3);
  poly(ctx, [[300, 246], [326, 252], [300, 260]], '#2f8f7a');
  line(ctx, 240, 368, 206, 392, 'rgba(90,60,40,0.7)', 2.5);
  line(ctx, 360, 368, 394, 392, 'rgba(90,60,40,0.7)', 2.5);
  // traveller — scarf colour is a difference
  figure(ctx, 262, 420, 1.15, '#33526e', null);
  ctx.fillStyle = d.has('scarf') ? '#2dd4bf' : '#e8b33c';
  rr(ctx, 250, 356, 24, 10, 5); ctx.fill();
  rr(ctx, 266, 364, 9, 24, 4); ctx.fill();
  ell(ctx, 262, 350, 13, 6, '#f3ead8');
  rr(ctx, 252, 336, 20, 13, 6); ctx.fillStyle = '#f3ead8'; ctx.fill();
  // camel — saddle blanket is a difference
  camel(ctx, 448, 368, d.has('camel'));
  // campfire — flame height is a difference
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    ell(ctx, 168 + Math.cos(a) * 24, 408 + Math.sin(a) * 7, 8, 5.5, '#8a7a6a');
  }
  line(ctx, 150, 410, 186, 400, '#6e4a30', 6);
  line(ctx, 186, 410, 150, 400, '#5c3a26', 6);
  if (d.has('fire')) {
    glow(ctx, 168, 404, 30, 'rgba(255,120,50,0.8)', 0.7);
    circ(ctx, 160, 404, 5, '#e2703a'); circ(ctx, 176, 406, 4, '#f2a65a'); circ(ctx, 168, 400, 4, '#c8433c');
  } else {
    glow(ctx, 168, 392, 52, 'rgba(255,150,60,0.8)', 0.65);
    poly(ctx, [[152, 406], [168, 362], [184, 406]], '#e2703a');
    poly(ctx, [[159, 406], [168, 378], [177, 406]], '#f2a65a');
    poly(ctx, [[164, 406], [168, 390], [172, 406]], '#ffd97a');
  }
  // water jars — one is a difference
  jarTall(ctx, 210, 424, '#a95c38');
  if (!d.has('jar')) jarTall(ctx, 238, 428, '#8a4a2e');
  jarTall(ctx, 96, 430, '#a95c38');
  // rug — centre diamond is a difference
  poly(ctx, [[306, 404], [406, 404], [424, 436], [288, 436]], '#a03a4a');
  poly(ctx, [[316, 410], [396, 410], [408, 430], [304, 430]], '#c85a4a');
  if (!d.has('rug')) poly(ctx, [[356, 408], [376, 420], [356, 432], [336, 420]], '#f2d492');
  for (let i = 0; i < 6; i++) circ(ctx, 322 + i * 14, 420, 2.6, '#f2d492');
  // cactus — flower appears in the right picture
  cactus(ctx, 64, 376, d.has('cactus'));
  cactus(ctx, 556, 404, false);
  // grass tufts at the pool edge
  const tuft = rng(79);
  for (let i = 0; i < 22; i++) {
    const x = 300 + tuft() * 250, y = 402 + tuft() * 10;
    line(ctx, x, y, x - 4, y - 14, '#4e8a4a', 2.4);
    line(ctx, x, y, x + 4, y - 16, '#5c9e52', 2.4);
  }
}

function palm(ctx, x, y, s, d) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 14 * s, y - 90 * s, x + 34 * s, y - 150 * s);
  ctx.strokeStyle = '#7a5636'; ctx.lineWidth = 11 * s; ctx.lineCap = 'round'; ctx.stroke();
  for (let i = 1; i < 6; i++) {
    const t = i / 6;
    const px = x + 34 * s * t * t + 14 * s * 2 * t * (1 - t);
    const py = y - 150 * s * t;
    line(ctx, px - 6 * s, py, px + 6 * s, py - 3 * s, 'rgba(90,60,35,0.6)', 2.4);
  }
  const tx = x + 34 * s, ty = y - 150 * s;
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (0.02 + i * 0.16);
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(tx + Math.cos(a) * 62 * s, ty - Math.sin(a) * 58 * s - 14 * s,
      tx + Math.cos(a) * 88 * s, ty - Math.sin(a) * 34 * s + 26 * s);
    ctx.strokeStyle = i % 2 ? '#2f7d4f' : '#3d9e5f';
    ctx.lineWidth = 6 * s; ctx.stroke();
  }
  // date bunches — one bunch is a difference on the big palm
  const bunch = (bx, by) => {
    for (let i = 0; i < 8; i++) circ(ctx, bx + (i % 3 - 1) * 7 * s, by + Math.floor(i / 3) * 9 * s, 4.6 * s, '#e2703a');
  };
  bunch(tx - 16 * s, ty + 16 * s);
  if (!(d && d.has('dates'))) bunch(tx + 18 * s, ty + 18 * s);
  circ(ctx, tx, ty + 4 * s, 8 * s, '#6e4a30');
}

function camel(ctx, x, y, bare) {
  ell(ctx, x, y - 62, 52, 26, '#c89858');
  ell(ctx, x - 16, y - 88, 20, 16, '#c89858');
  ell(ctx, x + 20, y - 86, 18, 14, '#c89858');
  ctx.beginPath();
  ctx.moveTo(x + 44, y - 72);
  ctx.quadraticCurveTo(x + 66, y - 104, x + 62, y - 128);
  ctx.strokeStyle = '#c89858'; ctx.lineWidth = 17; ctx.lineCap = 'round'; ctx.stroke();
  ell(ctx, x + 70, y - 132, 17, 10, '#c89858');
  circ(ctx, x + 64, y - 138, 3, '#33241a');
  ell(ctx, x + 84, y - 128, 7, 5, '#b5854a');
  line(ctx, x + 56, y - 142, x + 52, y - 154, '#b5854a', 5);
  for (const [lx, bend] of [[-38, 4], [-24, -3], [30, -4], [44, 3]]) {
    line(ctx, x + lx, y - 44, x + lx + bend, y - 20, '#b5854a', 10);
    line(ctx, x + lx + bend, y - 20, x + lx, y, '#c89858', 8);
    ell(ctx, x + lx + 3, y, 8, 4, '#a97a44');
  }
  ctx.beginPath();
  ctx.moveTo(x - 52, y - 70);
  ctx.quadraticCurveTo(x - 64, y - 44, x - 58, y - 24);
  ctx.strokeStyle = '#b5854a'; ctx.lineWidth = 6; ctx.stroke();
  circ(ctx, x - 58, y - 20, 6, '#6e4a30');
  if (!bare) {
    poly(ctx, [[x - 34, y - 96], [x + 36, y - 96], [x + 30, y - 58], [x - 28, y - 58]], '#a03a4a');
    poly(ctx, [[x - 34, y - 96], [x + 36, y - 96], [x + 34, y - 84], [x - 32, y - 84]], '#e8b33c');
    poly(ctx, [[x + 1, y - 84], [x + 15, y - 72], [x + 1, y - 60], [x - 13, y - 72]], '#f2d492');
  }
  ell(ctx, x + 2, y + 4, 62, 8, 'rgba(160,100,55,0.45)');
}

function jarTall(ctx, x, y, colour) {
  ctx.beginPath();
  ctx.moveTo(x - 7, y - 34);
  ctx.quadraticCurveTo(x - 16, y - 18, x - 12, y);
  ctx.lineTo(x + 12, y);
  ctx.quadraticCurveTo(x + 16, y - 18, x + 7, y - 34);
  ctx.closePath();
  ctx.fillStyle = colour; ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(x - 10, y - 26, 5, 22);
  ell(ctx, x, y - 35, 9, 3.6, '#6e3a22');
  line(ctx, x - 13, y - 14, x + 13, y - 14, 'rgba(90,45,25,0.6)', 3);
}

function cactus(ctx, x, y, flower) {
  rr(ctx, x - 10, y - 62, 20, 62, 10); ctx.fillStyle = '#3d8a54'; ctx.fill();
  rr(ctx, x - 28, y - 44, 12, 26, 6); ctx.fill();
  rr(ctx, x - 28, y - 26, 20, 11, 5); ctx.fill();
  rr(ctx, x + 16, y - 52, 12, 30, 6); ctx.fill();
  rr(ctx, x + 8, y - 30, 20, 11, 5); ctx.fill();
  for (let i = 0; i < 8; i++) circ(ctx, x - 5 + (i % 3) * 5, y - 54 + i * 7, 1.5, 'rgba(255,255,255,0.65)');
  if (flower) {
    for (let p = 0; p < 6; p++) {
      const a = (p / 6) * Math.PI * 2;
      ell(ctx, x + Math.cos(a) * 7, y - 68 + Math.sin(a) * 4, 6, 4, '#f2a7c3');
    }
    circ(ctx, x, y - 68, 3.4, '#f2d13c');
  }
}

// -------------------------------------------------------------- observatory
export const OBSERVATORY_DIFFS = [
  { id: 'constellation', x: 150, y: 94, r: 58, label: 'A star left the little constellation' },
  { id: 'dome', x: 396, y: 196, r: 52, label: 'The dome slit slid shut' },
  { id: 'window', x: 544, y: 332, r: 30, label: 'A cottage window went dark' },
  { id: 'owl', x: 92, y: 268, r: 30, label: 'The owl left its branch' },
  { id: 'comet', x: 520, y: 74, r: 34, label: 'The comet lost its tail' },
  { id: 'lantern', x: 250, y: 398, r: 28, label: 'A path lantern went out' },
  { id: 'cat', x: 330, y: 428, r: 30, label: 'The black cat moved off the wall' },
  { id: 'telescope', x: 180, y: 346, r: 46, label: 'The little telescope points the other way' },
  { id: 'moon', x: 66, y: 60, r: 32, label: 'The crescent moon flipped' },
  { id: 'sign', x: 520, y: 398, r: 44, label: 'The signpost arrow turned around' },
  { id: 'fireflies', x: 150, y: 400, r: 32, label: 'The fireflies drifted off' },
  { id: 'flag', x: 408, y: 126, r: 32, label: 'The dome flag changed colour' },
];

export function paintObservatory(ctx, w, h, d) {
  skyGrad(ctx, w, h, [[0, '#0b1026'], [0.55, '#1b2450'], [1, '#2c3568']]);
  stars(ctx, w, 300, 83, 150);
  stars(ctx, w, 180, 89, 60, '#cfe0ff');
  // crescent moon — orientation is a difference
  glow(ctx, 66, 60, 64, 'rgba(240,240,210,0.7)', 0.5);
  circ(ctx, 66, 60, 23, '#f5efce');
  circ(ctx, d.has('moon') ? 54 : 78, 53, 20, '#141b3d');
  // constellation — one star is a difference
  const cons = [[96, 120], [126, 92], [158, 104], [184, 72], [206, 96]];
  ctx.beginPath();
  cons.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.strokeStyle = 'rgba(160,190,255,0.45)'; ctx.lineWidth = 1.6; ctx.stroke();
  cons.forEach(([x, y], i) => {
    if (d.has('constellation') && i === 2) return;
    star5(ctx, x, y, 6.5, '#eaf2ff');
    glow(ctx, x, y, 16, 'rgba(190,215,255,0.8)', 0.6);
  });
  // comet — tail is a difference
  glow(ctx, 520, 74, 34, 'rgba(170,230,255,0.85)', 0.7);
  circ(ctx, 520, 74, 7, '#eafcff');
  if (!d.has('comet')) {
    for (let i = 0; i < 4; i++) {
      line(ctx, 514, 70 + i * 3, 452 - i * 6, 38 + i * 7, `rgba(150,220,255,${0.75 - i * 0.16})`, 3.4 - i * 0.6);
    }
  }
  // hills
  poly(ctx, [[0, 330], [150, 272], [330, 318], [480, 282], [592, 322], [592, 452], [0, 452]], '#1e2a4a');
  poly(ctx, [[0, 392], [200, 344], [420, 380], [592, 356], [592, 452], [0, 452]], '#26355c');
  // pines on the hill
  pine(ctx, 40, 380, 1.05, '#14382e');
  pine(ctx, 76, 362, 0.8, '#17402f');
  pine(ctx, 560, 386, 1.0, '#14382e');
  pine(ctx, 528, 366, 0.72, '#17402f');
  pine(ctx, 300, 352, 0.62, '#17402f');
  // owl branch — owl is a difference
  line(ctx, 30, 292, 128, 272, '#3a2c22', 7);
  line(ctx, 92, 280, 112, 256, '#3a2c22', 4);
  if (!d.has('owl')) owl(ctx, 92, 262);
  // observatory: drum, dome, slit, flag
  ctx.fillStyle = '#39466e';
  ctx.fillRect(322, 252, 148, 118);
  ctx.fillStyle = '#2e3a5e';
  for (let i = 1; i < 4; i++) ctx.fillRect(322, 252 + i * 29, 148, 3);
  ctx.beginPath();
  ctx.arc(396, 252, 82, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = '#8fa3c8'; ctx.fill();
  ctx.beginPath();
  ctx.arc(396, 252, 82, Math.PI, 0);
  ctx.strokeStyle = '#5c6e96'; ctx.lineWidth = 4; ctx.stroke();
  for (let i = 1; i < 5; i++) {
    const a = Math.PI + (i * Math.PI) / 5;
    line(ctx, 396, 252, 396 + Math.cos(a) * 82, 252 + Math.sin(a) * 82, 'rgba(70,90,135,0.55)', 2.4);
  }
  if (!d.has('dome')) {
    // open slit with the great telescope tube poking out
    poly(ctx, [[384, 252], [408, 252], [404, 176], [388, 176]], '#141b3d');
    ctx.save();
    ctx.translate(396, 214);
    ctx.rotate(-0.62);
    rr(ctx, -11, -86, 22, 96, 8); ctx.fillStyle = '#c8a24a'; ctx.fill();
    ctx.fillStyle = '#8a6a2a'; ctx.fillRect(-13, -90, 26, 14);
    ctx.fillStyle = '#5c4a72'; ctx.fillRect(-11, -30, 22, 10);
    ctx.restore();
  } else {
    poly(ctx, [[384, 252], [408, 252], [404, 176], [388, 176]], '#7d92ba');
    line(ctx, 396, 252, 396, 176, 'rgba(70,90,135,0.7)', 3);
  }
  line(ctx, 396, 170, 396, 118, '#5c6e96', 3.4);
  poly(ctx, [[396, 118], [428, 126], [396, 136]], d.has('flag') ? '#2dd4bf' : '#d64541');
  circ(ctx, 396, 114, 4, '#e8b33c');
  windowLit(ctx, 344, 282, 18, 24, true, '#232c4a');
  windowLit(ctx, 430, 282, 18, 24, true, '#232c4a');
  ctx.fillStyle = '#232c4a'; ctx.fillRect(382, 318, 28, 52);
  circ(ctx, 403, 346, 2.8, '#e8b33c');
  glow(ctx, 396, 310, 40, 'rgba(255,190,90,0.55)', 0.45);
  lanternSmall(ctx, 396, 304);
  // cottage — one window is a difference
  ctx.fillStyle = '#4a4066'; ctx.fillRect(486, 306, 84, 64);
  poly(ctx, [[478, 306], [578, 306], [528, 268]], '#332a4e');
  ctx.fillStyle = '#5c4a72'; ctx.fillRect(548, 278, 14, 26);
  windowLit(ctx, 498, 322, 16, 20, true, '#2c2444');
  windowLit(ctx, 536, 322, 16, 20, !d.has('window'), '#2c2444');
  ctx.fillStyle = '#2c2444'; ctx.fillRect(518, 338, 18, 32);
  // little telescope on a tripod — direction is a difference
  const dir = d.has('telescope') ? -1 : 1;
  line(ctx, 180, 392, 162, 356, '#8a6a2a', 4.5);
  line(ctx, 180, 392, 198, 356, '#8a6a2a', 4.5);
  line(ctx, 180, 392, 180, 356, '#6e5422', 4.5);
  ctx.save();
  ctx.translate(180, 352);
  ctx.rotate(dir * -0.55);
  rr(ctx, -34, -8, 68, 16, 7); ctx.fillStyle = '#c8a24a'; ctx.fill();
  ctx.fillStyle = '#8a6a2a'; ctx.fillRect(26, -10, 12, 20);
  ctx.fillStyle = '#5c4a72'; ctx.fillRect(-8, -8, 10, 16);
  ctx.restore();
  figure(ctx, 146, 402, 0.95, '#7a4a8f', '#33415c');
  // winding path with lanterns — one lantern is a difference
  poly(ctx, [[352, 452], [428, 452], [404, 372], [386, 372]], 'rgba(200,210,240,0.20)');
  pathLantern(ctx, 344, 436, true);
  pathLantern(ctx, 250, 412, !d.has('lantern'));
  pathLantern(ctx, 452, 424, true);
  // stone wall + black cat — cat is a difference
  ctx.fillStyle = '#39466e'; ctx.fillRect(272, 428, 150, 24);
  for (let x = 280; x < 418; x += 24) line(ctx, x, 428, x, 452, 'rgba(20,27,61,0.6)', 3);
  line(ctx, 272, 440, 422, 440, 'rgba(20,27,61,0.6)', 3);
  if (!d.has('cat')) {
    ell(ctx, 330, 422, 16, 10, '#10142a');
    circ(ctx, 345, 414, 8.5, '#10142a');
    poly(ctx, [[339, 408], [342, 399], [346, 407]], '#10142a');
    poly(ctx, [[346, 407], [351, 399], [353, 408]], '#10142a');
    circ(ctx, 348, 414, 1.7, '#ffd97a');
    ctx.beginPath();
    ctx.moveTo(315, 424);
    ctx.quadraticCurveTo(302, 418, 305, 404);
    ctx.strokeStyle = '#10142a'; ctx.lineWidth = 4.5; ctx.lineCap = 'round'; ctx.stroke();
  }
  // signpost — arrow direction is a difference
  line(ctx, 520, 452, 520, 374, '#4a3428', 7);
  const sdir = d.has('sign') ? -1 : 1;
  poly(ctx, [[520, 380], [520 + 46 * sdir, 380], [520 + 58 * sdir, 390], [520 + 46 * sdir, 400], [520, 400]], '#8a6544');
  poly(ctx, [[520, 406], [520 - 40 * sdir, 406], [520 - 50 * sdir, 415], [520 - 40 * sdir, 424], [520, 424]], '#7a5636');
  // fireflies — a difference
  if (!d.has('fireflies')) {
    const ff = rng(97);
    for (let i = 0; i < 12; i++) {
      const x = 104 + ff() * 110, y = 372 + ff() * 56;
      glow(ctx, x, y, 12, 'rgba(220,255,150,0.9)', 0.8);
      circ(ctx, x, y, 2.2, '#eaffb0');
    }
  }
  // grass
  const gr = rng(101);
  for (let i = 0; i < 90; i++) {
    const x = gr() * w, y = 392 + gr() * 54;
    line(ctx, x, y, x + 2, y - 8, 'rgba(90,140,110,0.5)', 1.8);
  }
}

function owl(ctx, x, y) {
  ell(ctx, x, y, 15, 19, '#7a5636');
  ell(ctx, x, y + 5, 10, 13, '#c8a878');
  circ(ctx, x - 6, y - 10, 7, '#f2e4c8');
  circ(ctx, x + 6, y - 10, 7, '#f2e4c8');
  circ(ctx, x - 6, y - 10, 3.2, '#26303e');
  circ(ctx, x + 6, y - 10, 3.2, '#26303e');
  circ(ctx, x - 5, y - 11, 1.2, '#ffffff');
  circ(ctx, x + 7, y - 11, 1.2, '#ffffff');
  poly(ctx, [[x - 3, y - 4], [x + 3, y - 4], [x, y + 1]], '#e8b33c');
  poly(ctx, [[x - 13, y - 16], [x - 9, y - 24], [x - 5, y - 15]], '#7a5636');
  poly(ctx, [[x + 13, y - 16], [x + 9, y - 24], [x + 5, y - 15]], '#7a5636');
  line(ctx, x - 6, y + 18, x - 6, y + 23, '#e8b33c', 3);
  line(ctx, x + 6, y + 18, x + 6, y + 23, '#e8b33c', 3);
}

function lanternSmall(ctx, x, y) {
  rr(ctx, x - 7, y - 10, 14, 18, 4); ctx.fillStyle = '#ffbe55'; ctx.fill();
  line(ctx, x, y - 10, x, y + 8, 'rgba(60,40,20,0.7)', 2);
  poly(ctx, [[x - 9, y - 10], [x + 9, y - 10], [x, y - 18]], '#232c4a');
}

function pathLantern(ctx, x, y, lit) {
  line(ctx, x, y + 22, x, y - 16, '#232c4a', 4.5);
  if (lit) glow(ctx, x, y - 24, 34, 'rgba(255,190,90,0.75)', 0.6);
  rr(ctx, x - 8, y - 34, 16, 20, 4);
  ctx.fillStyle = lit ? '#ffbe55' : '#3a4468'; ctx.fill();
  poly(ctx, [[x - 11, y - 34], [x + 11, y - 34], [x, y - 44]], '#232c4a');
}
