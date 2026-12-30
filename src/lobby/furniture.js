// Where everything stands. Each thing has a floor footprint: x, y, width, depth in tiles.
import { W, D, CW, CH, calm, iso, unIso } from '../core/iso.js';
import { art, R, disc, poly, slant, box, outline, sprite, put } from '../core/pixels.js';
import { WOOD, DARK } from './wall-art.js';
import { shelf, stone, hearth, FIRE, plant, lampTable, gramophone, projector, mantelReel, flowers, yarn, trophy, post, pile, tvFace, tvScreen, antenna, popcorn, tripod, clapper, cans, mug, bowl, posterBin, umbrellas } from './furniture-art.js';
import { SIT, LOAF, black, orange, grey, white, husky } from './characters.js';
import { bg } from './world.js';

function crop(c) {                               // keep only the painted part of a room-sized layer
  const d = new Uint32Array(c.getContext('2d').getImageData(0, 0, CW, CH).data.buffer);
  let x1 = CW, y1 = CH, x2 = 0, y2 = 0;
  for (let y = 0, i = 0; y < CH; y++) for (let x = 0; x < CW; x++, i++) if (d[i]) { if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; if (y > y2) y2 = y; }
  return { img: art(x2 - x1 + 1, y2 - y1 + 1, g => g.drawImage(c, -x1, -y1)), cx: x1, cy: y1 };
}
const TV = tvScreen.map(a => slant(a, -1)), FLAMES = FIRE.map(a => slant(a, 1));
export const things = [];
function thing(x, y, w, d, fn, o = {}) {
  const c = art(CW, CH, fn); if (!o.raw) outline(c);
  if (!o.noShadow) { const b = bg.getContext('2d'); b.globalAlpha = .3; poly(b, [iso(x - .1, y), iso(x + w, y), iso(x + w, y + d + .3), iso(x - .1, y + d + .3)], '#2a1218'); b.globalAlpha = 1; }
  things.push({ x, y, x2: x + w, y2: y + d, ...crop(c), solid: !o.soft, anim: o.anim });
}
const potted = (x, y, s, seed, pot) => thing(x - .35, y - .35, .7, .7, g => put(g, plant(s, seed, pot), x, y + .1), { raw: 1 });

thing(.2, .2, 1.1, 1.1, g => {                   // cat tree
  const c = { t: '#d8b27c', l: '#b98a4f', r: '#96693a' }, q = { t: '#f0dfc0', l: '#c9ab80', r: '#a88860' };
  box(g, .2, .2, 0, 1.1, 1.1, 3, q); box(g, .55, .55, 3, .35, .35, 13, c); box(g, .2, .2, 16, 1.1, 1.1, 3, q);
  box(g, .3, .3, 19, .9, .9, 16, { ...c, al: art(14, 16, g => { disc(g, '#4a2519', 7, 8, 4); R(g, '#ffd84f', 5, 8); R(g, '#ffd84f', 8, 8); }) });
  box(g, .2, .2, 35, 1.1, 1.1, 3, q); put(g, sprite(LOAF, black), .95, .75, 38);
});
thing(0, 2, .9, 2.1, g => {
  box(g, 0, 2, 0, .9, 2.1, 68, { ...DARK, ar: shelf(34, 68, 2) });
  put(g, plant(7, 4), .45, 2.45, 68); put(g, gramophone, .45, 3.4, 68);
});
const PLAID = (sx, sy) => { const [x, y] = unIso(sx, sy), a = (y * 16 | 0) % 12 < 2, b = (x * 16 | 0) % 12 < 2; return a && b ? '#a9b26a' : a || b ? '#5e7340' : '#7a8a4a'; };
const GREEN = { t: '#94a05a', l: '#66753d', r: '#56653a' };
thing(.25, 4.4, 1.85, 3.6, g => {                // sofa
  box(g, .25, 4.4, 2, .6, 3.6, 27, { ...GREEN, r: '#7f8d4c' }); box(g, .25, 4.4, 2, 1.8, .45, 17, GREEN);
  box(g, .7, 4.85, 2, 1.4, 2.7, 11, { ...GREEN, t: PLAID, ar: art(42, 11, g => { R(g, '#66753d', 0, 0, 42, 11); R(g, '#7f8d4c', 0, 0, 42, 1); R(g, '#4a5533', 21, 0, 1, 8); R(g, '#5f321f', 0, 9, 42, 2); }) });
  poly(g, [iso(.85, 4.95, 27), iso(.85, 5.75, 27), iso(1.15, 5.75, 13), iso(1.15, 4.95, 13)], '#d98a3d');
  put(g, sprite(LOAF, white), 1.4, 6.5, 13); box(g, .25, 7.55, 2, 1.8, .45, 17, GREEN);
});
thing(1.5, 8.5, .8, .8, g => put(g, lampTable, 1.9, 9.1), { raw: 1 });
thing(2.25, 7.6, .6, .5, g => put(g, yarn, 2.5, 8), { raw: 1 });
potted(.6, 9.6, 14, 1, ['#b8cbe0', '#7e96b8', '#e9f1f6']);
thing(3.2, 5.4, 1.3, 2.3, g => {                 // coffee table
  for (const [x, y] of [[3.25, 5.45], [4.3, 5.45], [3.25, 7.5], [4.3, 7.5]]) box(g, x, y, 0, .16, .16, 11, DARK);
  box(g, 3.2, 5.4, 11, 1.3, 2.3, 4, WOOD); pile(g, 3.5, 6.9, 15, 1); pile(g, 3.6, 5.6, 15, 3, 2); put(g, plant(6, 6), 3.8, 6.55, 15); put(g, mug, 4.25, 7.4, 15);
}, { anim: (g, t) => {                           // steam from the mug
  const [x, y] = iso(4.25, 7.4, 26);
  if (!calm) for (let i = 0; i < 3; i++) { const k = (t * .5 + i / 3) % 1; g.globalAlpha = .55 * (1 - k); R(g, '#fff4e0', x + Math.round(Math.sin(k * 6 + i) * 1.5), y - Math.round(k * 11), 1, 2); }
  g.globalAlpha = 1;
} });
thing(3.3, 3.9, .7, .7, g => put(g, husky, 3.65, 4.4), { raw: 1 });

