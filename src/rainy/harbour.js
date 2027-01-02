// Manchester by the Sea: a fishing boat at center right, and three photographs on a chest beside it, turned away
// until she clicks them.
// Lee stands at the back of the boat and smokes (smoker.js). A click starts the boat's engine for a while: it rides higher, smokes, and its lamp comes up.
import { calm, iso, unIso, hash } from '../core/iso.js';
import { art, R, box, disc, poly, text, textW } from '../core/pixels.js';
import { glow } from '../lobby/light.js';
import { sound } from '../core/sound.js';
import { TUNES, knock } from './sounds.js';
import { bake, clickable, ease } from './scene.js';
import { smoker } from './smoker.js';
import { limb } from '../cold/panels.js';

const WATER = [26.4, 11, 31.9, 20], RUN = 30, HULL = 12, MIDDLE = [29.2, 15.1];
const OUTLINE = [[29.2, 12.4], [30.15, 13.9], [30.15, 17.8], [28.25, 17.8], [28.25, 13.9]];        // bow first, then clockwise
const WHITE = { t: '#f4f2ea', l: '#dfe0da', r: '#b4bcc2' }, BLUE = { t: '#5f8fb0', l: '#41708f', r: '#2f5670' }, PINE = { t: '#a9825c', l: '#7a5b40', r: '#604632' };
const PUFFS = 5, puffs = [3, 4, 5].map(r => art(r * 2 + 2, r * 2 + 2, g => disc(g, '#dfe5ea', r, r, r)));

const panes = (w, xs) => art(w, 16, (g, w, h) => {
  R(g, w > 20 ? WHITE.r : WHITE.l, 0, 0, w, h); for (const x of xs) { R(g, '#3a4557', x - 1, 3, 8, 8); R(g, '#8fb4c8', x, 4, 6, 6); R(g, '#c9e0ea', x, 4, 3, 2); } R(g, BLUE.l, 0, h - 2, w, 2);
});

// Wooden hoops and green net, with the dark showing through
const mesh = (a, b) => ((a % 8) + 8) % 8 < 2 || ((b % 8) + 8) % 8 < 2 ? '#8fcaa6' : '#3c5c50';
const netting = w => art(w, 8, (g, w, h) => {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) R(g, (x + y) % 4 === 0 || (x - y + 40) % 4 === 0 ? '#7fb896' : '#253a35', x, y);
  for (const x of [0, w >> 1, w - 2]) R(g, '#c19a6c', x, 0, 2, h); R(g, '#c19a6c', 0, h - 2, w, 2); R(g, '#e0bd8c', 0, 0, w, 1);
});

