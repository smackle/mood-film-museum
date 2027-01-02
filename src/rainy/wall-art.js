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
  R(g, '#4e5c73', 0, WALL - 28, w, 28); R(g, '#8c9cb4', 0, WALL - 30, w, 2); R(g, '#364155', 0, WALL - 28, w, 1);
  for (let x = 2; x < w; x += 16) { R(g, '#66758e', x, WALL - 24, 12, 18); R(g, '#7e8ea6', x, WALL - 24, 12, 1); R(g, '#5a6982', x + 2, WALL - 21, 8, 13); }
  R(g, '#66758e', 0, WALL - 4, w, 4); R(g, '#364155', 0, WALL - 1, w, 1);
  R(g, '#66758e', 0, 0, w, 6); R(g, '#8c9cb4', 0, 0, w, 1); R(g, '#364155', 0, 6, w, 1);
});

export const GLASS = { x: 6, y: 8, w: 48, h: 44 };                 // the panes inside every window
const rainyWindow = view => art(60, 62, g => {   // a tall window; view paints what is behind the glass
  R(g, LINE, 2, 4, 56, 54); R(g, '#6d7c94', 3, 5, 54, 52); R(g, '#a2b1c6', 3, 5, 54, 1); R(g, LINE, 5, 7, 50, 46);
  view(g);
  R(g, '#6d7c94', 29, 7, 2, 46); R(g, '#a2b1c6', 29, 7, 1, 46); R(g, '#6d7c94', 5, 24, 50, 2); R(g, '#a2b1c6', 5, 24, 50, 1);
  R(g, '#a2b1c6', 0, 56, 60, 3); R(g, '#4a576b', 0, 59, 60, 2);
});
const sky = (g, colors, clouds) => {
  colors.forEach((c, i) => R(g, c, 6, 8 + i * 9, 48, Math.min(9, 44 - i * 9)));
  for (const [x, y, r] of [[14, 14, 6], [25, 12, 7], [38, 15, 7], [49, 13, 5]]) { disc(g, clouds[0], x, y, r); disc(g, clouds[1], x, y - 2, r - 2); }
  R(g, clouds[1], 6, 8, 48, 2);
};
export const townWindow = rainyWindow(g => {     // a grey town, one light still on
  sky(g, ['#6a7d9e', '#7488a8', '#8095b3', '#8fa3be', '#9eb0c8'], ['#5a6c8c', '#6a7d9e']);
  for (const [x, w, h, c] of [[6, 9, 16, '#5d6e88'], [13, 8, 22, '#506079'], [27, 9, 18, '#5d6e88'], [34, 11, 25, '#475670'], [45, 9, 14, '#506079'], [20, 9, 12, '#3f4d66']]) {
    R(g, c, x, 52 - h, w, h); R(g, c, x + 2, 50 - h, w - 4, 2);
  }
  R(g, '#ffd27a', 38, 33, 2, 3);
});
export const seaWindow = rainyWindow(g => {      // cliffs and a rough sea
  sky(g, ['#8ea3b8', '#9db0c2', '#adbecb', '#b9c8d1', '#b9c8d1'], ['#7e93aa', '#8ea3b8']);
  R(g, '#5f8796', 6, 34, 48, 18); R(g, '#86a8b2', 6, 34, 48, 1);
  for (let i = 0; i < 14; i++) R(g, i % 3 ? '#86a8b2' : '#e2ecec', 6 + Math.floor(hash(i, 41) * 40), 36 + Math.floor(hash(i, 42) * 15), 4 + i % 4, 1);
  for (let i = 0; i < 22; i++) { const top = 20 + Math.floor(i * i / 24) + (hash(i >> 1, 43) > .5 ? 1 : 0); R(g, '#6b6f62', 53 - i, top, 1, 50 - top); R(g, '#83907a', 53 - i, top, 1, 2); if (i % 5 === 2) R(g, '#565a50', 53 - i, top + 4, 1, 9); }
  R(g, '#e2ecec', 31, 49, 23, 1); R(g, '#cbb994', 28, 50, 26, 2);
});
