// The maze: yellow wallpaper on every wall, what has been written on it, and walls that fade when they hide her.
import { iso, hash } from '../core/iso.js';
import { art, R, disc, box, text, textW } from '../core/pixels.js';
import { hero } from '../lobby/characters.js';

export const HIGH = 58, THICK = .5;              // inner walls: height in px, thickness in tiles
const PIECE = 4, FAINT = .2;                     // walls are cut into pieces this long, in tiles, so only the ones in the way fade

// Wallpaper colours: paper, pattern, light, dark. The side facing right is in shade.
export const LIT = ['#c9b45c', '#b5a04b', '#e0d088', '#7b6a30'], SHADE = ['#a8944a', '#96823d', '#bfac63', '#5f5126'];

export const paper = (w, h, [base, pattern, light, dark], seed = 0) => art(w, h, g => {
  R(g, base, 0, 0, w, h);
  for (let x = 0; x < w; x += 8) {               // stripes, with a column of little arrows between them
    R(g, pattern, x, 0, 1, h);
    for (let y = 3; y < h; y += 8) { R(g, pattern, x + 3, y + 1); R(g, pattern, x + 4, y); R(g, pattern, x + 5, y + 1); R(g, pattern, x + 4, y + 3); }
  }
  for (let i = 0; i < w / 26; i++) {             // damp coming down from the ceiling
    const x = Math.floor(hash(i, seed + 1) * w), long = 8 + Math.floor(hash(i, seed + 2) ** 2 * h * .8), n = 2 + Math.floor(hash(i, seed + 3) * 7);
    g.globalAlpha = .1; R(g, '#5a3d12', x, 0, n, long); R(g, '#5a3d12', x + 1, 0, Math.max(1, n - 2), long + 6); R(g, '#5a3d12', x - 2, 0, n + 4, long >> 1);
  }
  for (let i = 0; i < w / 48; i++) {             // mould along the bottom
    const x = Math.floor(hash(i, seed + 4) * w), r = 3 + Math.floor(hash(i, seed + 5) * 6);
    g.globalAlpha = .12; disc(g, '#3c3a14', x, h - 5, r); disc(g, '#3c3a14', x, h - 5, r >> 1);
  }
  g.globalAlpha = 1;
  for (let i = 0; i < w / 70; i++) if (hash(i, seed + 6) > .5) {       // a strip peeling off, curled at its end
    const x = Math.floor(hash(i, seed + 7) * w / 8) * 8, long = 10 + Math.floor(hash(i, seed + 8) * 18);
    R(g, '#8d8058', x, 2, 7, long); R(g, '#9c8f66', x, 2, 3, long); R(g, light, x - 1, long, 9, 3); R(g, dark, x - 1, long + 3, 9);
  }
  R(g, light, 0, 0, w, 2); R(g, dark, 0, 2, w);
  R(g, light, 0, h - 6, w, 6); R(g, dark, 0, h - 6, w); R(g, pattern, 0, h - 2, w, 2);
});

const tiles = (w, h, [a, b, gap]) => art(w, h, g => {                  // the pool room is tiled instead
  R(g, gap, 0, 0, w, h);
  for (let y = 0; y * 6 < h; y++) for (let x = 0; x * 6 < w; x++) R(g, y === 5 ? '#3fa3a6' : hash(x, y) > .8 ? b : a, x * 6, y * 6, 5, 5);
});

