// The old sitter: a woman in grey in a rocking chair at the center of the carpet, long dead. She rocks facing
// right, side on. Click the chair and she spins about, her hair parts from a dried-out skull, and the flies come out.
import { calm, iso, hash } from '../core/iso.js';
import { art, R, outline, flip } from '../core/pixels.js';
import { pool } from '../core/side-room.js';
import { glow } from '../lobby/light.js';
import { limb } from './panels.js';

const AT = [16, 16], HALF = 1, REACH = 4.5;     // tiles: where she sits, half the chair's footprint, how close to click
const SPIN = 1.5, LIFT = .7, STARE = 7;          // seconds: turning about, parting her hair, and staring
const AW = 56, AH = 70;
const WOOD = ['#8a6a52', '#664a38', '#453026', '#291c17'], DRESS = ['#8f9198', '#6f7178', '#53555c', '#3a3c42'], SLEEVE = ['#aaacb3', '#888a91', '#676970', '#4a4c53'];
const HAIR = ['#f6f4ee', '#dedbd3', '#bab7af', '#8e8b85'], BONE = ['#f3e8cd', '#dccba7', '#b7a37d', '#7f6d52'], COLLAR = ['#e6e7ea', '#c3c5ca'], DARK = ['#150e16'];

// A single darker strand through pts ([x, y] each), to show which way the hair falls
function strand(g, pts, c = HAIR[3]) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1], n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)));
    for (let k = 0; k <= n; k++) R(g, c, Math.round(ax + (bx - ax) * k / n), Math.round(ay + (by - ay) * k / n));
  }
}

