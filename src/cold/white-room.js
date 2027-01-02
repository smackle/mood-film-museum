// The white room in the front right corner (see the room-positions skill): a mirror, and a green box on a stand.
// Click the box to open it and again to take the syringe. She uses it at once, and stays a monster until she leaves.
import { OX, OY, WALL, calm, iso, unIso, hash } from '../core/iso.js';
import { art, R, poly, box, outline, slant, onRight } from '../core/pixels.js';
import { glow } from '../lobby/light.js';
import { hero, walk, WALK_POSES } from '../lobby/characters.js';
import { createMonster } from './monster.js';

export const ROOM = [28, 0, 4, 3.25];           // white floor: x, y, width, depth in tiles
const MIRROR = { u: 474, z: 10, w: 28, h: 56 };  // along the far wall and up, in px, with its frame
const STAND = [28.25, .2, .65, .55, 14];         // in the corner between the two walls: x, y, width, depth in tiles, and height in px
const BOX = [28.3125, .25, .5, .375, 6];         // the green box on top of it
const REACH = 3.5, INJECT = 2.2, TURNING = .9;   // tiles; seconds in all, and until she starts to change

const panels = (long, seam) => art(long, WALL - 8, (g, w, h) => {
  R(g, '#e9eff0', 0, 0, w, h);
  for (let a = 0; a < w; a += seam) R(g, '#cbd5d8', a, 0, 1, h);
  R(g, '#cbd5d8', 0, 30, w, 1); R(g, '#ffffff', 0, 0, w, 4); R(g, '#b9c4c8', 0, 4, w, 1); R(g, '#b9c4c8', 0, h - 4, w, 4);
});

export function paintWhiteRoom(g) {
  const [x, y, w, d] = ROOM;
  poly(g, [iso(x, y), iso(x + w, y), iso(x + w, y + d), iso(x, y + d)], (sx, sy) => {
    const [a, b] = unIso(sx, sy), i = Math.floor(a), j = Math.floor(b);
    return a - i < .07 || b - j < .07 ? '#b9c4c8' : (i + j) % 2 ? '#eef3f4' : '#e2e9eb';
  });
  onRight(g, panels(w * 16, 16), x * 16, 0);
  onRight(g, art(MIRROR.w, MIRROR.h, (g, w, h) => { R(g, '#59666c', 0, 0, w, h); R(g, '#f7fbfc', 1, 1, w - 2, h - 2); R(g, '#8b989d', 2, 2, w - 4, h - 4); }), MIRROR.u, MIRROR.z);
}

const syringe = outline(art(14, 5, g => {        // needle to the left
  R(g, '#dfe8ea', 1, 2, 3, 1); R(g, '#f7fbfc', 4, 1, 6, 3); R(g, '#c8ff4a', 5, 2, 4, 1); R(g, '#9fb0b6', 10, 2, 2, 1); R(g, '#f7fbfc', 12, 1, 1, 3);
}), '#22303a');

// One side of the green box: ribbed metal with dark edges, rivets, scratches and a little rust. c: main, light, dark
const side = (w, c, seed) => art(w, BOX[4], (g, w, h) => {
  R(g, c[0], 0, 0, w, h);
  for (let y = 2; y < h - 1; y += 2) R(g, c[2], 1, y, w - 2, 1);
  R(g, c[1], 0, 0, w, 1); R(g, c[2], 0, h - 1, w, 1); R(g, c[2], w - 1, 1, 1, h - 1);
  for (const x of [1, w - 2]) for (const y of [1, h - 2]) R(g, c[1], x, y);
  for (let i = 0; i < 3; i++) R(g, i ? c[1] : '#8a6a2c', 2 + Math.floor(hash(i, seed) * (w - 4)), 2 + Math.floor(hash(i, seed + 1) * (h - 4)), 1 + i % 2);
});
const metal = (t, a, b) => ({ t, l: a[0], r: b[0], al: side(BOX[2] * 16, a, 3), ar: side(BOX[3] * 16, b, 7) });
const GREEN = metal('#9dffa6', ['#3fe05c', '#b4ffbb', '#25a843'], ['#25a843', '#6fe985', '#18702c']);

