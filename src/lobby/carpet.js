// The hexagon carpet from The Shining, for the middle of the lobby.
import { iso, unIso } from '../core/iso.js';
import { poly } from '../core/pixels.js';

// Left half of one repeat (the right half mirrors it): o orange, r red, . near black
const HEX = [
  'ooooooo.........', 'ooooo.........oo', 'oooo........rooo', 'oo.........ooooo',
  'r........ooooooo', '.......roooooooo', '......oooooooo..', '....oooooooor...',
  '...oooooooo.....', '..ooooooo.......', '..ooooor........', '..oooo.........r',
  '..oooo.......rrr', '..oooo.....rrrrr', '..oooo.....rrrrr', '..oooo.....rrrrr',
  '..oooo.....rrrrr', '..oooo.....rrrrr', '..oooo.....rrrrr', '..oooo.....rrrrr',
  '..oooo.......rrr', '..oooo.........r', '..ooooor........', '..ooooooo.......',
  '..roooooooo.....', '....oooooooor...', '......ooooooo...', '.......rooooo...',
  '.........oooo...', 'rr.......oooo...', 'rrrr.....oooo...', 'rrrr.....oooo...',
  'rrrr.....oooo...', 'rrrr.....oooo...', 'rrrr.....oooo...', 'rrrr.....oooo...',
  'rrr......oooo...', 'r........oooo...', '........roooo...', '.......oooooo...',
  '.....oooooooo...', '...roooooooo....', '..oooooooo......', 'oooooooor.......'
];
const COLORS = { o: '#dd6420', r: '#96222c', '.': '#1d1214' };
const WIDE = 1.7, LONG = WIDE * 89 / 64;         // size of one repeat, in tiles
const wrap = (n, size) => Math.floor((n / size - Math.floor(n / size)) * (size === WIDE ? 32 : 44));

export function shiningCarpet(g, x, y, w, d) {
  poly(g, [iso(x, y), iso(x + w, y), iso(x + w, y + d), iso(x, y + d)], (sx, sy) => {
    const [a, b] = unIso(sx + .5, sy + .5), edge = Math.min(a - x, x + w - a, b - y, y + d - b);
    if (edge < .12) return '#120b0d';
    if (edge < .24) return COLORS.r;
    const col = wrap(a - x, WIDE), row = wrap(b - y, LONG);
    return COLORS[HEX[row][col < 16 ? col : Math.max(0, 30 - col)]];
  });
}