// --- what hangs or is written on them. g is the flat wall, w and h its size. ---
const scrawl = (words, x, y, c = '#6e1d16') => (g, w, h) => {
  const left = x ?? (w - textW(words)) >> 1;
  text(g, words, left, y, c);
  for (let i = 0; i < textW(words); i += 5) if (hash(i, y) > .45) { g.globalAlpha = .75; R(g, c, left + i, y + 7, 1, 2 + Math.floor(hash(i, y + 1) * 11)); g.globalAlpha = 1; }
};
const outlet = x => (g, w, h) => { R(g, '#6b5c2a', x - 1, h - 17, 8, 9); R(g, '#efe7c6', x, h - 16, 6, 7); for (const y of [14, 11]) { R(g, '#3a3118', x + 1, h - y); R(g, '#3a3118', x + 4, h - y); } };
const vent = x => g => { R(g, '#5f5126', x, 7, 24, 11); R(g, '#d9cfa6', x + 1, 8, 22, 9); for (let y = 9; y < 16; y += 2) R(g, '#3a3118', x + 3, y, 18); };
const hand = (x, y, c = '#4b1a12') => g => {     // a handprint, dragged downwards
  g.globalAlpha = .7; R(g, c, x, y, 5, 5); for (let i = 0; i < 4; i++) R(g, c, x - 1 + i * 2, y - 4 + (i === 0 || i === 3 ? 1 : 0), 1, 4); R(g, c, x + 6, y + 1, 2);
  g.globalAlpha = .35; for (let i = 0; i < 4; i++) R(g, c, x + i + (i > 1 ? 1 : 0), y + 5, 1, 8 + Math.floor(hash(x, i) * 14)); g.globalAlpha = 1;
};
const tally = (x, y, n) => g => { for (let i = 0; i < n; i++) { const a = x + (i % 8) * 14, b = y + (i >> 3) * 12; for (let k = 0; k < 4; k++) R(g, '#4d3f1a', a + k * 2, b, 1, 8); for (let k = 0; k < 9; k++) R(g, '#4d3f1a', a - 1 + k, b + 6 - (k >> 1)); } };
const missing = x => g => {                      // a poster of someone familiar
  R(g, '#6b5c2a', x - 1, 9, 47, 40); R(g, '#f1ead2', x, 9, 45, 39); text(g, 'MISSING', x + 4, 12, '#a02018');
  R(g, '#b9b296', x + 11, 21, 23, 20); g.drawImage(hero.front[0], 0, 0, 20, 19, x + 12, 22, 20, 19);
  for (const [y, w] of [[43, 33], [45, 25]]) R(g, '#8c8468', x + 6, y, w);
  R(g, '#d8c98a', x - 2, 7, 8, 3); R(g, '#d8c98a', x + 39, 7, 8, 3);
};
const banner = (g, w) => {                       // for the party
  text(g, 'PLEASE STAY', (w - textW('PLEASE STAY')) >> 1, 20, '#a02018');
  for (let x = 4; x < w - 8; x += 9) { const y = 6 + Math.round(Math.sin(x / w * Math.PI) * 6), c = ['#d8484a', '#3f8fc0', '#e8c23a', '#5aa35a'][(x / 9 | 0) % 4]; R(g, '#5a4a20', x, y, 9); for (let i = 0; i < 4; i++) R(g, c, x + i, y + 1 + i, 7 - i * 2); }
};
const smile = (x, y) => g => { const c = '#6e1d16'; R(g, c, x, y, 3, 7); R(g, c, x + 12, y, 3, 7); for (let i = 0; i < 23; i++) R(g, c, x - 4 + i, y + 12 + Math.round(Math.sin(i / 22 * Math.PI) * 7), 2, 2); };
const leak = (x, y, w, h) => g => {              // bathroom tiles coming through the wallpaper, around the sink
  for (let b = 0; b * 7 < h; b++) for (let a = 0; a * 9 < w; a++) {
    const edge = a === 0 || b === 0 || (a + 1) * 9 >= w; if (edge && hash(a, b + 3) > .55) continue;
    R(g, '#3a4446', x + a * 9, y + b * 7, 10, 8); R(g, hash(a, b) > .7 ? '#7b8b89' : '#92a29f', x + a * 9 + 1, y + b * 7 + 1, 8, 6); R(g, '#aebcb8', x + a * 9 + 1, y + b * 7 + 1, 8);
  }
};