// The photographs on the chest: [hair, jumper, long hair], from the near end. They stand turned away until she asks.
const CHILDREN = [['#5a3a28', '#c9584a', false], ['#d2a258', '#5f8fb0', true], ['#7a4a30', '#e0b25a', true]], CHEST = [30.5, 8.3, 1, 2.6, 17];
const FRAME_W = 12, FRAME_H = 17;
const behind = art(FRAME_W, FRAME_H, (g, w, h) => { // backing board, four clips and the stand that props it up
  R(g, '#d9c8a6', 0, 0, w, h); R(g, '#8a6a4a', 1, 1, w - 2, h - 2); R(g, '#9c7a56', 2, 2, w - 4, 1);
  for (const [x, y] of [[2, 3], [w - 4, 3], [2, h - 4], [w - 4, h - 4]]) R(g, '#dfe5ea', x, y, 2, 1);
  for (let y = 5; y < h; y++) R(g, '#3f2e24', (w >> 1) - 1 - (y >> 3), y, 2 + (y >> 3) * 2); R(g, '#6b5038', (w >> 1) - 1, 6, 1, h - 7);
});
const portrait = ([hair, top, long]) => art(FRAME_W, FRAME_H, (g, w, h) => {
  R(g, '#f2e6c8', 0, 0, w, h); R(g, '#c9a75c', 0, h - 1, w, 1); R(g, '#a9c6d4', 2, 2, w - 4, h - 4); R(g, '#c9dde4', 2, 2, w - 4, 4);
  R(g, hair, 3, 3, 6, long ? 8 : 4); R(g, '#f0cba8', 4, 5, 4, 5); R(g, hair, 3, 4, 6, 1); R(g, '#3a2a28', 4, 7); R(g, '#3a2a28', 7, 7); R(g, '#b9645a', 5, 9, 2, 1);
  R(g, top, 2, 11, 8, 4); R(g, '#f0cba8', 5, 10, 2, 1);
});
function createPhotographs() {
  const [x, y, w, d, h] = CHEST, place = pictures => bake(x, y, w, d, h + 20, g => pictures.forEach((ar, i) => box(g, x + .35, y + d - .9 - i * .82, h, .12, FRAME_W / 16, FRAME_H, { t: '#f2e6c8', l: '#b59a6c', r: '#8a6a4a', ar })));
  const away = place(CHILDREN.map(() => behind)), towards = place(CHILDREN.map(portrait)), [mx, my] = iso(x + w / 2, y + d / 2, h);
  let turned = false;
  const use = clickable([x, y + d / 2], (sx, sy) => Math.abs(sx - mx) < 30 && sy > my - 34 && sy < my + 22, () => { turned = !turned; sound.once(knock); });
  return {
    see: use.see, hover: use.hover, click: use.click,
    reset() { turned = false; },
    build(thing) {
      const drawers = art(42, h, (g, w, h) => {
        R(g, PINE.r, 0, 0, w, h); R(g, '#7a5b40', 0, 0, w, 1);
        for (const a of [2, 22]) for (const b of [3, 10]) { R(g, '#3f2d20', a, b, 18, 6); R(g, '#765a3e', a + 1, b + 1, 16, 4); R(g, '#8f6f4e', a + 1, b + 1, 16, 1); R(g, '#e8c878', a + 8, b + 2, 2, 2); }
      });
      thing(x, y, w, d, g => box(g, x, y, 0, w, d, h, { ...PINE, ar: drawers }), { anim(g) { const b = turned ? towards : away; g.drawImage(b.img, b.left, b.top); } });
    }
  };
}

function paintBoat(g) {
  const at = (i, z) => { const k = .84 + .16 * z / HULL, [x, y] = OUTLINE[i]; return iso(MIDDLE[0] + (x - MIDDLE[0]) * k, MIDDLE[1] + (y - MIDDLE[1]) * k, z); };
  for (let z = 0; z <= HULL; z++) poly(g, OUTLINE.map((_, i) => at(i, z)), z < 3 ? '#a5483e' : z < HULL - 2 ? '#eceade' : '#41708f');
  g.globalAlpha = .2; poly(g, [at(0, HULL), at(1, HULL), at(2, HULL), at(2, 0), at(1, 0), at(0, 0)], '#1b2740'); g.globalAlpha = 1;            // the side in shadow
  const [nx, ny] = iso(30.1, 17.8, 3);           // each letter upright on its own step, so none of them is cut up by the slope
  [...'CLAUDIA'].forEach((c, i, all) => { const a = 11 + textW(all.slice(0, i).join('')); text(g, c, nx + a, ny - 7 - ((a + 2) >> 1), '#2f5670'); });
  poly(g, OUTLINE.map(([x, y]) => iso(MIDDLE[0] + (x - MIDDLE[0]) * .84, MIDDLE[1] + (y - MIDDLE[1]) * .9, HULL - 1)), '#b6946c');               // the deck
  box(g, 28.6, 14.1, HULL - 1, 1.2, 1.35, 16, { ...WHITE, al: panes(19, [2, 11]), ar: panes(22, [3, 13]) });
  box(g, 28.5, 14, HULL + 15, 1.4, 1.55, 2, BLUE);
  const [mx, my] = iso(28.9, 14.45, HULL + 17); R(g, '#8a745e', mx, my - 15, 2, 15); R(g, '#3a4557', mx - 1, my - 19, 4, 4); R(g, '#ffe6a0', mx, my - 18, 2, 2);
  const [sx, sy] = iso(29.5, 14.45, HULL + 17); R(g, '#5d6b80', sx - 1, sy - 6, 4, 7); R(g, '#8594a8', sx - 1, sy - 6, 1, 7);                      // the exhaust
  box(g, 28.5, 16.1, HULL - 1, .85, 1.1, 8, { t: (x, y) => mesh(x + y * 2, x - y * 2), l: '#2f4a42', r: '#263c36', al: netting(14), ar: netting(18) });       // a lobster pot
  { const [a, b] = iso(29.65, 17.4, HULL); R(g, '#a98362', a, b - 15, 1, 8); limb(g, [[a, b - 6, 2.5], [a, b - 3, 3]], ['#ffb27a', '#e8813a', '#b9561f']); R(g, '#f4f2ea', a - 3, b - 5, 6, 2); }     // and a buoy
}

