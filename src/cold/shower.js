// The shower room in the front left corner (see the room-positions skill). Click the tap to run the water. Step in while
// it runs, and someone in a mask comes running. Once she has been out for a while, the blood goes and the water stops.
import { OX, OY, WALL, calm, iso, unIso, hash } from '../core/iso.js';
import { art, R, poly, box, outline, flip, onLeft, onRight } from '../core/pixels.js';
import { pool } from '../core/side-room.js';

export const ROOM = [0, 0, 4.5, 4.5];            // tiled floor: x, y, width, depth in tiles
const TRAY = { x: .25, y: .9, x2: 2.6, y2: 3.6 }, TAP = 2.25, HEAD = [1.15, TAP, 69], RAIL = 64;
const WAIT = 1.6, SPEED = 9, STABS = 1.8, BLOOD_LASTS = 30, FADE = 3;                // seconds, and tiles a second
const PATH = [[31.3, 7.2], [5, 4.2], [3.5, 2], [1.9, 1.6]];                         // from the dark on the right, into the shower

// --- the room itself, painted once ---
export function paintShower(g) {
  const [x, y, w, d] = ROOM;
  poly(g, [iso(x, y), iso(x + w, y), iso(x + w, y + d), iso(x, y + d)], (sx, sy) => {
    const [a, b] = unIso(sx, sy), i = Math.floor(a * 1.5), j = Math.floor(b * 1.5);
    if (a * 1.5 - i < .1 || b * 1.5 - j < .1) return '#30383a';
    return hash(i, j) > .88 ? '#59645f' : (i + j) % 2 ? '#8b9a98' : '#6d7c7b';
  });
  const tiles = long => art(long, WALL - 8, (g, w, h) => {     // white tiles gone grey, some missing
    R(g, '#3a4446', 0, 0, w, h);
    for (let j = 0; j * 8 < h; j++) for (let i = -1; i * 12 < w; i++) {
      const k = hash(i, j + 40), a = i * 12 + (j % 2) * 6;
      R(g, k > .95 ? '#231f22' : k > .75 ? '#7b8b89' : k > .4 ? '#92a29f' : '#879795', a, j * 8, 11, 7);
      if (k <= .95) R(g, '#aebcb8', a, j * 8, 11);
    }
    R(g, '#4f6a70', 0, h - 34, w, 3);
    for (let i = 0; i < 9; i++) { const a = Math.floor(hash(i, 77) * w), b = 6 + Math.floor(hash(i, 78) * 30); R(g, '#5f6f62', a, b, 1, 14 + hash(i, 79) * 26); }
  });
  onLeft(g, tiles(d * 16), 0, 0); onRight(g, tiles(w * 16), 0, 0);
  R(g, '#3a4446', OX - 1, OY - WALL + 8, 2, WALL - 8);
  // Shower tray, drain, then the pipe with its tap and the head
  const tray = (o, c) => poly(g, [iso(TRAY.x + o, TRAY.y + o), iso(TRAY.x2 - o, TRAY.y + o), iso(TRAY.x2 - o, TRAY.y2 - o), iso(TRAY.x + o, TRAY.y2 - o)], c);
  tray(0, '#c3cfcc'); tray(.16, '#5d6b6c'); tray(.24, '#83939280'); pool(g, '#1b2022', 1.4, 2.3, 3);
  const [px, py] = iso(0, TAP), [hx, hy] = iso(...HEAD);
  R(g, '#20262a', px + 1, py - 72, 4, 46); R(g, '#b9c8cc', px + 2, py - 72, 2, 46);
  for (let i = 0; i <= hx - px; i++) { R(g, '#20262a', px + 2 + i, py - 73 + (i >> 1), 1, 4); R(g, '#b9c8cc', px + 2 + i, py - 72 + (i >> 1), 1, 2); }
  R(g, '#20262a', hx - 6, hy - 3, 13, 5); R(g, '#b9c8cc', hx - 5, hy - 2, 11, 2); R(g, '#7b8b8f', hx - 5, hy, 11);
  R(g, '#20262a', px - 3, py - 37, 12, 11); R(g, '#8f2226', px - 2, py - 36, 10, 9); R(g, '#d8484a', px - 2, py - 36, 10, 2); R(g, '#f3e4dc', px + 1, py - 33, 4, 3);
}

