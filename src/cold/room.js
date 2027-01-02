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
import { createDoll, placeLeg } from './panels.js';
import { ROOM as WHITE, paintWhiteRoom, createWhiteRoom } from './white-room.js';
import { createSitter } from './sitter.js';
import { placeCrown } from './flower-crown.js';
import { footsteps, steam, countdown, change, meadow, hotel } from './details.js';
import { trolley, lift, keys, toys, switches, vanity, feast, pumpkin, lantern } from './props.js';
import { ROOM as SHOWER, paintShower, createShower } from './shower.js';

const SIZE = [32, 32], GAP = [14.4, 17.6];
// Middles of the windows along each wall, in px. The film stills hang between the lamps.
const LEFT_WINDOWS = [448], RIGHT_WINDOWS = [], LAMPS = [192, 320], SILL = 27;
const PLANK = ['#45444b', '#3e3d44', '#4c4b52', '#38373e', '#1c1b1f', '#312f36'];
const RUGS = [[12, 12.5, 8, 7, ['#4a1c22', '#6d5a4c', '#260f14', '#5b242b']]];
const HOLES = [[26.5, 4.2, 2.6], [23.5, 15, 3.4], [7, 24.5, 2]];       // missing floorboards: x, y, length in tiles
const CANDLES = [[11.2, 11.6], [20.9, 12], [11.4, 20.4], [21, 20.2]];
const WINDOWS = [...LEFT_WINDOWS.map(u => [true, u - 30]), ...RIGHT_WINDOWS.map(u => [false, u - 30])];

function paintRoom(g) {
  R(g, night, 0, 0, CW, CH);
  floor(g, PLANK);
  for (let i = 0; i < 7000; i++) {               // frost creeping in from the walls, thinning out as it goes
    const along = hash(i, 1) * W, reach = 1.6 + hash(Math.floor(along * 1.5), i % 2) * 2.6, out = hash(i, 2) ** 2 * reach;
    const [x, y] = i % 2 ? iso(along, out) : iso(out, along);
    g.globalAlpha = .5 * (1 - out / reach) + .06; R(g, i % 5 ? '#a9c6d2' : '#e2f3f8', x, y, 2);
  }
  g.globalAlpha = 1;
  for (const rug of RUGS) mat(g, ...rug);
  for (let i = 0; i < 9; i++) {                  // the rug is torn
    const x = 12 + hash(i, 1) * 8, n = .3 + hash(i, 2) * .8; poly(g, [iso(x, 19.5), iso(x + .5, 19.5), iso(x + .3, 19.5 - n)], PLANK[i % 4]);
  }
  for (const [x, y, long] of HOLES) for (let i = 0; i < 2; i++) {
    const a = x + i * .4, b = y + i * .5; poly(g, [iso(a, b), iso(a + long, b), iso(a + long - .3, b + .45), iso(a + .2, b + .45)], '#0a090b');
  }
  const upper = ['#232126', '#2e2c32', '#17161a'];
  onRight(g, tallWall(W, rotten(['#56625f', '#4b5653', '#252b2b'], 5), upper), 0, 0);
  onLeft(g, flip(tallWall(D, rotten(['#63706c', '#56625f', '#2c3333'], 9), upper)), 0, 0);
  R(g, '#1b1a1d', OX - 1, OY - WALL, 2, WALL);
  const lamp = wallLamp('#ffd88a', '#c08a42', '#1b1a1d');
  for (const [left, u] of WINDOWS) (left ? onLeft : onRight)(g, boarded, u, SILL);
  for (const u of LAMPS) { onRight(g, lamp, u - 6, 42); onLeft(g, lamp, u - 6, 42); }
  paintShower(g); paintWhiteRoom(g);
  g.globalAlpha = .45; poly(g, [iso(0, 0), iso(W, 0), iso(W, .5), iso(.5, .5), iso(.5, D), iso(0, D)], '#050507'); g.globalAlpha = 1;
}

