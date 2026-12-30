// The Warm room: twice the lobby's floor space (24 x 24 tiles against 17 x 17).
// Only the shell for now: floor, walls, windows, lights and the fireplace.
import { W, D, WALL, OX, OY, CW, CH, calm, iso, hash, useRoomSize } from '../core/iso.js';
import { art, R, poly, box, slant, flip, onRight, onLeft } from '../core/pixels.js';
import { night, floor, mat, tallWall } from '../core/shell.js';
import { createFurnisher, obstaclesOf } from '../core/furnish.js';
import { WOOD, sconce } from '../lobby/wall-art.js';
import { stone, hearth, FIRE } from '../lobby/furniture-art.js';
import { glow, lampGlow } from '../lobby/light.js';
import { wallpaper, beam, sunset, garland, BULBS, bulbAt } from './wall-art.js';
import { fence, threeFriends, guitar, grin } from './posters.js';

const SIZE = [24, 24], MID = 12;
const BEAMS = [96, 192, 288], LEFT_BAYS = [48, 144, 240, 336], RIGHT_BAYS = [48, 144, 336];   // distance along a wall, in px
const LEFT_POSTERS = { 144: grin, 336: guitar }, RIGHT_POSTERS = { 144: threeFriends, 336: fence };   // the other bays get windows
const SUNNY = LEFT_BAYS.filter(u => !LEFT_POSTERS[u]);   // windows that light the floor
const GAP = [10.4, 13.6];                        // the way out, in the low front wall
const PLANK = ['#b06f3e', '#a66538', '#ba7a47', '#9d5e33', '#7a4425', '#91562d'];
const HEARTH = 13.3;                             // left end of the fireplace
// x, y, width, depth in tiles, then colours: main, trim, edge, pattern
const RUGS = [
  [7.5, 7.5, 9, 8, ['#b5533c', '#ecc98c', '#7d2f2a', '#c96a48']], // the big rug
  [12, 1.9, 6, 3.4, ['#c98a3f', '#f3dcae', '#8a5226', '#dba257']], // by the fire
  [10.8, 17, 2.4, 5.2, ['#8f3a35', '#e0a94f', '#5f2226', '#a94c40']] // runner from the entrance
];

function paintRoom(g) {
  R(g, night, 0, 0, CW, CH);
  floor(g, PLANK);
  for (const rug of RUGS) mat(g, ...rug);
  for (let u = 0; u < 9 * 16; u += 3) { const [a, b] = iso(7.5 + u / 16, 15.5); R(g, '#ecc98c', a, b, 1, 3); }
  for (const u of SUNNY) {                       // evening sun on the floorboards
    const y = u / 16;
    g.globalAlpha = .1; poly(g, [iso(0, y - 1.3), iso(0, y + 1.3), iso(6.5, y + 2.7), iso(6.5, y + .1)], '#ffc46a');
    g.globalAlpha = .12; poly(g, [iso(0, y - 1), iso(0, y + 1), iso(5, y + 2.1), iso(5, y + .1)], '#ffd88a');
  }
  g.globalAlpha = 1;

  onRight(g, tallWall(W, wallpaper(['#e3a869', '#dc9d5d', '#c98449'], 5)), 0, 0);
  onLeft(g, flip(tallWall(D, wallpaper(['#f0be80', '#e9b272', '#d59a55'], 9))), 0, 0);
  R(g, '#7a4329', OX - 1, OY - WALL, 2, WALL);
  for (const [hang, bays, posters] of [[onRight, RIGHT_BAYS, RIGHT_POSTERS], [onLeft, LEFT_BAYS, LEFT_POSTERS]]) {
    for (const u of BEAMS) { hang(g, beam, u - 6, 0); hang(g, sconce, u - 4, 38); }
    for (const u of bays) {
      const poster = posters[u];
      if (poster) hang(g, poster, u - poster.width / 2, poster.height > 46 ? 31 : 33); else hang(g, sunset, u - 28, 26);
      hang(g, garland, u - 44, 74);
    }
  }
  g.globalAlpha = .28; poly(g, [iso(0, 0), iso(W, 0), iso(W, .35), iso(.35, .35), iso(.35, D), iso(0, D)], '#2a1218'); g.globalAlpha = 1;
}