thing(1.55, 1.35, .5, .4, g => put(g, bowl, 1.8, 1.6), { raw: 1, soft: 1 });
thing(4.3, .15, .5, .5, g => put(g, posterBin, 4.55, .5), { raw: 1 });

// TV corner
thing(.2, 10.6, 1.2, 2, g => {
  for (const [x, y] of [[.25, 10.65], [1.2, 10.65], [.25, 12.4], [1.2, 12.4]]) box(g, x, y, 0, .16, .16, 10, DARK);
  box(g, .2, 10.6, 10, 1.2, 2, 3, DARK); put(g, antenna, .6, 11.2, 34); box(g, .2, 10.6, 13, 1.2, 2, 22, { ...WOOD, ar: tvFace });
  put(g, sprite(SIT, grey), .8, 12.1, 35);
}, { anim: (g, t) => { const [a, b] = iso(1.4, 12.6, 13); const s = TV[calm ? 0 : Math.floor(t * 4) % 3]; g.drawImage(s, a + 4, b - 6 - s.height); } });
thing(4.5, 10.8, 1.6, 1.7, g => {                // armchair, seen from behind
  box(g, 4.5, 10.8, 2, 1.4, .35, 15, GREEN); box(g, 4.5, 11.15, 2, 1.2, 1, 10, { ...GREEN, t: PLAID });
  box(g, 4.5, 12.15, 2, 1.4, .35, 15, GREEN); box(g, 5.65, 10.8, 2, .45, 1.7, 26, { ...GREEN, r: '#66753d' });
});
thing(0, 13.4, 1.2, 2.4, g => {                  // window bench
  box(g, 0, 13.4, 0, 1.2, 2.4, 10, { ...WOOD, ar: art(38, 10, g => { R(g, '#6b3923', 0, 0, 38, 10); for (const x of [2, 20]) { R(g, '#4a2519', x, 2, 16, 7); R(g, '#8a4c2c', x + 1, 3, 14, 5); } }) });
  box(g, 0, 13.4, 10, 1.2, 2.4, 4, { ...GREEN, t: PLAID }); put(g, sprite(LOAF, orange), .7, 14.8, 14);
});
potted(.7, 16.4, 13, 8);

// fireplace wall
thing(11.7, 0, 3.4, 1.1, g => {
  box(g, 11.7, 0, 0, 3.4, 1.1, 34, { t: '#a89c9a', l: '#7c7277', r: '#5b5258', al: hearth, ar: stone(18, 34, 8) });
  box(g, 11.55, 0, 34, 3.7, 1.25, 4, { t: '#b8aba6', l: '#94888a', r: '#6e6468' }); put(g, mantelReel, 12.2, .8, 38); put(g, flowers, 14.6, .8, 38);
}, { anim: (g, t) => { const p = iso(11.7, 1.1); g.drawImage(FLAMES[calm ? 0 : Math.floor(t * 8) % 4], p[0] + 16, p[1] + 7 - FIRE[0].height); } });
thing(15.3, 0, 1.6, .9, g => {
  box(g, 15.3, 0, 0, 1.6, .9, 68, { ...DARK, al: shelf(26, 68, 6) }); pile(g, 16, .2, 68, 2, 3); put(g, plant(8, 9), 15.7, .6, 68);
});
thing(10.6, 2.1, .6, .6, g => put(g, sprite(SIT, orange), 10.9, 2.6), { raw: 1 });

