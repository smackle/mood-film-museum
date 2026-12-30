// Sprites for furniture and props.
import { LINE, hash } from '../core/iso.js';
import { art, R, disc, box, outline } from '../core/pixels.js';

const BOOKS = ['#a2403a', '#38608a', '#c58c3c', '#4f7446', '#7a4a78', '#d8c096', '#2f6b6b', '#743028'];
export const shelf = (w, h, seed) => art(w, h, g => {
  R(g, '#6b3923', 0, 0, w, h); R(g, '#935533', 0, 0, w, 2); R(g, '#8a4c2c', 0, 0, 2, h);
  const n = Math.floor((h - 6) / 16);
  for (let s = 0; s < n; s++) {
    const y = 4 + s * 16; R(g, '#321a17', 3, y, w - 6, 13); R(g, '#a8663a', 2, y + 13, w - 4, 1);
    for (let x = 4, i = 0; x < w - 5; i++) {
      const k = hash(i + s * 20, seed), bw = 2 + (k > .6), bh = 8 + Math.floor(hash(i, seed + s) * 4), c = BOOKS[Math.floor(k * 97) % 8];
      if (k > .06) { R(g, c, x, y + 13 - bh, bw, bh); R(g, '#f3d28b', x, y + 15 - bh, bw, 1); R(g, '#0003', x + bw - 1, y + 13 - bh, 1, bh); }
      x += bw;
    }
  }
});
export const stone = (w, h, seed) => art(w, h, g => {
  R(g, '#5b5258', 0, 0, w, h);
  for (let y = 0, r = 0; y < h; y += 6, r++) for (let x = -(r % 2) * 5; x < w; x += 10) {
    const c = ['#8b8084', '#7c7277', '#978b8b'][Math.floor(hash(x + 9, r + seed) * 3)];
    R(g, c, x, y, 9, 5); R(g, '#aa9d9a', x, y, 9, 1);
  }
});
export const hearth = art(54, 34, g => {
  g.drawImage(stone(54, 34, 3), 0, 0);
  disc(g, '#b3a298', 27, 18, 14); R(g, '#b3a298', 13, 18, 29, 16); disc(g, LINE, 27, 18, 11); R(g, LINE, 16, 18, 23, 16);
  disc(g, '#3a1e1b', 27, 18, 9); R(g, '#3a1e1b', 18, 18, 19, 13);
});
export const FIRE = [0, 1, 2, 3].map(f => art(22, 18, g => {
  for (let x = 1; x < 21; x++) {
    const e = 1 - Math.abs(x - 10.5) / 11, n = Math.max(1, Math.round(e * 11 + hash(x >> 1, f) * 6 - 2));
    R(g, '#d8482a', x, 15 - n, 1, n); R(g, '#f58a34', x, 15 - Math.floor(n * .7), 1, Math.floor(n * .7)); R(g, '#ffe08a', x, 15 - Math.floor(n * .35), 1, Math.floor(n * .35));
  }
  R(g, '#6b3923', 2, 14, 18, 3); R(g, '#935533', 3, 14, 14, 1); R(g, '#ff9a3d', 6, 16, 9, 1);
}));

