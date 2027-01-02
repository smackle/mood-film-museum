// Props that stand around the Cold room, each with one quiet trick. Same shape as details.js:
// build(bg, thing) once, then update(dt, me), paint(g, t), lights(g, t), hover, click, reset and facts, where needed.
import { OX, OY, calm, iso, hash } from '../core/iso.js';
import { art, R, box, poly, text, outline, onRight } from '../core/pixels.js';
import { pool } from '../core/side-room.js';
import { glow } from '../lobby/light.js';
import { hero, walk, blink } from '../lobby/characters.js';
import { limb } from './panels.js';

const WOOD = { t: '#6a4433', l: '#3f271f', r: '#2f1c17' }, METAL = { t: '#8d979b', l: '#5f696d', r: '#454d51' }, BRASS = ['#f3cf63', '#c9963c', '#8a6226'];
const gone = (me, x, y) => Math.hypot(me.x - x, me.y - y);

// --- Room service by the reception desk. Under the lid, a hand stands on a silver plate and beckons. ---
export function trolley() {
  const [x, y, w, d] = [28.4, 19.6, 1.7, 1], middle = iso(x + w / 2, y + d / 2, 18);
  const lid = outline(art(26, 16, g => { limb(g, [[13, 14, 10]], ['#f2f6f7', '#c3ced2', '#93a0a5', '#6b777c']); g.clearRect(0, 13, 26, 3); R(g, '#dfe7ea', 2, 12, 22, 1); limb(g, [[13, 3, 1.6]], BRASS); }));
  const PALE = ['#eceadb', '#cfd0bf', '#a5aa9a', '#747a6e'], BEATS = 12;
  // The fingers from first to little: where each leaves the palm, and its tip when stretched out
  const FINGERS = [[13, 19, 10.5, 7], [17, 18, 16.5, 4], [21, 18, 22.5, 6], [24.5, 20, 28.5, 11]];
  const hands = Array.from({ length: BEATS }, (_, n) => outline(art(36, 43, g => {
    limb(g, [[9, 38, 3.6], [27, 38, 3.6]], ['#f2f6f7', '#c3ced2', '#93a0a5']); R(g, '#ffffff', 9, 36, 18, 1);   // the plate
    limb(g, [[18, 34, 4], [18, 27, 4.4]], PALE); limb(g, [[15.5, 23, 5], [20.5, 23, 5]], PALE);                 // wrist and palm
    limb(g, [[13, 26, 2.6], [7.5, 21, 2.1], [5, 16, 1.8]], PALE); R(g, '#5d4a5c', 4, 15, 2, 2);                  // thumb
    FINGERS.forEach(([x, y, tx, ty], i) => {     // they fold one after another, little finger first
      const long = 1 - .5 * Math.max(0, Math.sin(n / BEATS * 6.283 - (3 - i) * .55)), ex = x + (tx - x) * long, ey = y + (ty - y) * long;
      limb(g, [[x, y, 2.2], [ex, ey, 1.8]], PALE); R(g, '#5d4a5c', Math.round(ex) - 1, Math.round(ey) - 1, 2, 2);               // dark nails
    });
    for (const x of [15, 19, 23]) R(g, PALE[3], x, 17, 1, 3);                                                    // the gaps between them
    limb(g, [[14.5, 34, 3], [21.5, 34, 3]], ['#f7f7f3', '#d3d6d8', '#a4a9ad']); R(g, '#8a2a34', 20, 33, 3, 3);  // a white cuff, stained
  })));
  let open = false, me = null;
  const on = (sx, sy) => Math.abs(sx - middle[0]) < 16 && sy > middle[1] - (open ? 38 : 18) && sy < middle[1] + 10;
  return {
    reset() { open = false; },
    update(dt, who) { me = who; },
    hover: (sx, sy) => on(sx, sy) ? { hand: true } : null,
    click(sx, sy) { if (!on(sx, sy) || !me || gone(me, x + w / 2, y + d / 2) > 4) return false; open = !open; return true; },
    build(bg, thing) {
      thing(x, y, w, d, g => {
        for (const [a, b] of [[x, y], [x + w - .12, y], [x, y + d - .12], [x + w - .12, y + d - .12]]) box(g, a, b, 0, .12, .12, 16, METAL);
        box(g, x, y, 4, w, d, 2, METAL); box(g, x, y, 15, w, d, 3, { t: '#eef2f0', l: '#c9d0cd', r: '#a9b2b0' });      // a white cloth, its edge frozen stiff
        for (let i = 0; i < 9; i++) { const [a, b] = iso(x + i * w / 9 + .1, y + d, 15); R(g, '#d8f0f6', a, b, 1, 2 + Math.floor(hash(i, 11) * 5)); }
      }, { anim(g, t) {
        const [a, b] = middle;
        if (!open) { g.drawImage(lid, a - 13, b - 13); return; }
        const [fx, fy] = iso(x + .4, y + d + .7); g.drawImage(lid, fx - 13, fy - 12);                            // the lid, set down on the floor
        g.drawImage(hands[calm ? 0 : Math.floor(t * 6) % BEATS], a - 18, b - 38);
      } });
    }
  };
}