const candles = outline(art(20, 20, g => {       // three stubs in a pool of wax
  R(g, '#b9b09c', 2, 16, 16, 2);
  for (const [x, h] of [[3, 7], [8, 11], [13, 5]]) { R(g, '#e9e0c8', x, 17 - h, 4, h); R(g, '#b9b09c', x + 3, 17 - h, 1, h); R(g, '#fff8e4', x, 17 - h, 1, h - 2); }
}));
function furnish({ thing }) {
  CANDLES.forEach(([x, y], n) => thing(x - .4, y - .4, .8, .8, g => put(g, candles, x, y + .3), { raw: 1, anim(g, t) {
    const [a, b] = iso(x, y + .3);
    [[-5, 7], [0, 11], [5, 5]].forEach(([dx, h], i) => {
      const lean = calm ? 0 : Math.round(Math.sin(t * 5 + i * 2 + n) * .8), top = b - h - 4;
      R(g, '#ff9a3d', a + dx - 1, top - 2, 2, 3); R(g, '#ffe9a0', a + dx - 1 + lean, top - 4, 1, 3);
    });
  } }));
  frontWalls(thing, GAP, { wall: { t: '#3c3a3e', l: '#18171a', r: '#121114' }, post: { t: '#4a474d', l: '#2b292e', r: '#1e1c20' }, cap: { t: '#b4d0d8', l: '#7d9aa4', r: '#58707a' } });
}

// Darkness with a hole in the middle for her to stand in, in soft steps
export const dark = (c = '4,7,12') => art(1000, 640, (g, w, h) => {
  R(g, `rgba(${c},.66)`, 0, 0, w, h);
  [[150, .52], [124, .38], [98, .24], [74, .12], [52, 0]].forEach(([r, a]) => {
    for (let y = -r * .8; y <= r * .8; y++) {
      const n = Math.round(r * Math.sqrt(1 - (y / (r * .8 + .5)) ** 2)), x = w / 2 - n, top = Math.round(h / 2 + y);
      g.clearRect(x, top, n * 2, 1); if (a) R(g, `rgba(${c},${a})`, x, top, n * 2);
    }
  });
});

