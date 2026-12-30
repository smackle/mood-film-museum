// The lobby animals and their routines. Time only passes for them while she is in the lobby.
import { calm } from '../core/iso.js';
import { swans, rat, dog, snowbell, puss } from './characters.js';

const DOG_EVERY = 30, SNOWBELL_EVERY = 60, PUSS_NAP = 60;        // seconds

// Furniture an animal can be on top of, as a floor area just in front of it so the animal is drawn over it
const SOFA = { x: 2.1, y: 4.4, x2: 2.11, y2: 8 };
const SHELF = { x: .9, y: 2, x2: .91, y2: 4.1 }, MANTEL = { x: 11.7, y: 1.1, x2: 15.1, y2: 1.11 };

// Routes are lists of stops: x, y, height in px, and what is under it. A change of height is a jump.
const DOG_TO_CHAIR = [[4.9, 4.6], [4.9, 8.6], [3.9, 9.6], [3.9, 13.1], [5.2, 13.1]];
const DOG_TO_SOFA = [[3.9, 13.1], [3.9, 9.6], [4.9, 8.6], [4.9, 4.6], [3.65, 4.4]];
const SNOWBELL_UP = [[2.65, 6.5], [2.65, 2.8], [1.7, 2.6], [.45, 2.5, 68, SHELF]];
const SNOWBELL_DOWN = [[1.7, 2.6], [2.65, 2.8], [2.65, 6.5], [1.4, 6.5, 13, SOFA]];
const PUSS_UP = [[13.4, 2], [13.4, .8, 38, MANTEL]], PUSS_DOWN = [[13.4, 2], [10.9, 2.6]];

const pet = (name, x, y, o) => ({ name, x, y, z: 0, side: 0, walk: 0, timer: 0, path: [], moving: false, r: 1.6, tall: 28, ...o });
const swanA = pet('Swans', 8.3, 12.9, { art: swans, speed: .7, wait: 1 }), swanB = pet('Swans', 11, 13.8, { art: swans, speed: .7, wait: 3, side: 1 });
const ratatouille = pet('Ratatouille', 13, 15.3, { art: rat, speed: 1.8, wait: 1, tall: 16, route: [[15.6, 12.1], [11.8, 12.1], [11.8, 15.3], [15.6, 15.3]], stop: 3, way: -1 });
const hachiko = pet('Hachiko', 3.65, 4.4, { art: dog.walk, speed: 2 });
const snow = pet('Snowbell', 1.4, 6.5, { art: snowbell.walk, speed: 2, z: 13, over: SOFA, r: 1.9, tall: 17 });
const boots = pet('Puss', 10.9, 2.6, { art: puss.walk, speed: 2, r: 1.8, tall: 24 });
for (const s of [swanA, swanB]) s.home = [s.x, s.y];

export const pets = [swanA, swanB, ratatouille, hachiko, snow, boots];

export const isNear = (p, me) => Math.hypot(p.x - me.x, p.y - me.y) < p.r;
export const pussAsleep = () => boots.z === 38 && !boots.moving;
export const napSpot = boots;

// Move towards the next stop, walking on the flat and jumping between heights
function travel(p, dt) {
  const [x, y, z = 0, over = null] = p.path[0], from = p.from ??= { x: p.x, y: p.y, z: p.z, over: p.over, time: 0 };
  const jump = z !== from.z, lasts = jump ? .3 + Math.abs(z - from.z) / 160 : Math.hypot(x - from.x, y - from.y) / p.speed;
  from.time += dt;
  const k = Math.min(1, from.time / lasts), sideways = (x - y) - (from.x - from.y);
  p.x = from.x + (x - from.x) * k; p.y = from.y + (y - from.y) * k;
  p.z = k === 1 ? z : from.z + (z - from.z) * k + (jump ? Math.sin(Math.PI * k) * 12 : 0);
  p.over = over || (k < 1 ? from.over : null);
  if (sideways) p.side = sideways > 0 ? 1 : 0;
  p.walk = jump ? 0 : p.walk + dt * 9 * p.speed;
  if (k === 1) { p.path.shift(); p.from = null; }
  p.moving = p.path.length > 0;
}
const send = (p, stops) => { p.path = [...stops]; p.moving = true; p.timer = 0; };

function wander(p, dt) {                         // swans potter about, the rat does its rounds
  if (p.moving || (p.wait -= dt) > 0) return;
  p.wait = 1 + Math.random() * 3;
  if (!p.route) return send(p, [[p.home[0] + Math.random() * 1.4 - .7, p.home[1] + Math.random() * .8 - .4]]);
  if (!p.route[p.stop + p.way]) p.way *= -1;     // turn back at either end
  send(p, [p.route[p.stop]]); p.stop += p.way;
}

let pussReady = true;                            // she has to walk away before Puss will climb up again
export function updatePets(dt, me, t) {
  if (!calm) {
    for (const p of [swanA, swanB, ratatouille]) wander(p, dt);

    if ((hachiko.timer += dt) >= DOG_EVERY && !hachiko.moving) send(hachiko, hachiko.y < 9 ? DOG_TO_CHAIR : DOG_TO_SOFA);
    if ((snow.timer += dt) >= SNOWBELL_EVERY && !snow.moving) send(snow, snow.z === 13 ? SNOWBELL_UP : SNOWBELL_DOWN);

    if (!boots.moving) {
      if (boots.z) { if ((boots.timer += dt) >= PUSS_NAP) { send(boots, PUSS_DOWN); pussReady = false; } }
      else if (!isNear(boots, me)) pussReady = true;
      else if (pussReady) send(boots, PUSS_UP);
    }
    for (const p of pets) if (p.moving) travel(p, dt);
  }
  for (const p of pets) p.img = p.art[p.side][p.moving ? Math.floor(p.walk) % 2 : 0];
  if (!hachiko.moving) hachiko.img = dog.sit[!calm && isNear(hachiko, me) ? Math.floor(t * 10) % dog.sit.length : 0];
  if (!snow.moving) snow.img = snow.z === 13 ? snowbell.loaf : snowbell.sit;
  if (!boots.moving) boots.img = boots.z ? puss.loaf : puss.sit;
}

// Name tags: one per animal, except the swans, who share one between them
export const petNames = () => [
  { text: 'Swans', x: (swanA.x + swanB.x) / 2, y: (swanA.y + swanB.y) / 2, z: 26, r: 2.3 },
  ...pets.slice(2).map(p => ({ text: p.name, x: p.x, y: p.y, z: p.z + p.tall, r: p.r }))
];