// --- the chair and the woman from each side. part: how far her hair has drawn aside, 0 to 1 ---
function front(part) {
  return art(AW, AH, g => {
    for (const m of [-1, 1]) { limb(g, [[28 + m * 12, 11, 2.6]], WOOD); R(g, WOOD[2], m < 0 ? 10 : 42, 44, 4, 19); R(g, WOOD[1], m < 0 ? 9 : 41, 63, 6, 4); }   // knobs, legs, rockers
    limb(g, [[28, 21, 12], [28, 38, 13]], WOOD);                                 // the tall back
    limb(g, [[28, 35, 8], [28, 44, 11]], DRESS); for (const m of [-1, 1]) limb(g, [[28 + m * 8, 49, 6.5], [28 + m * 8, 61, 5.5]], DRESS);
    R(g, DRESS[3], 28, 49, 1, 16); for (let y = 37; y < 47; y += 4) R(g, COLLAR[0], 27, y, 2, 2);               // a fold, and big buttons
    for (const m of [-1, 1]) {
      limb(g, [[28 + m * 10, 35, 3.6], [28 + m * 14, 44, 3]], SLEEVE); limb(g, [[28 + m * 14, 47, 2.4]], BONE);
      for (let i = 0; i < 3; i++) R(g, BONE[1], 28 + m * 14 - 2 + i * 2, 48, 1, 4);                             // bony fingers
    }
    limb(g, [[28, 15, 11], [28, 32, 11]], HAIR.slice(1));                        // the hair behind her
    limb(g, [[23, 33, 2.4], [33, 33, 2.4]], COLLAR);
    const jaw = part === 1 ? 3 : 0;
    limb(g, [[28, 26 + jaw, 6]], BONE); limb(g, [[28, 17, 9]], BONE); for (const m of [-1, 1]) limb(g, [[28 + m * 6.5, 22, 2.4]], BONE);          // jaw, brow, cheekbones
    for (const x of [23.5, 32.5]) limb(g, [[x, 18, 3.1]], DARK);
    R(g, '#ff8a3a', 23, 18, 2, 2); R(g, '#ff8a3a', 32, 18, 2, 2);                // a glimmer deep in the eyes
    R(g, DARK[0], 27, 21, 2, 1); R(g, DARK[0], 26, 22, 4, 2);                    // what is left of her nose
    R(g, DARK[0], 23, 26, 10, 3 + jaw); for (let x = 23; x < 33; x += 2) { R(g, BONE[0], x, 26, 1, 2); if (x !== 27) R(g, BONE[1], x, 28 + jaw); }   // teeth, one missing below
    for (const m of [-1, 1]) {                   // two smooth curtains of hair, drawn aside from the middle
      const at = (off, move) => 28 + m * (off + part * move);
      limb(g, [[at(4.5, 6), 10, 5], [at(5, 8), 23, 5.2], [at(6, 7), 37, 3.4]], HAIR);
      strand(g, [[at(3, 6), 8], [at(4, 8), 22], [at(5, 7), 38]]); strand(g, [[at(7, 6), 9], [at(8, 8), 24], [at(7, 7), 37]], HAIR[2]);
    }
  });
}
const back = art(AW, AH, g => {
  for (const m of [-1, 1]) { limb(g, [[28 + m * 7, 56, 5.5], [28 + m * 7, 61, 5.5]], DRESS); R(g, WOOD[2], m < 0 ? 10 : 42, 42, 4, 21); R(g, WOOD[1], m < 0 ? 9 : 41, 63, 6, 4); limb(g, [[28 + m * 12, 19, 2.6]], WOOD); }
  limb(g, [[28, 15, 10]], HAIR);
  limb(g, [[28, 31, 12.5], [28, 43, 13]], WOOD);
  for (let x = 18; x < 38; x += 5) { R(g, DRESS[1], x, 29, 3, 22); R(g, WOOD[3], x, 29, 1, 22); }              // grey dress between the slats
  limb(g, [[28, 17, 8.5], [28, 34, 5]], HAIR); for (const m of [-1, 0, 1]) strand(g, [[28 + m * 4, 12], [28 + m * 3, 36]], HAIR[2]);
});
const side = art(AW, AH, g => {                  // facing right, bent forward
  for (let x = 4; x < 53; x++) R(g, x < 7 || x > 49 ? WOOD[0] : WOOD[1], x, 64 - Math.round(((x - 28) / 24) ** 2 * 8), 1, 3);
  R(g, WOOD[2], 15, 44, 4, 19); R(g, WOOD[2], 39, 44, 4, 18); R(g, WOOD[1], 12, 43, 31, 4);
  limb(g, [[15, 44, 3], [9, 15, 3]], WOOD); limb(g, [[8, 11, 2.8]], WOOD);       // the back of the chair, with its knob
  limb(g, [[38, 45, 6], [41, 58, 5.5]], DRESS); limb(g, [[42, 63, 2.3], [47, 63.5, 1.9]], ['#4a3a36', '#2b2024']);   // skirt and shoe
  limb(g, [[22, 27, 7], [21, 39, 8]], DRESS); limb(g, [[22, 42, 6.5], [37, 43, 6]], DRESS);                     // hunched back and lap
  R(g, WOOD[1], 17, 37, 25, 3); R(g, WOOD[2], 38, 40, 3, 5);
  limb(g, [[22, 28, 3.8], [27, 34, 3.4], [34, 34, 2.8]], SLEEVE); limb(g, [[37, 34.5, 2.3], [41, 36, 1.6]], BONE); R(g, BONE[2], 39, 38, 1, 2); R(g, BONE[2], 41, 37, 1, 3);
  limb(g, [[26, 23, 3]], COLLAR);
  limb(g, [[28, 14, 7], [30, 18, 5]], BONE); limb(g, [[34, 15, 1.8], [37, 17.5, 1.2]], BONE); limb(g, [[31, 22, 2.8], [34, 23.5, 1.6]], BONE);   // face, sharp nose, jutting chin
  R(g, DARK[0], 33, 20, 3, 1);
  limb(g, [[20, 14, 7], [15, 29, 5.6], [14, 39, 3]], HAIR); limb(g, [[24, 11, 8.3]], HAIR);                     // hair down her back
  limb(g, [[27, 8, 5], [31, 13, 3.4], [29.5, 22, 2.4]], HAIR);                   // and a lock over her eye
  strand(g, [[22, 6], [15, 16], [12, 30], [13, 40]]); strand(g, [[24, 9], [19, 18], [16, 32], [15, 40]], HAIR[2]); strand(g, [[27, 6], [30, 13], [29, 23]]);
  for (const p of [[[19, 5], [15, 1]], [[25, 3], [27, 0]], [[14, 10], [9, 7]], [[31, 7], [35, 5]]]) strand(g, p, HAIR[1]);      // a few loose hairs
});

// Five moments of a rock: seen from the side the chair tips, seen from the front or back it rises and sinks
const ROCK = [-2, -1, 0, 1, 2];
const tip = img => ROCK.map(k => outline(art(AW, AH, g => { for (let y = 0; y < AH; y++) g.drawImage(img, 0, y, AW, 1, Math.round(k * (AH - 6 - y) / 30), y, AW, 1); })));
const dip = img => ROCK.map(k => outline(art(AW, AH, g => { g.drawImage(img, 0, 58, AW, 12, 0, 58, AW, 12); g.drawImage(img, 0, 0, AW, 61, 0, k, AW, 61); })));

const ROUND = ['front', 'side', 'back', 'left']; // the order she turns in
const REST = 1, LIFTS = 6;                       // REST: the way she faces when left alone, to the right

