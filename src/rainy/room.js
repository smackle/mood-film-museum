// The Rainy room: quiet and sad, with rain on every window and a roof that leaks.
// Only the base for now: shell, windows, puddles, lamps and a few props.
import { W, D, WALL, OX, OY, CW, CH, calm, iso, hash, useRoomSize } from '../core/iso.js';
import { art, R, poly, box, put, outline, flip, onRight, onLeft } from '../core/pixels.js';
import { night, floor, mat, tallWall } from '../core/shell.js';
import { createFurnisher, obstaclesOf } from '../core/furnish.js';
import { sideRoom, frontWalls, onWall, pool, ripple, wallLamp } from '../core/side-room.js';
import { umbrellas } from '../lobby/furniture-art.js';
import { glow } from '../lobby/light.js';
import { wallpaper, rainWindow, GLASS } from './wall-art.js';

const SIZE = [24, 24], GAP = [10.4, 13.6];
// Middles of the windows along each wall, in px. The spaces between them are free for posters.
const LEFT_WINDOWS = [64, 192, 320], RIGHT_WINDOWS = [64, 320], LAMPS = [128, 256], SILL = 27;
const PLANK = ['#59657a', '#525d71', '#616e83', '#4c576a', '#363f4f', '#465164'];
const RUGS = [[8, 8.5, 8, 7, ['#44587a', '#8c9db3', '#2c3a54', '#506689']]];
const PUDDLES = [[4.5, 12.5, 26], [17.5, 6.5, 22], [19, 16.5, 30], [6, 19.5, 20]];        // x, y in tiles, size in px
const LEAK = [17.5, 10.5];                       // where the roof drips into the bucket
const WINDOWS = [...LEFT_WINDOWS.map(u => [true, u - 30]), ...RIGHT_WINDOWS.map(u => [false, u - 30])];

function paintRoom(g) {
  R(g, night, 0, 0, CW, CH);
  floor(g, PLANK);
  for (const rug of RUGS) mat(g, ...rug);
  for (const [left, u] of WINDOWS) {             // thin grey daylight on the floor
    const a = u / 16, b = a + 3.7, p = (along, out) => left ? iso(out, along) : iso(along, out);
    g.globalAlpha = .1; poly(g, [p(a, 0), p(b, 0), p(b + .8, 5), p(a + .8, 5)], '#c4d8f0'); g.globalAlpha = 1;
  }
  for (const [x, y, r] of PUDDLES) {
    pool(g, '#3c4a62', x, y, r); pool(g, '#5f7696', x, y - .1, r - 2);
    const [a, b] = iso(x, y); R(g, '#9db6d2', a - (r >> 1), b - (r >> 2), r >> 1); R(g, '#7f99b8', a - (r >> 2), b - (r >> 2) + 2, r >> 1); R(g, '#7f99b8', a, b + (r >> 3), r >> 2);
  }
  const upper = ['#333c4b', '#424d5f', '#262d3a'];
  onRight(g, tallWall(W, wallpaper(['#7487a1', '#697c96', '#5b6d87'], 5), upper), 0, 0);
  onLeft(g, flip(tallWall(D, wallpaper(['#8697af', '#7a8ba4', '#697b95'], 9), upper)), 0, 0);
  R(g, '#3a4557', OX - 1, OY - WALL, 2, WALL);
  const lamp = wallLamp('#ffe2a0', '#d9a95a', '#3a4557');
  for (const [left, u] of WINDOWS) (left ? onLeft : onRight)(g, rainWindow, u, SILL);
  for (const u of LAMPS) { onRight(g, lamp, u - 6, 42); onLeft(g, lamp, u - 6, 42); }
  g.globalAlpha = .3; poly(g, [iso(0, 0), iso(W, 0), iso(W, .35), iso(.35, .35), iso(.35, D), iso(0, D)], '#141a28'); g.globalAlpha = 1;
}

const bucket = outline(art(18, 16, g => {
  for (let y = 0; y < 11; y++) { const n = 7 - (y >> 2); R(g, '#8b98a8', 9 - n, 3 + y, n * 2); R(g, '#c3ceda', 9 - n + 1, 3 + y, 2); R(g, '#66727f', 9 + n - 3, 3 + y, 3); }
  R(g, '#c3ceda', 2, 2, 14, 1); R(g, '#4f6a8c', 3, 3, 12, 2); R(g, '#66727f', 4, 9, 10, 1);
}));