// --- The lift. Its needle drops one floor a minute. At the bottom the doors open a crack. ---
export function lift() {
  const AT = 360, FLOORS = 4, EACH = 60, OPEN = 8;
  const dials = Array.from({ length: FLOORS }, (_, n) => art(26, 14, g => {
    limb(g, [[13, 13, 12]], ['#e9dfc6', '#cdbf9f', '#a5977a']); g.clearRect(0, 13, 26, 1);
    for (let i = 0; i < FLOORS; i++) { const a = Math.PI * (1.12 + i * .253); R(g, i === FLOORS - 1 ? '#a3151f' : '#2b2024', Math.round(13 + Math.cos(a) * 9), Math.round(13 + Math.sin(a) * 9), 2, 2); }
    const a = Math.PI * (1.12 + n * .253); for (let r = 0; r < 8; r++) R(g, '#8a1f28', Math.round(13 + Math.cos(a) * r), Math.round(12 + Math.sin(a) * r));
  }));
  const crack = art(12, 56, (g, w, h) => {
    R(g, '#050406', 3, 0, 6, h);
    for (const [x, y, s] of [[1, 30, 1], [1, 41, 1], [7, 35, -1], [7, 47, -1]]) for (let i = 0; i < 3; i++) { R(g, '#d9cbb8', x + (s < 0 ? 1 : 0), y + i * 2, 4, 1); R(g, '#9a8b7a', x + (s < 0 ? 1 : 0), y + i * 2 + 1, 4, 1); }   // small fingers round both edges
  });
  let time = 0;
  return {
    reset() { time = 0; },
    build(bg) {
      onRight(bg, art(48, 92, (g, w, h) => {
        R(g, '#1b1418', 0, 0, w, h); R(g, '#5b4a34', 2, 2, w - 4, h - 2); R(g, '#8a6f46', 2, 2, w - 4, 1); R(g, '#1b1418', 7, 31, w - 14, h - 31);
        for (const x of [8, 25]) { R(g, '#4a4f54', x, 32, 15, h - 32); R(g, '#656c72', x, 32, 1, h - 32); R(g, '#383c41', x + 3, 38, 9, 20); R(g, '#383c41', x + 3, 64, 9, 22); R(g, '#656c72', x + 3, 38, 9, 1); R(g, '#656c72', x + 3, 64, 9, 1); }
        R(g, '#c9963c', 42, 60, 3, 5); R(g, '#8a1f28', 43, 62);                  // the call button
      }), AT, 0);
    },
    update(dt) { time += dt; if (time > EACH * (FLOORS - 1) + OPEN) time = 0; },
    paint(g) {
      const n = Math.min(FLOORS - 1, Math.floor(time / EACH));
      onRight(g, dials[n], AT + 11, 72 - 9);
      if (n === FLOORS - 1) onRight(g, crack, AT + 18, 2);
    }
  };
}

