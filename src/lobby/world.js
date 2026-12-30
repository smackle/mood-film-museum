// The room itself: floor, rugs and walls, painted once.
import { W, D, WALL, OX, OY, CW, CH, iso, hash } from '../core/iso.js';
import { art, R, poly, onRight, onLeft, flip } from '../core/pixels.js';
import { night, floor, mat, tallWall } from '../core/shell.js';
import { shiningCarpet } from './carpet.js';
import { wall, sign, sconce, posters, spot, clock, catPic, windowArt, skyWindow } from './wall-art.js';

const PLANK = ['#a4673c', '#9a5e36', '#ac7044', '#925730', '#744126', '#87502d'];
const plaster = (base, seed) => w => wall(w, base, seed);
// x, y, width, depth in tiles, then colours: main, trim, edge, pattern
export const RUGS = [
  [5.2, 3.6, 6.8, 5.6, ['#c4551f']],             // the Shining carpet; this colour is only for the map
  [13.9, 3.2, 2.6, 2.6, ['#a92f35', '#e0a94f', '#6b1c28', '#a92f35']],
  [1.8, 10, 4.6, 3.2, ['#2f5a5c', '#d8c096', '#1f3d42', '#41777a']],
  [8, 15.4, 2.6, 1.6, ['#6f7a45', '#d8c096', '#4a5533', '#879457']]
];
export const WINDOWS = { right: [200, 40], left: [224, 34] };   // along the wall and up, in px
export const POSTERS_AT = [66, 97, 128].map(u => ({ u, z: 34 }));  // behind the sofa
export const bg = art(CW, CH, g => {
  R(g, night, 0, 0, CW, CH);
  floor(g, PLANK);
  const [center, ...rest] = RUGS;
  shiningCarpet(g, ...center);
  for (const rug of rest) mat(g, ...rug);
  // daylight falling through the poster-wall window
  g.globalAlpha = .13; poly(g, [iso(0, 14.1), iso(0, 16), iso(4.6, 16.9), iso(4.6, 15)], '#fff0c0'); g.globalAlpha = 1;
  // spilled popcorn by the cart
  for (let i = 0; i < 16; i++) { const [a, b] = iso(4.4 + hash(i, 4) * 2.4, 15.5 + hash(i, 5) * 1); R(g, '#8a5a35', a, b + 1, 2); R(g, i % 3 ? '#fff0b8' : '#f3c65f', a, b, 2); }
  // a loose end of yarn, and a strip of film that got away from the desk
  for (let i = 0; i < 34; i++) { const [a, b] = iso(2.9 + i * .035, 8.3 + Math.sin(i / 4) * .25); R(g, '#ec7f98', a, b); }
  for (let i = 0; i < 40; i++) { const [a, b] = iso(10.2 + i * .05, 14.9 + Math.sin(i / 7) * .3); R(g, '#2e2023', a, b, 2, 4); if (i % 3 === 0) R(g, '#d8c096', a, b + 1, 1, 2); }
  onRight(g, tallWall(W, plaster(['#ddb98a', '#cfa676', '#b98d60'], 5)), 0, 0);
  onLeft(g, flip(tallWall(D, plaster(['#ecd0a0', '#dfbd8b', '#c89f6f'], 9))), 0, 0);
  R(g, '#7a4329', OX - 1, OY - WALL, 2, WALL);
  onRight(g, sign, 32, 76);
  for (const u of [17, 68, 122, 175]) onRight(g, sconce, u + 1, 34);
  onRight(g, skyWindow, ...WINDOWS.right); onRight(g, clock, 183, 56);
  onLeft(g, catPic, 4, 68);
  POSTERS_AT.forEach(({ u, z }, i) => { onLeft(g, posters[i], u, z); onLeft(g, spot, u + 8, 80); });
  [[168, 66], [186, 60], [204, 66]].forEach(([u, z]) => onLeft(g, catPic, u, z));
  onLeft(g, windowArt, ...WINDOWS.left);
  g.globalAlpha = .28; poly(g, [iso(0, 0), iso(W, 0), iso(W, .35), iso(.35, .35), iso(.35, D), iso(0, D)], '#2a1218'); g.globalAlpha = 1;
});