// Painted the first time she walks in, so the lobby still loads quickly.
export function createColdRoom() {
  useRoomSize(...SIZE);
  const bg = art(CW, CH, paintRoom), furnisher = createFurnisher(bg, '#050507');
  furnish(furnisher);
  const twins = createTwins(furnisher.thing);
  const pets = [], facts = [];                   // who is about, and what there is to hear, right now
  const shower = createShower(furnisher.thing, pets), doll = createDoll(pets);
  placeLeg(bg.getContext('2d'), furnisher.thing); placeCrown(furnisher.thing);
  const white = createWhiteRoom(furnisher.thing);
  const sitter = createSitter(pets, furnisher.thing), timer = countdown(), table = feast();
  const details = [sitter, hotel(), steam(), footsteps(), meadow(), timer, change(),
    trolley(), lift(), keys(), toys(), switches(timer), vanity(), table, pumpkin(shower), lantern(pets)];
  const first = (what, sx, sy) => { for (const d of details) { const r = d[what]?.(sx, sy); if (r) return r; } return null; };
  for (const d of details) d.build?.(bg.getContext('2d'), furnisher.thing);
  loadStills();
  const lampLight = glow(34, '#ffb04a', .04), candleLight = glow(34, '#ff9a4a', .06), moonLight = glow(44, '#7fb0c8', .03), bathLight = glow(48, '#b8dce0', .03), gloom = dark();
  const fog = art(150, 34, (g, w, h) => { for (let i = 0; i < 5; i++) { g.globalAlpha = .035; for (let y = 0; y < h; y++) { const n = (w / 2 - i * 13) * Math.sqrt(Math.max(0, 1 - ((y - h / 2) / (h / 2 - i * 2.4)) ** 2)); if (n > 0) R(g, '#c4dce0', Math.round(w / 2 - n), y, Math.round(n * 2)); } } });
  const lamps = LAMPS.flatMap(u => [[OX + u, OY + (u >> 1) - 58], [OX - u, OY + (u >> 1) - 58]]), bath = iso(1.6, 2.2, 30);
  const panes = WINDOWS.map(([left, u]) => onWall(left, boarded, u, SILL, 30, 30));

  return sideRoom('Cold', SIZE, {
    bg, things: furnisher.things, obstacles: obstaclesOf(furnisher.things), rugs: [...RUGS, [...SHOWER, ['#8b9a98']], [...WHITE, ['#eef3f4']]],
    hello: 'The Cold room. You are probably alone in here.',

    arrive: { lobby: [16, 29.6, 'back'], backrooms: [3.85, 1.25, 'front'] },     // from the Backrooms she climbs out of the sink
    facts, pets,
    reset() { twins.reset(); shower.reset(); doll.reset(); white.reset(); for (const d of details) d.reset?.(); },
    update(dt, me) {
      twins.update(me); shower.update(dt, me); doll.update(dt, me); white.update(dt, me);
      facts.splice(0, facts.length, ...twins.facts, ...doll.facts);
      let moved;                                 // set when one of them puts her somewhere else
      for (const d of details) moved = d.update?.(dt, me, { look: white.look, facts }) || moved;
      for (const d of details) if (d.facts) facts.push(...d.facts);
      return moved;
    },
    under: stillPrints, look: () => table.look(white.look()),
    hover: (sx, sy) => shower.hover(sx, sy) || white.hover(sx, sy) || first('hover', sx, sy) || stillAt(sx, sy),
    click: (sx, sy) => shower.click(sx, sy) || white.click(sx, sy) || first('click', sx, sy) || false,

    paintWalls(g, near, t) {
      drawStills(g);
      shower.paint(g); white.paint(g);
      for (const d of details) d.paint?.(g, t);
      if (calm) return;                          // now and then, eyes between the boards
      const turn = Math.floor(t / 7), k = t % 7;
      if (k < 2.5 || (k > 4.2 && k < 4.35)) return;                // gone, or blinking
      const [left, u] = WINDOWS[turn % WINDOWS.length], [x, y] = EYES[turn % EYES.length];
      for (const dx of [0, 6]) { R(g, '#ffdf6a', ...onWall(left, boarded, u, SILL, x + dx, y), 3, 2); R(g, '#c4281e', ...onWall(left, boarded, u, SILL, x + dx + 1, y), 1, 2); }
    },

    lights(g, t) {
      // Failing bulbs: each changes at most about once a second, so nothing flashes fast
      lamps.forEach(([x, y], i) => { if (calm || hash(Math.floor(t * 1.2 + i * .4), i) > .3) g.drawImage(lampLight, x - 34, y - 34); });
      g.drawImage(bathLight, bath[0] - 48, bath[1] - 48);
      white.lights(g, t);
      for (const d of details) d.lights?.(g, t);
      for (const [x, y] of panes) g.drawImage(moonLight, x - 44, y - 44);
      for (const [x, y] of CANDLES) { const [a, b] = iso(x, y, 12); g.drawImage(candleLight, a - 34, b - 34); }
    },

    air(g, t) {                                  // fog along the floor, and a little falling frost
      for (let i = 0; i < 24; i++) { const [x, y] = iso(2 + hash(i, 1) * 28, 2 + hash(i, 2) * 28); g.drawImage(fog, Math.round(x - 75 + Math.sin(t * .12 + i * 1.7) * 40), y - 20); }
      for (let i = 0; i < 70; i++) {
        const [x, y] = iso(1 + hash(i, 3) * 30, 1 + hash(i, 4) * 30, 90 - (hash(i, 5) * 90 + t * 6) % 90);
        g.globalAlpha = .5; R(g, '#d8eef4', x + Math.round(Math.sin(t * .6 + i) * 4), y);
      }
    },

    mood(g, me) { const [x, y] = iso(me.x, me.y, 14); g.drawImage(gloom, x - 500, y - 320); white.over(g); for (const d of details) d.over?.(g, me); }
  });
}