// --- the masked figure, facing left ---
function figure(stride, arm, bob = 0) {
  return outline(art(30, 38, g => {
    const SUIT = '#2b3c52', LIT = '#41587a', DARK = '#1a2533', x = 11;
    for (const s of [-1, 1]) { const a = x + 3 + s * stride; R(g, s > 0 ? DARK : SUIT, a, 25, 4, 8 - (s * stride < 0 ? 1 : 0)); R(g, '#100e12', a - 1, 33 - (s * stride < 0 ? 2 : 0), 5, 3); }
    R(g, SUIT, x + 1, 13 - bob, 9, 13); R(g, LIT, x + 1, 14 - bob, 2, 10); R(g, DARK, x + 8, 13 - bob, 2, 13); R(g, DARK, x + 1, 22 - bob, 9, 1);
    R(g, '#241a17', x + 2, 3 - bob, 9, 9); R(g, '#241a17', x + 1, 2 - bob, 7);                         // hair, then the blank mask
    R(g, '#e6eae4', x, 4 - bob, 7, 9); R(g, '#aab2ac', x + 6, 4 - bob, 1, 9); R(g, '#0a090b', x + 1, 7 - bob, 2, 2); R(g, '#0a090b', x + 4, 7 - bob, 1, 2); R(g, '#8b938d', x + 1, 11 - bob, 3);
    if (arm === 'up') { R(g, LIT, x - 2, 12 - bob, 4, 4); R(g, LIT, x - 5, 8 - bob, 4, 5); R(g, '#c99f86', x - 5, 5 - bob, 3, 3); R(g, '#6a4a36', x - 6, 4 - bob, 4); for (let i = 0; i < 9; i++) R(g, i < 7 ? '#eef5f7' : '#a9bcc4', x - 3 - i, 3 - bob - (i >> 2), 1, 3 - (i > 5)); }
    else { R(g, LIT, x - 3, 15 - bob, 5, 4); R(g, '#c99f86', x - 5, 16 - bob, 3, 3); R(g, '#eef5f7', x - 9, 19 - bob, 6, 2); R(g, '#a9bcc4', x - 10, 21 - bob, 4); }
  }));
}
const sides = a => [a, flip(a)];
const RUN = [4, 1, -4, -1].map((s, i) => sides(figure(s, 'up', i % 2))), STAB = [sides(figure(2, 'up')), sides(figure(2, 'down'))];

// The small sink, standing at tile x, y. Nothing says so, but clicking it leads to the Backrooms, where its twin leads back.
const SINK = [3.45, .1];
export function paintSink(g, x, y) {
  box(g, x + .2, y + .15, 0, .4, .3, 14, { t: '#aebcb8', l: '#879795', r: '#6d7c7b' }); box(g, x, y, 14, .8, .6, 4, { t: '#d8e2de', l: '#aebcb8', r: '#879795' });
  poly(g, [iso(x + .15, y + .12, 18), iso(x + .65, y + .12, 18), iso(x + .65, y + .46, 18), iso(x + .15, y + .46, 18)], '#59686a');
}
export const onSink = ([x, y], sx, sy) => { const [a, b] = iso(x + .4, y + .3); return Math.abs(sx - a) < 13 && sy > b - 27 && sy < b + 7; };

