// What hangs on the Warm room's walls, drawn flat and sheared into place later.
import { WALL, LINE, hash } from '../core/iso.js';
import { art, R, disc } from '../core/pixels.js';

// Striped honey wallpaper over a chunky wooden panel. c: main, stripe, motif
export const wallpaper = (c, seed) => w => art(w, WALL, g => {
  R(g, c[0], 0, 0, w, WALL);
  for (let x = 0; x < w; x += 12) R(g, c[1], x, 0, 5, WALL);
  for (let y = 14, r = 0; y < WALL - 32; y += 11, r++) for (let x = 8 + (r % 2) * 12; x < w; x += 24) {
    R(g, c[2], x, y, 1, 3); R(g, c[2], x - 1, y + 1, 3, 1);
  }
  for (let i = 0; i < w / 9; i++) R(g, c[1], Math.floor(hash(i, seed) * w), 10 + Math.floor(hash(i, seed + 1) * 54), 5, 1);
  R(g, c[2], 0, 6, w, 3);
  R(g, '#6b3520', 0, WALL - 28, w, 28); R(g, '#c07a43', 0, WALL - 30, w, 2); R(g, '#47231a', 0, WALL - 28, w, 1);
  for (let x = 2; x < w; x += 16) {
    R(g, '#8a4a2a', x, WALL - 24, 12, 18); R(g, '#a9623a', x, WALL - 24, 12, 1); R(g, '#7a3f25', x + 2, WALL - 21, 8, 13);
  }
  R(g, '#94532f', 0, WALL - 4, w, 4); R(g, '#47231a', 0, WALL - 1, w, 1);
  R(g, '#94532f', 0, 0, w, 6); R(g, '#c98449', 0, 0, w, 1); R(g, '#542a1c', 0, 6, w, 1);
});

export const beam = art(12, WALL, g => {         // timber post between the windows
  R(g, '#7d4428', 0, 0, 12, WALL); R(g, '#a8663a', 0, 0, 3, WALL); R(g, '#5a2f1e', 10, 0, 2, WALL);
  for (let i = 0; i < 14; i++) R(g, i % 2 ? '#6b3923' : '#935533', 3 + Math.floor(hash(i, 3) * 6), Math.floor(hash(i, 5) * 84), 1, 8);
  R(g, '#935533', 0, 0, 12, 7); R(g, '#c98449', 0, 0, 12, 1); R(g, '#935533', 0, WALL - 9, 12, 9); R(g, '#c98449', 0, WALL - 9, 12, 1);
});

export const sunset = art(56, 60, g => {         // wide window, evening sun, curtains
  R(g, LINE, 4, 5, 48, 53); R(g, '#a8663a', 5, 6, 46, 51); R(g, '#d18c4f', 5, 6, 46, 1); R(g, LINE, 8, 9, 40, 45);
  ['#e8795a', '#f08d5c', '#f6a562', '#fbbd6c', '#ffd27c', '#ffe29a'].forEach((c, i) => R(g, c, 9, 10 + i * 6, 38, 6));
  R(g, '#ffe29a', 9, 46, 38, 7); disc(g, '#ffefb8', 31, 37, 7); disc(g, '#fffbe0', 31, 37, 5);
  for (const [x, y, w] of [[12, 17, 11], [15, 19, 13], [32, 23, 12], [11, 29, 8]]) R(g, '#ffc6a0', x, y, w, 2);
  for (let x = 9; x < 47; x++) {
    const a = 41 + Math.round(Math.sin(x * .22) * 2), b = 46 + Math.round(Math.sin(x * .3 + 2) * 2);
    R(g, '#c9705a', x, a, 1, 53 - a); R(g, '#8c4a4a', x, b, 1, 53 - b);
  }
  R(g, '#a8663a', 27, 9, 2, 45); R(g, '#a8663a', 9, 25, 38, 2); R(g, '#d18c4f', 27, 9, 1, 45);
  R(g, '#c98449', 2, 55, 52, 3); R(g, LINE, 2, 58, 52, 1);
  for (const [x, flip] of [[2, 0], [44, 1]]) for (let y = 4; y < 55; y++) {   // curtains, gathered by a tie
    const n = y < 34 ? 10 - Math.round(y / 34 * 4) : 6 + Math.round((y - 34) / 20 * 3), a = flip ? x + 10 - n : x;
    R(g, '#b5443c', a, y, n); for (let k = 0; k < n; k += 3) R(g, '#8f2f2b', a + k, y); R(g, '#d0614c', a + 1, y);
  }
  R(g, '#f3c65f', 2, 34, 6, 2); R(g, '#f3c65f', 48, 34, 6, 2);
  R(g, '#7a4a22', 0, 2, 56, 2); R(g, '#e0a94f', 0, 2, 56, 1); disc(g, '#e0a94f', 1, 3, 1); disc(g, '#e0a94f', 54, 3, 1);
});

export const BULBS = 8;                          // string of fairy lights between two beams
export const bulbAt = i => [6 + i * 11, 2 + Math.round(Math.sin(Math.PI * (6 + i * 11) / 88) * 9)];
export const garland = art(88, 18, g => {
  for (let x = 0; x < 88; x++) R(g, '#5a2f1e', x, 1 + Math.round(Math.sin(Math.PI * x / 88) * 9));
  for (let i = 0; i < BULBS; i++) { const [x, y] = bulbAt(i); R(g, '#ffd071', x - 1, y, 3, 4); R(g, '#fff6cf', x, y + 1, 1, 2); }
});
