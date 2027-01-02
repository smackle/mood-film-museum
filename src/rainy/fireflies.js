// Grave of the Fireflies: a grassy bank in the front right corner, with a shelter, a pond and a tin of fruit drops.
// The fireflies drift over to her when she stands still. Each sweet from the tin wakes one more of them.
import { calm, iso, hash } from '../core/iso.js';
import { art, R, box, outline, face } from '../core/pixels.js';
import { pool } from '../core/side-room.js';
import { glow } from '../lobby/light.js';
import { limb } from '../cold/panels.js';
import { sound } from '../core/sound.js';
import { TUNES, clink } from './sounds.js';
import { clickable, ease } from './scene.js';

const BANK = [28, 4], POND = [27.1, 5.3], CRATE = [24.5, 6.6, .9, .9, 10];
const SWEETS = [['#e8685a', -.7, 1.3], ['#f3cf63', .3, 1.7], ['#8fc27a', 1.4, 1.5], ['#b98ad8', -1, .5], ['#f2a33c', 1.7, .6], ['#f6efe2', .9, 2.1]];      // colour, and where it lands from the crate
const AWAKE = 9, FLIGHT = .6, SHAKE = .4;        // fireflies out from the start; seconds a sweet is in the air, and an empty tin rattles

// The tin: red, with a round lid and fruit on the label
const fruit = (g, c, x, y) => { limb(g, [[x, y, 2.1]], ['#fff6e0', c, c]); R(g, '#4f8a4a', x, y - 3, 2, 1); };
const tin = outline(art(20, 26, g => {
  const RED = ['#f08a74', '#d9503f', '#b93a31', '#8c2a28'];
  limb(g, [[7, 3, 1.6], [13, 3, 1.6]], ['#ffffff', '#c3ccd2', '#8b979f']); R(g, '#8b979f', 5, 5, 10, 1);                // the lid
  for (let i = 0; i < 17; i++) R(g, RED[i < 1 ? 1 : i < 3 ? 0 : i < 11 ? 1 : i < 15 ? 2 : 3], 1 + i, 6, 1, 19);
  R(g, '#f3cf63', 1, 7, 17, 1); R(g, '#f3cf63', 1, 23, 17, 1); R(g, '#fbf3dc', 3, 9, 12, 12); R(g, '#e3d3ac', 14, 9, 1, 12);
  fruit(g, '#e8685a', 6, 13); fruit(g, '#f2a33c', 11, 13); fruit(g, '#8fc27a', 6, 18); fruit(g, '#a982d0', 11, 18);
}));
// Round boiled sweets, dusted with sugar
const sweets = SWEETS.map(([c]) => outline(art(10, 9, g => { limb(g, [[4, 4.5, 2.6], [6, 4.5, 2.6]], ['#ffffff', c, c, c]); R(g, 'rgba(70,30,40,.25)', 3, 6, 5, 1); R(g, '#ffffff', 3, 3, 2, 1); R(g, '#ffffff', 7, 5); })));
const slats = (wood, gap) => art(14, CRATE[4], (g, w, h) => { R(g, wood, 0, 0, w, h); R(g, gap, 0, 4, w, 1); R(g, gap, 0, h - 1, w, 1); R(g, gap, 2, 1, 1, 1); R(g, gap, w - 3, 1, 1, 1); R(g, gap, 2, 7, 1, 1); R(g, gap, w - 3, 7, 1, 1); });
// The way into the shelter: posts and a beam, a mat and a lit lantern inside, a mosquito net tied back on both sides
const doorway = art(26, 27, (g, w, h) => {
  R(g, '#2a2628', 2, 3, w - 4, h - 3); R(g, '#3f3431', 4, 8, w - 8, h - 8); R(g, '#a8915c', 4, h - 5, w - 8, 5); R(g, '#8a7446', 4, h - 3, w - 8, 1);
  R(g, '#5a4026', 12, 5, 1, 4); R(g, '#f7c65a', 10, 9, 5, 6); R(g, '#fff3c0', 11, 10, 2, 4); R(g, '#8a4f24', 10, 9, 5, 1); R(g, '#8a4f24', 10, 15, 5, 1);
  for (let y = 4; y < h - 1; y++) {
    const n = Math.max(2, Math.round(y < 15 ? 9 - (y - 4) * .6 : 2 + (y - 15) * .35));
    for (let i = 0; i < n; i++) { R(g, (i + y) % 3 ? '#a9d4c2' : '#dff0e6', 3 + i, y); R(g, (i + y) % 3 ? '#8fbfac' : '#c9e4d6', w - 4 - i, y); }
  }
  R(g, '#d9503f', 3, 15, 3, 1); R(g, '#d9503f', w - 6, 15, 3, 1);
  for (const x of [0, w - 3]) { R(g, '#8f6c48', x, 2, 3, h - 2); R(g, '#b08a5e', x, 2, 1, h - 2); } R(g, '#9c774f', 0, 0, w, 4); R(g, '#c29a6a', 0, 0, w, 1); R(g, '#5f452c', 0, 3, w, 1);
});

