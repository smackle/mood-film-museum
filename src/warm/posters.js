// Framed film posters for the Warm room: four scenes from Dazed and Confused, redrawn as pixel art.
import { LINE, hash } from '../core/iso.js';
import { art, R, disc } from '../core/pixels.js';

const SKIN = '#e2a878', SHADE = '#c48558', DARK = '#33211c';

const framed = (w, h, paint) => art(w, h, g => {
  R(g, LINE, 0, 0, w, h); R(g, '#b8783f', 1, 1, w - 2, h - 2); R(g, '#e0a660', 1, 1, w - 2, 1); R(g, LINE, 3, 3, w - 6, h - 6);
  g.save(); g.beginPath(); g.rect(4, 4, w - 8, h - 8); g.clip(); g.translate(4, 4); paint(g, w - 8, h - 8); g.restore();
});

// By the fence: blond hair, white tee, not impressed
export const fence = framed(40, 50, (g, w, h) => {
  R(g, '#5468a0', 0, 0, w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if ((x + y) % 5 === 0 || (x - y + 60) % 5 === 0) R(g, '#3f4f80', x, y);
  R(g, '#a87a38', 11, 4, 14, 17); R(g, '#d3a552', 12, 3, 12, 5); R(g, '#e8c577', 14, 3, 6, 2); R(g, '#d3a552', 11, 7, 2, 11);
  R(g, SKIN, 14, 8, 9, 13); R(g, SKIN, 15, 21, 7, 2); R(g, SHADE, 21, 9, 2, 12); R(g, '#d3a552', 14, 7, 4, 2);
  R(g, '#8a6030', 15, 11, 3); R(g, '#8a6030', 20, 11, 3); R(g, LINE, 16, 12, 1, 1); R(g, LINE, 21, 12, 1, 1); R(g, SHADE, 18, 12, 1, 4);
  R(g, '#8a6030', 16, 17, 6); R(g, '#a8564a', 17, 18, 4);
  R(g, '#fff6e6', 14, 18, 3); R(g, '#fff6e6', 12, 19, 2); R(g, '#ff8a3a', 11, 20);
  R(g, SHADE, 16, 23, 5, 4);
  R(g, '#efe9dc', 8, 27, 20, 15); R(g, '#efe9dc', 10, 26, 16, 1); R(g, '#c9c2b8', 25, 28, 3, 14); R(g, SHADE, 16, 26, 5, 2);
  R(g, '#3a2f3a', 15, 27, 1, 4); R(g, '#3a2f3a', 21, 27, 1, 4);
  R(g, '#2f3a6b', 13, 33, 11, 9); R(g, '#c48558', 16, 35, 5, 6); R(g, '#1f264a', 16, 34, 5, 2);
  R(g, SHADE, 2, 31, 6, 11); R(g, SKIN, 2, 31, 4, 11); R(g, SKIN, 1, 25, 8, 6); R(g, SKIN, 4, 19, 2, 6);
  for (const x of [3, 5, 7]) R(g, SHADE, x, 27, 1, 3);
});

// Three friends in front of the car: hear nothing, say nothing, see nothing
export const threeFriends = framed(64, 46, (g, w, h) => {
  R(g, '#3f6b3c', 0, 0, w, h);
  for (let i = 0; i < 46; i++) R(g, i % 2 ? '#5b8c48' : '#2f5433', Math.floor(hash(i, 1) * w), Math.floor(hash(i, 2) * 14), 4, 2);
  R(g, '#c97a78', 0, 16, w, 22); R(g, '#e3a29a', 0, 16, w, 2); R(g, '#9c5558', 0, 27, w, 1);
  const friend = (x, hair, long, tee, light) => {
    R(g, hair, x - 6, 5, 12, long); R(g, hair, x - 5, 3, 10, 3);
    R(g, SKIN, x - 4, 8, 8, 10); R(g, SHADE, x + 3, 9, 1, 9); R(g, SHADE, x - 2, 18, 4, 3);
    R(g, tee, x - 8, 21, 16, 17); R(g, tee, x - 6, 20, 12, 1); R(g, light, x - 8, 21, 2, 17);
  };
  friend(9, DARK, 22, '#7b7a55', '#94936a');
  R(g, '#a9a594', 3, 2, 12, 4); R(g, '#c4c0ae', 4, 1, 9, 2); R(g, '#7f7b6c', 3, 6, 12, 1);
  R(g, LINE, 6, 11, 2, 1); R(g, LINE, 10, 11, 2, 1); R(g, '#a8564a', 8, 15, 3, 1);
  for (const [a, b] of [[1, 0], [14, 17]]) { R(g, SKIN, a, 9, 3, 6); R(g, SHADE, a, 14, 3, 1); R(g, SKIN, b, 14, 2, 10); }

  friend(28, DARK, 13, '#7f93ad', '#9fb1c8');
  for (const [x, y] of [[21, 7], [34, 8], [22, 12], [33, 13], [25, 2], [31, 2]]) R(g, DARK, x, y, 2, 3);
  R(g, LINE, 23, 10, 4, 3); R(g, LINE, 29, 10, 4, 3); R(g, LINE, 27, 10, 2, 1); R(g, '#7a86a0', 24, 10); R(g, '#7a86a0', 30, 10);
  R(g, SKIN, 24, 14, 9, 6); for (const x of [26, 28, 30]) R(g, SHADE, x, 14, 1, 5);
  R(g, SKIN, 22, 19, 4, 10); R(g, SKIN, 31, 19, 4, 10); R(g, SHADE, 25, 20, 1, 9); R(g, SHADE, 31, 20, 1, 9);

  friend(47, '#6b3f25', 11, '#4f78b0', '#6c94c8');
  for (const [x, y] of [[40, 6], [53, 6], [44, 2], [50, 2]]) R(g, '#6b3f25', x, y, 2, 4);
  R(g, SKIN, 42, 9, 11, 5); for (const x of [44, 46, 49, 51]) R(g, SHADE, x, 9, 1, 4); R(g, '#a8564a', 45, 16, 4, 1);
  R(g, SKIN, 39, 12, 3, 11); R(g, SKIN, 53, 12, 3, 11);
  R(g, '#2f4a7d', 42, 26, 10, 12); R(g, '#2f4a7d', 42, 20, 2, 6); R(g, '#2f4a7d', 50, 20, 2, 6); R(g, '#f3c65f', 42, 26); R(g, '#f3c65f', 51, 26);
});

// Playing the blue guitar under the trees
export const guitar = framed(64, 46, (g, w, h) => {
  R(g, '#1c3026', 0, 0, w, h);
  for (let i = 0; i < 16; i++) disc(g, ['#28442f', '#355839', '#4a7144'][i % 3], Math.floor(hash(i, 5) * w), Math.floor(hash(i, 6) * 24), 1 + i % 4);
  const hair = '#5a3426';
  R(g, hair, 24, 3, 12, 26); R(g, hair, 26, 2, 8, 1); R(g, '#7d4c36', 26, 3, 3, 4);
  R(g, SKIN, 26, 7, 8, 9); R(g, SKIN, 27, 16, 6, 2); R(g, SHADE, 33, 8, 1, 8); R(g, hair, 26, 6, 3, 2); R(g, hair, 31, 6, 3, 2);
  R(g, LINE, 27, 11, 2, 1); R(g, LINE, 31, 11, 2, 1); R(g, SHADE, 30, 12, 1, 2); R(g, '#b5544a', 29, 15, 3, 1);
  for (let y = 7; y < 26; y += 3) { R(g, '#8a583e', 24, y, 2, 2); R(g, '#8a583e', 35, y, 1, 2); }     // braids
  R(g, SHADE, 28, 18, 4, 3); R(g, SKIN, 25, 20, 10, 3); R(g, '#8c5a5e', 25, 22, 10, 9); R(g, '#a8747a', 26, 22, 2, 8); R(g, '#e9d6b0', 30, 20, 1, 5);
  R(g, SKIN, 15, 20, 10, 3); R(g, SKIN, 12, 21, 4, 9); R(g, SHADE, 12, 23, 1, 7);
  disc(g, LINE, 14, 32, 9); disc(g, LINE, 26, 31, 7); disc(g, '#4f78b8', 14, 32, 8); disc(g, '#4f78b8', 26, 31, 6);
  disc(g, '#8fb4e2', 12, 30, 4); disc(g, '#8fb4e2', 25, 28, 2); R(g, '#dceaf8', 9, 28, 4, 2); R(g, '#dceaf8', 16, 35, 5, 1);
  disc(g, LINE, 25, 31, 2); R(g, '#33211c', 12, 30, 2, 5);
  R(g, '#7d4428', 28, 30, 24, 3); R(g, '#a8663a', 28, 30, 24, 1); for (let x = 32; x < 52; x += 3) R(g, '#e9d6b0', x, 30, 1, 3);
  R(g, LINE, 51, 28, 5, 6); R(g, '#e0a94f', 52, 27); R(g, '#e0a94f', 54, 27);
  R(g, SKIN, 13, 28, 9, 3); R(g, SKIN, 20, 29, 3, 4); R(g, '#a23a3c', 15, 28, 1, 3);
  R(g, SKIN, 35, 21, 3, 5); R(g, SKIN, 37, 24, 6, 3); R(g, SKIN, 41, 26, 4, 6); R(g, SHADE, 42, 30, 1, 3); R(g, SHADE, 44, 30, 1, 3);
});

// The big grin: tweed cap, long hair, brown tee
export const grin = framed(40, 50, (g, w, h) => {
  R(g, '#a39a78', 0, 0, w, h); R(g, '#b8b08c', 18, 0, 14, h); R(g, '#4a4034', 0, 0, 5, h); R(g, '#7d745a', 5, 0, 2, h);
  R(g, DARK, 8, 9, 17, 22); R(g, '#4d332a', 9, 12, 1, 18); R(g, '#4d332a', 23, 12, 1, 18);
  R(g, SKIN, 12, 10, 9, 13); R(g, SKIN, 13, 23, 7, 2); R(g, SHADE, 20, 11, 1, 12);
  R(g, '#8f8b78', 8, 4, 17, 6); R(g, '#8f8b78', 10, 2, 13, 2); R(g, '#aaa692', 10, 3, 8, 2); R(g, '#66624f', 9, 10, 15, 1);
  for (let i = 0; i < 16; i++) R(g, i % 2 ? '#c4c0ae' : '#6f6b58', 9 + Math.floor(hash(i, 3) * 15), 3 + Math.floor(hash(i, 4) * 7));
  R(g, DARK, 13, 13, 3); R(g, DARK, 18, 13, 3); R(g, LINE, 13, 15, 2, 1); R(g, LINE, 18, 15, 2, 1); R(g, SHADE, 16, 14, 1, 4); R(g, '#d98a6a', 12, 17, 2, 1); R(g, '#d98a6a', 19, 17, 1, 1);
  R(g, '#8f3a35', 13, 19, 7, 3); R(g, '#fffaf0', 13, 19, 7, 2); R(g, '#8f3a35', 14, 22, 5, 1);
  R(g, SHADE, 14, 25, 5, 3);
  R(g, '#6e3b32', 5, 28, 23, 14); R(g, '#6e3b32', 8, 27, 17, 1); R(g, '#85493d', 6, 28, 3, 13); R(g, '#4f2824', 25, 29, 3, 13); R(g, SHADE, 14, 27, 5, 1);
  R(g, DARK, 9, 27, 3, 8); R(g, DARK, 22, 27, 3, 7);
  R(g, SHADE, 5, 38, 20, 4); R(g, SKIN, 5, 37, 19, 3); R(g, SKIN, 21, 34, 5, 5); R(g, SHADE, 23, 34, 1, 3);
});
