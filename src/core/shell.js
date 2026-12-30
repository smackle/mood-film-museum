// Building blocks for painting any room: floor, rugs, and walls that fade into shadow.
import { W, D, WALL, EXT, UP, OX, OY, iso, unIso, hash } from './iso.js';
import { art, R, poly } from './pixels.js';

// Past the lit room, the floor and walls carry on in shadow, so there is never an empty void.
export const NIGHT = [28, 21, 27], night = `rgb(${NIGHT})`;
const dim = (hex, t) => `rgb(${NIGHT.map((n, i) => Math.round(parseInt(hex.substr(1 + i * 2, 2), 16) * (1 - t) + n * t))})`;

// paint(width) draws the flat wall itself; len is the room's length along it; upper colours what is above: main, light, dark
export const tallWall = (len, paint, upper = ['#5a3a2e', '#6e4835', '#452b25']) => art((len + EXT) * 16, WALL + UP, (g, w, h) => {
  R(g, upper[0], 0, 0, w, UP);
  for (let x = 0; x < w; x += 48) { R(g, upper[1], x, 0, 6, UP); R(g, upper[2], x + 6, 0, 2, UP); }
  R(g, upper[1], 0, UP - 46, w, 5); R(g, upper[2], 0, UP - 41, w, 2);
  for (let y = 0; y < UP; y += 10) { g.globalAlpha = Math.min(1, .35 + (UP - y) / 130); R(g, night, 0, UP - ((UP - y) | 0), w, 10); }
  g.globalAlpha = 1; g.drawImage(paint(w), 0, UP);
  const a = len * 16; for (let u = a; u < w; u += 8) { g.globalAlpha = Math.min(1, .6 + (u - a) / 260); R(g, night, u, 0, 8, h); }
  g.globalAlpha = 1;
});

// c: four plank colours, then the gap between planks, then the grain
export function floor(g, c6) {
  poly(g, [iso(0, 0), iso(W + EXT, 0), iso(W + EXT, D + EXT), iso(0, D + EXT)], (sx, sy) => {
    const k = 2 * (sy - OY) - (sx - OX), row = Math.floor(k / 16), [x, y] = unIso(sx, sy);
    const off = hash(row, 7) * 4, seg = Math.floor((x + off) / 4);
    let c = c6[Math.floor(hash(seg, row) * 4)];
    if (((k % 16) + 16) % 16 < 2 || (x + off) % 4 < .07) c = c6[4];
    else if (hash(Math.floor(x * 2.5), k) > .93) c = c6[5];
    const out = Math.max(x - W, y - D);
    return out <= 0 ? c : dim(c, Math.min(1, .62 + Math.floor(out * 1.5) * .035));
  });
}

// A bordered rug with a diamond pattern: c is main, trim, edge, pattern
export function mat(g, x, y, w, d, c) {
  poly(g, [iso(x, y), iso(x + w, y), iso(x + w, y + d), iso(x, y + d)], (sx, sy) => {
    const [a, b] = unIso(sx + .5, sy + .5), e = Math.min(a - x, x + w - a, b - y, y + d - b);
    if (e < .12) return c[2]; if (e < .3) return c[1]; if (e < .42) return c[2]; if (e < .56) return c[0]; if (e < .64) return c[1];
    const p = Math.abs(((a * 2) % 2) - 1) + Math.abs(((b * 2) % 2) - 1);
    return p < .3 ? c[1] : p > .85 && p < 1.05 ? c[3] : c[0];
  });
}
