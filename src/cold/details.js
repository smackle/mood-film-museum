// Smaller things that happen around the Cold room. Each one is a small object the room calls:
// build(bg, thing) once, update(dt, me, { look, facts }), paint(g, t) on the walls and floor, lights(g), over(g, me) on top of everything, reset(), facts.
import { OX, OY, iso, hash } from '../core/iso.js';
import { art, R, box, disc, text, onLeft, onRight } from '../core/pixels.js';
import { pool } from '../core/side-room.js';
import { glow } from '../lobby/light.js';

const TWINS = [18.6, 29.2];
const far = (me, [x, y]) => Math.hypot(me.x - x, me.y - y);

// --- Once she has met the twins and walks off, two pairs of small wet shoes follow her. They catch up when she stops. ---
export function footsteps() {
  let met = false, trail = [], shown = 0, wait = 0;
  return {
    reset() { met = false; trail = []; shown = wait = 0; },
    update(dt, me) {
      if (far(me, TWINS) < 3) { met = true; trail = []; shown = 0; return; }
      if (!met || far(me, TWINS) < 5) return;
      const last = trail[trail.length - 1];
      if (!last || Math.hypot(me.x - last.x, me.y - last.y) > .9) {
        const dx = last ? me.x - last.x : 1, dy = last ? me.y - last.y : 0, n = Math.hypot(dx, dy) || 1;
        trail.push({ x: me.x, y: me.y, ax: -dy / n, ay: dx / n, side: last ? -last.side : 1 });
        if (trail.length > 16) { trail.shift(); shown = Math.max(0, shown - 1); }
      }
      if ((wait += dt) > .55) { wait = 0; shown = Math.min(trail.length - 1, shown + 1); }      // never quite reaching her
    },
    paint(g) {
      for (let i = 0; i < shown; i++) for (const child of [-.38, .38]) {
        const p = trail[i], off = child + p.side * .1, [x, y] = iso(p.x + p.ax * off, p.y + p.ay * off);
        g.globalAlpha = .35 + .4 * i / shown; R(g, '#0c1a22', x - 1, y - 1, 3, 2); R(g, '#8fb9c9', x - 1, y - 1);
      }
      g.globalAlpha = 1;
    }
  };
}

// --- A steamed-up mirror over the shower room's sink. Linger there and a finger writes on it. ---
const note = art(28, 20, g => { text(g, 'HE IS', 1, 1, '#1d2b30'); text(g, 'HERE', 3, 11, '#1d2b30'); for (const [x, n] of [[4, 4], [14, 6], [23, 3]]) R(g, '#1d2b30', x, 18 - (n >> 1), 1, n >> 1); });
export function steam() {
  let time = 0;
  return {
    reset() { time = 0; },
    build(bg) {
      onRight(bg, art(32, 28, (g, w, h) => {
        R(g, '#20262a', 0, 0, w, h); R(g, '#8b999b', 1, 1, w - 2, h - 2); R(g, '#a9babd', 2, 2, w - 4, h - 4);
        for (let i = 0; i < 26; i++) R(g, '#b9c8ca', 2 + Math.floor(hash(i, 51) * (w - 8)), 2 + Math.floor(hash(i, 52) * (h - 5)), 4, 1);
      }), 38, 36);
    },
    update(dt, me) { const inside = me.x < 4.5 && me.y < 4.5; time = Math.max(0, Math.min(6, time + (inside ? dt : -dt))); },
    paint(g) { if (time > 3) { g.globalAlpha = Math.min(1, (time - 3) / 2.5); onRight(g, note, 40, 40); g.globalAlpha = 1; } }
  };
}

