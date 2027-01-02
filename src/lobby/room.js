// The lobby, bundled up for the game loop.
import { OX, OY, calm, iso, hash } from '../core/iso.js';
import { R, poly } from '../core/pixels.js';
import { DOORS } from './wall-art.js';
import { bg, RUGS } from './world.js';
import { things, RING } from './furniture.js';
import { pets, updatePets, petNames, pussAsleep, napSpot } from './pets.js';
import { drawSky } from './sky.js';
import { drawPosters, posterPrints, posterAt } from './daily-posters.js';
import { OSCAR_FACTS, TV_LINE } from './facts.js';
import { lampGlow, fireGlow, LIGHTS } from './light.js';
import { ROOM_OBSTACLES } from './collision-map.js';

const CALCIFER = { text: 'Calcifer', x: 13.4, y: 1.1, z: 30, r: 2 };   // the fireplace
const RING_TAG = { ...RING, z: RING.z - 3, below: true, text: 'The One Ring, from The Lord of the Rings' };

const arrive = Object.fromEntries(DOORS.map(d => [d.name.toLowerCase(), [d.x, 1.5, 'front']]));   // back outside the door she used
arrive.backrooms = arrive.cold;                  // the way in was behind that one

export const lobby = {
  clock: 0, size: [17, 17], bg, things, obstacles: ROOM_OBSTACLES, rugs: RUGS,
  label: 'Museum lobby. Move with the arrow keys or W A S D, or tap the floor.',
  arrive,
  pets, update: updatePets,
  names: () => [CALCIFER, ...petNames()],        // shown when she is close by
  facts: [
    { title: 'Crazy Oscar fact', facts: OSCAR_FACTS, x: 15.2, y: 4.5, z: 50, r: 2.2 },
    { title: 'Primetime', facts: TV_LINE, x: .8, y: 11.6, z: 66, r: 2.9 }   // the TV
  ],
  // What the mouse is over, if it has something to say
  hover(sx, sy) {
    const [x, y] = iso(RING.x, RING.y, RING.z);
    return Math.abs(sx - x) < 12 && sy > y - 20 && sy < y + 5 ? RING_TAG : posterAt(sx, sy);
  },

  // near: the door opens, its text shows, and E goes through.
  // mark: where it is on the map, and its colour.
  doors: DOORS.map(d => ({
    ...d, to: d.name.toLowerCase(), say: d.say + ' Press E to enter.',
    mark: [d.x, 0, d.glow],
    near: p => Math.abs(p.x - d.x) < 1.2 && p.y < 1.9
  })),

  // Clicking a door on the wall walks her to it
  pick(sx, sy) {
    const d = DOORS.find(d => sx >= OX + d.u && sx < OX + d.u + 36 && sy < OY + (sx - OX) / 2 && sy > OY + (sx - OX) / 2 - 70);
    return d && [d.x, .35];
  },

  under: posterPrints,                           // shown through the poster frames

  paintWalls(g, near, t) {
    drawSky(g, t); drawPosters(g);
    for (const d of this.doors) {
      g.drawImage(d === near ? d.open : d.shut, OX + d.u, OY + (d.u >> 1) - 70);
      if (d === near) { g.globalAlpha = .3; poly(g, [iso(d.x - .75, 0), iso(d.x + .75, 0), iso(d.x + 1.2, 2.2), iso(d.x - 1.2, 2.2)], d.glow); g.globalAlpha = 1; }
    }
  },

  lights(g, t) {
    for (const [x, y] of LIGHTS) g.drawImage(lampGlow, x - 30, y - 30);
    const f = fireGlow[calm ? 0 : Math.floor(t * 5) % 2], [x, y] = iso(13.4, 1.6, 8);
    g.drawImage(f, x - (f.width >> 1), y - (f.height >> 1));
  },

  air(g, t) {
    if (pussAsleep()) for (let i = 0; i < 2; i++) {      // Zs drifting up from Puss
      const k = (t * .35 + i / 2) % 1, [x, y] = iso(napSpot.x, napSpot.y, napSpot.z + 13 + k * 14), left = x - 4 - Math.round(k * 5), n = k > .4 ? 5 : 4;
      g.globalAlpha = k > .8 ? .5 : 1;
      for (const [c, d] of [['#4a2519', 1], ['#fff6cf', 0]]) {
        R(g, c, left + d, y + d, n); R(g, c, left + d, y + d + n - 1, n);
        for (let j = 1; j < n - 1; j++) R(g, c, left + d + n - 1 - j, y + d + j);
      }
    }
    // dust drifting in the window light
    for (let i = 0; i < 14; i++) {
      const [x, y] = iso(.6 + hash(i, 1) * 3.6, 14.2 + hash(i, 2) * 2, 8 + ((hash(i, 3) * 40 + t * 2) % 40));
      g.globalAlpha = .2 + .2 * Math.sin(t + i * 2); R(g, '#ffe9b0', x + Math.round(Math.sin(t * .5 + i) * 4), y);
    }
  }
};