export function fireflies() {
  const [x, y, w, d, h] = CRATE, [tx, ty] = iso(x + w / 2, y + d / 2, h), shine = glow(13, '#d8f07a', .09);
  const landed = SWEETS.map(([, a, b]) => iso(x + a, y + b));
  const flies = Array.from({ length: AWAKE + SWEETS.length }, (_, i) => ({ x: 25 + hash(i, 1) * 6, y: 1.5 + hash(i, 2) * 6, z: 16 + hash(i, 3) * 26, phase: hash(i, 4) * 6.28, speed: .3 + hash(i, 5) * .4, sx: 0, sy: 0, light: 0 }));
  let taken = 0, age = FLIGHT, rattle = 0, trust = 0;              // trust: how far they have come over to her, 0 to 1
  const use = clickable([x + w / 2, y + d / 2], (sx, sy) => Math.abs(sx - tx) < 13 && sy > ty - 25 && sy < ty + 16, () => {
    if (taken < SWEETS.length) { taken++; age = 0; } else rattle = SHAKE;
    sound.once(clink); sound.play(TUNES.sweets);
  });
  return {
    hover: use.hover, click: use.click,
    reset() { taken = rattle = trust = 0; age = FLIGHT; },
    update(dt, me, t) {
      use.see(me); age = Math.min(FLIGHT, age + dt); rattle = Math.max(0, rattle - dt);
      const close = Math.hypot(me.x - BANK[0], me.y - BANK[1]) < 6.5;
      trust = ease(trust, close && !me.moving ? 1 : 0, dt * (me.moving ? .7 : .25));
      const time = calm ? 0 : t, pull = trust * .5;
      for (let i = 0; i < AWAKE + taken; i++) {
        const f = flies[i], a = time * f.speed + f.phase, fx = f.x + Math.sin(a) * 1.1, fy = f.y + Math.cos(a * .8) * 1.1;
        [f.sx, f.sy] = iso(fx + (me.x - fx) * pull, fy + (me.y - fy) * pull, f.z + Math.sin(a * 1.7) * 6);
        f.light = (.35 + .3 * Math.sin(time * 1.1 + f.phase)) * (1 + trust * .5);
      }
    },
    build(bg, thing) {
      pool(bg, '#5b7f5d', ...BANK, 80); pool(bg, '#6d936b', ...BANK, 72);
      for (let i = 0; i < 260; i++) {
        const a = hash(i, 11) * 6.283, r = Math.sqrt(hash(i, 12)) * 3.3, [sx, sy] = iso(BANK[0] + Math.cos(a) * r, BANK[1] + Math.sin(a) * r), n = 2 + Math.floor(hash(i, 13) * 4);
        R(bg, i % 3 ? '#4f7553' : '#93b57f', sx, sy - n, 1, n);
      }
      pool(bg, '#4a6b58', ...POND, 33); pool(bg, '#5b88a0', ...POND, 30); pool(bg, '#7fabbf', POND[0], POND[1] + .1, 24);
      { const [a, b] = iso(...POND); R(bg, '#b9d7e0', a - 14, b - 3, 12, 1); R(bg, '#b9d7e0', a + 2, b + 4, 10, 1); }
      thing(28.6, .5, 2.8, 2.2, g => {           // the shelter: a hollow in the bank, with a mosquito net in its mouth
        const [a, b] = iso(30, 2.1), TURF = ['#a5c78c', '#85ab74', '#668c62', '#4c6e50'];
        limb(g, [[a - 16, b - 13, 15], [a + 2, b - 15, 21], [a + 19, b - 9, 15]], TURF);
        for (let i = 0; i < 26; i++) { const dx = Math.round((hash(i, 15) - .5) * 52), dy = Math.round(hash(i, 16) * 16); R(g, i % 2 ? '#b9d69c' : '#5b8058', a + dx, b - 24 + dy + (Math.abs(dx) >> 2), 1, 3); }
        face(g, doorway, a - 22, b - 3, 1);
      });
      thing(x, y, w, d, g => box(g, x, y, 0, w, d, h, { t: '#b8976c', l: '#7c6244', r: '#624c36', al: slats('#8f7250', '#4a3828'), ar: slats('#735a40', '#3d2e22') }), { anim(g, t) {
        g.drawImage(tin, tx - 10 + (rattle && !calm ? Math.round(Math.sin(t * 40)) : 0), ty - 23);
        for (let i = 0; i < taken; i++) {
          const k = i === taken - 1 ? age / FLIGHT : 1, [a, b] = landed[i];
          const sx = Math.round(tx + (a - tx) * k), sy = Math.round(ty - 20 + (b - ty + 20) * k - Math.sin(k * Math.PI) * 12);
          g.drawImage(sweets[i], sx - 5, sy - 7);
        }
      } });
    },
    lights(g) { for (let i = 0; i < AWAKE + taken; i++) { const f = flies[i]; g.globalAlpha = Math.min(1, f.light + .2); g.drawImage(shine, f.sx - 13, f.sy - 13); } g.globalAlpha = 1; },
    air(g) { for (let i = 0; i < AWAKE + taken; i++) { const f = flies[i]; g.globalAlpha = Math.min(1, f.light + .25); R(g, '#f0ffa8', f.sx, f.sy, 2, 2); } g.globalAlpha = 1; }
  };
}
