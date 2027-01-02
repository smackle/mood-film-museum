// The Backrooms: behind the sink in the Cold room's shower. Yellow, damp, humming, and twice as wide and deep as the Cold room.
// Every so often the lights go out. There are three ways out: the sink she came through, and two EXIT doors, one of which lies.
import { W, D, EXT, OX, OY, WALL, CW, CH, calm, iso, hash, useRoomSize } from '../core/iso.js';
import { art, R, poly, box, flip, onRight, onLeft } from '../core/pixels.js';
import { NIGHT, tallWall } from '../core/shell.js';
import { createFurnisher, obstaclesOf } from '../core/furnish.js';
import { sideRoom, pool } from '../core/side-room.js';
import { glow } from '../lobby/light.js';
import { dark } from '../cold/room.js';
import { onSink } from '../cold/shower.js';
import { LIT, SHADE, paper, createMaze } from './walls.js';
import { SINK, FACTS, placeProps, doorArt, brickArt, exitSign } from './props.js';
import { createCreature } from './creature.js';

const SIZE = [48, 48], START = [24, 26.2, 'front'];
const EXIT_X = 44, FALSE_Y = 41;                 // the real door on the far wall, and the other one on the left wall
const LIGHT_FOR = 40, DARK_FOR = 12, DIM = 1.5;  // seconds the lights last, stay out, and take to change
const DRY = 9;                                   // seconds until a wet footprint is gone
// Tape on the floor: x, y, and which way it points. Red leads to the real exit; white does not.
const RED = [[27, 25.6, 1, 0], [31, 20.5, 0, -1], [32, 14, 1, 0], [35.2, 10.5, 0, -1], [38.5, 4, 1, 0]], WHITE = [[20, 25.6, -1, 0], [16.6, 31.4, -1, 0], [10.6, 34, -1, 0], [3.2, 38, 0, 1]];

function carpet(g) {                             // painted pixel by pixel in one go: it is a lot of carpet
  const picture = g.createImageData(CW, CH), d = new Uint32Array(picture.data.buffer), night = 255 << 24 | NIGHT[2] << 16 | NIGHT[1] << 8 | NIGHT[0];
  d.fill(night);
  for (let sy = OY; sy < CH; sy++) for (let sx = 0; sx < CW; sx++) {
    const a = (sx - OX) / 16, b = (sy - OY) / 8, x = (a + b) / 2, y = (b - a) / 2;
    if (x < 0 || y < 0 || x > W + EXT || y > D + EXT) continue;
    const out = Math.max(x - W, y - D), k = out > 0 ? Math.min(1, .5 + out * .055) : 0;
    const n = hash(sx, sy) * 20 - 10 - ((Math.floor(x * 6) + Math.floor(y * 6)) & 1) * 5 - (hash(Math.floor(x / 3), Math.floor(y / 3) + 9) > .5 ? 4 : 0);
    const mix = (c, i) => Math.round((c + n) * (1 - k) + NIGHT[i] * k);
    d[sy * CW + sx] = 255 << 24 | mix(82, 2) << 16 | mix(146, 1) << 8 | mix(168, 0);
  }
  g.putImageData(picture, 0, 0);
}

function arrow(g, [x, y, dx, dy], c) {
  const at = (along, side) => iso(x + dx * along - dy * side, y + dy * along + dx * side);
  g.globalAlpha = .6; poly(g, [at(-.9, -.12), at(.3, -.12), at(.3, .12), at(-.9, .12)], c); poly(g, [at(.25, -.45), at(.95, 0), at(.25, .45)], c); g.globalAlpha = 1;
}

function paintRoom(g) {
  carpet(g);
  for (let i = 0; i < 46; i++) {                 // damp patches, darker towards the middle
    const x = 1.5 + hash(i, 21) * (W - 3), y = 1.5 + hash(i, 22) * (D - 3), r = 10 + Math.floor(hash(i, 23) ** 2 * 34);
    g.globalAlpha = .1; for (const [dx, dy, k] of [[0, 0, 1], [.5, .2, .8], [-.3, .5, .7], [0, .1, .5]]) pool(g, '#3f2f0c', x + dx, y + dy, Math.max(3, Math.round(r * k)));
  }
  g.globalAlpha = 1;
  for (const a of RED) arrow(g, a, '#8f2a20');
  for (const a of WHITE) arrow(g, a, '#e6dfc4');
  const upper = ['#7d6b31', '#8f7c3b', '#5c4e22'];
  onRight(g, tallWall(W, w => paper(w, WALL, LIT, 40), upper), 0, 0);
  onLeft(g, flip(tallWall(D, w => paper(w, WALL, SHADE, 60), upper)), 0, 0);
  R(g, '#5f5126', OX - 1, OY - WALL, 2, WALL);
  onRight(g, doorArt, EXIT_X * 16 - 15, 0); onRight(g, exitSign, EXIT_X * 16 - 15, 64);
  onLeft(g, doorArt, FALSE_Y * 16 - 15, 0); onLeft(g, exitSign, FALSE_Y * 16 - 15, 64);
  g.globalAlpha = .25; poly(g, [iso(0, 0), iso(W, 0), iso(W, .5), iso(.5, .5), iso(.5, D), iso(0, D)], '#2b1f08'); g.globalAlpha = 1;
}

