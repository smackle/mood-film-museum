// The Cold room: something is wrong in here. Boarded windows, ice, fog, and a dark that closes in around her.
import { W, D, WALL, OX, OY, CW, CH, calm, iso, hash, useRoomSize } from '../core/iso.js';
import { art, R, poly, put, outline, flip, onRight, onLeft } from '../core/pixels.js';
import { night, floor, mat, tallWall } from '../core/shell.js';
import { createFurnisher, obstaclesOf } from '../core/furnish.js';
import { sideRoom, frontWalls, onWall, wallLamp } from '../core/side-room.js';
import { glow } from '../lobby/light.js';
import { rotten, boarded, EYES } from './wall-art.js';
import { loadStills, drawStills, stillPrints, stillAt } from './stills.js';
import { createTwins } from './twins.js';
import { ROOM as SHOWER, paintShower, createShower } from './shower.js';

const SIZE = [24, 24], GAP = [10.4, 13.6];
// Middles of the windows along each wall, in px. The film stills hang between the lamps.
const LEFT_WINDOWS = [320], RIGHT_WINDOWS = [320], LAMPS = [128, 256], SILL = 27;
const PLANK = ['#45444b', '#3e3d44', '#4c4b52', '#38373e', '#1c1b1f', '#312f36'];
const RUGS = [[8, 8.5, 8, 7, ['#4a1c22', '#6d5a4c', '#260f14', '#5b242b']]];
const HOLES = [[18.5, 4.2, 2.6], [18.5, 13, 3.4], [6.5, 18, 2]];       // missing floorboards: x, y, length in tiles
const CANDLES = [[7.2, 7.6], [16.9, 8], [7.4, 16.4], [17, 16.2]];
const SHEET = [4.2, 13.4];
const WINDOWS = [...LEFT_WINDOWS.map(u => [true, u - 30]), ...RIGHT_WINDOWS.map(u => [false, u - 30])];

function paintRoom(g) {
  R(g, night, 0, 0, CW, CH);
  floor(g, PLANK);
  for (let i = 0; i < 5200; i++) {               // frost creeping in from the walls, thinning out as it goes
    const along = hash(i, 1) * W, reach = 1.6 + hash(Math.floor(along * 1.5), i % 2) * 2.6, out = hash(i, 2) ** 2 * reach;
    const [x, y] = i % 2 ? iso(along, out) : iso(out, along);
    g.globalAlpha = .5 * (1 - out / reach) + .06; R(g, i % 5 ? '#a9c6d2' : '#e2f3f8', x, y, 2);
  }
  g.globalAlpha = 1;
  for (const rug of RUGS) mat(g, ...rug);
  for (let i = 0; i < 9; i++) {                  // the rug is torn
    const x = 8 + hash(i, 1) * 8, n = .3 + hash(i, 2) * .8; poly(g, [iso(x, 15.5), iso(x + .5, 15.5), iso(x + .3, 15.5 - n)], PLANK[i % 4]);
  }
  for (const [x, y, long] of HOLES) for (let i = 0; i < 2; i++) {
    const a = x + i * .4, b = y + i * .5; poly(g, [iso(a, b), iso(a + long, b), iso(a + long - .3, b + .45), iso(a + .2, b + .45)], '#0a090b');
  }
  const upper = ['#232126', '#2e2c32', '#17161a'];
  onRight(g, tallWall(W, rotten(['#56625f', '#4b5653', '#252b2b'], 5), upper), 0, 0);
  onLeft(g, flip(tallWall(D, rotten(['#63706c', '#56625f', '#2c3333'], 9), upper)), 0, 0);
  R(g, '#1b1a1d', OX - 1, OY - WALL, 2, WALL);
  const lamp = wallLamp('#d4ecd8', '#7f9f90', '#1b1a1d');
  for (const [left, u] of WINDOWS) (left ? onLeft : onRight)(g, boarded, u, SILL);
  for (const u of LAMPS) { onRight(g, lamp, u - 6, 42); onLeft(g, lamp, u - 6, 42); }
  paintShower(g);
  g.globalAlpha = .45; poly(g, [iso(0, 0), iso(W, 0), iso(W, .5), iso(.5, .5), iso(.5, D), iso(0, D)], '#050507'); g.globalAlpha = 1;
}

