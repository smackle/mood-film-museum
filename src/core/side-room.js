// What the rooms behind the lobby doors have in common: front walls, the way back, and helpers for wall effects.
import { W, D, OX, OY, iso } from './iso.js';
import { art, R, box, disc } from './pixels.js';

// Low front walls, cut away so the room stays visible, with a gap and two posts for the way out.
// c: { wall, post, cap }, each with top, left and right colours
export function frontWalls(thing, gap, c) {
  const edge = { noShadow: 1 };
  thing(0, D, gap[0], .35, g => box(g, 0, D, 0, gap[0], .35, 10, c.wall), edge);
  thing(gap[1], D, W - gap[1], .35, g => box(g, gap[1], D, 0, W - gap[1], .35, 10, c.wall), edge);
  thing(W, 0, .35, D + .35, g => box(g, W, 0, 0, .35, D + .35, 10, c.wall), edge);
  for (const x of [gap[0] - .1, gap[1] - .2]) thing(x, D - .05, .4, .45, g => {
    box(g, x, D - .05, 0, .4, .45, 20, c.post); box(g, x - .05, D - .1, 20, .5, .55, 3, c.cap);
  }, edge);
}

// A room for the game loop. Pass what makes it special; everything else has a quiet default.
export const sideRoom = (name, size, o) => ({
  size, label: `The ${name} room. Move with the arrow keys or W A S D, or tap the floor.`,
  arrive: { lobby: [size[0] / 2, size[1] - 2.4, 'back'] },
  pets: [], update() {}, names: () => [], facts: [], hover: () => null, pick: () => null,
  paintWalls() {}, lights() {}, air() {},
  doors: [{
    to: 'lobby', say: 'Press E to go back to the lobby.', mark: [size[0] / 2, size[1], '#ffd071'],
    near: p => Math.abs(p.x - size[0] / 2) < 3 && p.y > size[1] - 2
  }],
  ...o
});

// Where pixel (x, y) of a flat picture lands once onRight or onLeft has hung it at u, z
export const onWall = (left, a, u, z, x, y) => left
  ? [OX - u - a.width + x, OY + ((u + a.width) >> 1) - (x >> 1) - z - a.height + y]
  : [OX + u + x, OY + (u >> 1) + (x >> 1) - z - a.height + y];

export function pool(g, c, x, y, r) {            // a flat round patch on the floor at tile x, y; r in px
  const [sx, sy] = iso(x, y), h = r / 2;
  for (let i = -Math.floor(h); i <= h; i++) { const n = Math.round(r * Math.sqrt(1 - (i / (h + .5)) ** 2)); R(g, c, sx - n, sy + i, n * 2); }
}
export function ripple(g, c, x, y, r) {          // its outline
  const [sx, sy] = iso(x, y);
  for (let i = 0, n = Math.max(8, r * 4); i < n; i++) R(g, c, sx + Math.round(Math.cos(i / n * 6.283) * r), sy + Math.round(Math.sin(i / n * 6.283) * r / 2));
}

export const wallLamp = (light, shade, metal) => art(11, 22, g => {   // a glass globe on a bracket
  disc(g, shade, 5, 6, 5); disc(g, light, 5, 5, 4); R(g, '#fff', 3, 3, 2, 2);
  R(g, metal, 2, 11, 7, 2); R(g, metal, 5, 13, 1, 6); R(g, metal, 3, 18, 5, 3);
});
