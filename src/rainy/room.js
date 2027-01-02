// The Rainy room: quiet and sad, with grey daylight, rain on every window and a roof that leaks.
// Each corner belongs to one film; its scene is in its own file.
import { W, D, WALL, OX, OY, CW, CH, calm, iso, hash, useRoomSize } from '../core/iso.js';
import { art, R, poly, box, put, outline, flip, onRight, onLeft } from '../core/pixels.js';
import { night, floor, mat, tallWall } from '../core/shell.js';
import { createFurnisher, obstaclesOf } from '../core/furnish.js';
import { sideRoom, frontWalls, onWall, pool, ripple, wallLamp } from '../core/side-room.js';
import { umbrellas } from '../lobby/furniture-art.js';
import { glow } from '../lobby/light.js';
import { wallpaper, townWindow, seaWindow, GLASS } from './wall-art.js';
import { hangSadStills } from './stills.js';
import { easel, harpsichord } from './portrait.js';
import { bench } from './bench.js';
import { fireflies } from './fireflies.js';
import { seaside } from './seaside.js';
import { harbour } from './harbour.js';
import { maze, hole } from './search.js';

const SIZE = [32, 32], GAP = [14.4, 17.6], SILL = 27;
// left wall or not, where it starts along the wall in px, and the view
const WINDOWS = [[true, 50, seaWindow], [true, 322, townWindow], [false, 34, seaWindow], [false, 418, townWindow]];
const LEFT_LAMPS = [132, 296], RIGHT_LAMPS = [132, 360];           // middles, in px. The film stills hang between them.
const PLANK = ['#7d8ca4', '#75849c', '#8695ad', '#6e7d95', '#4f5d74', '#66758c'];
const RUGS = [[12, 12.5, 8, 7, ['#54709a', '#b4c4d8', '#3c5074', '#6484b0']]];
const PUDDLES = [[6.5, 11.5, 26], [22.6, 11.4, 22], [10, 22.5, 30], [20.8, 19.6, 20]];       // x, y in tiles, size in px
const LEAK = [22.6, 13];                         // where the roof drips into the bucket
const DROPS = 16;                                // on each window

function paintRoom(g) {
  R(g, night, 0, 0, CW, CH);
  floor(g, PLANK);
  for (const rug of RUGS) mat(g, ...rug);
  for (const [left, u] of WINDOWS) {             // soft grey daylight on the floor
    const a = u / 16, b = a + 3.7, p = (along, out) => left ? iso(out, along) : iso(along, out);
    for (const long of [4, 6, 8]) { g.globalAlpha = .08; poly(g, [p(a, 0), p(b, 0), p(b + long * .16, long), p(a + long * .16, long)], '#e4f0ff'); }
  }
  g.globalAlpha = 1;
  for (const [x, y, r] of PUDDLES) {
    pool(g, '#566783', x, y, r); pool(g, '#7c96b8', x, y - .1, r - 2);
    const [a, b] = iso(x, y); R(g, '#c0d4ea', a - (r >> 1), b - (r >> 2), r >> 1); R(g, '#9db6d2', a - (r >> 2), b - (r >> 2) + 2, r >> 1); R(g, '#9db6d2', a, b + (r >> 3), r >> 2);
  }
  const upper = ['#465268', '#56637c', '#364155'];
  onRight(g, tallWall(W, wallpaper(['#93a8c4', '#889dba', '#7a8fad'], 5), upper), 0, 0);
  onLeft(g, flip(tallWall(D, wallpaper(['#a5b7cf', '#99acc6', '#889cb9'], 9), upper)), 0, 0);
  R(g, '#4a576b', OX - 1, OY - WALL, 2, WALL);
  const lamp = wallLamp('#ffe9b4', '#e2b766', '#3a4557');
  for (const [left, u, view] of WINDOWS) (left ? onLeft : onRight)(g, view, u, SILL);
  for (const u of RIGHT_LAMPS) onRight(g, lamp, u - 6, 42);
  for (const u of LEFT_LAMPS) onLeft(g, lamp, u - 6, 42);
  g.globalAlpha = .2; poly(g, [iso(0, 0), iso(W, 0), iso(W, .35), iso(.35, .35), iso(.35, D), iso(0, D)], '#141a28'); g.globalAlpha = 1;
}

