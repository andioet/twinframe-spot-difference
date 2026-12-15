// Small drawing kit shared by every scene painter. All art is vector shapes
// drawn in code — no images, no fonts, nothing fetched. A seeded generator
// scatters stars, windows and flowers so both pictures scatter identically.

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function skyGrad(ctx, w, h, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
}

export function circ(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function ell(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function line(ctx, x1, y1, x2, y2, stroke, width = 2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

// A soft radial glow, for lamps, moons and lantern light.
export function glow(ctx, x, y, r, colour, alpha = 0.5) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

export function stars(ctx, w, h, seed, count, colour = '#ffffff') {
  const rand = rng(seed);
  for (let i = 0; i < count; i++) {
    const x = rand() * w, y = rand() * h, r = 0.7 + rand() * 1.7;
    ctx.save();
    ctx.globalAlpha = 0.35 + rand() * 0.65;
    circ(ctx, x, y, r, colour);
    ctx.restore();
  }
}

export function cloud(ctx, x, y, s, fill, alpha = 0.9) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ell(ctx, x, y, 46 * s, 15 * s, fill);
  ell(ctx, x - 30 * s, y + 5 * s, 30 * s, 11 * s, fill);
  ell(ctx, x + 32 * s, y + 5 * s, 32 * s, 12 * s, fill);
  ell(ctx, x + 4 * s, y - 10 * s, 30 * s, 14 * s, fill);
  ctx.restore();
}

// A pine: trunk plus three stacked fronds. `snow` dusts the frond tips.
export function pine(ctx, x, y, s, green = '#1e5c46', snow = false) {
  ctx.fillStyle = '#5b3a26';
  ctx.fillRect(x - 3 * s, y - 14 * s, 6 * s, 14 * s);
  for (let i = 0; i < 3; i++) {
    const wHalf = (30 - i * 7) * s, top = y - (86 - i * 24) * s, base = y - (34 - i * 22) * s;
    poly(ctx, [[x - wHalf, base], [x + wHalf, base], [x, top]], green);
    if (snow) poly(ctx, [[x - wHalf * 0.45, base - (base - top) * 0.45], [x + wHalf * 0.45, base - (base - top) * 0.45], [x, top]], 'rgba(245,250,255,0.85)');
  }
}

// Round-canopy tree with a few fruit dots the scenes can recolour.
export function roundTree(ctx, x, y, s, leaf = '#2f7d4f', fruit = '#e4572e', fruitCount = 7, seed = 5) {
  ctx.fillStyle = '#5b3a26';
  ctx.fillRect(x - 4 * s, y - 34 * s, 8 * s, 34 * s);
  line(ctx, x, y - 30 * s, x - 20 * s, y - 52 * s, '#5b3a26', 5 * s);
  line(ctx, x, y - 32 * s, x + 22 * s, y - 56 * s, '#5b3a26', 5 * s);
  circ(ctx, x, y - 78 * s, 40 * s, leaf);
  circ(ctx, x - 32 * s, y - 58 * s, 27 * s, leaf);
  circ(ctx, x + 33 * s, y - 60 * s, 28 * s, leaf);
  circ(ctx, x - 12 * s, y - 92 * s, 24 * s, 'rgba(255,255,255,0.10)');
  const rand = rng(seed);
  for (let i = 0; i < fruitCount; i++) {
    const a = rand() * Math.PI * 2, d = (14 + rand() * 30) * s;
    circ(ctx, x + Math.cos(a) * d, y - 72 * s + Math.sin(a) * d * 0.8, 4.2 * s, fruit);
  }
}

// Lit window with cross frame; `lit` false makes it dark glass.
export function windowLit(ctx, x, y, w, h, lit = true, frame = '#3a2c22') {
  ctx.fillStyle = frame;
  ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  ctx.fillStyle = lit ? '#ffd97a' : '#274156';
  ctx.fillRect(x, y, w, h);
  if (lit) glow(ctx, x + w / 2, y + h / 2, w * 1.5, 'rgba(255,190,80,0.55)', 0.35);
  line(ctx, x + w / 2, y, x + w / 2, y + h, frame, 2);
  line(ctx, x, y + h / 2, x + w, y + h / 2, frame, 2);
}

// Paper lantern on a string: body, ribs, tassel.
export function lantern(ctx, x, y, s, colour) {
  line(ctx, x, y - 16 * s, x, y - 8 * s, 'rgba(30,20,16,0.8)', 1.6);
  ell(ctx, x, y + 6 * s, 13 * s, 15 * s, colour);
  ctx.save();
  ctx.strokeStyle = 'rgba(90,30,20,0.35)';
  ctx.lineWidth = 1.2;
  for (const k of [-0.62, -0.3, 0, 0.3, 0.62]) {
    ctx.beginPath();
    ctx.ellipse(x, y + 6 * s, Math.max(2, 13 * s * Math.sqrt(1 - k * k)), 15 * s, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#7a2d1e';
  ctx.fillRect(x - 5 * s, y - 10 * s, 10 * s, 4 * s);
  ctx.fillRect(x - 5 * s, y + 19 * s, 10 * s, 4 * s);
  line(ctx, x, y + 23 * s, x, y + 32 * s, '#c0392b', 2.4);
  glow(ctx, x, y + 6 * s, 34 * s, 'rgba(255,170,70,0.5)', 0.4);
}

// A gull: two arcs. `flip` mirrors it.
export function gull(ctx, x, y, s, colour = '#f4f7fa', flip = 1) {
  ctx.beginPath();
  ctx.moveTo(x - 13 * s * flip, y);
  ctx.quadraticCurveTo(x - 5 * s * flip, y - 8 * s, x, y - 1 * s);
  ctx.quadraticCurveTo(x + 6 * s * flip, y - 9 * s, x + 14 * s * flip, y - 2 * s);
  ctx.strokeStyle = colour;
  ctx.lineWidth = 2.4 * s;
  ctx.lineCap = 'round';
  ctx.stroke();
}

// Simple standing figure: head, coat, legs. Scenes dress it differently.
export function figure(ctx, x, y, s, coat, hat = null, skin = '#e8b48c') {
  line(ctx, x - 4 * s, y, x - 5 * s, y - 20 * s, '#33302e', 5 * s);
  line(ctx, x + 4 * s, y, x + 5 * s, y - 20 * s, '#33302e', 5 * s);
  poly(ctx, [[x - 9 * s, y - 18 * s], [x + 9 * s, y - 18 * s], [x + 6 * s, y - 46 * s], [x - 6 * s, y - 46 * s]], coat);
  line(ctx, x - 7 * s, y - 42 * s, x - 13 * s, y - 24 * s, coat, 5 * s);
  line(ctx, x + 7 * s, y - 42 * s, x + 13 * s, y - 24 * s, coat, 5 * s);
  circ(ctx, x, y - 54 * s, 8 * s, skin);
  if (hat) {
    ell(ctx, x, y - 59 * s, 12 * s, 3.4 * s, hat);
    rr(ctx, x - 7 * s, y - 70 * s, 14 * s, 11 * s, 3 * s);
    ctx.fillStyle = hat; ctx.fill();
  }
}
