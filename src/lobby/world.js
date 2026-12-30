// The room itself: floor, rugs and walls, painted once.
import { W, D, WALL, EXT, UP, OX, OY, CW, CH, iso, unIso, hash } from '../core/iso.js';
import { art, R, poly, onRight, onLeft, flip } from '../core/pixels.js';
import { wall, sign, sconce, posters, spot, clock, catPic, windowArt } from './wall-art.js';

// Past the lit lobby, the floor and walls carry on in shadow, so there is never an empty void.
export const NIGHT = [28, 21, 27], night = `rgb(${NIGHT})`;
const dim = (hex, t) => `rgb(${NIGHT.map((n, i) => Math.round(parseInt(hex.substr(1 + i * 2, 2), 16) * (1 - t) + n * t))})`;
const PLANK = ['#a4673c', '#9a5e36', '#ac7044', '#925730'];
const tallWall = (len, base, seed) => art((len + EXT) * 16, WALL + UP, (g, w, h) => {
  R(g, '#5a3a2e', 0, 0, w, UP);
  for (let x = 0; x < w; x += 48) { R(g, '#6e4835', x, 0, 6, UP); R(g, '#452b25', x + 6, 0, 2, UP); }
  R(g, '#6e4835', 0, UP - 46, w, 5); R(g, '#452b25', 0, UP - 41, w, 2);
  for (let y = 0; y < UP; y += 10) { g.globalAlpha = Math.min(1, .35 + (UP - y) / 130); R(g, night, 0, UP - ((UP - y) | 0), w, 10); }
  g.globalAlpha = 1; g.drawImage(wall(w, base, seed), 0, UP);
  const a = len * 16; for (let u = a; u < w; u += 8) { g.globalAlpha = Math.min(1, .6 + (u - a) / 260); R(g, night, u, 0, 8, h); }
  g.globalAlpha = 1;
});
export const bg = art(CW, CH, g => {
  R(g, night, 0, 0, CW, CH);
  poly(g, [iso(0, 0), iso(W + EXT, 0), iso(W + EXT, D + EXT), iso(0, D + EXT)], (sx, sy) => {
    const k = 2 * (sy - OY) - (sx - OX), row = Math.floor(k / 16), [x, y] = unIso(sx, sy);
    const off = hash(row, 7) * 4, seg = Math.floor((x + off) / 4);
    let c = PLANK[Math.floor(hash(seg, row) * 4)];
    if (((k % 16) + 16) % 16 < 2 || (x + off) % 4 < .07) c = '#744126';
    else if (hash(Math.floor(x * 2.5), k) > .93) c = '#87502d';
    const out = Math.max(x - W, y - D);
    return out <= 0 ? c : dim(c, Math.min(1, .62 + Math.floor(out * 1.5) * .035));
  });
  const mat = (x, y, w, d, c) => poly(g, [iso(x, y), iso(x + w, y), iso(x + w, y + d), iso(x, y + d)], (sx, sy) => {
    const [a, b] = unIso(sx + .5, sy + .5), e = Math.min(a - x, x + w - a, b - y, y + d - b);
    if (e < .12) return c[2]; if (e < .3) return c[1]; if (e < .42) return c[2]; if (e < .56) return c[0]; if (e < .64) return c[1];
    const p = Math.abs(((a * 2) % 2) - 1) + Math.abs(((b * 2) % 2) - 1);
    return p < .3 ? c[1] : p > .85 && p < 1.05 ? c[3] : c[0];
  });
  mat(5.2, 3.6, 6.8, 5.6, ['#94282f', '#d59a55', '#681b27', '#b5443c']);
  mat(13.9, 3.2, 2.6, 2.6, ['#a92f35', '#e0a94f', '#6b1c28', '#a92f35']);
  mat(1.8, 10, 4.6, 3.2, ['#2f5a5c', '#d8c096', '#1f3d42', '#41777a']);
  mat(8, 15.4, 2.6, 1.6, ['#6f7a45', '#d8c096', '#4a5533', '#879457']);
  // rug fringe
  for (let i = 0; i < 90; i += 3) { const [a, b] = iso(5.2 + (i / 16), 9.2); if (i < 6.8 * 16) R(g, '#d8c096', a, b, 1, 3); }
  // daylight falling through the poster-wall window
  g.globalAlpha = .13; poly(g, [iso(0, 14.1), iso(0, 16), iso(4.6, 16.9), iso(4.6, 15)], '#fff0c0'); g.globalAlpha = 1;
  // spilled popcorn by the cart
  for (let i = 0; i < 16; i++) { const [a, b] = iso(4.4 + hash(i, 4) * 2.4, 15.5 + hash(i, 5) * 1); R(g, '#8a5a35', a, b + 1, 2); R(g, i % 3 ? '#fff0b8' : '#f3c65f', a, b, 2); }
  // a loose end of yarn, and a strip of film that got away from the desk
  for (let i = 0; i < 34; i++) { const [a, b] = iso(2.9 + i * .035, 8.3 + Math.sin(i / 4) * .25); R(g, '#ec7f98', a, b); }
  for (let i = 0; i < 40; i++) { const [a, b] = iso(10.2 + i * .05, 14.9 + Math.sin(i / 7) * .3); R(g, '#2e2023', a, b, 2, 4); if (i % 3 === 0) R(g, '#d8c096', a, b + 1, 1, 2); }
  onRight(g, tallWall(W, ['#ddb98a', '#cfa676', '#b98d60'], 5), 0, 0);
  onLeft(g, flip(tallWall(D, ['#ecd0a0', '#dfbd8b', '#c89f6f'], 9)), 0, 0);
  R(g, '#7a4329', OX - 1, OY - WALL, 2, WALL);
  onRight(g, sign, 32, 76);
  for (const u of [17, 68, 122, 175]) onRight(g, sconce, u + 1, 34);
  onRight(g, windowArt, 200, 40); onRight(g, clock, 183, 56);
  onLeft(g, catPic, 4, 68);
  posters.forEach((p, i) => { onLeft(g, p, 66 + i * 31, 34); onLeft(g, spot, 74 + i * 31, 80); });
  [[168, 66], [186, 60], [204, 66]].forEach(([u, z]) => onLeft(g, catPic, u, z));
  onLeft(g, windowArt, 224, 34);
  g.globalAlpha = .28; poly(g, [iso(0, 0), iso(W, 0), iso(W, .35), iso(.35, .35), iso(.35, D), iso(0, D)], '#2a1218'); g.globalAlpha = 1;
});
