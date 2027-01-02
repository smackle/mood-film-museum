// Prisoners: a chalk maze on the floor at bottom right, and a board over a hole in the right bottom corner.
// Something keeps whistling under the board, very faintly.
import { calm, iso, hash } from '../core/iso.js';
import { art, R, box, poly, put, outline } from '../core/pixels.js';
import { ripple } from '../core/side-room.js';
import { glow } from '../lobby/light.js';
import { limb } from '../cold/panels.js';
import { sound } from '../core/sound.js';
import { TUNES, knock } from './sounds.js';
import { bake, clickable, ease } from './scene.js';

// --- The maze. While she stands on it, a red line finds its way in from the edge, and stops in the middle. ---
const CELLS = 7, CELL = .72, CORNER = [20.3, 22.8], STEPS = 12;    // STEPS: points drawn for each cell of the way
// Carved outwards from the middle, so every cell knows the way back there. from[i] is the next cell on that way.
function carve() {
  const middle = (CELLS * CELLS) >> 1, from = new Map([[middle, middle]]), stack = [middle];
  for (let n = 0; stack.length; n++) {
    const i = stack[stack.length - 1], x = i % CELLS, y = Math.floor(i / CELLS);
    const free = [x > 0 && i - 1, x < CELLS - 1 && i + 1, y > 0 && i - CELLS, y < CELLS - 1 && i + CELLS].filter(j => j !== false && !from.has(j));
    if (!free.length) { stack.pop(); continue; }
    const next = free[Math.floor(hash(n, 61) * free.length)];
    from.set(next, i); stack.push(next);
  }
  return { middle, from };
}
export function maze() {
  const { middle, from } = carve(), entry = CELLS * (CELLS - 1) + (CELLS >> 1), size = CELLS * CELL, [x0, y0] = CORNER;
  const centre = i => [x0 + (i % CELLS + .5) * CELL, y0 + (Math.floor(i / CELLS) + .5) * CELL];
  const points = [];
  for (let i = entry; i !== middle; i = from.get(i)) {
    const [ax, ay] = centre(i), [bx, by] = centre(from.get(i));
    for (let k = 0; k < STEPS; k++) points.push(iso(ax + (bx - ax) * k / STEPS, ay + (by - ay) * k / STEPS));
  }
  let shown = 0;                                 // how many of the points are drawn
  return {
    reset() { shown = 0; },
    update(dt, me) { const on = me.x > x0 && me.x < x0 + size && me.y > y0 && me.y < y0 + size; shown = ease(shown, on ? points.length : 0, dt * (on ? 32 : 90)); },
    build(bg) {
      const line = (x, y, dx, dy) => { for (let k = 0; k <= STEPS; k++) { const [a, b] = iso(x0 + (x + dx * k / STEPS) * CELL, y0 + (y + dy * k / STEPS) * CELL); bg.globalAlpha = .55 + hash(a, b) * .4; R(bg, '#e9eff5', a - 1, b, 2, 1); } };
      const open = (i, j) => from.get(i) === j || from.get(j) === i;
      for (let i = 0; i < CELLS * CELLS; i++) {
        const x = i % CELLS, y = Math.floor(i / CELLS);
        if (!y || !open(i, i - CELLS)) line(x, y, 1, 0);
        if (!x || !open(i, i - 1)) line(x, y, 0, 1);
        if (x === CELLS - 1) line(CELLS, y, 0, 1);
        if (y === CELLS - 1 && i !== entry) line(x, CELLS, 1, 0);
      }
      bg.globalAlpha = 1;
    },
    paint(g) { for (let i = 0, n = Math.floor(shown); i < n; i++) R(g, '#c8413a', points[i][0] - 1, points[i][1], 2, 1); }
  };
}

