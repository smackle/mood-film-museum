// The thing that lives here. While the lights are on it only watches from a distance, and is gone when she comes close.
// When they go out it comes for her, straight through the walls. She is faster, but only if she keeps moving.
import { calm, iso } from '../core/iso.js';
import { art, R, disc, flip } from '../core/pixels.js';

// Open floor all over the room: where it may appear, and where she may wake up
const SPOTS = [[4, 4], [19, 4], [31, 8], [36, 12], [45, 20], [31, 18], [6, 18], [11, 18], [17, 24], [24, 29], [33, 27], [40, 26], [10, 32], [17, 34], [25, 38], [40, 35], [33, 44], [24, 44], [9, 45], [46, 32], [30, 14]];
const SPEED = 2.1, TOUCH = .8;                   // tiles a second (she walks about 3), and how close is too close
const SHY = 4.5, STARE = 12, FIRST = 9, REST = 11;                 // tiles; then seconds it stands there, before the first visit, and between visits

const BLACK = '#0d0b0a', EDGE = '#332b22';
function line(g, pts, w, c) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, b] = pts[i], [x, y] = pts[i + 1], n = Math.max(1, Math.abs(x - a), Math.abs(y - b));
    for (let k = 0; k <= n; k++) R(g, c, Math.round(a + (x - a) * k / n), Math.round(b + (y - b) * k / n), w, w > 1 ? 2 : 1);
  }
}
const figure = s => art(46, 68, g => {           // all wire and joints, twice her height. s: -1 to 1, the stride
  line(g, [[22, 37], [18 - s * 2, 50], [19 + s * 4, 66]], 2, BLACK); line(g, [[24, 37], [27 + s * 2, 51], [25 - s * 4, 66]], 2, BLACK);
  line(g, [[22, 38], [20, 26], [22, 14]], 4, BLACK); line(g, [[20, 30], [26, 28]], 1, EDGE); line(g, [[20, 25], [26, 23]], 1, EDGE); line(g, [[21, 20], [26, 18]], 1, EDGE);
  const left = [8 + s, 47], right = [36 + s, 49];
  line(g, [[22, 16], [11, 27 + s], left], 2, BLACK); line(g, [[25, 16], [35, 29 - s], right], 2, BLACK);
  for (const [x, y] of [left, right]) for (const d of [-3, 0, 3]) line(g, [[x, y], [x + d, y + 7 - Math.abs(d) / 3]], 1, BLACK);        // fingers
  line(g, [[18, 38], [14, 44]], 1, BLACK); line(g, [[27, 22], [31, 19]], 1, BLACK); line(g, [[20, 18], [15, 15]], 1, BLACK);               // loose wires
  disc(g, BLACK, 24, 8, 4); R(g, BLACK, 23, 11, 3, 5); R(g, EDGE, 21, 6, 1, 3); line(g, [[22, 4], [19, 1]], 1, BLACK); line(g, [[26, 4], [29, 0]], 1, BLACK);
});
const FRAMES = [1, 0, -1, 0].map(s => { const a = figure(s); return [a, flip(a)]; });

export function createCreature(pets) {
  const it = { x: 0, y: 0, img: FRAMES[1][0] };
  let phase = 'gone', time = FIRST, walked = 0;  // gone, watch, hunt; time: seconds left in it
  const away = (p, me) => Math.hypot(p[0] - me.x, p[1] - me.y), any = list => list[Math.floor(Math.random() * list.length)];
  const hide = (rest = REST) => { const i = pets.indexOf(it); if (i >= 0) pets.splice(i, 1); phase = 'gone'; time = rest; };
  const show = ([x, y], next) => { it.x = x; it.y = y; if (!pets.includes(it)) pets.push(it); phase = next; };
  const face = (me, frame) => { it.img = FRAMES[frame][me.x - me.y > it.x - it.y ? 0 : 1]; };

  return {
    reset: () => hide(FIRST), hide,
    at: () => phase === 'gone' ? null : it,      // where it is, for the lamps that fail around it
    hunt(me) { show(any(SPOTS.filter(p => away(p, me) > 11 && away(p, me) < 20)) || SPOTS[0], 'hunt'); },
    elsewhere: me => any(SPOTS.filter(p => away(p, me) > 15)),

    update(dt, me) {                             // true when it has got her
      if (phase === 'hunt') {
        const d = Math.hypot(me.x - it.x, me.y - it.y), step = Math.min(d, SPEED * dt);
        if (d < TOUCH) { hide(); return true; }
        it.x += (me.x - it.x) / d * step; it.y += (me.y - it.y) / d * step; walked += step;
        face(me, Math.floor(walked * 2.2) % 4);
        return false;
      }
      time -= dt;
      if (phase === 'watch') {
        face(me, 1);
        if (time < 0 || away([it.x, it.y], me) < SHY) hide();
      } else if (time < 0) {                     // somewhere she can see it, at the edge of the screen
        const seen = SPOTS.filter(([x, y]) => Math.abs(x - y - me.x + me.y) < 9 && Math.abs(x + y - me.x - me.y) < 10 && away([x, y], me) > SHY + 1.5);
        if (seen.length) { show(any(seen), 'watch'); time = STARE; face(me, 1); } else time = 1.5;
      }
      return false;
    },

    // In the dark only its face shows, even through walls
    face(g, t) {
      if (phase !== 'hunt') return;
      const [x, y] = iso(it.x, it.y), sway = calm ? 0 : Math.round(Math.sin(t * 2)), a = x + sway, b = y - 60;
      for (const d of [-5, 3]) { R(g, '#fffbe0', a + d, b, 3, 2); R(g, '#fffbe0', a + d + 1, b - 1, 1, 4); }
      for (let i = 0; i < 15; i++) { const h = Math.round(Math.sin(i / 14 * Math.PI) * 4); R(g, i % 3 === 2 ? '#8a8568' : '#fffbe0', a - 7 + i, b + 6 + h, 1, 2 + (h >> 1)); }
    }
  };
}