export function plant(size, seed, pot = ['#d8d3cf', '#a7a2ab', '#f3efe6']) {
  const w = size * 2 + 8, h = Math.round(size * 2.1) + 12, cx = w >> 1, py = h - 12;
  return outline(art(w, h, g => {
    const n = 9;
    for (const k of [0, 8, 1, 7, 4, 2, 6, 3, 5]) {     // back leaves first
      const a = -Math.PI * (.1 + .8 * k / (n - 1)), len = size * (.85 + hash(k, seed) * .3), alt = k % 2;
      for (let t = 0; t <= 1; t += .4 / len) {
        const x = Math.round(cx + Math.cos(a) * len * t), y = Math.round(py + Math.sin(a) * len * t * 1.7 + t * t * t * len * .45);
        const q = t < .25 ? 0 : t < .8 ? 2 : 1;
        R(g, '#1f4a30', x - q, y, q * 2 + 1, 2); R(g, alt ? '#3a7a3c' : '#4a9444', x - q, y - 1, q * 2 + 1, 2);
        if (q) R(g, alt ? '#5fa548' : '#86c25a', x, y - 1);
      }
    }
    R(g, pot[0], cx - 6, py, 12, 3); R(g, pot[2], cx - 6, py, 12, 1);
    for (let y = 0; y < 8; y++) { const q = 5 - (y >> 2); R(g, pot[0], cx - q, py + 3 + y, q * 2); R(g, pot[1], cx + 1, py + 3 + y, q - 1); R(g, pot[2], cx - q + 1, py + 3 + y); }
  }));
}
export const lampTable = outline(art(26, 46, g => {
  for (let y = 0; y < 13; y++) { const n = 5 + (y >> 1); R(g, '#f5b94c', 13 - n, 1 + y, n * 2); R(g, '#ffe59a', 13 - n + 2, 1 + y, n); for (let x = 13 - n; x < 13 + n; x += 4) R(g, '#d98f35', x, 1 + y); }
  R(g, '#c98b3c', 12, 14, 2, 4); R(g, '#8f5c2c', 10, 18, 6, 6);
  for (let y = -4; y <= 4; y++) { const n = Math.round(11 * Math.sqrt(1 - y * y / 20)); R(g, y < 2 ? '#a8663a' : '#935533', 13 - n, 27 + y, n * 2); }
  R(g, '#8f5c2c', 10, 23, 6, 3); R(g, '#c98b3c', 10, 23, 6, 1);
  R(g, '#6b3923', 3, 31, 20, 2); R(g, '#6b3923', 4, 32, 2, 9); R(g, '#6b3923', 20, 32, 2, 9); R(g, '#7d4428', 12, 33, 2, 11);
}));
const reel = (g, x, y, r) => { disc(g, '#4b4a55', x, y, r); disc(g, '#b9bcc6', x, y, r - 1); for (let i = 0; i < 5; i++) disc(g, '#3a3843', Math.round(x + Math.cos(i * 1.257 - 1.57) * r * .55), Math.round(y + Math.sin(i * 1.257 - 1.57) * r * .55), 1); R(g, '#3a3843', x, y); };
export const projector = outline(art(38, 36, g => {
  reel(g, 9, 13, 7); reel(g, 25, 8, 7);
  R(g, '#3a3843', 6, 19, 22, 11); R(g, '#5d5b69', 6, 19, 22, 1); R(g, '#23212b', 9, 22, 9, 6); R(g, '#d9952c', 21, 23, 3, 3);
  R(g, '#5d5b69', 28, 21, 5, 6); R(g, '#8fd0ff', 33, 20, 2, 8); R(g, '#7d4428', 4, 30, 27, 3); R(g, '#a8663a', 4, 30, 27, 1);
}));
export const mantelReel = outline(art(17, 18, g => { reel(g, 8, 8, 7); R(g, '#7d4428', 4, 15, 9, 2); }));
export const flowers = outline(art(14, 18, g => { R(g, '#4c8a44', 4, 6, 6, 5); [[3, 4], [7, 2], [10, 5], [6, 6], [11, 8], [2, 8]].forEach(([x, y], i) => { R(g, i % 2 ? '#fff' : '#f2a0a8', x - 1, y, 3, 1); R(g, i % 2 ? '#fff' : '#f2a0a8', x, y - 1, 1, 3); }); R(g, '#ece7dd', 4, 10, 6, 7); R(g, '#b9b2b2', 8, 10, 2, 7); }));
export const yarn = outline(art(20, 18, g => { disc(g, '#ec7f98', 7, 6, 4); R(g, '#c85a78', 5, 5, 5); disc(g, '#5a86d0', 13, 7, 4); R(g, '#3f64a8', 11, 7, 5);
  for (let y = 0; y < 7; y++) R(g, y % 2 ? '#4a7f8d' : '#6fa7b0', 3 + (y > 4), 10 + y, 14 - (y > 4) * 2); }));
export const trophy = outline(art(12, 24, g => { disc(g, '#f3c65f', 6, 4, 2); R(g, '#f3c65f', 4, 7, 5, 8); R(g, '#fff0b0', 4, 7, 1, 8); R(g, '#c98b3c', 8, 7, 1, 8); R(g, '#f3c65f', 5, 15, 3, 3); R(g, '#2e2023', 3, 18, 7, 4); }));
export const post = outline(art(6, 15, g => { R(g, '#f3c65f', 2, 1, 2, 12); R(g, '#c98b3c', 3, 3, 1, 9); R(g, '#c98b3c', 1, 12, 4, 1); }));
export const pile = (g, x, y, z, seed, n = 3) => { for (let i = 0; i < n; i++) { const c = BOOKS[(seed + i * 3) % 8]; box(g, x + (i % 2) * .06, y, z + i * 3, .62, .42, 3, { t: c, l: '#efe3c4', r: c }); } };