// --- The hole. A click slides the board aside or back. There is a red whistle down there. ---
const EVERY = 6, RING = 1.6;                     // seconds between whistles, and how long each one spreads
// A referee's whistle from the side: a round chamber, a flat mouthpiece, the slot on top, and a ring with its cord
const whistle = outline(art(28, 20, g => {
  const RED = ['#ff9a86', '#ea5546', '#cc3a34', '#8f2428'];
  for (let i = 0; i < 9; i++) R(g, i % 2 ? '#e9dcb8' : '#b9a67c', 3 - (i > 5 ? 0 : i >> 1), 9 + i, 2, 1);            // the cord, hanging down
  R(g, '#eef3f6', 3, 6, 4, 1); R(g, '#9aa7b0', 2, 7, 1, 3); R(g, '#9aa7b0', 3, 10, 3, 1);                             // the ring
  limb(g, [[12, 11, 7]], RED);
  R(g, RED[0], 13, 4, 13, 1); R(g, RED[1], 13, 5, 13, 3); R(g, RED[2], 16, 8, 10, 2); R(g, RED[3], 18, 10, 8, 1);     // the mouthpiece
  R(g, RED[2], 23, 5, 1, 5); R(g, '#3a1216', 26, 5, 1, 5);                                                          // its lip, and the opening
  R(g, '#2a0f14', 14, 4, 5, 3); R(g, '#2a0f14', 13, 5, 1, 2); R(g, '#ffd0c4', 19, 4, 1, 3);                        // the slot the air comes out of
  limb(g, [[11, 12, 3.4]], [RED[3], RED[2], RED[1]]); limb(g, [[11, 13, 1.7]], ['#f3dcae', '#c49a5c']);             // the little ball in the chamber
  R(g, '#ffffff', 8, 7, 2, 1); R(g, '#ffffff', 7, 8, 1, 2);
}));
// Three wax candles that have been burning for days, with flowers laid in front of them
const candles = outline(art(36, 32, g => {
  const WAX = ['#fffaf0', '#f4e9d0', '#dcc9a4', '#b89f78'];
  for (const [x, h] of [[8, 14], [18, 21], [28, 10]]) {
    const top = 29 - h; limb(g, [[x, 28, 5]], ['#c9d6de', '#8fa2b0']);                                               // a saucer
    for (let i = 0; i < 7; i++) R(g, WAX[i < 2 ? 0 : i < 4 ? 1 : i < 6 ? 2 : 3], x - 3 + i, top, 1, h);
    R(g, '#ffe2a0', x - 2, top, 5, 1); R(g, WAX[0], x - 4, top + 2, 1, h >> 1); R(g, WAX[0], x + 1, top + 2, 1, h >> 2); R(g, WAX[2], x + 4, top + 3, 1, h >> 2);    // melted edge and drips
    R(g, '#3a2a24', x, top - 2, 1, 2);
  }
  for (const [x, y, c] of [[11, 27, '#f2b8c2'], [15, 29, '#fbf6ea'], [22, 28, '#f2b8c2'], [26, 29, '#f3cf63']]) { R(g, '#4f8a5a', x - 3, y + 1, 7, 1); R(g, c, x - 1, y - 1, 3, 3); R(g, c, x - 2, y, 5, 1); R(g, '#c98b3c', x, y); }
}));
const FLAMES = [[-10, 14], [0, 21], [10, 10]];   // from the middle of the candles' foot, in px
export function hole() {
  const [x, y, w, d] = [27.6, 26.9, 2.4, 2.1], [cx, cy] = iso(x + w / 2, y + d / 2), VIGIL = [26.6, 30.2];
  const board = bake(x, y, w, d, 6, g => {
    box(g, x, y, 4, w, d, 2, { t: '#a58c6c', l: '#75604a', r: '#5c4b3a' });
    for (const k of [.52, 1.05, 1.58]) for (let a = .03; a < w; a += .05) { const [sx, sy] = iso(x + a, y + k, 6); R(g, '#7f6a50', sx, sy); }
    for (const [a, b] of [[.15, .2], [2.2, .2], [.15, 1.85], [2.2, 1.85]]) { const [sx, sy] = iso(x + a, y + b, 6); R(g, '#3f4652', sx, sy, 2, 1); }
  });
  const up = glow(34, '#ffe2a8', .05), candleLight = glow(36, '#ffb860', .06), [vx, vy] = iso(...VIGIL);
  let open = false, slid = 0;
  const use = clickable([x + w / 2, y + d / 2], (sx, sy) => Math.abs(sx - cx) / 36 + Math.abs(sy - cy) / 20 < 1, () => {
    open = !open; sound.once(knock);
    if (open) sound.play(TUNES.hole); else sound.stop(TUNES.hole);
  });
  return {
    hover: use.hover, click: use.click,
    facts: [{ x: VIGIL[0], y: VIGIL[1], z: 30, r: 1.9, facts: ['The candles stay lit until they come home.'] }],
    reset() { open = false; slid = 0; },
    update(dt, me) { use.see(me); slid = ease(slid, open ? 1 : 0, dt * 1.2); },
    build(bg, thing) {
      thing(x, y, w, d, g => {
        box(g, x, y, 0, w, d, 4, { t: '#7b6a58', l: '#57493c', r: '#453a30' });
        poly(g, [iso(x + .2, y + .2, 4), iso(x + w - .2, y + .2, 4), iso(x + w - .2, y + d - .2, 4), iso(x + .2, y + d - .2, 4)], '#2a2830');
      }, { anim(g, t) {
        if (slid) g.drawImage(whistle, cx - 18, cy - 14);
        const across = Math.round(slid * 28);    // towards the right side: 2 px across for 1 down
        g.drawImage(board.img, board.left + across, board.top + (across >> 1));
        const k = t % EVERY / RING;
        if (calm || k > 1) return;
        g.globalAlpha = (1 - k) * .7; ripple(g, '#f6fbff', x + w / 2, y + d / 2, 6 + Math.round(k * 20)); g.globalAlpha = 1;
      } });
      thing(VIGIL[0] - .6, VIGIL[1] - .45, 1.2, .8, g => put(g, candles, ...VIGIL), { raw: 1, anim(g, t) {
        FLAMES.forEach(([dx, h], i) => { const lean = calm ? 0 : Math.round(Math.sin(t * 3 + i * 2) * .8); R(g, '#ffa64a', vx + dx - 1, vy - h - 5, 3, 4); R(g, '#fff0b0', vx + dx + lean, vy - h - 7, 1, 5); });
      } });
    },
    lights(g) {
      g.drawImage(candleLight, vx - 36, vy - 48);
      if (slid) { g.globalAlpha = slid; g.drawImage(up, cx - 34, cy - 38); g.globalAlpha = 1; }
    }
  };
}