const candles = outline(art(20, 20, g => {       // three stubs in a pool of wax
  R(g, '#b9b09c', 2, 16, 16, 2);
  for (const [x, h] of [[3, 7], [8, 11], [13, 5]]) { R(g, '#e9e0c8', x, 17 - h, 4, h); R(g, '#b9b09c', x + 3, 17 - h, 1, h); R(g, '#fff8e4', x, 17 - h, 1, h - 2); }
}));
const sheet = outline(art(30, 46, g => {         // furniture under a dust sheet. Probably.
  for (let y = 0; y < 42; y++) {
    const n = y < 10 ? Math.round(6 * Math.sqrt(1 - ((9 - y) / 10) ** 2)) + 1 : 7 + Math.min(6, (y - 10) >> 1);
    R(g, '#c4cccb', 15 - n, 2 + y, n * 2); R(g, '#e4eae8', 15 - n, 2 + y, 2); R(g, '#96a1a1', 15 + n - 3, 2 + y, 3);
    if (y > 14) { R(g, '#96a1a1', 11, 2 + y); R(g, '#a9b3b2', 17 + ((y >> 3) % 2), 2 + y); }
  }
  for (let x = 2; x < 28; x += 5) R(g, '#96a1a1', x, 42, 3, 2);
  R(g, '#8a9595', 11, 9, 3, 2); R(g, '#8a9595', 17, 9, 3, 2);
}));

function furnish({ thing }) {
  CANDLES.forEach(([x, y], n) => thing(x - .4, y - .4, .8, .8, g => put(g, candles, x, y + .3), { raw: 1, anim(g, t) {
    const [a, b] = iso(x, y + .3);
    [[-5, 7], [0, 11], [5, 5]].forEach(([dx, h], i) => {
      const lean = calm ? 0 : Math.round(Math.sin(t * 5 + i * 2 + n) * .8), top = b - h - 4;
      R(g, '#ff9a3d', a + dx - 1, top - 2, 2, 3); R(g, '#ffe9a0', a + dx - 1 + lean, top - 4, 1, 3);
    });
  } }));
  thing(SHEET[0] - .7, SHEET[1] - .7, 1.4, 1.4, g => put(g, sheet, SHEET[0], SHEET[1] + .5), { raw: 1 });
  frontWalls(thing, GAP, { wall: { t: '#3c3a3e', l: '#18171a', r: '#121114' }, post: { t: '#4a474d', l: '#2b292e', r: '#1e1c20' }, cap: { t: '#b4d0d8', l: '#7d9aa4', r: '#58707a' } });
}

// Darkness with a hole in the middle for her to stand in, in soft steps
const dark = () => art(1000, 640, (g, w, h) => {
  R(g, 'rgba(4,7,12,.66)', 0, 0, w, h);
  [[150, .52], [124, .38], [98, .24], [74, .12], [52, 0]].forEach(([r, a]) => {
    for (let y = -r * .8; y <= r * .8; y++) {
      const n = Math.round(r * Math.sqrt(1 - (y / (r * .8 + .5)) ** 2)), x = w / 2 - n, top = Math.round(h / 2 + y);
      g.clearRect(x, top, n * 2, 1); if (a) R(g, `rgba(4,7,12,${a})`, x, top, n * 2);
    }
  });
});

