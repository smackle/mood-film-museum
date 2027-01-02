// Portrait of a Lady on Fire: an easel in the front left corner, where Marianne paints, and a harpsichord at the center that
// brings on the storm.
import { calm, iso, hash } from '../core/iso.js';
import { art, R, box, poly, face, slant } from '../core/pixels.js';
import { glow } from '../lobby/light.js';
import { sound } from '../core/sound.js';
import { TUNES } from './sounds.js';
import { PAINTINGS, CW, CH } from './paintings.js';
import { painter } from './painter.js';
import { clickable, ease } from './scene.js';

const OAK = { t: '#b08a62', l: '#7f5f43', r: '#654a35' };

// An open book: lines of print on one page, a small drawing in the margin of the other, and a red ribbon
function paintBook(g, x, y) {
  const page = (a, b, c) => poly(g, [iso(x + a, y, 18), iso(x + b, y, 18), iso(x + b, y + .74, 18), iso(x + a, y + .74, 18)], c);
  box(g, x - .05, y - .05, 15, 1.16, .84, 1, { t: '#a8443c', l: '#7f302c', r: '#652623' }); box(g, x, y, 16, 1.06, .74, 2, { t: '#fbf4e2', l: '#e0d3b4', r: '#c9ba98' });
  page(.44, .53, '#d3c5a2'); page(.53, .58, '#a8977a');                          // the fold
  for (let i = 0; i < 5; i++) for (let k = 0; k < 5; k++) { const [a, b] = iso(x + .07 + k * .07, y + .12 + i * .12, 18); if (k < 4 || i % 2) R(g, '#8f8169', a, b, 1, 1); }
  const [a, b] = iso(x + .82, y + .36, 18); R(g, '#8a5a3a', a - 2, b - 3, 3, 2); R(g, '#c9805a', a - 1, b - 1, 2, 2); R(g, '#8a5a3a', a - 3, b + 1, 6, 1); R(g, '#c9805a', a - 1, b + 2, 4, 1);
  const [rx, ry] = iso(x + .55, y + .78, 17); R(g, '#d9503f', rx, ry, 2, 7); R(g, '#a8322b', rx + 1, ry + 2, 1, 5);
}

// --- The easel. Marianne reveals a painting slowly, and something on it catches fire once it is done. Then she takes
// another one. A click makes her start the next one at once. ---
const PAINTING = 14, EVERY = 45, WIPE = 1.5;     // seconds to finish a painting, until she starts another, and for the old one to fade
const onCanvas = paint => slant(art(CW, CH, (g, w, h) => { R(g, '#4a3626', 0, 0, w, h); R(g, '#e4d8be', 1, 1, w - 2, h - 2); g.save(); g.beginPath(); g.rect(2, 2, w - 4, h - 4); g.clip(); paint(g); g.restore(); }), 1);
export function easel() {
  const [x, y, w, d] = [3.2, 3.7, 2.1, .8], [left, foot] = iso(x, y + d), top = foot - 16 - CH;
  const blank = onCanvas(() => {}), canvases = PAINTINGS.map(({ stages }) => [blank, ...stages.map(onCanvas)]);
  const last = canvases[0].length - 1, warm = glow(34, '#ffa04a', .06), [lx, ly] = [left + 16, top + CH];
  let now = 0, age = 0, before = blank;          // which painting, seconds since she began it, and what was on the canvas then
  const stage = () => Math.min(last, age / PAINTING * last), done = () => age >= PAINTING;
  function next() {                              // any painting but this one
    before = canvases[now][Math.floor(stage())]; age = 0;
    now = (now + 1 + Math.floor(Math.random() * (PAINTINGS.length - 1))) % PAINTINGS.length;
  }
  const use = clickable([x + 1, y + 1], (sx, sy) => sx > left - 2 && sx < left + CW + 2 && sy > top && sy < foot + 16, () => { next(); sound.play(TUNES.easel); });
  return {
    hover: use.hover, click: use.click,
    facts: [{ x: 7.2, y: 2.9, z: 30, r: 1.8, facts: ['Page 28. Someone has drawn a portrait in the margin.'] }],
    reset() { now = age = 0; before = blank; },
    update(dt, me) { use.see(me); if ((age += dt) >= EVERY) next(); },
    build(bg, thing) {
      thing(x, y, w, d, g => {
        box(g, x + .95, y, 0, .16, .16, 62, OAK);                                                    // the back leg
        for (const a of [.15, 1.75]) box(g, x + a, y + .55, 0, .16, .16, 52, OAK);
        box(g, x, y + .55, 12, w, .25, 3, OAK);                                                      // the ledge
      }, { anim(g, t) {
        const canvas = canvases[now], n = Math.floor(stage()), k = stage() - n;
        g.drawImage(canvas[n], left, top);
        if (k) { g.globalAlpha = k; g.drawImage(canvas[n + 1], left, top); }
        if (age < WIPE) { g.globalAlpha = 1 - age / WIPE; g.drawImage(before, left, top); }
        g.globalAlpha = 1;
        if (!done()) return;
        PAINTINGS[now].flames.forEach(([a, up], i) => {
          const tall = 3 + Math.round((calm ? .5 : .5 + .5 * Math.sin(t * 4 + i * 2.1)) * 4), b = top + CH - up + (a >> 1);
          R(g, '#f07a2c', left + a, b - tall, 2, tall); R(g, '#ffe08a', left + a, b - (tall >> 1), 1, tall >> 1);
        });
      } });
      painter(thing, () => !done());
      thing(6.8, 2.5, .9, .9, g => {             // a stool with a book lying open
        for (const [a, b] of [[6.8, 2.5], [7.55, 2.5], [6.8, 3.25], [7.55, 3.25]]) box(g, a, b, 0, .15, .15, 13, OAK);
        box(g, 6.8, 2.5, 13, .9, .9, 2, OAK);
        paintBook(g, 6.72, 2.6);
      });
    },
    lights(g) { if (!done()) return; g.drawImage(warm, lx - 34, ly - 34); }
  };
}