// --- A cabinet of motel keys outside the shower room. One is missing; the woman in the chair has it. ---
export function keys() {
  return { build(bg) {
    onRight(bg, art(28, 30, (g, w, h) => {
      R(g, '#1b1418', 0, 0, w, h); R(g, '#5a3a2c', 1, 1, w - 2, h - 2); R(g, '#7d5440', 1, 1, w - 2, 1); R(g, '#33211b', 3, 3, w - 6, h - 6);
      for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) {
        const x = 5 + i * 5, y = 5 + j * 8; R(g, '#c9cdd0', x + 1, y);
        if (i === 2 && j === 1) { R(g, '#4a3128', x, y + 1, 3, 6); continue; }   // only a paler patch where it hung
        R(g, BRASS[1], x, y + 1, 3, 2); R(g, BRASS[0], x + 1, y + 3, 1, 3); R(g, i % 2 ? '#8a2a34' : '#2f5f6a', x, y + 5, 2, 2);
      }
    }), 94, 36);
  } };
}

// --- A shelf of broken toys. They look at you, but only once you look away. ---
const toy = (body, head, extra) => [-1, 0, 1].map(turn => outline(art(14, 18, g => {
  limb(g, [[7, 13, 3.6]], body); extra(g, turn); limb(g, [[7, 7, 3.4]], head);
  const x = 5 + turn * 2; R(g, '#120c14', x, 6, 1, 2); R(g, turn ? '#f3e9c8' : '#120c14', x + 3, 6, 1, 2);
})));
export function toys() {
  const [x, y, w, d] = [.1, 7.4, .9, 2.75];
  const BEAR = ['#b98a5a', '#8d643c', '#5f4127'], RABBIT = ['#d9d3cc', '#aaa29b', '#77706a'], TIN = ['#8fb0b8', '#5f838c', '#3d5960'];
  const all = [
    toy(BEAR, BEAR, (g, n) => { limb(g, [[4 + n, 4, 1.6]], BEAR); limb(g, [[10 + n, 4, 1.6]], BEAR); R(g, '#e9dfc6', 6, 13, 3, 1); R(g, '#e9dfc6', 7, 12, 1, 3); }),       // stuffing showing
    toy(RABBIT, RABBIT, (g, n) => { limb(g, [[5 + n, 4, 1.3], [4 + n, 1, 1]], RABBIT); R(g, '#77706a', 9 + n, 3, 2, 1); }),                                                 // one ear torn off
    toy(TIN, TIN, (g, n) => { R(g, '#c4403a', 7 + n, 1, 1, 3); R(g, '#3d5960', 4, 12, 7, 1); R(g, '#f3cf63', 5, 14, 1, 1); R(g, '#1b2a2e', 8, 14, 2, 1); })];
  const spots = [5, 17, 29].map((i, n) => { const [a, b] = iso(x + w, y + d); return [a + i, b - (i >> 1) - (n === 1 ? 2 : 2)]; });
  const LOOKS = { front: [0, 1], back: [0, -1], side: [1, 0], left: [-1, 0] };
  let turns = [0, 0, 0];
  return {
    reset() { turns = [0, 0, 0]; },
    update(dt, me) {
      const [hx, hy] = iso(me.x, me.y), [sx, sy] = iso(x + w, y + d / 2), dx = sx - hx, dy = sy - hy, n = Math.hypot(dx, dy) || 1, [lx, ly] = LOOKS[me.dir];
      if ((dx * lx + dy * ly) / n > .3) return;  // she is looking: nothing moves
      turns = spots.map(([a]) => hx + 0 > a + 20 ? 1 : hx < a - 6 ? -1 : 0);
    },
    build(bg, thing) {
      thing(x, y, w, d, g => box(g, x, y, 0, w, d, 30, { ...WOOD, ar: art(44, 30, (g, w, h) => {
        R(g, '#3f271f', 0, 0, w, h); R(g, '#120c0e', 2, 3, w - 4, h - 8); R(g, '#6a4433', 0, 0, w, 2); R(g, '#553627', 1, h - 5, w - 2, 3);
        for (let i = 0; i < 6; i++) R(g, '#2b1c17', 3 + Math.floor(hash(i, 15) * 36), 4 + Math.floor(hash(i, 16) * 16), 1, 3);
      }) }), { anim(g) { spots.forEach(([a, b], i) => g.drawImage(all[i][turns[i] + 1], a, b - 21)); } });
    }
  };
}