export const tvFace = art(32, 32, g => {
  R(g, '#8a4c2c', 0, 0, 32, 32); R(g, '#c98b3c', 0, 0, 32, 1); R(g, '#4a2519', 0, 31, 32, 1);
  R(g, LINE, 3, 3, 26, 22); R(g, '#3a211b', 3, 26, 26, 4);
  disc(g, '#e0a94f', 24, 28, 1); disc(g, '#e0a94f', 19, 28, 1); for (const x of [5, 7, 9, 11, 13]) R(g, '#a8663a', x, 27, 1, 2);
});
// What is on TV: the Primetime scene. The man in the tan suit looks round and blinks while the light slides by.
export const tvScreen = [[0, 0], [0, 1], [1, 2], [1, 3], [1, 3, 1], [1, 2], [0, 1], [0, 0]].map(([turn, sun, blink]) => art(24, 20, g => {
  R(g, '#d9a06e', 0, 0, 24, 20); R(g, '#e6b585', 17, 0, 7, 3); R(g, '#cf9563', 20, 9, 4, 11);
  for (let y = 0; y < 20; y++) R(g, y < 13 ? '#5a3422' : '#7d5236', 0, y, Math.min(9, 2 + y));
  for (let y = 0; y < 11; y++) R(g, '#f0c9a0', 2 + y, y, 2);                       // the banister
  for (const [x, y] of [[0, 7], [3, 5], [1, 11], [5, 9]]) { R(g, '#ffe9c8', x + sun, y - (sun >> 1), 2); R(g, '#ffe9c8', x + sun - 1, y + 1 - (sun >> 1), 2); }
  R(g, '#38261f', 1, 14, 3, 6); R(g, '#c9462c', 2, 16, 1, 2);
  // shoulders, shirt and tie
  R(g, '#a87343', 5, 16, 18, 4); R(g, '#b98350', 7, 14, 14, 6); R(g, '#c9935d', 15, 14, 5, 1); R(g, '#8f5f36', 20, 16, 1, 4);
  R(g, '#5f93b8', 10, 12, 6, 4); R(g, '#4a6f9c', 11, 16, 4, 4); R(g, '#b01c34', 12, 14, 2, 6); R(g, '#f3d9d4', 12, 15); R(g, '#f3d9d4', 13, 18);
  // head
  const h = 9 + turn;
  R(g, '#c98760', h + 2, 11, 4, 2); R(g, '#dc9c74', h, 4, 7, 7); R(g, '#dc9c74', h + 1, 11, 4); R(g, '#a9654b', h, 5, 2, 5); R(g, '#e08a62', h + 7, 6, 1, 2);
  R(g, '#4f3122', h, 1, 7, 3); R(g, '#4f3122', h - 1, 2, 1, 4); R(g, '#4f3122', h + 7, 2, 1, 4); R(g, '#a8733f', h + 1, 2, 5); R(g, '#7a4c2c', h + 2, 0, 4);
  R(g, '#5a3a26', h + 1, 5, 2); R(g, '#5a3a26', h + 4, 5, 2);
  for (const x of [h + 1, h + 4]) { R(g, blink ? '#a9654b' : '#f1e4d8', x, 6, 2); if (!blink) R(g, '#35586b', x + turn, 6); }
  R(g, '#c07a58', h + 3, 7, 1, 1); R(g, '#a84a4a', h + 2, 9, 3);
}));
export const antenna = art(26, 16, g => { for (let i = 0; i < 14; i++) { R(g, '#6e6468', 12 - (i >> 1), 15 - i); R(g, '#6e6468', 13 + (i * .7 | 0), 15 - i); } R(g, '#b9bcc6', 5, 0, 2, 2); R(g, '#b9bcc6', 21, 0, 2, 2); });
export const popcorn = outline(art(30, 50, g => {
  for (let i = 0; i < 5; i++) R(g, i % 2 ? '#f6ead0' : '#c23a42', 3 + i * 5, 2, 5, 7);
  R(g, '#8f2430', 2, 9, 26, 2); R(g, '#f3c65f', 2, 1, 26, 1);
  R(g, '#bfe3e4', 4, 11, 22, 14); R(g, '#e6f7f3', 6, 12, 2, 10); R(g, '#f3c65f', 3, 11, 1, 14); R(g, '#f3c65f', 26, 11, 1, 14);
  for (let i = 0; i < 40; i++) R(g, i % 3 ? '#fff0b8' : '#f3c65f', 5 + Math.floor(hash(i, 1) * 19), 18 + Math.floor(hash(i, 2) * 6), 2, 2);
  R(g, '#c23a42', 3, 25, 24, 13); R(g, '#8f2430', 3, 36, 24, 2); R(g, '#e0a94f', 3, 25, 24, 1);
  disc(g, '#f6ead0', 15, 31, 4); R(g, '#c23a42', 13, 30, 5, 1); R(g, '#c23a42', 13, 32, 5, 1);
  for (const x of [8, 22]) { disc(g, '#3a211b', x, 42, 5); disc(g, '#e0a94f', x, 42, 3); disc(g, '#3a211b', x, 42, 1); }
}));
export const tripod = outline(art(28, 46, g => {
  for (let i = 0; i < 22; i++) { R(g, '#7d4428', 12 - (i * .4 | 0), 22 + i, 2); R(g, '#5f321f', 14, 22 + (i * .85 | 0), 1); R(g, '#7d4428', 15 + (i * .4 | 0), 22 + i, 2); }
  reel(g, 9, 6, 5); reel(g, 19, 6, 5); R(g, '#3a3843', 6, 11, 15, 10); R(g, '#5d5b69', 6, 11, 15, 1); R(g, '#d9952c', 9, 14, 3, 3); R(g, '#5d5b69', 21, 13, 3, 6); R(g, '#8fd0ff', 24, 12, 1, 8);
}));
export const cans = outline(art(18, 16, g => [['#b9bcc6', '#7d7f8d'], ['#c98b3c', '#8f5c2c'], ['#b9bcc6', '#7d7f8d']].forEach(([a, b], i) => { R(g, a, 3 + i % 2, 11 - i * 4, 12, 2); R(g, b, 3 + i % 2, 13 - i * 4, 12, 2); })));