// pets: the room's moving characters, which he joins while he is here
export function createShower(thing, pets) {
  let her = null;                                // where she is, for the sink
  let on = false, phase = 'idle', time = 0, leg = 0, walked = 0;
  let age = -1, out = 0;                         // seconds since the blood came (-1: none), and since she got out
  const him = { x: 0, y: 0, img: null };
  const bleeding = () => age < 0 ? 0 : Math.min(1, (BLOOD_LASTS - out) / FADE);
  const go = next => { phase = next; time = 0; };
  const vanish = () => { const i = pets.indexOf(him); if (i >= 0) pets.splice(i, 1); go('idle'); };
  const clean = () => { on = false; age = -1; out = 0; };          // no blood, no water

  // Run along the path; true once at the end of it
  function run(dt, way) {
    const [x, y] = PATH[leg], far = Math.hypot(x - him.x, y - him.y), step = SPEED * dt;
    walked += step;
    him.img = RUN[Math.floor(walked * 1.6) % 4][way > 0 ? 0 : 1];
    if (far > step) { him.x += (x - him.x) / far * step; him.y += (y - him.y) / far * step; return false; }
    him.x = x; him.y = y; leg += way;
    return !PATH[leg];
  }

  // A half wall, drawn low so she stays visible, and a small sink
  thing(0, 4.4, 2.9, .2, g => { box(g, 0, 4.4, 0, 2.9, .2, 22, { t: '#c3cfcc', l: '#7b8b89', r: '#59686a' }); for (let i = 0; i < 5; i++) { const [a, b] = iso(i * .6 + .3, 4.6); R(g, '#59686a', a, b - 22, 1, 22); } });
  thing(...SINK, .8, .6, g => paintSink(g, ...SINK));

  // The see-through curtain. It hangs on two sides; she can walk straight through it.
  const hang = (g, from, long, dx) => {
    const [a, b] = iso(...from);
    for (let i = 0; i < long; i++) {
      const x = a + i * dx, y = b + (i >> 1), fold = i % 9;
      g.globalAlpha = fold < 2 ? .42 : fold < 5 ? .14 : .24; R(g, fold < 5 ? '#e6f4f4' : '#9fc0c6', x, y - RAIL + 3, 1, RAIL - 6 - (fold < 3 ? 1 : 0));
      g.globalAlpha = 1; R(g, '#20262a', x, y - RAIL - 1, 1, 4); R(g, '#c9d6d8', x, y - RAIL, 1, 2);
      if (fold === 1) R(g, '#e6f4f4', x, y - RAIL + 2, 1, 2);
    }
  };
  const open = { raw: 1, soft: 1, noShadow: 1 };
  thing(TRAY.x2, TRAY.y, .05, TRAY.y2 - TRAY.y, g => hang(g, [TRAY.x2, TRAY.y], Math.round((TRAY.y2 - TRAY.y) * 16), -1), { ...open, anim(g, t) {
    const red = bleeding(), [x, y] = iso(...HEAD);
    if (on) for (let i = 0; i < 26; i++) {       // the water, which soon runs red
      const spread = i % 13 - 6, long = 4 + i % 4, fall = calm ? hash(i, 2) * 61 : (hash(i, 2) * 61 + t * 120) % 61;
      g.globalAlpha = .75; R(g, red && age > .4 && i % 3 ? '#b81f2a' : i % 2 ? '#d6eef6' : '#8fc0d2', x + spread + Math.round(spread * fall / 70), y + 3 + fall, 1, long);
    }
    if (on && !calm) for (let i = 0; i < 8; i++) { const n = hash(i, Math.floor(t * 9)); g.globalAlpha = .6; R(g, red ? '#d8484a' : '#d6eef6', x - 14 + Math.round(n * 28), y + 65 + Math.round(hash(i, Math.floor(t * 9) + 5) * 9)); }
    if (red) {                                   // spattered over the curtain, with drips
      g.globalAlpha = red;
      for (let i = 0; i < 46; i++) {
        if (age < hash(i, 8) * STABS) continue;
        const along = 4 + Math.floor((hash(i, 3) + hash(i, 4)) / 2 * 35), up = 14 + Math.floor(hash(i, 5) * 34), [a, b] = iso(TRAY.x2, TRAY.y), n = 1 + Math.floor(hash(i, 6) ** 3 * 4);
        R(g, i % 4 ? '#a3151f' : '#d02a33', a - along, b + (along >> 1) - up, n, n);
        if (i % 5 === 0) R(g, '#a3151f', a - along, b + (along >> 1) - up, 1, Math.min(up - 3, 5 + Math.floor(hash(i, 9) * 14), 3 + Math.floor(age * 5)));
      }
    }
    g.globalAlpha = 1;
  } });
  thing(TRAY.x, TRAY.y2, TRAY.x2 - TRAY.x, .05, g => hang(g, [TRAY.x, TRAY.y2], Math.round((TRAY.x2 - TRAY.x) * 16), 1), open);

  const atTap = (sx, sy) => { const [x, y] = iso(0, TAP); return sx > x - 12 && sx < x + 32 && sy < y - 22 && sy > y - 84; };

  return {
    hover: (sx, sy) => !atTap(sx, sy) ? null : { hand: true },
    click(sx, sy) {
      if (atTap(sx, sy)) { on = !on; return true; }
      return her && her.x < ROOM[2] + .3 && her.y < ROOM[3] + .3 && onSink(SINK, sx, sy) ? 'backrooms' : false;   // only from inside the shower room
    },
    coming: () => phase !== 'idle',             // he is on his way, here, or leaving
    reset() { vanish(); clean(); },

    update(dt, me) {
      her = me;
      const inside = me.x < TRAY.x2 && me.y > TRAY.y && me.y < TRAY.y2;
      time += dt;
      if (age >= 0) { age += dt; out = inside ? 0 : out + dt; if (out >= BLOOD_LASTS) clean(); }

      if (phase === 'idle') { if (on && inside && age < 0) go('wait'); }
      else if (phase === 'wait') {
        if (!on || !inside) go('idle');
        else if (time > WAIT) { [him.x, him.y] = PATH[0]; leg = 1; him.img = RUN[0][0]; pets.push(him); go('run'); }
      } else if (phase === 'run') {
        if (!inside) { leg = Math.max(0, leg - 1); go('flee'); }       // she got away
        else if (run(dt, 1)) { age = 0; out = 0; go('stab'); }
      } else if (phase === 'stab') {
        him.img = STAB[Math.floor(time / .22) % 2][0];
        if (time > STABS) { leg = PATH.length - 2; go('flee'); }
      } else if (run(dt, -1)) vanish();
    },

    // Blood running out from under the curtain and over the tiles
    paint(g) {
      const red = bleeding();
      if (!red) return;
      const grow = (from, r) => Math.round(r * Math.min(1, Math.max(0, (age - from) / 2.2)));
      g.globalAlpha = red * .92;
      for (const [c, less] of [['#6d0d15', 0], ['#9c1620', 2]])
        for (const [from, x, y, r] of [[0, 1.45, 2.3, 18], [.7, 2.8, 2.1, 14], [1.3, 3.3, 2.8, 11], [1.6, 3.6, 1.9, 11], [2.4, 4.1, 2.3, 7], [2.8, 4.2, 1.5, 5], [3.1, 3.8, 3.3, 5]]) { const n = grow(from, r) - less; if (n > 1) pool(g, c, x, y, n); }
      if (grow(.7, 14) > 10) { const [a, b] = iso(2.9, 2); R(g, '#d5505a', a - 7, b - 3, 7); R(g, '#d5505a', a + 3, b + 1, 3); }
      for (let i = 0; i < 26; i++) if (age > hash(i, 18) * STABS) {                 // and up the wall
        const along = Math.round((TAP - 1 + hash(i, 13) * 2) * 16), up = 28 + Math.floor(hash(i, 14) * 34), n = 1 + Math.floor(hash(i, 15) ** 2 * 3);
        R(g, '#a3151f', OX - along, OY + (along >> 1) - up, n, n + (i % 4 ? 0 : Math.min(12, Math.floor(age * 3))));
      }
      g.globalAlpha = 1;
    }
  };
}