// --- A locked steel box with three switches, by the leg. Two do nothing. The third starts the countdown. ---
export function switches(countdown) {
  const [x, y, w, d, h] = [3.8, 29.5, 1.5, .8, 19], [a, b] = iso(x, y + d, h);
  let up = [false, false, false], me = null;
  const which = (sx, sy) => { const i = Math.floor((sx - a) / 8), top = b + ((sx - a) >> 1); return i >= 0 && i < 3 && sy > top - 4 && sy < top + h ? i : -1; };
  return {
    reset() { up = [false, false, false]; },
    update(dt, who) { me = who; },
    hover: (sx, sy) => which(sx, sy) >= 0 ? { hand: true } : null,
    click(sx, sy) {
      const i = which(sx, sy); if (i < 0 || !me || gone(me, x + w / 2, y + d / 2) > 4) return false;
      up[i] = !up[i]; if (i === 2 && up[i]) countdown.start();
      return true;
    },
    build(bg, thing) {
      thing(x, y, w, d, g => box(g, x, y, 0, w, d, h, { ...METAL, al: art(24, h, (g, w, h) => {
        R(g, '#5f696d', 0, 0, w, h); R(g, '#8d979b', 0, 0, w, 1); R(g, '#3a4145', 0, h - 2, w, 2); for (let i = 0; i < 8; i++) R(g, '#7a4a2c', Math.floor(hash(i, 17) * 22), Math.floor(hash(i, 18) * h), 2, 1);
        for (let i = 0; i < 3; i++) R(g, '#22282b', 2 + i * 8, 4, 4, 9);
      }) }), { anim(g) {
        up.forEach((on, i) => { const sx = a + 3 + i * 8, sy = b + ((3 + i * 8) >> 1); R(g, '#dfe4e5', sx, sy + (on ? 5 : 9), 2, 3); R(g, on ? (i === 2 ? '#ff3b30' : '#6b2a24') : '#2b1214', sx, sy + 2, 2, 1); });
      } });
    }
  };
}

