// Everything that hangs on the walls, drawn flat and sheared into place later.
import { WALL, LINE, hash } from '../core/iso.js';
import { art, R, disc, textW, text, slant } from '../core/pixels.js';

export const WOOD = { t: '#a8663a', l: '#7d4428', r: '#5f321f' };
export const DARK = { t: '#8a4c2c', l: '#653521', r: '#4a2519' };

export const wall = (w, base, seed) => art(w, WALL, g => {
  R(g, base[0], 0, 0, w, WALL);
  for (let i = 0; i < w / 5; i++) {              // worn plaster
    const x = Math.floor(hash(i, seed) * w), y = 8 + Math.floor(hash(i, seed + 1) * 58), n = 4 + Math.floor(hash(i, seed + 2) * 12);
    R(g, base[1], x, y, n, 2); R(g, base[1], x + 2, y + 2, n - 3, 1);
  }
  R(g, base[2], 0, 5, w, 3);
  R(g, '#5f321f', 0, WALL - 25, w, 25); R(g, '#a8663a', 0, WALL - 26, w, 2); R(g, '#3f2017', 0, WALL - 24, w, 1);
  for (let x = 2; x < w; x += 16) {
    R(g, '#7a4329', x, WALL - 21, 12, 15); R(g, '#935533', x, WALL - 21, 12, 1); R(g, '#6b3923', x + 2, WALL - 18, 8, 10);
  }
  R(g, '#824a2c', 0, WALL - 4, w, 4); R(g, '#3f2017', 0, WALL - 1, w, 1);
  R(g, '#8a4c2c', 0, 0, w, 5); R(g, '#b8713f', 0, 0, w, 1); R(g, '#4a2519', 0, 5, w, 1);
});

export const sign = art(textW('THE LITTLE FILM MUSEUM') + 13, 15, (g, w, h) => {
  R(g, LINE, 0, 0, w, h); R(g, '#a8663a', 1, 1, w - 2, h - 2); R(g, '#3a211b', 2, 2, w - 4, h - 4);
  text(g, 'THE LITTLE FILM MUSEUM', 6, 4, '#f3d28b');
  for (const x of [3, w - 4]) R(g, '#d99a45', x, 7, 1, 1);
});

export const DOORS = [
  { u: 28, name: 'WARM', c: ['#8f2f2b', '#b04437', '#6b2023'], f: ['#b0713d', '#d79a55', '#764023'], glow: '#ffb35a', say: 'Warm: comfort films, sunsets and happy endings.' },
  { u: 82, name: 'RAINY', c: ['#3f5a78', '#557595', '#2c4059'], f: ['#6d8096', '#9bb0c4', '#46566a'], glow: '#7fb2e6', say: 'Rainy: grey skies, long goodbyes and quiet heartbreak.' },
  { u: 136, name: 'COLD', c: ['#2b3234', '#465254', '#171c1e'], f: ['#566463', '#8ba09c', '#333d3d'], glow: '#9fe6c8', say: 'Cold: horror, haunted houses and things in the dark.' }
];
const ICONS = [
  ['...#...', '#.....#', '..###..', '..###..', '..###..', '#.....#', '...#...'],
  ['..###..', '.#####.', '#######', '.......', '#..#..#', '.#..#..', '.......'],
  ['.#####.', '#######', '#..#..#', '#######', '.##.##.', '.#####.', '.#.#.#.']
];
const doorArt = (d, i, open) => art(36, 70, (g, w, h) => {
  const [m, hi, lo] = d.f;
  disc(g, LINE, 18, 10, 10); disc(g, m, 18, 10, 9); disc(g, lo, 18, 10, 7); disc(g, '#2a1a22', 18, 10, 6);
  ICONS[i].forEach((r, y) => [...r].forEach((k, x) => k === '#' && R(g, '#f6dfa5', 15 + x, 7 + y)));
  R(g, LINE, 0, 16, 36, 54); R(g, m, 1, 17, 34, 53); R(g, hi, 1, 17, 34, 1); R(g, lo, 1, 27, 34, 1);
  text(g, d.name, 18 - (textW(d.name) >> 1), 19, '#fff0c8');
  R(g, hi, 1, 28, 1, 42); R(g, lo, 4, 28, 1, 42); R(g, lo, 34, 28, 1, 42);
  R(g, LINE, 5, 28, 26, 42);
  if (open) {
    R(g, d.glow, 6, 29, 24, 41); R(g, '#fff4d6', 11, 34, 14, 36); R(g, d.glow, 13, 37, 10, 33);
    R(g, lo, 6, 29, 5, 41); R(g, d.c[1], 6, 29, 1, 41); R(g, d.c[2], 10, 29, 1, 41);
  } else {
    R(g, d.c[0], 6, 29, 24, 41); R(g, d.c[1], 6, 29, 24, 1); R(g, d.c[1], 6, 29, 1, 41);
    for (const x of [9, 19]) for (const [y, n] of [[33, 14], [52, 13]]) {
      R(g, d.c[2], x, y, 8, n); R(g, d.c[0], x + 1, y + 1, 7, n - 1); R(g, d.c[1], x + 7, y + 1, 1, n - 1); R(g, d.c[1], x, y + n - 1, 8, 1);
    }
    R(g, '#f3c65f', 27, 48, 2, 4); R(g, '#8c5a24', 27, 52, 2, 1);
  }
});
DOORS.forEach((d, i) => { d.shut = slant(doorArt(d, i, false), 1); d.open = slant(doorArt(d, i, true), 1); d.x = (d.u + 18) / 16; });