function furnish({ thing }) {
  const GREY = { t: '#6f7d92', l: '#4a576b', r: '#38435a' };
  thing(1.9, 11.5, 1, 1, g => {                  // one empty chair, turned to the window
    for (const [x, y] of [[1.9, 11.5], [2.75, 11.5], [1.9, 12.35], [2.75, 12.35]]) box(g, x, y, 0, .15, .15, 9, GREY);
    box(g, 1.9, 11.5, 9, 1, 1, 3, GREY); box(g, 2.75, 11.5, 12, .15, 1, 15, GREY);
  });
  thing(LEAK[0] - .4, LEAK[1] - .4, .8, .8, g => put(g, bucket, LEAK[0], LEAK[1] + .3), { raw: 1, anim(g, t) {
    if (calm) return;
    const k = t % 2.4 / 2.4, [x, y] = iso(LEAK[0], LEAK[1]);
    if (k < .5) R(g, '#cfe4fa', x, y - 10 - Math.round((1 - (k * 2) ** 2) * 130), 1, 4);
    else if (k < .62) { const n = Math.round((k - .5) * 40); R(g, '#cfe4fa', x - 2 - n, y - 14 - n); R(g, '#cfe4fa', x + 2 + n, y - 14 - n); }
  } });
  thing(14.4, 22.6, .5, .5, g => put(g, umbrellas, 14.65, 22.95), { raw: 1 });
  frontWalls(thing, GAP, { wall: { t: '#5d6b80', l: '#2c3546', r: '#232b3a' }, post: { t: '#6d7c91', l: '#4a576b', r: '#38435a' }, cap: { t: '#a9bcd2', l: '#7489a3', r: '#566a84' } });
}

// Painted the first time she walks in, so the lobby still loads quickly.
export function createRainyRoom() {
  useRoomSize(...SIZE);
  const bg = art(CW, CH, paintRoom), furnisher = createFurnisher(bg, '#101828');
  furnish(furnisher);
  const lampLight = glow(30, '#ffc873', .045), windowLight = glow(46, '#8fb4e8', .03);
  const lamps = LAMPS.flatMap(u => [[OX + u, OY + (u >> 1) - 58], [OX - u, OY + (u >> 1) - 58]]);
  const panes = WINDOWS.map(([left, u]) => onWall(left, rainWindow, u, SILL, 30, 30));

  return sideRoom('Rainy', SIZE, {
    bg, things: furnisher.things, obstacles: obstaclesOf(furnisher.things), rugs: RUGS,
    hello: 'The Rainy room. It has been raining all day.',

    paintWalls(g, near, t) {
      WINDOWS.forEach(([left, u], n) => {        // rain running down the glass
        for (let i = 0; i < 16; i++) {
          const x = GLASS.x + Math.floor(hash(i, n) * GLASS.w), long = 2 + Math.floor(hash(i, n + 9) * 4);
          const y = GLASS.y + Math.floor((hash(i, n + 5) * GLASS.h + t * (14 + hash(i, n + 7) * 26)) % (GLASS.h - long));
          if (x > 28 && x < 31) continue;        // behind the middle bar
          R(g, i % 3 ? '#b4c9e2' : '#e2eefb', ...onWall(left, rainWindow, u, SILL, x, y), 1, long);
        }
      });
      if (!calm) PUDDLES.forEach(([x, y, r], i) => {
        for (let j = 0; j < 2; j++) {
          const time = t * .7 + i * .37 + j * .5, k = time % 1, n = Math.floor(time);
          g.globalAlpha = 1 - k; ripple(g, '#c6dbf2', x + (hash(n, i + j) - .5) * r / 40, y + (hash(n, i + j + 9) - .5) * r / 40, 1 + Math.round(k * r * .35));
        }
        g.globalAlpha = 1;
      });
    },

    lights(g) {
      for (const [x, y] of lamps) g.drawImage(lampLight, x - 30, y - 30);
      for (const [x, y] of panes) g.drawImage(windowLight, x - 46, y - 46);
    },

    air(g, t) {                                  // more drops finding their way through the roof
      for (let i = 0; i < 5; i++) {
        const time = t * .45 + hash(i, 3), k = time % 1, n = Math.floor(time), [x, y] = iso(3 + hash(n, i) * 18, 3 + hash(n, i + 5) * 18);
        if (k < .35) { g.globalAlpha = .7; R(g, '#cfe4fa', x, y - Math.round((1 - (k / .35) ** 2) * 140), 1, 3); }
        else if (k < .5) { g.globalAlpha = 1 - (k - .35) / .15; const w = Math.round((k - .35) * 30); R(g, '#cfe4fa', x - w, y - 1); R(g, '#cfe4fa', x + w, y - 1); }
      }
    },

    mood(g, me, view) { R(g, 'rgba(22,34,66,.24)', view.left - 2, view.top - 2, view.w + 4, view.h + 4); }
  });
}