// --- A dressing table beside the white room. Each time she passes, the face in the glass is older. ---
export function vanity() {
  const OLD = 5, mix = (a, b, k) => Math.round(a + (b - a) * k);
  const TO = new Map([[0x2f2422, 0xd9d6d0], [0x574540, 0xf4f2ec], [0x701c27, 0xb5b1aa], [0xa62f3a, 0xd9d6d0], [0xf0a262, 0xb3a58c], [0xc9773d, 0x7f7460], [0xab463c, 0x5d4a42]]);
  const faces = Array.from({ length: OLD + 1 }, (_, n) => art(18, 24, (g, w, h) => {
    g.drawImage(hero.front[0], -1, 3); const k = n / OLD, img = g.getImageData(0, 0, w, h), p = img.data;
    for (let i = 0; i < p.length; i += 4) {
      const from = p[i] << 16 | p[i + 1] << 8 | p[i + 2], to = TO.get(from); if (!p[i + 3] || to === undefined) continue;
      p[i] = mix(p[i], to >> 16, k); p[i + 1] = mix(p[i + 1], to >> 8 & 255, k); p[i + 2] = mix(p[i + 2], to & 255, k);
    }
    g.putImageData(img, 0, 0);
    if (n > 1) { R(g, '#8f7f68', 6, 13, 2, 1); R(g, '#8f7f68', 11, 13, 2, 1); } if (n > 3) { R(g, '#2b2024', 6, 11, 2, 2); R(g, '#2b2024', 11, 11, 2, 2); R(g, '#8f7f68', 9, 8, 1, 2); }
    g.globalCompositeOperation = 'destination-over'; R(g, '#39464d', 0, 0, w, h); R(g, '#4a5a62', 0, 0, w, 9);
  }));
  const empty = art(18, 24, (g, w, h) => { R(g, '#1d262b', 0, 0, w, h); R(g, '#2b373d', 0, 0, w, 9); }), warm = glow(30, '#ffdf9a', .05);
  let age = -1, near = false;
  return {
    reset() { age = -1; near = false; },
    update(dt, me) { const d = gone(me, 26.8, 1); if (!near && d < 3) { near = true; age = Math.min(OLD, age + 1); } else if (d > 4.5) near = false; },
    build(bg, thing) {
      onRight(bg, art(28, 36, (g, w, h) => {
        R(g, '#1b1418', 1, 1, w - 2, h - 2); R(g, '#e9dfe2', 2, 2, w - 4, h - 4); R(g, '#1b1418', 4, 5, w - 8, h - 10);
        for (let y = 4; y < h - 3; y += 6) for (const x of [1, w - 4]) { R(g, '#fff6d8', x, y, 3, 3); R(g, '#ffd88a', x, y + 2, 3, 1); }
      }), 414, 22);
      thing(25.95, .1, 1.7, .8, g => {
        box(g, 25.95, .1, 0, 1.7, .8, 18, { t: '#efe4e6', l: '#c9b8bd', r: '#a8969c' });
        for (const [a, c] of [[26.2, '#e8685a'], [26.5, '#f3cf63'], [27.3, '#8fb0b8']]) { const [sx, sy] = iso(a, .6, 18); R(g, c, sx - 1, sy - 5, 3, 5); R(g, '#fff6ee', sx, sy - 6); }       // pots and bottles
        const [sx, sy] = iso(26.8, .9, 10); R(g, '#8a6226', sx - 2, sy, 4, 1);
      });
    },
    paint(g) { onRight(g, near ? faces[Math.max(0, age)] : empty, 419, 28); },
    lights(g) { const [x, y] = [OX + 428, OY + 214 - 42]; g.drawImage(warm, x - 30, y - 30); }
  };
}