/* ---------- little details ---------- */
export const mug = outline(art(10, 9, g => { R(g, '#d86a4a', 2, 2, 5, 6); R(g, '#f3a07c', 2, 2, 1, 6); R(g, '#4a2519', 2, 2, 5, 1); R(g, '#d86a4a', 7, 4, 2, 1); R(g, '#d86a4a', 8, 5, 1, 1); R(g, '#d86a4a', 7, 6, 2, 1); }));
export const bowl = outline(art(14, 8, g => { R(g, '#5a86d0', 2, 3, 10, 2); R(g, '#8a4c2c', 4, 2, 6, 2); R(g, '#c98b3c', 5, 2, 2, 1); R(g, '#3f64a8', 3, 5, 8, 2); }));
export const ring = outline(art(17, 17, g => {              // a thin gold band, with a little of its writing glowing
  disc(g, '#b8741f', 9, 8, 7); disc(g, '#f3c65f', 8, 8, 7); g.globalCompositeOperation = 'destination-out'; disc(g, '#000', 8, 8, 5); g.globalCompositeOperation = 'source-over';
  R(g, '#fff6cf', 3, 3, 2, 2); R(g, '#fff6cf', 1, 6, 1, 3); R(g, '#e0561f', 5, 14, 2); R(g, '#e0561f', 8, 14); R(g, '#e0561f', 10, 14, 2);
}));
export const posterBin = outline(art(16, 32, g => {
  for (const [x, y, c] of [[3, 5, '#e9d6b0'], [6, 1, '#d8c096'], [9, 4, '#f2e6c8'], [11, 8, '#cfae7c']]) { R(g, c, x, y, 3, 18); R(g, '#8a5a35', x + 1, y, 1, 1); R(g, '#0002', x + 2, y, 1, 18); }
  R(g, '#a23a3c', 7, 9, 3, 2);
  R(g, '#7d4428', 2, 18, 12, 12); R(g, '#a8663a', 2, 18, 12, 1); R(g, '#e0a94f', 2, 21, 12, 1); R(g, '#e0a94f', 2, 27, 12, 1);
}));
export const umbrellas = outline(art(16, 34, g => {
  R(g, '#c98b3c', 5, 2, 1, 10); R(g, '#c98b3c', 6, 1, 2, 1); R(g, '#c98b3c', 8, 2, 1, 2); R(g, '#a23a3c', 4, 9, 3, 12); R(g, '#c85a5a', 4, 9, 1, 12);
  R(g, '#5f321f', 11, 4, 1, 8); R(g, '#5f321f', 9, 4, 2, 1); R(g, '#38608a', 10, 10, 3, 11); R(g, '#5a86d0', 10, 10, 1, 11);
  R(g, '#b9bcc6', 3, 19, 11, 13); R(g, '#e6e8ec', 4, 19, 1, 13); R(g, '#7d7f8d', 3, 22, 11, 1); R(g, '#7d7f8d', 12, 19, 2, 13);
}));