export function createSitter(pets, thing) {
  const keyed = tip(art(AW, AH, g => { g.drawImage(side, 0, 0); R(g, '#8a6226', 29, 40, 6, 1); R(g, '#f3cf63', 27, 38, 3, 3); R(g, '#8a6226', 28, 39); R(g, '#f3cf63', 30, 39, 5, 1); R(g, '#f3cf63', 33, 40, 1, 2); }));   // the missing key in her lap
  let seen = false;                              // she has shown her face
  const sides = { front: dip(front(0)), back: dip(back), side: tip(side), left: tip(flip(side)) };
  const faces = Array.from({ length: LIFTS + 1 }, (_, i) => dip(front(i / LIFTS)));
  const embers = glow(40, '#ff7a30', .05), [cx, cy] = iso(...AT);
  const it = { x: AT[0] + .08, y: AT[1] + .08, z: 1, img: sides.side[2], over: { x: AT[0] - HALF, y: AT[1] - HALF, x2: AT[0] + HALF, y2: AT[1] + HALF } };
  let way = REST, turned = 0, state = 'away', time = 0, rock = 0, nod = 0, me = null;       // nod: how far her head has dipped, in px
  pets.push(it);
  thing(AT[0] - HALF, AT[1] - HALF, HALF * 2, HALF * 2, g => pool(g, '#1a0a0d', ...AT, 26), { raw: 1 });          // her shadow, and what stops you walking through

  const go = next => { state = next; time = 0; };
  const on = (sx, sy) => Math.abs(sx - cx) < 24 && sy > cy - 66 && sy < cy + 6;

  return {
    reset() { seen = false; way = REST; turned = rock = 0; go('away'); it.img = sides.side[2]; },
    hover: (sx, sy) => on(sx, sy) ? { hand: true } : null,
    click(sx, sy) {                              // from too far away, she just walks over
      if (!on(sx, sy) || !me || Math.hypot(me.x - AT[0], me.y - AT[1]) > REACH) return false;
      if (state === 'away') go(calm ? 'lift' : 'spin');
      return true;
    },

    update(dt, who) {
      me = who; time += dt; turned += dt;
      if (!calm) rock += dt * (state === 'stare' ? 5.5 : 2.4);                     // a steady rock, harder while she stares
      const k = Math.round(Math.sin(rock) * 2) + 2; nod = k - 2;

      if (state === 'away') {
        if (way !== REST && turned > .2) { way = (way + 1) % 4; turned = 0; }         // after showing her face, she turns to the right again
        it.img = (seen && way === REST ? keyed : sides[ROUND[way]])[k];
      } else if (state === 'spin') {             // faster and faster, ending face to face with you
        const turns = Math.floor((time / SPIN) ** 2 * 10);
        it.img = sides[ROUND[(way + turns) % 4]][2];
        if (time > SPIN) { way = 0; go('lift'); }
      } else if (state === 'lift') {
        it.img = faces[Math.min(LIFTS, Math.floor(time / LIFT * LIFTS))][k];
        if (time > LIFT) go('stare');
      } else if (state === 'stare') {
        it.img = faces[LIFTS][k];
        if (time > STARE) { seen = true; go('drop'); }
      } else {
        it.img = faces[Math.max(0, LIFTS - Math.floor(time / LIFT * LIFTS))][k];
        if (time > LIFT) { way = 0; turned = 0; go('away'); }
      }
    },

    lights(g) { if (state === 'stare' || state === 'lift') { g.globalAlpha = state === 'lift' ? Math.min(1, time / LIFT) : 1; g.drawImage(embers, cx - 40, cy - 90); g.globalAlpha = 1; } },

    // The room dims, and flies pour out of her, circle, and thin out
    over(g) {
      const open = state === 'lift' ? time / LIFT : state === 'stare' ? Math.min(1, STARE - time) : 0;
      if (open <= 0) return;
      g.globalAlpha = .38 * Math.min(1, open); R(g, '#050208', cx - 700, cy - 480, 1400, 960); g.globalAlpha = 1;
      for (const x of [-5, 4]) { R(g, '#ff8a3a', cx + x, cy - 50 + nod, 2, 2); R(g, '#ffe0a0', cx + x, cy - 50 + nod); }        // her eyes stay lit
      if (state !== 'stare' || calm) return;
      for (let i = 0; i < 60; i++) {
        const age = time - hash(i, 31) * 2; if (age < 0 || age > 3 + hash(i, 32) * 3) continue;
        const a = hash(i, 33) * 6.283 + age * (1.6 + hash(i, 34) * 1.4) * (i % 2 ? 1 : -1), r = 4 + age * (12 + hash(i, 35) * 24);
        const x = Math.round(cx + Math.cos(a) * r + Math.sin(age * 19 + i) * 1.5), y = Math.round(cy - 46 + Math.sin(a) * r * .55 - age * 4 + Math.sin(age * 15 + i * 2) * 2);
        R(g, '#b9c4cc', x - 1, y - 1, 1, 1); R(g, '#b9c4cc', x + 1, y - 1, 1, 1);                            // wings, then the body with a green glint
        R(g, '#0b0c10', x - (i % 2), y, 2, 1); if (i % 3 === 0) R(g, '#4f8a6a', x, y);
      }
    }
  };
}