// --- A table laid for a feast. The flowers on it breathe, and the tall chair has a card on it. Click the chair to sit down. ---
export function feast() {
  const [x, y, w, d] = [24.6, 27, 5.4, 1.6], COLOURS = ['#f6efe2', '#f2a33c', '#6f8be0', '#e8685a', '#b98ad8'];
  const PALE = { t: '#c9b48a', l: '#8f7a54', r: '#6d5b3d' };
  const SEAT = [27.02, 26.75];                   // between the chair and the table, just wide enough for her
  const [cx, cy] = iso(27.02, 25.75);
  let me = null, asked = false, sitting = false;
  const on = (sx, sy) => Math.abs(sx - cx) < 13 && sy > cy - 42 && sy < cy + 10;
  // Her own sprites lowered onto the chair: everything above the lap drops, over the top of the skirt
  const lower = img => art(img.width, img.height, g => { const lap = img.height - 11; g.drawImage(img, 0, lap, img.width, 11, 0, lap, img.width, 11); g.drawImage(img, 0, 0, img.width, lap, 0, 5, img.width, lap); });
  const made = new Map(), seated = look => {
    if (!made.has(look)) { const still = lower(look.hero.front[0]), shut = lower(look.blink.front); made.set(look, { hero: { front: [still] }, walk: look.walk, blink: { front: shut } }); }
    return made.get(look);
  }, herself = { hero, walk, blink };
  return {
    reset() { asked = sitting = false; },
    look: now => sitting ? seated(now || herself) : now,                          // now: how she looks standing up, or null for her usual self
    hover: (sx, sy) => on(sx, sy) ? { hand: true } : null,
    click(sx, sy) {                              // from too far away, she just walks over
      if (!on(sx, sy) || !me || gone(me, ...SEAT) > 4) return false;
      asked = !sitting; return true;
    },
    update(dt, who) {
      me = who;
      if (asked) { asked = false; sitting = true; [me.x, me.y] = SEAT; me.dir = 'front'; me.moving = false; return 'moved'; }
      if (sitting && gone(me, ...SEAT) > .02) sitting = false;                   // any step and she is up again
      if (sitting) me.dir = 'front';
    },
    facts: [{ x: 27.1, y: 26, z: 40, r: 2.4, facts: ['Everyone else is already seated.'] }],
    build(bg, thing) {
      thing(26.4, 25.6, 1.25, .9, g => {         // the tall chair at the far side
        box(g, 26.4, 25.6, 0, 1.25, .15, 38, { ...PALE, al: art(20, 38, (g, w, h) => { R(g, PALE.l, 0, 0, w, h); R(g, '#a8916a', 0, 0, w, 1); R(g, '#f6efe2', 1, 5, 18, 10); text(g, 'YOU', 2, 7, '#8a1f28'); }) });
        box(g, 26.4, 25.75, 0, 1.25, .75, 9, PALE);
      });
      thing(x, y, w, d, g => {
        box(g, x, y, 0, w, d, 14, { t: '#f1ece0', l: '#d6cdb8', r: '#b5ab94' });
        for (let i = 0; i < 20; i++) { const [a, b] = iso(x + .1 + i * w / 20, y + d, 14); R(g, '#c4403a', a, b + 4, 2, 2); R(g, '#4f6fd0', a + 2, b + 8, 1, 2); }           // a stitched border
        for (const a of [.5, 1.6, 3.8, 4.9]) { const [sx, sy] = iso(x + a, y + 1.1, 14); R(g, '#8fa0a5', sx - 5, sy - 1, 10, 3); R(g, '#fbfaf4', sx - 4, sy - 2, 8, 3); R(g, '#8a2a34', sx - 1, sy - 1, 3, 1); }
      }, { anim(g, t) {
        for (let i = 0; i < 13; i++) {
          const [a, b] = iso(x + .35 + i * .39, y + .45 + (i % 3) * .16, 15), breath = calm ? 1 : Math.sin(t * 1.3 + i * .25), r = 2 + Math.round(breath * .8 + .3), c = COLOURS[i % 5];
          R(g, '#4f8a4a', a - 3, b - 1, 7, 2); R(g, c, a - r, b - 3, r * 2 + 1, 2); R(g, c, a - 1, b - 2 - r, 3, r * 2); R(g, c === '#f2a33c' ? '#8a3f1e' : '#f3cf63', a, b - 3, 1, 2);
        }
      } });
      for (const a of [25.2, 27, 28.8]) thing(a, 29.3, .8, .7, g => box(g, a, 29.3, 0, .8, .7, 8, PALE));         // stools on the near side
    }
  };
}

