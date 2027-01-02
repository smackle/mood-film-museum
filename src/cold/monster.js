// What she turns into after the syringe: mossy strands for hair, coral growths, a third eye and one long clawed arm.
// Made from her own sprites, so every step and pose still matches.
import { LINE } from '../core/iso.js';
import { art, R, disc, flip } from '../core/pixels.js';
import { hero, walk, blink } from '../lobby/characters.js';

const TURNS = {                                  // her colours, and what becomes of them
  '#2f2422': '#2c4a46', '#574540': '#4f7d72', '#701c27': '#24403f', '#a62f3a': '#3b6660',                     // hair
  '#f0a262': '#8fb59a', '#c9773d': '#5f8a78', '#ffffff': '#ffe36a', '#ab463c': '#3a1620', '#ec3b30': '#e8804a',   // face
  '#f4eee8': '#b9b49a', '#cbbfb8': '#8a8670', '#ffd3d3': '#8a8670', '#f07f8e': '#5a3f3a', '#93a03f': '#5a3f3a'    // tee
};
const rgb = hex => parseInt(hex.slice(1), 16), SWAP = new Map(Object.entries(TURNS).map(([a, b]) => [rgb(a), rgb(b)]));
// Growths on each side of her: x, y down from the top of her head, radius
const GROWTHS = {
  front: [[17, 15, 3], [5, 4, 2], [15, 3, 2], [4, 21, 2]],
  back: [[4, 15, 3], [15, 4, 2], [10, 17, 2], [13, 21, 2]],
  side: [[5, 16, 3], [6, 4, 2], [11, 2, 2], [6, 21, 2]]
};

const turn = dir => img => art(22, 35, (g, w, h) => {
  g.drawImage(img, 1, 1);
  const data = g.getImageData(0, 0, w, h), d = data.data;
  let top = -1;                                  // she bobs as she walks, and the growths go with her
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    if (top < 0) top = Math.floor(i / 4 / w);
    const c = SWAP.get(d[i] << 16 | d[i + 1] << 8 | d[i + 2]);
    if (c !== undefined) { d[i] = c >> 16; d[i + 1] = c >> 8 & 255; d[i + 2] = c & 255; }
  }
  g.putImageData(data, 0, 0);
  const arm = { front: 18, back: 1, side: 15 }[dir];
  R(g, LINE, arm - 1, top + 19, 4, 8); R(g, '#8fb59a', arm, top + 19, 1, 7); R(g, '#5f8a78', arm + 1, top + 19, 1, 7);
  R(g, '#f3ead0', arm - 1, top + 26, 1, 3); R(g, '#f3ead0', arm + 2, top + 26, 1, 3); R(g, '#f3ead0', arm, top + 27, 1, 3);      // claws
  for (const [x, y, r] of GROWTHS[dir]) { disc(g, LINE, x, top + y, r + 1); disc(g, '#b9533a', x, top + y, r); disc(g, '#e8804a', x, top + y - 1, r - 1); R(g, '#ffc08a', x - 1, top + y - r + 1, 2); }
  if (dir === 'front') {
    R(g, LINE, 9, top + 4, 4, 3); R(g, '#ffe36a', 10, top + 4, 2, 2);                                     // the third eye
    R(g, '#3a1620', 8, top + 10, 6, 2); for (const x of [8, 10, 12]) R(g, '#f3ead0', x, top + 10);           // and a mouth full of teeth
  }
});

export function createMonster() {
  const look = { hero: {}, walk: {}, blink: {} };
  for (const dir of ['front', 'back', 'side']) {
    look.hero[dir] = hero[dir].map(turn(dir)); look.walk[dir] = walk[dir].map(turn(dir)); look.blink[dir] = turn(dir)(blink[dir]);
  }
  look.hero.left = look.hero.side.map(flip); look.walk.left = look.walk.side.map(flip); look.blink.left = flip(look.blink.side);
  return look;
}