export const sconce = art(9, 21, g => {
  R(g, '#fff2be', 2, 0, 5, 9); R(g, '#ffd071', 1, 4, 7, 6); R(g, '#fff9df', 3, 2, 3, 5); R(g, '#7a4a22', 1, 10, 7, 1);
  R(g, '#c98b3c', 3, 11, 3, 3); R(g, '#7a4a22', 4, 14, 1, 6); R(g, '#c98b3c', 2, 16, 5, 2);
});
const poster = (title, bg, paint) => art(28, 44, (g, w, h) => {
  R(g, LINE, 0, 0, w, h); R(g, '#b8783f', 1, 1, w - 2, h - 2); R(g, '#e0a660', 1, 1, w - 2, 1); R(g, LINE, 3, 3, w - 6, h - 6);
  R(g, bg, 4, 4, w - 8, h - 8); g.save(); g.beginPath(); g.rect(4, 4, w - 8, h - 8); g.clip(); paint(g); g.restore();
});
export const posters = [
  poster('', '#d9a24d', g => {                   // the camera
    R(g, '#eec274', 4, 4, 20, 12); R(g, '#b5702f', 4, 30, 20, 10);
    for (const x of [10, 18]) { disc(g, '#2e2023', x, 14, 4); disc(g, '#8a5a35', x, 14, 2); R(g, '#2e2023', x, 14); }
    R(g, '#2e2023', 8, 18, 12, 8); R(g, '#2e2023', 20, 20, 3, 4); R(g, '#8a5a35', 10, 20, 5, 3);
    for (let i = 0; i < 10; i++) { R(g, '#2e2023', 13 - (i >> 1), 26 + i, 1, 1); R(g, '#2e2023', 14, 26 + i); R(g, '#2e2023', 15 + (i >> 1), 26 + i, 1, 1); }
    R(g, '#fff0c8', 8, 37, 12, 1);
  }),
  poster('', '#a92f35', g => {                   // the dancer
    disc(g, '#e78a4a', 14, 17, 9); R(g, '#2e1720', 12, 9, 5, 4); R(g, '#f0bd94', 13, 11, 3, 4); R(g, '#7d1424', 12, 15, 5, 7);
    R(g, '#f0bd94', 9, 14, 3, 1); R(g, '#f0bd94', 8, 11, 1, 3); R(g, '#f0bd94', 17, 16, 3, 1); R(g, '#f0bd94', 20, 17, 1, 3);
    for (let i = 0; i < 12; i++) R(g, i % 4 === 3 ? '#a92f35' : '#7d1424', 12 - (i >> 1), 22 + i, 5 + (i >> 1) * 2);
    R(g, '#ffd98a', 8, 37, 12, 1);
  }),
  poster('', '#2b3f6b', g => {                   // the stranger
    R(g, '#3d5a88', 4, 22, 20, 18); disc(g, '#f6e6ac', 14, 14, 8);
    R(g, '#1c1a2a', 8, 14, 13, 1); R(g, '#1c1a2a', 10, 10, 8, 4); R(g, '#1c1a2a', 11, 15, 6, 5);
    R(g, '#1c1a2a', 8, 20, 12, 17); R(g, '#1c1a2a', 7, 22, 14, 10); R(g, '#c0503f', 14, 21, 1, 6);
    for (const [x, n] of [[4, 9], [21, 12]]) R(g, '#22304f', x, 40 - n, 3, n);
    R(g, '#f6e6ac', 8, 37, 12, 1);
  })
];
export const spot = art(12, 9, g => { R(g, '#8f5c2c', 5, 0, 2, 4); R(g, '#3a2a28', 2, 3, 8, 3); R(g, '#c98b3c', 1, 5, 10, 2); R(g, '#fff2be', 2, 7, 8, 1); });
export const clock = art(16, 25, g => {                 // the cuckoo clock from the cat room
  for (let i = 0; i < 6; i++) R(g, '#e0a94f', 7 - i, i, 2 + i * 2, 2);
  R(g, '#7f2430', 3, 6, 10, 12); R(g, '#a23a3c', 3, 6, 1, 12); R(g, '#f3d28b', 5, 8, 6, 6); R(g, LINE, 8, 9, 1, 3); R(g, LINE, 9, 11, 1, 1);
  R(g, '#e0a94f', 2, 17, 12, 1); R(g, '#7a4a22', 7, 18, 1, 4); disc(g, '#c98b3c', 7, 22, 1);
});
export const catPic = art(14, 16, g => { R(g, LINE, 0, 0, 14, 16); R(g, '#e9d6b0', 1, 1, 12, 14); R(g, '#c67a45', 3, 3, 8, 10);
  R(g, '#f3d7a5', 4, 7, 6, 5); R(g, '#f3d7a5', 4, 5, 2, 2); R(g, '#f3d7a5', 8, 5, 2, 2); R(g, LINE, 5, 8); R(g, LINE, 8, 8); R(g, '#a23a3c', 6, 10, 2, 1); });