// --- A countdown on the wall by the leg, over five hanging keys. It starts when she comes near. At zero the lights go. ---
const SEGMENTS = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abfgcd'];
function digit(g, n, x, y, c) {                  // 4 wide, 7 high, like a cheap alarm clock
  const s = { a: [1, 0, 2, 1], b: [3, 1, 1, 2], c: [3, 4, 1, 2], d: [1, 6, 2, 1], e: [0, 4, 1, 2], f: [0, 1, 1, 2], g: [1, 3, 2, 1] };
  for (const k of SEGMENTS[n]) R(g, c, x + s[k][0], y + s[k][1], s[k][2], s[k][3]);
}
const COUNT = 60, BLACKOUT = 3;
export function countdown() {
  let time = 0, done = false, word = false, forced = false;      // forced: set going by the switch
  const faces = new Map(), face = n => {
    if (!faces.has(n)) faces.set(n, art(14, 10, (g, w, h) => { R(g, '#160405', 0, 0, w, h); digit(g, Math.floor(n / 10), 2, 1, '#ff3b30'); digit(g, n % 10, 8, 1, '#ff3b30'); }));
    return faces.get(n);
  };
  const stay = art(26, 10, g => { text(g, 'STAY', 1, 1, '#5e1219'); R(g, '#8c1f28', 2, 1, 3); R(g, '#8c1f28', 20, 3, 1, 5); });
  const red = glow(26, '#ff2a20', .06), dark = () => time > COUNT && time < COUNT + BLACKOUT;
  return {
    reset() { time = 0; done = word = forced = false; },
    start() { if (!time && !done) forced = true; },
    build(bg) {
      onLeft(bg, art(20, 16, (g, w, h) => { R(g, '#0c0b0d', 0, 0, w, h); R(g, '#4a474d', 1, 1, w - 2, h - 2); R(g, '#6a666e', 1, 1, w - 2, 1); R(g, '#8f2226', 2, 13, 3, 1); R(g, '#3f7a48', 6, 13, 3, 1); R(g, '#d7a53b', 10, 13, 3, 1); }), 394, 46);
      onLeft(bg, art(22, 20, g => {
        for (let i = 0; i < 5; i++) { const x = 1 + i * 4, n = 4 + Math.floor(hash(i, 71) * 8); R(g, '#8d857a', x + 1, 0, 1, n); R(g, '#b98a3c', x, n, 3, 3); R(g, '#17131a', x + 1, n + 1); R(g, '#d7a53b', x + 1, n + 3, 1, 4); R(g, '#d7a53b', x + 2, n + 5); }
      }), 393, 26);
    },
    update(dt, me) {
      const near = me.x < 6 && me.y > 24.5;
      if (dark()) { time += dt; word = true; if (!dark()) { done = true; forced = false; } return; }                 // once it starts, leaving does not stop it
      if (done) { if (!near) { done = false; time = 0; } return; }
      time = near || forced ? time + dt : 0;
    },
    paint(g) { onLeft(g, face(Math.max(0, Math.ceil(COUNT - time))), 397, 50); if (word) onLeft(g, stay, 391, 66); },
    lights(g) { const u = 404, [x, y] = [OX - u, OY + (u >> 1) - 55]; if (time) g.drawImage(red, x - 26, y - 26); },
    over(g, me) {
      if (!dark()) return;
      const [x, y] = iso(me.x, me.y); g.globalAlpha = .93; R(g, '#020203', x - 600, y - 420, 1200, 840); g.globalAlpha = 1;
      onLeft(g, face(0), 397, 50);
    }
  };
}

// --- When the syringe has done its work: the mirror breaks, and she leaves something behind wherever she walks. ---
const CRACKS = Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.283 + hash(i, 81) * .5; return Array.from({ length: 30 }, (_, r) => [488 + Math.round(Math.cos(a) * r * .6 + hash(r >> 2, i) * 2), 40 + Math.round(Math.sin(a) * r + hash(r >> 2, i + 9) * 2)]); });
export function change() {
  let time = 0, drops = [], told = false;
  const facts = [], LINE = { x: TWINS[0], y: TWINS[1], z: 34, r: 3, facts: ['We liked your old face better.'] };
  return {
    facts,
    reset() { time = 0; drops = []; told = false; facts.length = 0; },
    update(dt, me, now) {
      if (!now.look()) { if (!time) return; } else time += dt;
      if (time < 1.5) return;                    // not while she is still changing
      const last = drops[drops.length - 1];
      if (!last || Math.hypot(me.x - last[0], me.y - last[1]) > .6) { drops.push([me.x, me.y, drops.length ? last[2] + 1 : 0]); if (drops.length > 40) drops.shift(); }
      const close = far(me, TWINS) < 3;
      if (close && !told && !now.facts.length) { facts.push(LINE); told = true; } else if (!close) facts.length = 0;
    },
    paint(g) {
      drops.forEach(([x, y, n], i) => {
        const a = x + hash(n, 1) * .5 - .25, b = y + hash(n, 2) * .5 - .25, r = 2 + Math.floor(hash(n, 3) * 4);
        g.globalAlpha = .3 + .5 * i / drops.length; pool(g, '#3f5a3a', a, b, r + 1); pool(g, n % 3 ? '#8fb56a' : '#e8804a', a, b, r);
      });
      g.globalAlpha = 1;
      if (time < 1.5) return;
      const reach = Math.min(30, (time - 1.5) * 60);
      for (const ray of CRACKS) for (let r = 0; r < reach; r++) {
        const [u, z] = ray[r]; if (u < 477 || u > 499 || z < 13 || z > 63) break;
        const x = OX + u, y = OY + (u >> 1) - z; R(g, '#2a363b', x, y); if (r % 3) R(g, '#f7fbfc', x + 1, y);
      }
    }
  };
}

