// The one chair near the beach, turned to the window. Click it and she sits down and looks out at the sea.
import { LINE, iso } from '../core/iso.js';
import { art, R, box, flip } from '../core/pixels.js';
import { hero, walk, blink } from '../lobby/characters.js';
import { seat } from './seat.js';

const [X, Y] = [1.9, 20.5], SIZE = 1, BACK = X + .85, SEAT = [2.3, 21], LEG = 5, TOP = 8;       // BACK: where the backrest starts; heights in px
const GREY = { t: '#8f9eb5', l: '#64748c', r: '#4e5c73' }, SKIRT = '#292123', FOLD = '#4b3f41', BOOT = '#211b1d', SHINE = '#756a6d';
const WAIST = 23, HEIGHT = 35;                   // rows of her sprite down to her waist, and of the whole seated one

// Seen from the side, facing right: her own head and arms, with her lap, skirt and boots drawn forwards
const sitDown = from => flip(art(from.width, HEIGHT, (g, w) => {
  g.drawImage(from, 0, 0, w, WAIST, 0, 0, w, WAIST);
  R(g, LINE, 5, 23, 13, 5); R(g, LINE, 18, 24, 1, 8); R(g, LINE, 13, 28, 5, 4);                                   // outline
  R(g, SKIRT, 6, 23, 12, 4); R(g, SKIRT, 14, 27, 4, 4); R(g, FOLD, 7, 23, 10, 1); R(g, FOLD, 9, 25, 6, 1); R(g, FOLD, 15, 27, 1, 4);
  R(g, LINE, 13, 31, 7, 3); R(g, BOOT, 14, 31, 4, 2); R(g, BOOT, 14, 32, 5, 1); R(g, SHINE, 16, 31);              // boots
}));
const LOOK = { hero: { left: [sitDown(hero.side[0])] }, walk, blink: { left: sitDown(blink.side) }, seated: true };

export function chair() {
  const [cx, cy] = iso(X + SIZE / 2, Y + SIZE / 2, 12);
  return {
    ...seat({ at: SEAT, foot: { x: X, y: Y, w: SIZE, d: SIZE }, dir: 'left', look: LOOK, over: (sx, sy) => Math.abs(sx - cx) < 17 && Math.abs(sy - cy) < 19 }),
    build(bg, thing) {                           // in two parts, so that she sits on top of one and behind the other
      thing(X, Y, BACK - X, SIZE, g => {
        for (const y of [Y, Y + SIZE - .15]) box(g, X, y, 0, .15, .15, LEG, GREY);
        box(g, X, Y, LEG, BACK - X, SIZE, TOP - LEG, GREY);
      }, { soft: 1 });
      thing(BACK, Y, X + SIZE - BACK, SIZE, g => {                               // an open back
        box(g, BACK, Y, 0, .15, .15, 26, GREY);
        for (const z of [TOP - 3, 13, 20]) box(g, BACK, Y + .15, z, .12, SIZE - .3, z < TOP ? 3 : 4, GREY);
        box(g, BACK, Y + SIZE - .15, 0, .15, .15, 26, GREY);
      }, { soft: 1 });
    }
  };
}