// glass display cases
const display = (x, y, item) => thing(x, y, 1, 1, g => {
  box(g, x - .1, y - .1, 0, 1.2, 1.2, 4, WOOD); box(g, x, y, 4, 1, 1, 12, WOOD); put(g, item, x + .5, y + .65, 16);
  const [a, b] = iso(x + .05, y + .95, 44), [c, d] = iso(x + .95, y + .95, 44), [e, f] = iso(x + .95, y + .05, 44);
  g.globalAlpha = .2; poly(g, [[a, b], iso(x + .05, y + .05, 44), [e, f], [e, f + 28], [c, d + 28], [a, b + 28]], '#cfeef5'); g.globalAlpha = 1;
  for (const [p, q] of [[a, b], [c, d], [e, f]]) R(g, '#a9c9d2', p, q, 1, 28);
  for (let i = 0; i < 14; i++) { R(g, '#e6f7fa', a + i, b + (i >> 1)); R(g, '#e6f7fa', c + i, d - (i >> 1)); }
  for (let i = 0; i < 6; i++) R(g, '#f3fcff', a + 3 + i, b + 12 - i);
});
display(14.7, 4, trophy); display(7, 11, clapper); display(10.4, 11, cans);
const rope = (x, y) => thing(x - .08, y - .08, .16, .16, g => put(g, post, x, y), { raw: 1, noShadow: 1 });
rope(14.1, 5.6); rope(16.3, 5.6); rope(16.3, 3.4);
const swag = (x, y, w, d, dir) => thing(x, y, w, d, g => { const [a, b] = dir > 0 ? iso(x, y + .04, 10) : iso(x + .04, y + d, 10);
  for (let i = 0; i < 32; i++) R(g, i % 4 < 2 ? '#c23a42' : '#8f2430', a + i, b + dir * (i >> 1) + Math.round(Math.sin(Math.PI * i / 32) * 4), 1, 2); }, { noShadow: 1 });
swag(14.2, 5.56, 2, .08, 1); swag(16.26, 3.5, .08, 2, -1);
potted(16.3, 7.4, 14, 5);
thing(14.9, 9.5, .9, .8, g => put(g, tripod, 15.35, 10.1), { raw: 1 });

// projector desk
thing(12.3, 12.6, 3.7, 1.4, g => {
  box(g, 12.3, 12.6, 0, 3.7, 1.4, 20, { ...WOOD, al: art(60, 20, g => {
    R(g, '#7d4428', 0, 0, 60, 20); R(g, '#321a17', 21, 2, 18, 18);
    for (const x of [3, 42]) { R(g, '#5f321f', x, 3, 15, 14); R(g, '#8a4c2c', x + 1, 4, 13, 5); R(g, '#8a4c2c', x + 1, 11, 13, 5); R(g, '#e0a94f', x + 7, 6, 2, 1); R(g, '#e0a94f', x + 7, 13, 2, 1); } }) });
  box(g, 12.2, 12.5, 20, 3.9, 1.6, 3, { t: '#b8713f', l: '#935533', r: '#6b3923' });
  pile(g, 12.5, 13.2, 23, 0, 4); put(g, projector, 14, 13.5, 23); put(g, flowers, 15.5, 13.3, 23);
});
thing(13.8, 14.5, .55, .5, g => { for (const [x, y] of [[13.82, 14.52], [14.2, 14.85], [13.82, 14.85]]) box(g, x, y, 0, .12, .12, 8, DARK); box(g, 13.8, 14.5, 8, .55, .5, 4, { t: '#c0503f', l: '#8f2f2b', r: '#6b2023' }); });
thing(4.6, 14.7, 1.3, 1, g => put(g, popcorn, 5.25, 15.4), { raw: 1 });
potted(7.3, 16.3, 13, 2); potted(11.3, 16.3, 13, 7); potted(16.3, 16.3, 13, 3);

thing(12.1, 16.2, .5, .5, g => put(g, umbrellas, 12.35, 16.55), { raw: 1 });
thing(16.1, 12, .7, .6, g => put(g, cans, 16.45, 12.4), { raw: 1 });

// low front walls, cut away so the room stays visible, with a gap for the entrance
const LOW = { t: '#b8713f', l: '#4a2c25', r: '#3c231f' }, edge = { noShadow: 1 };
thing(0, D, 7.7, .35, g => box(g, 0, D, 0, 7.7, .35, 10, LOW), edge);
thing(10.9, D, W - 10.9, .35, g => box(g, 10.9, D, 0, W - 10.9, .35, 10, LOW), edge);
thing(W, 0, .35, D + .35, g => box(g, W, 0, 0, .35, D + .35, 10, LOW), edge);
for (const x of [7.6, 10.7]) thing(x, D - .05, .4, .45, g => { box(g, x, D - .05, 0, .4, .45, 20, WOOD); box(g, x - .05, D - .1, 20, .5, .55, 3, { t: '#f3c65f', l: '#c98b3c', r: '#8f5c2c' }); }, edge);