// Painted the first time she walks in, so the lobby still loads quickly.
export function createColdRoom() {
  useRoomSize(...SIZE);
  const bg = art(CW, CH, paintRoom), furnisher = createFurnisher(bg, '#050507');
  furnish(furnisher);
  const twins = createTwins(furnisher.thing);
  const shower = createShower(furnisher.thing);
  loadStills();
  const lampLight = glow(34, '#a8e0c0', .05), candleLight = glow(34, '#ff9a4a', .06), moonLight = glow(44, '#7fb0c8', .03), bathLight = glow(60, '#b8dce0', .03), gloom = dark();
  const fog = art(150, 34, (g, w, h) => { for (let i = 0; i < 5; i++) { g.globalAlpha = .035; for (let y = 0; y < h; y++) { const n = (w / 2 - i * 13) * Math.sqrt(Math.max(0, 1 - ((y - h / 2) / (h / 2 - i * 2.4)) ** 2)); if (n > 0) R(g, '#c4dce0', Math.round(w / 2 - n), y, Math.round(n * 2)); } } });
  const lamps = LAMPS.flatMap(u => [[OX + u, OY + (u >> 1) - 58], [OX - u, OY + (u >> 1) - 58]]), bath = iso(2, 3, 30);
  const panes = WINDOWS.map(([left, u]) => onWall(left, boarded, u, SILL, 30, 30));

  return sideRoom('Cold', SIZE, {
    bg, things: furnisher.things, obstacles: obstaclesOf(furnisher.things), rugs: [...RUGS, [...SHOWER, ['#8b9a98']]],
    hello: 'The Cold room. You are probably alone in here.',

    facts: twins.facts, pets: shower.pets, names: shower.names,
    reset() { twins.reset(); shower.reset(); },
    update(dt, me) { twins.update(me); shower.update(dt, me); },
    under: stillPrints, hover: (sx, sy) => shower.hover(sx, sy) || stillAt(sx, sy), click: shower.click,

    paintWalls(g, near, t) {
      drawStills(g);
      shower.paint(g);
      if (calm) return;                          // now and then, eyes between the boards
      const turn = Math.floor(t / 7), k = t % 7;
      if (k < 2.5 || (k > 4.2 && k < 4.35)) return;                // gone, or blinking
      const [left, u] = WINDOWS[turn % WINDOWS.length], [x, y] = EYES[turn % EYES.length];
      for (const dx of [0, 6]) { R(g, '#ffdf6a', ...onWall(left, boarded, u, SILL, x + dx, y), 3, 2); R(g, '#c4281e', ...onWall(left, boarded, u, SILL, x + dx + 1, y), 1, 2); }
    },

    lights(g, t) {
      // Failing bulbs: each changes at most about once a second, so nothing flashes fast
      lamps.forEach(([x, y], i) => { if (i !== 2 && (calm || hash(Math.floor(t * 1.2 + i * .4), i) > .3)) g.drawImage(lampLight, x - 34, y - 34); });
      g.drawImage(bathLight, bath[0] - 60, bath[1] - 60);
      for (const [x, y] of panes) g.drawImage(moonLight, x - 44, y - 44);
      for (const [x, y] of CANDLES) { const [a, b] = iso(x, y, 12); g.drawImage(candleLight, a - 34, b - 34); }
    },

    air(g, t) {                                  // fog along the floor, and a little falling frost
      for (let i = 0; i < 14; i++) { const [x, y] = iso(2 + hash(i, 1) * 20, 2 + hash(i, 2) * 20); g.drawImage(fog, Math.round(x - 75 + Math.sin(t * .12 + i * 1.7) * 40), y - 20); }
      for (let i = 0; i < 40; i++) {
        const [x, y] = iso(1 + hash(i, 3) * 22, 1 + hash(i, 4) * 22, 90 - (hash(i, 5) * 90 + t * 6) % 90);
        g.globalAlpha = .5; R(g, '#d8eef4', x + Math.round(Math.sin(t * .6 + i) * 4), y);
      }
    },

    mood(g, me) { const [x, y] = iso(me.x, me.y, 14); g.drawImage(gloom, x - 500, y - 320); }
  });
}
