// Somewhere to sit. Click it and she sits down; any step stands her up.
// at: where she sits. foot: { x, y, w, d }, the floor it takes up. dir: the way she faces. look: her sprites while seated.
// over(sx, sy): is the mouse on it?
import { clickable } from './scene.js';

const AWAY = -99;
export function seat({ at, foot: { x, y, w, d }, dir, look, over }) {
  const obstacle = { x, y, width: w, height: d };
  let asked = false, sitting = false;
  const sit = () => { asked = !sitting; };
  const use = clickable(at, (sx, sy) => !sitting && over(sx, sy), sit);
  const clear = me => me.x < x - me.radius || me.x > x + w + me.radius || me.y < y - me.radius || me.y > y + d + me.radius;
  return {
    hover: use.hover, click: use.click,
    obstacles: [obstacle],
    sit, sitting: () => sitting,
    look: () => sitting ? look : null,
    reset() { asked = sitting = false; obstacle.x = x; },
    update(dt, me) {
      use.see(me);
      if (asked) {
        asked = false; sitting = true; obstacle.x = AWAY;                        // out of the way, or she could not step off it again
        [me.x, me.y] = at; me.dir = dir; me.moving = false;
        return 'moved';
      }
      if (sitting) {
        if (Math.hypot(me.x - at[0], me.y - at[1]) > .02) sitting = false; else me.dir = dir;
      } else if (obstacle.x !== x && clear(me)) obstacle.x = x;
    }
  };
}