function furnish({ thing }) {
  const flames = FIRE.map(a => slant(a, 1));
  thing(HEARTH, 0, 3.4, 1.1, g => {              // stone fireplace, chimney up to the ceiling
    box(g, HEARTH + .4, 0, 38, 2.6, .75, WALL - 38, { t: '#a89c9a', l: '#7c7277', r: '#5b5258', al: stone(42, WALL - 38, 4), ar: stone(12, WALL - 38, 6) });
    box(g, HEARTH, 0, 0, 3.4, 1.1, 34, { t: '#a89c9a', l: '#7c7277', r: '#5b5258', al: hearth, ar: stone(18, 34, 8) });
    box(g, HEARTH - .15, 0, 34, 3.7, 1.25, 4, { t: '#b8713f', l: '#94532f', r: '#6b3520' });
  }, { anim: (g, t) => { const [x, y] = iso(HEARTH, 1.1); g.drawImage(flames[calm ? 0 : Math.floor(t * 8) % 4], x + 16, y + 7 - FIRE[0].height); } });

  // low front walls, cut away so the room stays visible, with a gap for the way out
  const LOW = { t: '#b8713f', l: '#4a2c25', r: '#3c231f' }, edge = { noShadow: 1 };
  thing(0, D, GAP[0], .35, g => box(g, 0, D, 0, GAP[0], .35, 10, LOW), edge);
  thing(GAP[1], D, W - GAP[1], .35, g => box(g, GAP[1], D, 0, W - GAP[1], .35, 10, LOW), edge);
  thing(W, 0, .35, D + .35, g => box(g, W, 0, 0, .35, D + .35, 10, LOW), edge);
  for (const x of [GAP[0] - .1, GAP[1] - .2]) thing(x, D - .05, .4, .45, g => {
    box(g, x, D - .05, 0, .4, .45, 20, WOOD); box(g, x - .05, D - .1, 20, .5, .55, 3, { t: '#f3c65f', l: '#c98b3c', r: '#8f5c2c' });
  }, edge);
}

// Painted the first time she walks in, so the lobby still loads quickly.
export function createWarmRoom() {
  useRoomSize(...SIZE);
  const bg = art(CW, CH, paintRoom), furnisher = createFurnisher(bg);
  furnish(furnisher);

  const fire = [glow(84, '#ff8a3a', .045), glow(90, '#ff8a3a', .045)], spark = glow(7, '#ffc46a', .07);
  const lamps = BEAMS.flatMap(u => [[OX + u, OY + (u >> 1) - 50], [OX - u, OY + (u >> 1) - 50]]);
  // Same sums as onRight and onLeft, for a point x along and y down the garland
  const bulbs = [...RIGHT_BAYS.map(u => [u, 1]), ...LEFT_BAYS.map(u => [u, -1])].flatMap(([u, dir]) =>
    Array.from({ length: BULBS }, (_, i) => { const [x, y] = bulbAt(i), along = dir > 0 ? u - 44 + x : u + 44 - x;
      return [OX + dir * along, OY + (along >> 1) - 74 - 18 + y + 2]; }));

  return {
    size: SIZE, bg, things: furnisher.things, obstacles: obstaclesOf(furnisher.things), rugs: RUGS,
    label: 'The Warm room. Move with the arrow keys or W A S D, or tap the floor.',
    hello: 'The Warm room. Come in and get cosy.',
    arrive: { lobby: [MID, D - 2.4, 'back'] },
    pets: [], update() {}, names: () => [], facts: [], hover: () => null,
    doors: [{
      to: 'lobby', say: 'Press E to go back to the lobby.', mark: [MID, SIZE[1], '#ffd071'],
      near: p => Math.abs(p.x - MID) < 3 && p.y > SIZE[1] - 2
    }],
    pick: () => null,
    paintWalls() {},

    lights(g, t) {
      for (const [x, y] of lamps) g.drawImage(lampGlow, x - 30, y - 30);
      bulbs.forEach(([x, y], i) => { if (calm || Math.sin(t * 1.5 + i * 2.4) > -.7) g.drawImage(spark, x - 7, y - 7); });
      const f = fire[calm ? 0 : Math.floor(t * 5) % 2], [x, y] = iso(HEARTH + 1.7, 1.7, 8);
      g.drawImage(f, x - (f.width >> 1), y - (f.height >> 1));
    },

    air(g, t) {                                  // dust in the evening sun
      for (let i = 0; i < 45; i++) {
        const y = SUNNY[i % SUNNY.length] / 16;
        const [sx, sy] = iso(.6 + hash(i, 1) * 5, y - .6 + hash(i, 2) * 2, 6 + ((hash(i, 3) * 40 + t * 2) % 40));
        g.globalAlpha = .25 + .25 * Math.sin(t + i * 2); R(g, '#ffe0a0', sx + Math.round(Math.sin(t * .5 + i) * 4), sy);
      }
    }
  };
}
