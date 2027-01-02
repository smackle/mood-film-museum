// Hard-edged pixel drawing: shapes, boxes, sprites and the tiny font.
import { OX, OY, LINE, iso } from './iso.js';

export function art(w, h, fn) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false; fn(g, w, h); return c;
}
export const R = (g, c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
export function disc(g, c, cx, cy, r) {
  for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r + r * .6 - y * y)); R(g, c, cx - w, cy + y, w * 2 + 1); }
}
export function poly(g, pts, col) {                     // hard-edged fill, no antialiasing
  const ys = pts.map(p => p[1]);
  for (let y = Math.min(...ys); y < Math.max(...ys); y++) {
    const xs = [];
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length];
      if ((p[1] <= y) !== (q[1] <= y)) xs.push(p[0] + (y + .5 - p[1]) * (q[0] - p[0]) / (q[1] - p[1])); });
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      const a = Math.round(xs[i]), b = Math.round(xs[i + 1]);
      if (typeof col === 'string') R(g, col, a, y, b - a);
      else for (let x = a; x < b; x++) R(g, col(x, y), x, y);
    }
  }
}
// Shear flat art onto a wall: dir 1 falls to the right, -1 rises. (sx, sy) is its bottom-left.
export function face(g, a, sx, sy, dir) {
  for (let c = 0; c < a.width; c += 2)
    g.drawImage(a, c, 0, 2, a.height, sx + c, sy - a.height + dir * (c >> 1), 2, a.height);
}
// Shear once and keep the result, for art that is redrawn every frame.
// Place it at bottom-left minus its height: the flat height for dir 1, the full image height for -1.
export const slant = (a, dir) => art(a.width, a.height + (a.width >> 1), (g, w, h) => face(g, a, 0, dir > 0 ? a.height : h, dir));
export const onRight = (g, a, u, z) => face(g, a, OX + u, OY + (u >> 1) - z, 1);
export const onLeft = (g, a, u, z) => face(g, a, OX - u - a.width, OY + ((u + a.width) >> 1) - z, -1);

export function box(g, x, y, z, w, d, h, o) {
  const T = z + h;
  poly(g, [iso(x, y + d, T), iso(x + w, y + d, T), iso(x + w, y + d, z), iso(x, y + d, z)], o.l);
  poly(g, [iso(x + w, y + d, T), iso(x + w, y, T), iso(x + w, y, z), iso(x + w, y + d, z)], o.r);
  poly(g, [iso(x, y, T), iso(x + w, y, T), iso(x + w, y + d, T), iso(x, y + d, T)], o.t);
  if (o.al) face(g, o.al, ...iso(x, y + d, z), 1);
  if (o.ar) face(g, o.ar, ...iso(x + w, y + d, z), -1);
}
export function outline(c, col = LINE) {
  const g = c.getContext('2d'), w = c.width, h = c.height, d = g.getImageData(0, 0, w, h).data;
  const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 99;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++)
    if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) R(g, col, x, y);
  return c;
}
export function sprite(rows, pal) {
  const w = Math.max(...rows.map(r => r.length)) + 2;
  return outline(art(w, rows.length + 2, g => rows.forEach((r, y) => [...r].forEach((k, x) => pal[k] && R(g, pal[k], x + 1, y + 1)))));
}
export const flip = a => art(a.width, a.height, g => { g.scale(-1, 1); g.drawImage(a, -a.width, 0); });
export const put = (g, a, x, y, z = 0) => { const [sx, sy] = iso(x, y, z); g.drawImage(a, sx - (a.width >> 1), sy - a.height + 2); };

const FONT = {T:'1f040404040404',H:'1111111f111111',E:'1f10101e10101f',L:'1010101010101f',I:'0e04040404040e',F:'1f10101e101010',
  M:'111b1515111111',U:'1111111111110e',S:'0f10100e01011e',W:'111111151 51b11'.replace(' ',''),A:'0e11111f111111',R:'1e11111e141211',
  C:'0e11101010110e',O:'0e11111111110e',D:'1e11111111111e',Z:'1f01020408101f',Y:'11110a04040404',N:'11191513111111',
  B:'1e11111e11111e',G:'0f10101711110f',K:'11121418141211',P:'1e11111e101010',V:'11111111110a04',X:'11110a040a1111'};
const adv = c => c === ' ' ? 4 : c === 'I' ? 4 : 6;
export const textW = s => [...s].reduce((n, c) => n + adv(c), -1);
export function text(g, s, x, y, col) {
  for (const c of s) {
    if (FONT[c]) for (let r = 0; r < 7; r++) { const b = parseInt(FONT[c].substr(r * 2, 2), 16);
      for (let k = 0; k < 5; k++) if (b >> (4 - k) & 1) R(g, col, x + k - (c === 'I' ? 1 : 0), y + r); }
    x += adv(c);
  }
}
