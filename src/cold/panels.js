// What is inside the two missing panels of the left wall: a doll at center left, and a leg in the left bottom corner.
import { OX, OY, calm, unIso } from '../core/iso.js';
import { art, R, poly, outline, onLeft } from '../core/pixels.js';

const DOLL_PANEL = 194, LEG_PANEL = 482;         // where the gaps start along the wall, in px. Each is 12 wide, 5 to 24 up.
const WAIT = 10, STAY = 30, TALK = 8;            // seconds she must stay by the stills, that it stays out, and that its line shows
const CREEP = 3.5, HIDE = 1.2;                   // seconds to come out, and to slip back in

// A smooth rounded shape through pts ([x, y, radius] each), lit from above. tones run from light to dark;
// pass a function to change them along the way.
export function limb(g, pts, tones) {
  if (pts.length === 1) pts = [pts[0], pts[0]];
  const x1 = Math.floor(Math.min(...pts.map(p => p[0] - p[2]))), x2 = Math.ceil(Math.max(...pts.map(p => p[0] + p[2])));
  const y1 = Math.floor(Math.min(...pts.map(p => p[1] - p[2]))), y2 = Math.ceil(Math.max(...pts.map(p => p[1] + p[2])));
  for (let y = y1; y < y2; y++) for (let x = x1; x < x2; x++) {
    let best = 1, light = null, along = 0, start = 0;
    for (let i = 0; i + 1 < pts.length; i++) {
      const [ax, ay, ar] = pts[i], [bx, by, br] = pts[i + 1], dx = bx - ax, dy = by - ay, long = Math.hypot(dx, dy);
      const t = long ? Math.max(0, Math.min(1, ((x + .5 - ax) * dx + (y + .5 - ay) * dy) / (long * long))) : 0, r = ar + (br - ar) * t;
      const nx = (x + .5 - ax - dx * t) / r, ny = (y + .5 - ay - dy * t) / r, out = Math.hypot(nx, ny);
      if (out < best) { best = out; light = nx * .35 + ny * .85; along = start + t * long; }
      start += long;
    }
    if (light === null) continue;
    const list = typeof tones === 'function' ? tones(along) : tones;
    R(g, list[Math.max(0, Math.min(list.length - 1, Math.floor((light + .92) / 1.84 * list.length)))], x, y);
  }
}

// --- the doll: a china face, one button eye, a green felt cap and a blue shirt. Drawn as far out as it gets. ---
const DW = 52, DH = 50, FAR = 26;                // picture size; steps back into the wall, each 2 px left and 1 up
const BLUE = ['#5b8fd6', '#3a6cb8', '#2b5596', '#1c3a6b'], CHINA = ['#fbf3e4', '#efe5d3', '#dccfba', '#b5a692'];
const WOOL = ['#5aa3a8', '#3f7f86', '#2a5a60'], FELT = ['#62a368', '#3f7a48', '#2c5a35'], GOLD = ['#f3cf63', '#d7a53b', '#9a6e25'];
const SLEEVE = [BLUE, ['#d8484a', '#b3262e', '#7c1820'], ['#3a343e', '#211c24', '#120f14']], stripes = along => SLEEVE[Math.floor(along / 2.5) % 3];
const doll = outline(art(DW, DH, g => {
  limb(g, [[5, 25, 6], [20, 33, 6]], BLUE);                                      // the body, still in the wall at its left end
  limb(g, [[15, 33, 3], [17, 42, 2.6]], stripes); limb(g, [[16, 44, 2.2], [18.5, 44.5, 1.8]], CHINA);       // leaning on one hand
  limb(g, [[18, 36, 3], [24, 39, 3]], GOLD);                                     // collar
  limb(g, [[20, 29, 2.6], [20, 35, 2]], WOOL); limb(g, [[34, 29, 2.2], [34.5, 33, 1.6]], WOOL);             // hair
  limb(g, [[27, 31, 7.5], [27.5, 34, 6]], CHINA);
  limb(g, [[27, 25, 6.5], [28, 20, 4], [31, 15, 1.6]], FELT); limb(g, [[20, 27, 1.6], [34, 27.5, 1.6]], FELT); limb(g, [[32, 14, 2]], GOLD);   // cap
  R(g, '#2b1f26', 22, 29, 2); R(g, '#2b1f26', 24, 30, 2); R(g, '#2b1f26', 29, 30, 2); R(g, '#2b1f26', 31, 29, 2);           // scowling brows
  R(g, '#17131a', 23, 31, 3, 3); R(g, '#9a94a2', 24, 32);                        // button eye
  R(g, '#17131a', 29, 31, 4, 3); R(g, '#b9f26a', 30, 31, 2, 2);                  // and one that glows
  R(g, '#3a1620', 24, 36, 8, 2); R(g, '#3a1620', 23, 35); R(g, '#3a1620', 32, 35); for (let i = 0; i < 4; i++) R(g, '#fbf3e4', 25 + i * 2, 36);   // a wide grin
  limb(g, [[24, 41, 3], [34, 43, 2.6]], stripes);                                // the arm with the knife
  for (let i = 0; i < 11; i++) {                 // a broad blade, narrowing to its point
    const x = 39 + i, y = 39 - (i >> 1), n = i < 7 ? 4 : 11 - i; R(g, '#9fb2bb', x, y, 1, n); R(g, '#dfeaee', x, y, 1, Math.ceil(n / 2)); R(g, '#ffffff', x, y);
  }
  R(g, '#2b2024', 37, 41, 3, 3); limb(g, [[36, 43, 2.6]], CHINA);
}));
// The same doll at every step of the way out. Whatever is still behind the wall is cut off at the edges of the gap.
const frames = Array.from({ length: FAR + 1 }, (_, back) => art(DW, DH, g => {
  poly(g, [[0, 19], [12, 13], [12, 0], [DW, 0], [DW, DH], [12, DH], [12, 44], [0, 38]], '#000');
  g.globalCompositeOperation = 'source-in'; g.drawImage(doll, -back * 2, -back);
}));
// How far out it is: first the knife and hand, a wait, then the face
const creep = k => k < .35 ? k / .35 * .45 : k < .6 ? .45 : .45 + (k - .6) / .4 * .55;