const bucket = outline(art(18, 16, g => {
  for (let y = 0; y < 11; y++) { const n = 7 - (y >> 2); R(g, '#8b98a8', 9 - n, 3 + y, n * 2); R(g, '#c3ceda', 9 - n + 1, 3 + y, 2); R(g, '#66727f', 9 + n - 3, 3 + y, 3); }
  R(g, '#c3ceda', 2, 2, 14, 1); R(g, '#4f6a8c', 3, 3, 12, 2); R(g, '#66727f', 4, 9, 10, 1);
}));

function furnish({ thing }) {
  const GREY = { t: '#8f9eb5', l: '#64748c', r: '#4e5c73' }, [dripX, dripY] = iso(...LEAK);
  thing(1.9, 20.5, 1, 1, g => {                  // one empty chair, turned to the window
    for (const [x, y] of [[1.9, 20.5], [2.75, 20.5], [1.9, 21.35], [2.75, 21.35]]) box(g, x, y, 0, .15, .15, 9, GREY);
    box(g, 1.9, 20.5, 9, 1, 1, 3, GREY);
    box(g, 2.75, 20.5, 12, .15, .15, 16, GREY); for (const z of [16, 23]) box(g, 2.77, 20.65, z, .1, .7, 4, GREY); box(g, 2.75, 21.35, 12, .15, .15, 16, GREY);       // an open back
  });
  thing(LEAK[0] - .4, LEAK[1] - .4, .8, .8, g => put(g, bucket, LEAK[0], LEAK[1] + .3), { raw: 1, anim(g, t) {
    if (calm) return;
    const k = t % 2.4 / 2.4;
    if (k < .5) R(g, '#e6f2ff', dripX, dripY - 10 - Math.round((1 - (k * 2) ** 2) * 130), 1, 4);
    else if (k < .62) { const n = Math.round((k - .5) * 40); R(g, '#e6f2ff', dripX - 2 - n, dripY - 14 - n); R(g, '#e6f2ff', dripX + 2 + n, dripY - 14 - n); }
  } });
  thing(18.4, 30.6, .5, .5, g => put(g, umbrellas, 18.65, 30.95), { raw: 1 });
  frontWalls(thing, GAP, { wall: { t: '#7888a0', l: '#3d4a60', r: '#323e52' }, post: { t: '#8a9ab2', l: '#5e6d85', r: '#4a576b' }, cap: { t: '#c4d6ea', l: '#8fa4be', r: '#6c819c' } });
}

// Rain running down the glass. Everything that never changes about a drop is worked out here, once.
function createRain() {
  const drops = WINDOWS.flatMap(([left, u, view], n) => Array.from({ length: DROPS }, (_, i) => {
    const x = GLASS.x + Math.floor(hash(i, n) * GLASS.w), long = 2 + Math.floor(hash(i, n + 9) * 4), [sx, top] = onWall(left, view, u, SILL, x, GLASS.y);
    return { x, sx, top, long, start: hash(i, n + 5) * GLASS.h, speed: 14 + hash(i, n + 7) * 26, color: i % 3 ? '#c4d6ec' : '#f0f7ff' };
  })).filter(({ x }) => x < 29 || x > 30);       // not over the middle bar
  let fallen = 0;                                // seconds of rain so far; they pass faster in a storm
  return {
    reset() { fallen = 0; },
    update(dt, storm) { if (!calm) fallen += dt * (1 + storm * 2); },
    paint(g) { for (const d of drops) R(g, d.color, d.sx, d.top + Math.floor((d.start + fallen * d.speed) % (GLASS.h - d.long)), 1, d.long); }
  };
}