export function harbour() {
  const [lx, ly] = iso(28.9, 14.45, HULL + 34), [sx, sy] = iso(29.5, 14.45, HULL + 26), warm = glow(40, '#ffcf7a', .06);
  const glints = Array.from({ length: 12 }, (_, i) => iso(WATER[0] + .7 + hash(i, 31) * 4.2, WATER[1] + .7 + hash(i, 32) * 7.4));
  const photographs = createPhotographs(), smoke = smoker([29.65, 16.3], HULL - 1);
  let boat = null, rest = 0, lift = 0, left = 0, power = 0;        // rest: the boat's height on still water; lift: how far it is from it, in px
  const use = clickable([28.6, 15.5], (x, y) => x > boat.cx + 8 && x < boat.cx + boat.img.width - 8 && y > boat.cy + 12 && y < boat.cy + boat.img.height - 8, () => {
    left = left ? 0 : RUN;
    if (left) sound.play(TUNES.boat); else sound.stop(TUNES.boat);
  });
  return {
    hover: (sx, sy) => photographs.hover(sx, sy) || use.hover(sx, sy),
    click: (sx, sy) => photographs.click(sx, sy) || use.click(sx, sy),
    reset() { photographs.reset(); left = power = lift = 0; boat.cy = rest; },
    update(dt, me, t) {
      use.see(me); photographs.see(me); left = Math.max(0, left - dt); power = ease(power, left ? 1 : 0, dt);
      lift = calm ? 0 : Math.round(Math.sin(t * 1.5) * (1 + power * 1.3)); boat.cy = rest + lift;
    },
    build(bg, thing) {
      const [x1, y1, x2, y2] = WATER, mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      poly(bg, [iso(x1, y1), iso(x2, y1), iso(x2, y2), iso(x1, y2)], (sx, sy) => {
        const [a, b] = unIso(sx + .5, sy + .5), out = (Math.abs(a - mx) / (x2 - x1) * 2) ** 4 + (Math.abs(b - my) / (y2 - y1) * 2) ** 4;
        if (out > 1) return 'transparent';
        return out > .82 ? '#e3edf2' : out > .7 ? '#a9c6d4' : hash(sx >> 3, sy) > .88 ? '#86aec2' : '#5f8ca6';                                // ice along the edge
      });
      boat = thing(28.2, 12.4, 2, 5.4, paintBoat, { noShadow: 1, anim(g, t) {
        smoke(g, t, lift);
        if (!power || calm) return;
        for (let i = 0; i < PUFFS; i++) { const k = (t * .5 + i / PUFFS) % 1, p = puffs[Math.min(2, Math.floor(k * 3))]; g.globalAlpha = (1 - k) * .6 * power; g.drawImage(p, sx - (p.width >> 1) + Math.round(k * 14), sy + lift - Math.round(k * 34) - p.width); }
        g.globalAlpha = 1;
      } });
      rest = boat.cy;
      photographs.build(thing);
    },
    paint(g, t) {
      glints.forEach(([a, b], i) => { const n = calm ? 4 : Math.round(3 + Math.sin(t * (1.2 + power) + i * 1.9) * 3); if (n) R(g, '#c3dde8', a - n, b, n * 2, 1); });
    },
    lights(g) { g.globalAlpha = .45 + power * .55; g.drawImage(warm, lx - 40, ly + lift - 40); g.globalAlpha = 1; }
  };
}