const arched = (glass, view) => art(36, 48, g => {
  const arch = (c, n) => { disc(g, c, 18, 18, 17 - n); R(g, c, 1 + n, 18, 35 - n * 2, 30 - n); };
  arch(LINE, 0); arch('#9c8a80', 1); arch('#6e5f5c', 3);
  g.drawImage(art(36, 48, p => {                 // the view, kept inside the glass
    disc(p, glass, 18, 18, 13); R(p, glass, 5, 18, 27, 26);
    p.globalCompositeOperation = 'source-atop'; view(p);
  }), 0, 0);
  R(g, '#b3a298', 0, 45, 36, 3);
});
export const windowArt = arched('#8ed1ea', g => {       // the garden, through leaded glass
  disc(g, '#c9ecf2', 12, 18, 5); R(g, '#c9ecf2', 8, 19, 16, 4);
  for (const [x, y, r] of [[9, 40, 7], [18, 43, 8], [28, 38, 8]]) { disc(g, '#4c8a44', x, y, r); disc(g, '#74b553', x - 1, y - 2, r - 3); }
  for (const x of [12, 18, 24]) R(g, '#4a332d', x, 5, 1, 41); for (const y of [15, 25, 35]) R(g, '#4a332d', 5, y, 27, 1);
});
export const skyWindow = arched('#4a9ad8', g => {       // one big pane of open sky, for the house from Up
  R(g, '#3a82c6', 5, 4, 27, 12); R(g, '#6bb2e4', 5, 32, 27, 13);
  for (const [x, y, r] of [[7, 44, 5], [14, 47, 5], [29, 41, 6], [23, 46, 4]]) { disc(g, '#cfe4f4', x, y + 1, r); disc(g, '#ffffff', x, y, r - 1); }
});