const POOL = [['#dfeeea', '#c6dfdb', '#8fb5b2'], ['#b9d3cf', '#a5c4c0', '#739a98']];
// [x, y, length in tiles, what is on it]. ACROSS run from left to right, AWAY from front to entrance.
const ACROSS = [
  [20, 22, 8, [leak(46, 16, 45, 36)]],                                           // behind the sink
  [6, 7, 10, [scrawl('THE WALLS HUM', null, 20), outlet(20)]],
  [8, 15, 8.5, [vent(88), hand(30, 24)]],
  [22.5, 11, 9, [missing(50), outlet(112)]],
  [37, 8, 11, [scrawl('EXIT IS BEHIND YOU', null, 22)]],
  [34, 16, 8, [], POOL[0]],
  [5, 21, 9, [banner]],
  [0, 29, 9, [scrawl('RUN WHEN DARK', null, 18)]],
  [20.5, 34, 10, [tally(18, 14, 21)]],
  [6, 36, 8, [hand(60, 20), hand(74, 26), hand(90, 17)]],
  [12, 42, 10, [scrawl('EXIT', 60, 20), g => { R(g, '#6e1d16', 36, 23, 18, 2); for (let i = 0; i < 5; i++) { R(g, '#6e1d16', 36 + i, 23 - i, 1, 2); R(g, '#6e1d16', 36 + i, 23 + i, 1, 2); } }]],
  [35, 29, 9, [vent(20), scrawl('NO ONE IS COMING', null, 26)]],
  [27, 41, 10, [vent(100), outlet(40)]]
];
const AWAY = [
  [28, 17, 5.5, [scrawl('IT HEARS YOU', null, 20)]],
  [16, 7, 8, [outlet(50), hand(84, 22)]],
  [22, 0, 7, [vent(40)]],
  [33, 3, 9, [scrawl('NOT YET', null, 20)]],
  [42, 16, 9, [outlet(80)]],
  [34, 16.5, 6, [], POOL[1]],
  [14, 21, 8, [smile(58, 16)]],
  [20, 30, 9, [scrawl('ALL THE SAME', null, 22), outlet(20)]],
  [6, 36.5, 7, [hand(40, 22)]],
  [30, 26, 8, [vent(50)]],
  [35, 29.5, 8, [smile(56, 18)]],
  [44, 34, 14, [tally(30, 16, 40)]],
  [27, 41.5, 4, [outlet(24)]]
];
const PILLARS = [[25, 3], [29, 3], [25, 7.5], [29, 7.5], [18, 27.5], [38, 32], [41, 32], [38, 37], [41, 37], [24, 46], [16, 38.5], [10, 39], [3, 17.5]], FAT = 1.2;

const CAP = '#8f7d42';
export function createMaze({ thing, things }) {
  const walls = [], keep = () => { const w = things[things.length - 1]; w.alpha = 1; walls.push(w); };
  const piece = (flat, from, w) => art(w, HIGH, g => g.drawImage(flat, -from, 0));
  function dressed(long, tone, seed, extras, tile) {
    const flat = tile ? tiles(long * 16, HIGH, tile) : paper(long * 16, HIGH, tone, seed), g = flat.getContext('2d');
    for (const add of extras) add(g, flat.width, HIGH);
    return flat;
  }
  ACROSS.forEach(([x, y, long, extras, tile], i) => {
    const flat = dressed(long, LIT, i * 10, extras, tile);
    for (let a = 0; a < long; a += PIECE) {
      const n = Math.min(PIECE, long - a);
      thing(x + a, y, n, THICK, g => box(g, x + a, y, 0, n, THICK, HIGH, { t: CAP, l: LIT[0], r: SHADE[0], al: piece(flat, a * 16, n * 16) }), { raw: 1 }); keep();
    }
  });
  AWAY.forEach(([x, y, long, extras, tile], i) => {
    const flat = dressed(long, SHADE, i * 10 + 500, extras, tile);
    for (let a = 0; a < long; a += PIECE) {      // this side is seen from its entrance end, so the picture runs the other way
      const n = Math.min(PIECE, long - a);
      thing(x, y + a, THICK, n, g => box(g, x, y + a, 0, THICK, n, HIGH, { t: CAP, l: LIT[0], r: SHADE[0], ar: piece(flat, (long - a - n) * 16, n * 16) }), { raw: 1 }); keep();
    }
  });
  const wide = Math.floor(FAT * 16), front = paper(wide, HIGH, LIT, 900), side = paper(wide, HIGH, SHADE, 910);
  for (const [x, y] of PILLARS) { thing(x, y, FAT, FAT, g => box(g, x, y, 0, FAT, FAT, HIGH, { t: CAP, l: LIT[0], r: SHADE[0], al: front, ar: side }), { raw: 1 }); keep(); }

  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  // Is this wall between her and us? Look along it for the point nearest her column of the screen.
  function hides(w, me) {
    const column = me.x - me.y, across = w.x2 - w.x >= w.y2 - w.y;
    const x = across ? clamp(column + w.y, w.x, w.x2) : w.x, y = across ? w.y : clamp(w.x - column, w.y, w.y2);
    return Math.abs(x - y - column) < 2.2 && x + y > me.x + me.y - .3 && (x + y - me.x - me.y) * 8 < HIGH + 8;
  }
  return { update(dt, me) { for (const w of walls) w.alpha += ((hides(w, me) ? FAINT : 1) - w.alpha) * Math.min(1, dt * 9); } };
}
