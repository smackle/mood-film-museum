// The bench at the harpsichord. Click it and she sits down with her back to us, facing the keys. Any step stands her up.
import { iso } from '../core/iso.js';
import { art, box } from '../core/pixels.js';
import { hero, walk } from '../lobby/characters.js';
import { clickable } from './scene.js';

const SEAT = [16, 17.2], W = 1.4, D = .6, LEFT = SEAT[0] - W / 2, FAR = SEAT[1] - D / 2;
const OAK = { t: '#b08a62', l: '#7f5f43', r: '#654a35' }, CUSHION = { t: '#b5534c', l: '#8a3b38', r: '#6d2c2c' };
const BODY = 26, LOWER = 2, HEM = 29;            // rows of her sprite that stay, how far they drop, and where the hem of her skirt is

const seated = art(hero.back[0].width, hero.back[0].height, (g, w) => {          // no boots: the bench hides them
  const from = hero.back[0]; g.drawImage(from, 0, 0, w, BODY, 0, LOWER, w, BODY); g.drawImage(from, 0, HEM, w, 2, 0, BODY + LOWER, w, 2);
});
const LOOK = { hero: { back: [seated] }, walk, blink: { back: seated }, seated: true };

export function bench() {
  const [cx, cy] = iso(...SEAT, 9), obstacle = { x: LEFT, y: FAR, width: W, height: D };
  let asked = false, sitting = false;
  const use = clickable(SEAT, (sx, sy) => !sitting && Math.abs(sx - cx) < 20 && Math.abs(sy - cy) < 14, () => { asked = true; });
  const clear = me => Math.abs(me.x - SEAT[0]) > W / 2 + me.radius || Math.abs(me.y - SEAT[1]) > D / 2 + me.radius;
  return {
    hover: use.hover, click: use.click,
    obstacles: [obstacle],
    look: () => sitting ? LOOK : null,
    reset() { asked = sitting = false; obstacle.x = LEFT; },
    update(dt, me) {
      use.see(me);
      if (asked) {
        asked = false; sitting = true; obstacle.x = -99;                         // out of the way, or she could not step off it again
        [me.x, me.y] = SEAT; me.dir = 'back'; me.moving = false;
        return 'moved';
      }
      if (sitting) {
        if (Math.hypot(me.x - SEAT[0], me.y - SEAT[1]) > .02) sitting = false; else me.dir = 'back';
      } else if (obstacle.x !== LEFT && clear(me)) obstacle.x = LEFT;
    },
    build(bg, thing) {
      thing(LEFT, FAR, W, D, g => { for (const a of [0, W - .15]) box(g, LEFT + a, FAR, 0, .15, D, 8, OAK); box(g, LEFT, FAR, 8, W, D, 3, CUSHION); }, { soft: 1 });
    }
  };
}
