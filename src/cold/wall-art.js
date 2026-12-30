// What hangs on the Cold room's walls, drawn flat and sheared into place later.
import { WALL, LINE, hash } from '../core/iso.js';
import { art, R, disc } from '../core/pixels.js';

// Sickly plaster, cracked down to the bricks, over blackened panels, with ice along the top. c: main, stain, crack
export const rotten = (c, seed) => w => art(w, WALL, g => {
  R(g, c[0], 0, 0, w, WALL);
  for (let i = 0; i < w / 8; i++) { const x = Math.floor(hash(i, seed) * w), y = 8 + Math.floor(hash(i, seed + 1) * 52), n = 6 + Math.floor(hash(i, seed + 2) * 16); R(g, c[1], x, y, n, 3); R(g, c[1], x + 2, y + 3, n - 4, 2); }
  for (let i = 0; i < w / 90; i++) {             // plaster fallen off the bricks
    const x = Math.floor((i + .2 + hash(i, seed + 3) * .5) * 90), y = 14 + Math.floor(hash(i, seed + 4) * 24);
    for (let r = 0; r < 5; r++) { const a = Math.floor(hash(r, i + seed) * 6), n = 26 - a - Math.floor(hash(r, i + seed + 5) * 8); R(g, '#241f22', x + a - 1, y + r * 4 - 1, n + 2, 6); for (let k = 0; k < n; k += 7) R(g, (k + r) % 2 ? '#4d3a3a' : '#5a4443', x + a + k, y + r * 4, Math.min(6, n - k), 3); }
  }
  for (let i = 0; i < w / 40; i++) {             // cracks
    let x = Math.floor(hash(i, seed + 6) * w);
    for (let y = 8; y < 30 + hash(i, seed + 7) * 34; y++) { x += Math.floor(hash(y, i + seed) * 3) - 1; R(g, c[2], x, y); if (y % 9 === 0) R(g, c[2], x + 1, y, 4); }
  }
  R(g, '#1b1a1d', 0, WALL - 28, w, 28); R(g, '#3c3a3e', 0, WALL - 30, w, 2);
  for (let x = 2, i = 0; x < w; x += 16, i++) { if (hash(i, seed + 8) > .86) { R(g, '#0c0b0d', x, WALL - 24, 12, 19); continue; } R(g, '#29272b', x, WALL - 24, 12, 18); R(g, '#3c3a3e', x, WALL - 24, 12, 1); R(g, '#211f23', x + 2, WALL - 21, 8, 13); }
  R(g, '#29272b', 0, WALL - 4, w, 4); R(g, '#0c0b0d', 0, WALL - 1, w, 1);
  R(g, '#29272b', 0, 0, w, 6); R(g, '#3c3a3e', 0, 0, w, 1);
  for (let x = 0, i = 0; x < w; x += 3, i++) {   // icicles
    const n = Math.floor(hash(i, seed + 9) ** 3 * 16); if (n < 2) continue;
    R(g, '#8fb4c4', x, 6, 3, n >> 1); R(g, '#d8f0f6', x + 1, 6, 1, n);
  }
});

export const EYES = [[18, 26], [36, 38]];        // where something looks in between the boards
export const boarded = art(60, 62, g => {        // a smashed window, nailed shut
  R(g, '#0c0b0d', 2, 4, 56, 54); R(g, '#3a363a', 3, 5, 54, 52); R(g, '#54505a', 3, 5, 54, 1); R(g, '#0c0b0d', 5, 7, 50, 46);
  R(g, '#0f1a26', 6, 8, 48, 44); R(g, '#16293a', 6, 8, 48, 14);
  disc(g, '#93b8b4', 43, 17, 6); disc(g, '#cfe6dc', 43, 17, 5); R(g, '#a5c6bf', 41, 15, 2, 2); R(g, '#a5c6bf', 45, 19, 2);
  for (const [x, h, d] of [[10, 24, 1], [22, 16, -1], [50, 20, -1]]) for (let y = 0; y < h; y++) { R(g, '#050709', x + (y % 7 === 0 ? d : 0), 52 - y, 2); if (y % 6 === 4) R(g, '#050709', x + (d > 0 ? 2 : -4), 52 - y - 2, 4); }   // bare trees
  for (const [x, y, n] of [[6, 8, 9], [47, 8, 7], [6, 45, 6], [49, 46, 5]]) for (let i = 0; i < n; i++) R(g, '#5d7a86', y > 20 ? x + (x > 20 ? 4 - i : 0) : x, y > 20 ? 51 - i : y + i, y > 20 ? n - i : n - i);   // frost in the corners
  R(g, '#3a363a', 29, 7, 2, 46);
  for (const [y, tilt] of [[13, 3], [29, -4], [43, 2]]) {   // planks
    for (let x = 1; x < 59; x++) { const a = y + Math.round(x / 59 * tilt); R(g, '#0c0b0d', x, a - 1, 1, 8); R(g, '#54443c', x, a, 1, 6); R(g, '#6c5a4e', x, a); if (hash(x >> 2, y) > .6) R(g, '#40332e', x, a + 3); }
    for (const x of [5, 53]) R(g, '#a9b2b4', x, y + 2 + Math.round(x / 59 * tilt));
  }
  R(g, '#54505a', 0, 56, 60, 3); R(g, '#1b1a1d', 0, 59, 60, 2); for (let x = 4; x < 56; x += 5) R(g, '#c3dde4', x, 55, 4);
});
