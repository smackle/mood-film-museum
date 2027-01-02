// Places things in a room. Each has a floor footprint: x, y, width, depth in tiles.
import { iso } from './iso.js';
import { art, poly, outline } from './pixels.js';

const SIDE = 48, ABOVE = 150, BELOW = 24;        // room for art that reaches past its footprint, in px

function crop(c, left, top) {                    // keep only the painted part
  const { width: w, height: h } = c, d = new Uint32Array(c.getContext('2d').getImageData(0, 0, w, h).data.buffer);
  let x1 = w, y1 = h, x2 = 0, y2 = 0;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) if (d[i]) { if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; if (y > y2) y2 = y; }
  return { img: art(x2 - x1 + 1, y2 - y1 + 1, g => g.drawImage(c, -x1, -y1)), cx: x1 + left, cy: y1 + top };
}

// bg is the room's painted floor, which receives the shadows, in the colour shadow.
// Options: raw (no outline), noShadow, soft (can be walked over), anim(g, t) (drawn on top every frame)
export function createFurnisher(bg, shadow = '#2a1218') {
  const things = [];
  function thing(x, y, w, d, fn, o = {}) {
    const left = iso(x, y + d)[0] - SIDE, right = iso(x + w, y)[0] + SIDE, top = iso(x, y)[1] - ABOVE, bottom = iso(x + w, y + d)[1] + BELOW;
    const c = art(right - left, bottom - top, g => { g.translate(-left, -top); fn(g); g.setTransform(1, 0, 0, 1, 0, 0); });
    if (!o.raw) outline(c);
    if (!o.noShadow) { const b = bg.getContext('2d'); b.globalAlpha = .3; poly(b, [iso(x - .1, y), iso(x + w, y), iso(x + w, y + d + .3), iso(x - .1, y + d + .3)], shadow); b.globalAlpha = 1; }
    const made = { x, y, x2: x + w, y2: y + d, ...crop(c, left, top), solid: !o.soft, anim: o.anim };
    things.push(made);
    return made;                                 // change its cx and cy to move the picture
  }
  return { things, thing };
}

// Footprints the player cannot walk through
export const obstaclesOf = things => things
  .filter(o => o.solid)
  .map(o => ({ x: o.x, y: o.y, width: o.x2 - o.x, height: o.y2 - o.y }));