// --- The harpsichord. A click sits her down to play, and another click moves on to the next piece. The rain on the windows
// joins in. When she gets up, the music dies away. ---
const PLAYING = 32, DYING = 5, NOTES = 6, KEYS = 22;                // in seconds: how long a piece lasts, with the silence before it, and how long it takes to die away
const note = art(7, 10, g => { R(g, '#22314a', 0, 6, 4, 3); R(g, '#22314a', 3, 0, 1, 8); R(g, '#22314a', 4, 1, 2, 1); R(g, '#22314a', 5, 2, 1, 3); });
const score = art(34, 21, (g, w, h) => {         // two pages of music on the rest
  R(g, '#5a4636', 0, h - 2, w, 2); R(g, '#8b8272', 1, 0, w - 2, h - 2); R(g, '#fbf6e8', 2, 1, 14, h - 4); R(g, '#f1e9d4', 18, 1, 14, h - 4);
  for (const x of [3, 19]) for (let row = 0; row < 3; row++) {
    const y = 3 + row * 5; R(g, '#b5aa94', x, y, 12); R(g, '#b5aa94', x, y + 2, 12);
    for (let i = 0; i < 4; i++) { const a = x + 1 + i * 3, b = y + Math.floor(hash(i + row * 4, x) * 3); R(g, '#2f2a33', a, b, 1, 1); R(g, '#2f2a33', a + 1, b - 1, 1, 2); }
  }
});
export function harpsichord(bench) {
  const [x, y, w, d] = [14, 14.2, 4, 1.7], GREEN = { t: '#6f9a8c', l: '#4d7568', r: '#3b5c52' }, [mx, my] = iso(x + w / 2, y + d / 2, 20);
  const keyAt = Array.from({ length: KEYS }, (_, i) => iso(x + .2 + i * (w - .4) / KEYS, y + 1.5, 16));
  const noteAt = Array.from({ length: NOTES }, (_, i) => iso(x + .5 + hash(i, 21) * (w - 1), y + .8, 30));
  const pieces = TUNES.harpsichord;
  let left = 0, storm = 0, piece = -1, dying = false;              // seconds still to play; how far the storm has come, 0 to 1; which piece
  const use = clickable([x + w / 2, y + d], (sx, sy) => Math.abs(sx - mx) < 46 && Math.abs(sy - my - (sx - mx) * .3) < 24, () => {
    bench.sit();
    piece = (piece + 1) % pieces.length; left = PLAYING; dying = false; sound.play(pieces[piece]);
  });
  return {
    hover: use.hover, click: use.click,
    storm: () => storm,
    reset() { left = storm = 0; piece = -1; dying = false; },
    update(dt, me) {
      use.see(me);
      if (left && !dying && !bench.sitting()) { dying = true; left = Math.min(left, DYING); sound.stop(pieces[piece], DYING); }
      left = Math.max(0, left - dt); storm = ease(storm, left ? 1 : 0, dt / 2);
    },
    build(bg, thing) {
      thing(x, y, w, d, g => {
        for (const [a, b] of [[x + .1, y + .1], [x + w - .3, y + .1], [x + .1, y + d - .3], [x + w - .3, y + d - .3]]) box(g, a, b, 0, .2, .2, 11, OAK);
        box(g, x, y, 21, w, .12, 26, { ...GREEN, al: art(64, 26, (g, w, h) => {                      // a sea painted inside the lid
          R(g, '#c9a75c', 0, 0, w, h); R(g, '#a9c3cf', 2, 2, w - 4, 11); R(g, '#dbe4dd', 2, 9, w - 4, 4); R(g, '#4f8796', 2, 13, w - 4, 11); R(g, '#7fb0b8', 8, 16, 14, 1); R(g, '#7fb0b8', 30, 19, 18, 1); R(g, '#e8eee6', 2, 22, 40, 1);
          for (let i = 0; i < 18; i++) R(g, '#7d7a5c', 61 - i, 6 + (i >> 1), 1, 16 - (i >> 1));
        }) });
        box(g, x, y + .12, 11, w, d - .6, 10, GREEN); box(g, x, y + d - .48, 11, w, .48, 4, GREEN);
        poly(g, [iso(x + .15, y + d - .4, 15), iso(x + w - .15, y + d - .4, 15), iso(x + w - .15, y + d - .05, 15), iso(x + .15, y + d - .05, 15)], '#f1ead8');
        for (const [a, b] of keyAt) R(g, '#2f2a2c', a, b, 1, 2);
        face(g, score, ...iso(x + 1.1, y + .95, 21), 1);
      }, { anim(g, t) {
        if (!storm) return;
        if (left && !calm) for (let j = 0; j < 3; j++) { const [a, b] = keyAt[Math.floor(hash(Math.floor(t * 2.5 + j / 3), j) * KEYS)]; R(g, '#7f9fc4', a + 1, b, 2, 3); }
        for (let i = 0; i < NOTES; i++) {
          const k = calm ? .5 : (t * .3 + i / NOTES) % 1, [a, b] = noteAt[i];
          g.globalAlpha = Math.sin(k * Math.PI) * storm; g.drawImage(note, a + Math.round(Math.sin(k * 5 + i) * 5), b - Math.round(k * 46));
        }
        g.globalAlpha = 1;
      } });
    }
  };
}