export function createWhiteRoom(thing) {
  const normal = { hero, walk }, monster = createMonster();
  let state = 'closed', time = 0, me = null;     // closed, open, inject, monster
  const halo = glow(30, '#5dff7a', .07), white = glow(54, '#eef8ff', .025);
  const [bx, by, bw, bd, bh] = STAND, [x, y, w, d, h] = BOX, middle = () => iso(x + w / 2, y + d / 2, bh + 5);

  // A full wall closes the left side; the front stays open
  const [rx, , , rd] = ROOM;
  thing(rx - .2, 0, .2, rd, g => box(g, rx - .2, 0, 0, .2, rd, WALL - 8, { t: '#ffffff', l: '#b9c4c8', r: '#dbe3e5', ar: panels(rd * 16, 26) }));
  thing(bx, by, bw, bd, g => box(g, bx, by, 0, bw, bd, bh, { t: '#ffffff', l: '#dbe3e5', r: '#b9c4c8' }), { anim(g) {
    if (state !== 'closed' && state !== 'open') return;                          // gone once the syringe is used
    if (state === 'closed') {
      box(g, x, y, bh, w, d, h, GREEN);
      const [a, b] = iso(x + w / 2, y + d, bh + 4); R(g, '#0f4d1e', a - 1, b, 2, 2); R(g, '#f4ffe0', a - 1, b);      // the catch
      return;
    }
    box(g, x, y, bh + h, w, .1, 5, { t: GREEN.t, l: GREEN.r, r: GREEN.r });                                       // the lid, standing open at the back
    box(g, x, y, bh, w, d, h, { ...GREEN, t: '#0f3a1a' });
    const [a, b] = middle(); g.drawImage(syringe, a - 7, b - 7);
  } });

  // The glass, and a small canvas to put her reflection together on
  const GW = MIRROR.w - 4, GH = MIRROR.h - 4, left = OX + MIRROR.u + 2, top = OY + ((MIRROR.u + 2) >> 1) - MIRROR.z - 2 - GH;
  const glass = slant(art(GW, GH, (g, w, h) => { R(g, '#a9bcc4', 0, 0, w, h); R(g, '#bccdd3', 0, 0, w, h >> 1); }), 1);
  const shine = slant(art(GW, GH, g => { g.globalAlpha = .3; for (let y = 0; y < GH; y++) { const x = 20 - (y >> 1); if (x > -4) R(g, '#ffffff', x, y, 4); } }), 1);
  const scene = art(glass.width, glass.height, () => {}), look = () => {
    if (state === 'monster') return monster;
    return state === 'inject' && !calm && time > TURNING && Math.floor((time - TURNING) / .35) % 2 === 0 ? monster : null;
  };
  const FACING = { front: 'back', back: 'front', side: 'side', left: 'left' };

  const atBox = (sx, sy) => {
    if (state !== 'closed' && state !== 'open') return false;
    const [x, y] = middle(); return Math.abs(sx - x) < 14 && sy > y - 18 && sy < y + 20;
  };

  return {
    look,                                        // her sprites while she is not herself, for the game loop
    reset() { state = 'closed'; time = 0; },
    hover: (sx, sy) => atBox(sx, sy) ? { hand: true } : null,
    click(sx, sy) {                              // from too far away, she just walks over
      if (!atBox(sx, sy) || !me || Math.hypot(me.x - bx - bw / 2, me.y - by - bd / 2) > REACH) return false;
      if (state === 'closed') state = 'open'; else { state = 'inject'; time = 0; }
      return true;
    },
    update(dt, who) {
      me = who;
      if (state === 'inject' && (time += dt) > INJECT) state = 'monster';
    },

    paint(g) {                                   // the mirror
      const s = scene.getContext('2d');
      s.globalCompositeOperation = 'source-over'; s.clearRect(0, 0, scene.width, scene.height); s.drawImage(glass, 0, 0);
      s.globalCompositeOperation = 'source-atop';
      if (me && me.x > 15 && me.y < 6) {
        const { hero, walk } = look() || normal, dir = FACING[me.dir], img = me.moving ? walk[dir][Math.floor(me.walk) % WALK_POSES] : hero[dir][0];
        const [x, y] = iso(me.x, -me.y);         // as far behind the wall as she is in front of it
        s.drawImage(img, x - (img.width >> 1) - left, y - img.height + 2 - top);
      }
      s.drawImage(shine, 0, 0);
      g.drawImage(scene, left, top);
    },
    lights(g) {
      const [x, y] = iso(30, 1.4, 30); g.drawImage(white, x - 54, y - 54);
      if (state === 'closed' || state === 'open') { const [a, b] = middle(); g.drawImage(halo, a - 30, b - 30); }
    },
    over(g) {                                    // the syringe going into her arm
      if (state !== 'inject' || time > TURNING + .3) return;
      const [x, y] = iso(me.x, me.y), away = calm ? 0 : Math.round(Math.max(0, 1 - time / .5) * 10);
      g.drawImage(syringe, x + 6 + away, y - 17);
    }
  };
}