const LINE = { x: 1, y: 11.8, z: 28, r: 7, facts: ['You Act Like You’ve Never Seen A Dead Body Before!'] };

// pets: the room's moving characters, which the doll joins while it is out
export function createDoll(pets) {
  const facts = [];                              // what it has to say right now
  const [x, y] = unIso(OX - DOLL_PANEL - 12 + DW / 2, OY + 60 + DH - 1);          // so the picture lines up with the gap
  const it = { x, y, z: 1, img: null, over: { x: 0, y: 12.1, x2: 1.6, y2: 13 } };
  let phase = 'in', near = 0, out = 0, time = 0;
  const pose = k => { it.img = frames[Math.round(FAR * (1 - k))]; };
  function hide() {
    const i = pets.indexOf(it);
    if (i >= 0) pets.splice(i, 1);
    facts.length = 0; phase = 'in'; near = out = time = 0;
  }

  return {
    facts, reset: hide,
    update(dt, me) {
      const close = me.x < 5 && me.y > 10.5 && me.y < 20.5;                        // by the two stills at center left
      if (phase === 'in') {
        near = close ? near + dt : 0;
        if (near >= WAIT) { out = 0; pose(0); pets.push(it); phase = 'creep'; }
      } else if (phase === 'creep') {
        out = calm ? 1 : Math.min(1, out + dt / CREEP); pose(creep(out));
        if (out === 1) { facts.push(LINE); time = 0; phase = 'stay'; }
      } else if (phase === 'stay') {
        time += dt;
        if (time > TALK) facts.length = 0;
        if (time > STAY) phase = 'hide';
      } else {
        out = calm ? 0 : Math.max(0, out - dt / HIDE); pose(out);
        if (!out) hide();
      }
    }
  };
}

// --- a battered leg, from the knee down, lying out of the other gap ---
export function placeLeg(bg, thing) {
  onLeft(bg, art(12, 19, (g, w, h) => R(g, '#0c0b0d', 0, 0, w, h)), LEG_PANEL, 5);                   // its own missing panel
  thing(0, 30.1, 1.7, .8, g => {
    const x = OX - LEG_PANEL - 7, y = OY + 164, at = (a, b, r) => [x + a, y + b, r];
    const SKIN = ['#e0d3b6', '#cdbf9f', '#b3a586', '#91846a', '#6c614d'], DIRTY = ['#a89a7c', '#8a7d63', '#6e634e', '#544b3a', '#40382b'];
    limb(g, [at(3, 6, 4.5), at(9, 11, 5), at(19, 19, 3.2)], SKIN);               // calf, narrowing to the ankle
    // The foot: a filthy heel on the floor, the rest tipped up and over to the right
    limb(g, [at(21, 22, 3.6), at(25, 15, 3.6), at(29, 8, 4)], along => along < 4 ? DIRTY : SKIN);
    for (const [a, b, r] of [[35.5, 7.5, 1.3], [33.5, 5.5, 1.5], [31.3, 4, 1.7]]) limb(g, [at(a - .5, b + 2, r), at(a, b, r)], SKIN);
    limb(g, [at(28, 6, 2.1), at(28, 3, 2.2)], SKIN); R(g, '#3b3026', x + 27, y + 1, 2, 2);       // big toe, its nail gone black
    limb(g, [at(1.5, 5, 5.4), at(5, 7.5, 5.8)], ['#5a6270', '#454b56', '#343943', '#23272f']);   // trouser leg
    g.globalAlpha = .5;                          // bruises, soft at the edges
    for (const [a, b, r] of [[12, 13, 3.4], [20, 19, 2.6], [27, 12, 2.6]]) { limb(g, [at(a, b, r)], ['#8f8a4e']); limb(g, [at(a, b, r - .8)], ['#6b3a64']); limb(g, [at(a, b, r - 1.6)], ['#4b2a4c']); }
    g.globalAlpha = 1;
    for (let i = 0; i < 5; i++) R(g, '#8c1f28', x + 14 + i, y + 12 + i);          // one long cut down the shin
  });
}