// Painted the first time she falls in.
export function createBackrooms() {
  useRoomSize(...SIZE);
  const bg = art(CW, CH, paintRoom), furnisher = createFurnisher(bg, '#2b1f08'), { thing } = furnisher;
  const maze = createMaze(furnisher);
  placeProps(thing);
  const edge = { t: '#b7a558', l: '#7b6a30', r: '#5f5126' };
  thing(0, D, W, .35, g => box(g, 0, D, 0, W, .35, 10, edge), { noShadow: 1, raw: 1 });
  thing(W, 0, .35, D + .35, g => box(g, W, 0, 0, .35, D + .35, 10, edge), { noShadow: 1, raw: 1 });

  const pets = [], facts = [...FACTS], creature = createCreature(pets), gloom = dark('12,9,2'), signLight = glow(30, '#5dff8a', .05);
  // Ceiling lights in rows, 6 tiles apart. Some are dead, some are dying.
  const lamps = Array.from({ length: 64 }, (_, i) => {
    const x = 3 + (i % 8) * 6, y = 3 + (i >> 3) * 6, [sx, sy] = iso(x, y);
    return { x, y, sx, sy, dead: hash(i, 5) > .87, dying: hash(i, 6) > .78, last: hash(i, 9) * .8 };
  });
  const shine = art(180, 90, (g, w, h) => {
    g.globalAlpha = .034;
    for (let k = 1; k <= 5; k++) for (let y = -9 * k + 1; y < 9 * k; y++) { const n = Math.round(18 * k * Math.sqrt(1 - (y / (9 * k)) ** 2)); R(g, '#fff0a0', w / 2 - n, h / 2 + y, n * 2); }
  });
  const fixture = art(48, 25, g => { poly(g, [[16, 0], [48, 16], [32, 24], [0, 8]], '#fffbe0'); });
  const signs = [[OX + EXIT_X * 16, OY + EXIT_X * 8 - 70], [OX - FALSE_Y * 16, OY + FALSE_Y * 8 - 70]];

  let me = null, left = LIGHT_FOR, out = false;  // seconds until the lights change, and whether they are out
  let gone = 0, black = 0;                       // how dark it is, and the blackness as she is taken, 0 to 1
  let steps = [], since = 0, foot = 1, last = null;                    // her wet footprints
  let note = null, noteFor = 0;
  const lit = (l, i, t) => {
    if (l.dead || gone > l.last) return false;
    const it = creature.at();
    if (it && Math.hypot(l.x - it.x, l.y - it.y) < 4.5) return false;              // they fail around it
    return calm || !l.dying || hash(Math.floor(t * 1.5 + i * .4), i) > .35;        // less than twice a second
  };
  const around = l => me && Math.abs(l.x - l.y - me.x + me.y) < 26 && Math.abs(l.x + l.y - me.x - me.y) < 40;
  const unsay = () => { const i = facts.indexOf(note); if (i >= 0) facts.splice(i, 1); note = null; };
  const lightsOn = () => { out = false; left = LIGHT_FOR; };

  function tracks(dt) {
    for (const s of steps) s.age += dt;
    steps = steps.filter(s => s.age < DRY);
    if (last) {
      const dx = me.x - last.x, dy = me.y - last.y, d = Math.hypot(dx, dy);
      since += d;
      if (d && since > .5) { since = 0; foot = -foot; steps.push({ x: me.x - dy / d * .12 * foot, y: me.y + dx / d * .12 * foot, age: 0 }); }
    }
    last = { x: me.x, y: me.y };
  }

  const sinkSpot = [SINK[0] + .4, SINK[1] + 1], bySink = p => Math.hypot(p.x - sinkSpot[0], p.y - sinkSpot[1]) < 1.5;
  const falseDoor = { say: 'It opens onto bricks. Someone has been counting the days on them.', mark: [0, FALSE_Y, '#7dff9a'], near: p => p.x < 1.9 && Math.abs(p.y - FALSE_Y) < 1.2 };

  return sideRoom('Backrooms', SIZE, {
    bg, things: furnisher.things, obstacles: obstaclesOf(furnisher.things), rugs: [[0, 0, W, D, ['#c9b45c']]], pets, facts,
    label: 'The Backrooms. Move with the arrow keys or W A S D, or tap the floor.',
    hello: 'You fell out of the museum. The lights hum. The carpet is wet.',
    arrive: { cold: START, lobby: START },
    doors: [
      { to: 'cold', say: 'Press E to climb back into the sink.', mark: [...sinkSpot, '#cfe8ee'], near: bySink },
      { to: 'lobby', say: 'It is unlocked. Press E to get out.', mark: [EXIT_X, 0, '#7dff9a'], near: p => p.y < 1.9 && Math.abs(p.x - EXIT_X) < 1.2 },
      falseDoor
    ],
    click: (sx, sy) => me && bySink(me) && onSink(SINK, sx, sy) ? 'cold' : false,

    reset() {
      lightsOn(); creature.reset(); unsay();
      gone = black = since = noteFor = 0; steps = []; last = null; foot = 1;
    },

    update(dt, who) {
      me = who;
      maze.update(dt, me); tracks(dt);
      left -= dt;
      if (left < 0) {
        if (out) { lightsOn(); creature.hide(); } else { out = true; left = DARK_FOR; creature.hunt(me); }
      }
      gone = out ? Math.min(1, gone + dt / DIM) : Math.max(0, gone - dt / DIM);
      black = Math.max(0, black - dt / 1.4);
      if (note && (noteFor -= dt) < 0) unsay();
      if (!creature.update(dt, me)) return;

      // Caught. The lights come back, and she is somewhere else.
      [me.x, me.y] = creature.elsewhere(me); me.dir = 'front'; me.moving = false;
      lightsOn(); gone = 0; black = 1; steps = []; last = null;
      unsay(); note = { x: me.x, y: me.y, z: 44, r: 3, facts: ['You blinked. This is not where you were standing.', 'It let go. It wanted you over here.', 'Same carpet. Different corner.'] };
      facts.push(note); noteFor = 7;
      return 'moved';
    },

    paintWalls(g, near) {
      if (near === falseDoor) onLeft(g, brickArt, FALSE_Y * 16 - 15, 0);
      for (const s of steps) { const [x, y] = iso(s.x, s.y); g.globalAlpha = .38 * (1 - s.age / DRY); R(g, '#3a2a0a', x - 2, y - 1, 4, 2); R(g, '#3a2a0a', x - 1, y - 2, 2, 4); }
      g.globalAlpha = 1;
    },

    lights(g, t) {
      lamps.forEach((l, i) => { if (around(l) && lit(l, i, t)) g.drawImage(shine, l.sx - 90, l.sy - 45); });
      for (const [x, y] of signs) g.drawImage(signLight, x - 30, y - 30);
    },

    air(g, t) {                                  // dust, and a drip from the ceiling here and there
      for (let i = 0; i < 90; i++) {
        const [x, y] = iso(1 + hash(i, 31) * 46, 1 + hash(i, 32) * 46, 6 + (hash(i, 33) * 70 + t * 2.5) % 70);
        g.globalAlpha = .28 + .2 * Math.sin(t + i); R(g, '#fff6c8', x + Math.round(Math.sin(t * .4 + i) * 5), y);
      }
      for (let i = 0; i < 24; i++) {
        const k = (t * .45 + hash(i, 43)) % 1, [x, y] = iso(2 + hash(i, 41) * 44, 2 + hash(i, 42) * 44);
        g.globalAlpha = .6;
        if (k < .3) R(g, '#d9cf9a', x, y - Math.round(92 * (1 - (k / .3) ** 2)), 1, 4);
        else if (k < .5) { const n = Math.round((k - .3) * 30); R(g, '#e8dfae', x - n, y, 2); R(g, '#e8dfae', x + n - 1, y, 2); }
      }
    },

    mood(g, me) {
      const t = this.clock, [x, y] = iso(me.x, me.y, 14);
      lamps.forEach((l, i) => {                  // the lights themselves, up where the ceiling would be
        if (!around(l)) return;
        g.globalAlpha = lit(l, i, t) ? .2 : .05; g.drawImage(fixture, l.sx - 24, l.sy - 12 - WALL);
      });
      g.globalAlpha = .4 + gone * .6; g.drawImage(gloom, x - 500, y - 320);
      if (gone) { g.globalAlpha = gone; g.drawImage(gloom, x - 500, y - 320); }
      g.globalAlpha = Math.min(1, gone * 1.5); creature.face(g, t);
      if (black) { g.globalAlpha = Math.min(1, black * 1.6); R(g, '#000', x - 800, y - 500, 1600, 1000); }
      g.globalAlpha = 1;
    }
  });
}