// --- A carved pumpkin near the way out. Its candle dies when someone is on his way. ---
export function pumpkin(shower) {
  const AT = [22.4, 30.5], carve = lit => outline(art(28, 24, g => {
    const SKIN = ['#f09a3a', '#d9772a', '#a8531f', '#6e3316']; limb(g, [[7, 15, 6]], SKIN); limb(g, [[20, 15, 6]], SKIN); limb(g, [[13.5, 15, 7]], SKIN);
    limb(g, [[13, 7, 1.5], [15, 3, 1.3]], ['#7d8a45', '#56612f']);
    const c = lit ? '#ffe27a' : '#1a0d0a', e = lit ? '#ffb13d' : '#0d0706';
    R(g, c, 7, 11, 4, 2); R(g, c, 8, 13, 2, 1); R(g, c, 17, 12, 4, 1); R(g, c, 16, 11, 2, 1); R(g, c, 18, 13, 2, 1);           // two mismatched eyes
    for (let i = 0; i < 13; i++) R(g, i % 4 === 3 ? '#a8531f' : e, 7 + i, 17 + (i < 3 ? i >> 1 : i > 9 ? (12 - i) >> 1 : 1), 1, 3);       // a crooked grin
  }));
  const lit = carve(true), out = carve(false), warm = glow(36, '#ff9a3a', .06);
  return {
    build(bg, thing) { thing(AT[0] - .7, AT[1] - .5, 1.4, 1, g => pool(g, '#0d0706', ...AT, 11), { raw: 1, anim(g) { const [a, b] = iso(...AT); g.drawImage(shower.coming() ? out : lit, a - 14, b - 19); } }); },
    lights(g, t) { if (shower.coming()) return; const [a, b] = iso(...AT, 8); g.globalAlpha = calm ? 1 : .8 + .2 * Math.sin(t * 3); g.drawImage(warm, a - 36, b - 36); g.globalAlpha = 1; }
  };
}

// --- A floor drain with a paper lantern hanging in the air above it. It drifts away from you, and it laughs. ---
export function lantern(pets) {
  const DRAIN = [28.4, 23.4], spot = { x: 0, y: 0, z: 62, r: 2.6, facts: ['tee hee', 'this way', 'nearly'] };
  const img = outline(art(18, 30, g => {
    limb(g, [[9, 10, 7]], ['#f6e3b0', '#e8c37a', '#c48f4a', '#8d5f30']); for (const y of [5, 9, 13]) R(g, '#a8743a', 3, y, 12, 1);
    R(g, '#2b2024', 6, 2, 6, 2); R(g, '#2b2024', 6, 17, 6, 1); for (let y = 18; y < 28; y++) R(g, '#8a2a34', 9 + (y % 4 > 1 ? 1 : 0), y);           // a tassel with nobody holding it
  }));
  const it = { x: 0, y: 0, z: 26, img }, warm = glow(34, '#ffc86a', .06);
  let px = 0, py = 0, time = 0;
  const place = () => { it.x = DRAIN[0] + px; it.y = DRAIN[1] + py; it.z = 26 + (calm ? 0 : Math.round(Math.sin(time * 1.4) * 2)); spot.x = it.x; spot.y = it.y; };
  place(); pets.push(it);
  return {
    facts: [spot],
    reset() { px = py = time = 0; place(); },
    build(bg) { pool(bg, '#2a2c30', ...DRAIN, 15); pool(bg, '#08080a', ...DRAIN, 12); const [a, b] = iso(...DRAIN); for (let i = -8; i <= 8; i += 4) R(bg, '#4a4f54', a + i, b - 4, 2, 8); R(bg, '#4a4f54', a - 11, b, 22, 1); },
    update(dt, me) {
      time += dt;
      const dx = it.x - me.x, dy = it.y - me.y, n = Math.hypot(dx, dy) || 1;
      if (n < 4) { px += dx / n * dt * 2.2; py += dy / n * dt * 2.2; } else { px -= px * dt * .4; py -= py * dt * .4; }
      const r = Math.hypot(px, py); if (r > 2.8) { px *= 2.8 / r; py *= 2.8 / r; }        // no farther than this, so it can be cornered
      place();
    },
    lights(g) { const [a, b] = iso(it.x, it.y, it.z + 18); g.drawImage(warm, a - 34, b - 34); }
  };
}