// Painted the first time she walks in, so the lobby still loads quickly.
export function createRainyRoom() {
  useRoomSize(...SIZE);
  const bg = art(CW, CH, paintRoom), furnisher = createFurnisher(bg, '#1c2638'), rain = createRain(), stills = hangSadStills();
  furnish(furnisher);
  const music = harpsichord(), beach = seaside(), stool = bench(), scenes = [stool, music, easel(), fireflies(), beach, harbour(), maze(), hole()];
  for (const s of scenes) s.build(bg.getContext('2d'), furnisher.thing);
  const first = (what, sx, sy) => { for (const s of scenes) { const r = s[what]?.(sx, sy); if (r) return r; } return null; };
  const lampLight = glow(44, '#ffd28a', .05), windowLight = glow(60, '#bcd6ff', .035);
  const lamps = [...RIGHT_LAMPS.map(u => [OX + u, OY + (u >> 1) - 58]), ...LEFT_LAMPS.map(u => [OX - u, OY + (u >> 1) - 58])];
  const panes = WINDOWS.map(([left, u, view]) => onWall(left, view, u, SILL, 30, 30));

  return sideRoom('Rainy', SIZE, {
    bg, things: furnisher.things, obstacles: [...obstaclesOf(furnisher.things), ...stool.obstacles], rugs: RUGS,
    hello: 'The Rainy room. It has been raining all day.',
    facts: scenes.flatMap(s => s.facts || []),
    reset() { rain.reset(); for (const s of scenes) s.reset(); },
    update(dt, me, t) {
      let moved;                                 // set when she sits down
      for (const s of scenes) moved = s.update(dt, me, t) || moved;
      rain.update(dt, music.storm());
      return moved;
    },
    look: stool.look,
    under: zoom => [stills.under(zoom), beach.under(zoom)],
    hover: (sx, sy) => first('hover', sx, sy) || stills.at(sx, sy),
    click: (sx, sy) => first('click', sx, sy) || false,

    paintWalls(g, near, t) {
      stills.draw(g); rain.paint(g);
      for (const s of scenes) s.paint?.(g, t);
      if (calm) return;
      PUDDLES.forEach(([x, y, r], i) => {
        for (let j = 0; j < 2; j++) {
          const time = t * .7 + i * .37 + j * .5, k = time % 1, n = Math.floor(time);
          g.globalAlpha = 1 - k; ripple(g, '#e0edfb', x + (hash(n, i + j) - .5) * r / 40, y + (hash(n, i + j + 9) - .5) * r / 40, 1 + Math.round(k * r * .35));
        }
      });
      g.globalAlpha = 1;
    },

    lights(g, t) {
      for (const [x, y] of lamps) g.drawImage(lampLight, x - 44, y - 44);
      for (const [x, y] of panes) g.drawImage(windowLight, x - 60, y - 60);
      for (const s of scenes) s.lights?.(g, t);
    },

    air(g, t) {                                  // more drops finding their way through the roof
      for (let i = 0; i < 6; i++) {
        const time = t * .45 + hash(i, 3), k = time % 1, n = Math.floor(time);
        if (k >= .5) continue;
        const [x, y] = iso(3 + hash(n, i) * 26, 3 + hash(n, i + 5) * 26);
        if (k < .35) { g.globalAlpha = .7; R(g, '#e6f2ff', x, y - Math.round((1 - (k / .35) ** 2) * 140), 1, 3); }
        else { g.globalAlpha = 1 - (k - .35) / .15; const w = Math.round((k - .35) * 30); R(g, '#e6f2ff', x - w, y - 1); R(g, '#e6f2ff', x + w, y - 1); }
      }
      g.globalAlpha = 1;
      for (const s of scenes) s.air?.(g, t);
    },

    mood(g, me, view) { R(g, 'rgba(40,62,110,.08)', view.left - 2, view.top - 2, view.w + 4, view.h + 4); }   // only a hint of blue
  });
}
