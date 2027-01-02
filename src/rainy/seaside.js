// Submarine: a strip of winter beach in the left bottom corner. The camera on the tripod takes instant photos,
// which develop on a string along the wall. In the last one somebody is missing.
import { OX, OY, D, calm, iso, unIso, hash } from '../core/iso.js';
import { art, R, disc, poly, put, outline, onLeft } from '../core/pixels.js';
import { glow } from '../lobby/light.js';
import { limb } from '../cold/panels.js';
import { createPhotos, STRING } from './photos.js';
import { sound } from '../core/sound.js';
import { TUNES, shutter } from './sounds.js';
import { bake, clickable } from './scene.js';

const SHORE = 7, REACH = 6, WATER = 1.5;         // in tiles: how far the sand runs along the wall and out from it, and the sea's width
const CAMERA = [3.9, 29.2], DEVELOP = 5, FLASH = .6, RED = '#d0483c';        // seconds a photo takes to develop, and the flash to fade
const HEARD = 5.5, DYING = 3;                    // how many tiles from the camera the waves carry, and the seconds they take to die away

export function seaside() {
  const photos = createPhotos();
  const foam = bake(0, D - 5.8, .9, 5.8, 0, g => {
    for (let b = D - 5.8; b < D - .1; b += .03) { const [sx, sy] = iso(.35 + Math.sin(b * 2.3) * .18, b); R(g, '#f2f7f6', sx - 1, sy, 3, 1); if (hash(Math.floor(b * 9), 3) > .6) R(g, '#dbe9ea', sx - 7, sy - 2, 2, 1); }
  }, { raw: true });
  const [cx, cy] = iso(...CAMERA), flash = glow(60, '#ffffff', .07);
  const sprite = outline(art(20, 42, g => {
    for (let i = 0; i < 24; i++) { R(g, '#6b5a4a', 9 - (i >> 2), 17 + i, 2); R(g, '#8a745e', 10 + (i >> 2), 17 + i, 2); } R(g, '#57493c', 10, 17, 1, 20);
    R(g, '#f1ede2', 2, 5, 16, 12); R(g, '#c9c4b6', 2, 14, 16, 3); R(g, '#2b2f38', 4, 15, 12, 1); disc(g, '#3a3f4a', 10, 10, 3); R(g, '#8fb0c8', 9, 9, 2, 2); R(g, '#fff6d0', 3, 6, 4, 2); R(g, RED, 14, 6, 2, 2); R(g, '#c9c4b6', 7, 2, 6, 3);
    for (const [i, c] of ['#d0483c', '#f2a33c', '#f3cf63', '#6f9f7a', '#5a86d0'].entries()) R(g, c, 15, 9 + i, 2);
  }));
  const coat = outline(art(36, 64, g => {        // a red duffel coat on a stand: hood, toggles, and sleeves hanging free
    const WOOD = ['#a98362', '#7a5f46', '#57432f'], WOOL = ['#ee7a66', '#d9503f', '#b93a31', '#8c2a28'], LINING = ['#f6ead2', '#dccba8'];
    limb(g, [[18, 3, 1.6], [18, 60, 1.3]], WOOD); for (const x of [8, 28]) limb(g, [[18, 54, 1.3], [x, 61, 1.5]], WOOD);
    for (const s of [-1, 1]) limb(g, [[18, 7, 1.2], [18 + s * 7, 6, 1.1], [18 + s * 9, 3, 1.2]], WOOD);          // hooks
    limb(g, [[12, 11, 4], [24, 11, 4]], WOOL); limb(g, [[14, 12, 2.4], [22, 12, 2.4]], LINING);                   // the hood, open
    for (const s of [-1, 1]) { limb(g, [[18 + s * 8, 18, 3.6], [18 + s * 12, 29, 3.2], [18 + s * 13, 38, 2.8]], WOOL); R(g, WOOL[3], s < 0 ? 3 : 29, 38, 5, 2); }
    for (let y = 15; y < 48; y++) {              // the body, wider at the hem
      const n = Math.min(y - 8, 8 + ((y - 15) >> 3)); R(g, WOOL[1], 18 - n, y, n * 2); R(g, WOOL[0], 18 - n + 1, y, 2); R(g, WOOL[2], 18 + n - 4, y, 2); R(g, WOOL[3], 18 + n - 2, y, 2);
    }
    R(g, WOOL[3], 18, 16, 1, 32); R(g, WOOL[3], 7, 47, 22); R(g, WOOL[3], 10, 24, 1, 22); R(g, WOOL[3], 26, 24, 1, 22);
    for (const y of [20, 27, 34]) { R(g, '#e9d9b4', 13, y, 10, 1); R(g, '#3f2d22', 15, y - 1, 6, 3); R(g, '#c9a878', 16, y - 1, 4, 1); }       // toggles on their cords
    for (const x of [11, 20]) { R(g, WOOL[3], x, 38, 6, 7); R(g, WOOL[1], x + 1, 40, 4, 4); R(g, WOOL[0], x, 38, 6, 1); }                           // pockets
  }));
  let taken = 0, age = DEVELOP;                  // photos on the string; seconds since the last one
  const use = clickable(CAMERA, (sx, sy) => Math.abs(sx - cx) < 11 && sy > cy - 42 && sy < cy + 4, () => {
    if (age > 1) { taken = taken % photos.count + 1; age = 0; sound.once(shutter); sound.play(TUNES.beach); }                  // after the last, the string is cleared for a new film
  });
  return {
    hover: use.hover, click: use.click, under: photos.under,
    facts: [{ x: 1.3, y: 23.5, z: 56, r: 2, facts: ['A red duffel coat. There is a burnt-out sparkler in the pocket.'] }],
    reset() { taken = 0; age = DEVELOP; },
    update(dt, me) {
      use.see(me); age = Math.min(DEVELOP, age + dt);
      if (Math.hypot(me.x - CAMERA[0], me.y - CAMERA[1]) > HEARD) sound.stop(TUNES.beach, DYING);      // does nothing unless they are playing
    },
    build(bg, thing) {
      poly(bg, [iso(0, D - SHORE), iso(REACH, D - SHORE), iso(REACH, D), iso(0, D)], (sx, sy) => {
        const [a, b] = unIso(sx + .5, sy + .5), out = Math.hypot(a / REACH, (D - b) / SHORE) + (hash(sx >> 2, sy >> 1) - .5) * .06;
        if (out > 1) return 'transparent';
        const sea = WATER + Math.sin(b * 2.3) * .2;
        if (a < sea) return hash(sx >> 3, sy) > .86 ? '#a9cbd4' : a < sea * .6 ? '#5d8a9c' : '#759fae';
        return a < sea + .8 ? '#a8987a' : hash(sx, sy) > .9 ? '#b7a684' : out > .93 ? '#b3a283' : '#cbb994';
      });
      for (const [a, b, c] of [[3.2, 28.4, '#f4ebe0'], [4.1, 30.6, '#e8a58f'], [2.9, 31, '#f4ebe0'], [4.6, 27.8, '#e8a58f']]) { const [sx, sy] = iso(a, b); R(bg, '#8f8064', sx - 1, sy + 1, 4, 1); R(bg, c, sx - 1, sy - 1, 3, 2); }       // shells
      onLeft(bg, art(STRING[1], 7, (g, w) => { for (let i = 0; i < w; i++) R(g, '#3a4557', i, 1 + Math.round(Math.sin(i / w * Math.PI) * 4)); }), STRING[0], STRING[2]);
      thing(CAMERA[0] - .3, CAMERA[1] - .3, .6, .6, g => put(g, sprite, ...CAMERA), { raw: 1 });
      thing(.95, 23.15, .7, .7, g => put(g, coat, 1.3, 23.6), { raw: 1 });
    },
    paint(g, t) {
      const s = calm ? 0 : Math.sin(t * .6) * 9, far = Math.round(s), slow = Math.round(s * .6);
      const at = Math.round(WATER * 16) - 4;     // the waves run out along the floor: 2 px across for 1 down
      g.drawImage(foam.img, foam.left + at + far, foam.top + ((at + far) >> 1));
      g.globalAlpha = .5; g.drawImage(foam.img, foam.left + 8 + slow, foam.top + ((8 + slow) >> 1)); g.globalAlpha = 1;
      photos.draw(g, taken, age / DEVELOP);
    },
    lights(g) { if (calm || age >= FLASH) return; g.globalAlpha = 1 - age / FLASH; g.drawImage(flash, cx - 60, cy - 92); g.globalAlpha = 1; }
  };
}
