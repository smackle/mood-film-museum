// What hangs on the Rainy room's walls, drawn flat and sheared into place later.
import { WALL, LINE, hash } from '../core/iso.js';
import { art, R, disc } from '../core/pixels.js';

// Washed-out blue wallpaper with damp creeping down it, over grey panels. c: main, stripe, damp
export const wallpaper = (c, seed) => w => art(w, WALL, g => {
  R(g, c[0], 0, 0, w, WALL);
  for (let x = 0; x < w; x += 16) { R(g, c[1], x, 0, 2, WALL); R(g, c[1], x + 4, 0, 1, WALL); }
  for (let i = 0; i < w / 14; i++) {             // damp stains and drips
    const x = Math.floor(hash(i, seed) * w), n = 6 + Math.floor(hash(i, seed + 1) * 12), long = 6 + Math.floor(hash(i, seed + 2) * 26);
    R(g, c[2], x, 7, n, 4); R(g, c[2], x + 2, 11, n - 4, 3); R(g, c[2], x + (n >> 1), 14, 1, long); R(g, c[2], x + 3, 14, 1, long >> 1);
  }
  R(g, '#3a4557', 0, WALL - 28, w, 28); R(g, '#6d7c91', 0, WALL - 30, w, 2); R(g, '#242c3a', 0, WALL - 28, w, 1);
  for (let x = 2; x < w; x += 16) { R(g, '#4a576b', x, WALL - 24, 12, 18); R(g, '#5d6b80', x, WALL - 24, 12, 1); R(g, '#404c5f', x + 2, WALL - 21, 8, 13); }
  R(g, '#4a576b', 0, WALL - 4, w, 4); R(g, '#242c3a', 0, WALL - 1, w, 1);
  R(g, '#4a576b', 0, 0, w, 6); R(g, '#6d7c91', 0, 0, w, 1); R(g, '#242c3a', 0, 6, w, 1);
});

export const GLASS = { x: 6, y: 8, w: 48, h: 44 };                 // the panes inside rainWindow
export const rainWindow = art(60, 62, g => {     // tall window over a grey town, one light still on
  R(g, LINE, 2, 4, 56, 54); R(g, '#5d6b80', 3, 5, 54, 52); R(g, '#8594a8', 3, 5, 54, 1); R(g, LINE, 5, 7, 50, 46);
  ['#4b5b78', '#556684', '#62738f', '#71829b', '#8090a6'].forEach((c, i) => R(g, c, 6, 8 + i * 9, 48, 9));
  for (const [x, y, r] of [[14, 14, 6], [25, 12, 7], [38, 15, 7], [49, 12, 5]]) { disc(g, '#3f4d67', x, y, r); disc(g, '#4b5b78', x, y - 2, r - 2); }
  R(g, '#4b5b78', 6, 8, 48, 2);
  for (const [x, w, h, c] of [[6, 9, 16, '#475469'], [13, 8, 22, '#3d495d'], [27, 9, 18, '#475469'], [34, 11, 25, '#36425a'], [45, 9, 14, '#3d495d'], [20, 9, 12, '#2f394c']]) {
    R(g, c, x, 52 - h, w, h); R(g, c, x + 2, 50 - h, w - 4, 2);
  }
  R(g, '#f0c066', 38, 33, 2, 3);
  R(g, '#5d6b80', 29, 7, 2, 46); R(g, '#8594a8', 29, 7, 1, 46); R(g, '#5d6b80', 5, 24, 50, 2); R(g, '#8594a8', 5, 24, 50, 1);
  R(g, '#8594a8', 0, 56, 60, 3); R(g, '#3a4557', 0, 59, 60, 2);
});
