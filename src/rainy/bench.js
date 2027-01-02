// The bench at the harpsichord. Click it, or the harpsichord, and she sits down with her back to us, facing the keys.
import { iso } from '../core/iso.js';
import { art, box } from '../core/pixels.js';
import { hero, walk } from '../lobby/characters.js';
import { seat } from './seat.js';

const SEAT = [16, 17.2], W = 1.4, D = .6, LEFT = SEAT[0] - W / 2, FAR = SEAT[1] - D / 2;
const OAK = { t: '#b08a62', l: '#7f5f43', r: '#654a35' }, CUSHION = { t: '#b5534c', l: '#8a3b38', r: '#6d2c2c' };
const BODY = 26, LOWER = 2, HEM = 29;            // rows of her sprite that stay, how far they drop, and where the hem of her skirt is

const seated = art(hero.back[0].width, hero.back[0].height, (g, w) => {          // no boots: the bench hides them
  const from = hero.back[0]; g.drawImage(from, 0, 0, w, BODY, 0, LOWER, w, BODY); g.drawImage(from, 0, HEM, w, 2, 0, BODY + LOWER, w, 2);
});
const LOOK = { hero: { back: [seated] }, walk, blink: { back: seated }, seated: true };

export function bench() {
  const [cx, cy] = iso(...SEAT, 9);
  return {
    ...seat({ at: SEAT, foot: { x: LEFT, y: FAR, w: W, d: D }, dir: 'back', look: LOOK, over: (sx, sy) => Math.abs(sx - cx) < 20 && Math.abs(sy - cy) < 14 }),
    build(bg, thing) {
      thing(LEFT, FAR, W, D, g => { for (const a of [0, W - .15]) box(g, LEFT + a, FAR, 0, .15, D, 8, OAK); box(g, LEFT, FAR, 8, W, D, 3, CUSHION); }, { soft: 1 });
    }
  };
}
