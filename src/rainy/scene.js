// Helpers shared by the scenes in the Rainy room. Each scene is a small object the room calls, where it has the part:
// build(bg, thing) once, update(dt, me, t), paint(g, t) on the walls and floor, lights(g, t), air(g, t) over everything,
// hover, click, reset, and facts, which never change.
import { iso } from '../core/iso.js';
import { art, outline } from '../core/pixels.js';

// Draw something once in room coordinates and keep it. up: how far it rises above its footprint, in px
export function bake(x, y, w, d, up, fn, { raw } = {}) {
  const left = iso(x, y + d)[0] - 2, right = iso(x + w, y)[0] + 2, top = iso(x, y)[1] - up - 2, bottom = iso(x + w, y + d)[1] + 2;
  const img = art(right - left, bottom - top, g => { g.translate(-left, -top); fn(g); g.setTransform(1, 0, 0, 1, 0, 0); });
  return { img: raw ? img : outline(img), left, top };
}

// Something to click from close by. Only the cursor gives it away. From too far off, she walks over instead.
// at: the spot she must be near, in tiles. over(sx, sy): is the mouse on it? use(): what a click does
const REACH = 4;
export function clickable(at, over, use) {
  let me = null;
  return {
    see(who) { me = who; },
    hover: (sx, sy) => over(sx, sy) ? { hand: true } : null,
    click(sx, sy) {
      if (!me || !over(sx, sy) || Math.hypot(me.x - at[0], me.y - at[1]) > REACH) return false;
      use(); return true;
    }
  };
}

// Move a value towards another at a steady speed
export const ease = (from, to, step) => from < to ? Math.min(to, from + step) : Math.max(to, from - step);