// --- Wild flowers that push up through the floor around the crown while she is close, in a patch of summer light. ---
const CROWN = [25.4, 4.7], FLOWERS = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 6.283, r = .9 + hash(i, 91) * 1.1; return [CROWN[0] + Math.cos(a) * r, CROWN[1] + Math.sin(a) * r * .8, 4 + Math.floor(hash(i, 92) * 6), ['#f6efe2', '#f2a33c', '#6f8be0', '#e8685a'][i % 4]]; });
export function meadow() {
  let grown = 0;
  const sun = glow(46, '#ffe9a0', .05);
  return {
    reset() { grown = 0; },
    update(dt, me) { grown = Math.max(0, Math.min(1, grown + (far(me, CROWN) < 3 ? dt / 3 : -dt / 5))); },
    paint(g) {
      if (!grown) return;
      FLOWERS.forEach(([x, y, tall, c], i) => {
        const k = Math.max(0, Math.min(1, grown * 2 - i / 16)), n = Math.round(tall * k), [a, b] = iso(x, y); if (!n) return;
        R(g, '#4f8a4a', a, b - n, 1, n); R(g, '#3a6b3a', a + 1, b - (n >> 1), 2, 1);
        if (k === 1) { R(g, c, a - 1, b - n - 1, 3, 1); R(g, c, a, b - n - 2, 1, 3); R(g, c === '#f2a33c' ? '#8a3f1e' : '#f3cf63', a, b - n - 1); }
      });
    },
    lights(g) { if (!grown) return; const [x, y] = iso(...CROWN, 6); g.globalAlpha = grown; g.drawImage(sun, x - 46, y - 46); g.globalAlpha = 1; }
  };
}

// --- A reception desk at center right, with a bell and an open guest book; and snow that has blown in under the window. ---
export function hotel() {
  const spot = { x: 30.8, y: 16, z: 36, r: 2.6, facts: ['Guests checked in: 1. Guests checked out: 0.'] };
  return {
    facts: [spot],
    build(bg, thing) {
      for (const [c, x, y, r] of [['#7f9eac', .8, 27.6, 20], ['#7f9eac', .9, 28.9, 15], ['#b9d3de', .7, 27.5, 17], ['#b9d3de', .8, 28.8, 12], ['#e8f4f8', .5, 27.3, 12], ['#e8f4f8', .6, 28.6, 8]]) pool(bg, c, x, y, r);
      for (let i = 0; i < 60; i++) { const [x, y] = iso(.3 + hash(i, 41) * 3, 26.2 + hash(i, 42) * 3.6); R(bg, '#d8eaf0', x, y, 1 + i % 2); }
      thing(30.4, 14.4, 1.1, 3.2, g => {
        box(g, 30.4, 14.4, 0, 1.1, 3.2, 17, { t: '#6a4433', l: '#3f271f', r: '#2f1c17' });
        box(g, 30.3, 14.3, 17, 1.3, 3.4, 2, { t: '#7d5440', l: '#553627', r: '#3f271f' });
        box(g, 30.6, 15.4, 19, .7, 1, 1, { t: '#e9dfc6', l: '#b5a88c', r: '#9a8d72' });           // the guest book
        for (let i = 0; i < 4; i++) { const [x, y] = iso(30.7, 15.55 + i * .2, 20); R(g, i === 3 ? '#8c1f28' : '#6e6258', x, y, 5, 1); }
        const [x, y] = iso(30.9, 16.95, 19); R(g, '#2b2024', x - 4, y, 9, 2); disc(g, '#b98a3c', x, y - 2, 3); R(g, '#f3cf63', x - 1, y - 5, 2, 2); R(g, '#2b2024', x - 4, y + 1, 9, 1);
      });
    }
  };
}
