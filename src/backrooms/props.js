// Everything that was left behind in the Backrooms, and what it has to say.
import { calm, iso, hash } from '../core/iso.js';
import { art, R, disc, poly, box, sprite, put, text, outline } from '../core/pixels.js';
import { paintSink } from '../cold/shower.js';

export const SINK = [23.6, 22.6];
const WOOD = { t: '#a9855a', l: '#86663f', r: '#694e2f' }, GREY = { t: '#c9c4b2', l: '#a39d8a', r: '#827c6a' }, DARK = { t: '#4a463e', l: '#332f29', r: '#25221d' };
const SEAT = { t: '#7c8a5c', l: '#5d6b44', r: '#4a5636' }, LEG = { t: '#3b372f', l: '#2b2822', r: '#1f1d18' };

// A lonely office chair. back: the side its back is on (0 front, 1 left, 2 entrance, 3 right); low: how far it has sunk into the floor, in px
function chair(g, x, y, back = 0, low = 0) {
  const z = Math.max(0, 9 - low), rest = [[x, y, .7, .12], [x, y, .12, .7], [x, y + .58, .7, .12], [x + .58, y, .12, .7]][back];
  const upright = () => box(g, rest[0], rest[1], z + 2, rest[2], rest[3], 13, SEAT);
  if (z) for (const [a, b] of [[0, 0], [.58, 0], [0, .58], [.58, .58]]) box(g, x + a, y + b, 0, .12, .12, z, LEG);
  if (back < 2) upright();
  box(g, x, y, z, .7, .7, 2, SEAT);
  if (back > 1) upright();
}

// A screen on the side of a box facing the entrance, full of static. x, y: its bottom left in the painted room
function snow(g, x, y, w, h, t, tint = ['#dfe6dc', '#8c978f', '#2b302e']) {
  const turn = calm ? 0 : Math.floor(t * 6);
  for (let i = 0; i < w; i += 2) for (let j = 0; j < h; j += 2) R(g, tint[Math.floor(hash(i + turn * 7, j + turn * 3) * 3)], x + i, y - h + j + (i >> 1), 2, 2);
}

const duck = sprite(['..yy....', '.yyyy...', 'oykyy..y', '.yyyyyyy', '.yyYyyyy', '..yyyyy.'], { y: '#f6cf3e', Y: '#d8a826', o: '#ee7f2d', k: '#1c1a14' });
const BALLOONS = [[7.4, 23.6, '#d8484a', 44], [8, 24.1, '#3f8fc0', 38], [1.4, 27.4, '#e8c23a', 42], [11.6, 23.2, '#5aa35a', 36]];

export function placeProps(thing) {
  thing(...SINK, .8, .6, g => paintSink(g, ...SINK), { anim(g, t) {              // the drips fall up
    if (calm) return;
    const [x, y] = iso(SINK[0] + .4, SINK[1] + .3), k = t * .7 % 1; g.globalAlpha = 1 - k; R(g, '#bfe6ee', x, y - 20 - Math.round(k * 24), 1, 2); g.globalAlpha = 1;
  } });

  // The office: two desks. One computer is still on.
  [8, 12].forEach((x, n) => {
    thing(x, 9.5, 2.4, 1.1, g => {
      box(g, x, 9.5, 0, .5, 1.1, 15, WOOD); box(g, x + 1.9, 9.5, 0, .5, 1.1, 15, WOOD); box(g, x, 9.5, 15, 2.4, 1.1, 2, WOOD);
      box(g, x + .7, 9.6, 17, 1, .6, 15, GREY); const [a, b] = iso(x + .7, 10.2, 20); for (let i = 0; i < 12; i++) R(g, '#1b2420', a + 2 + i, b - 9 + (i >> 1) + 1, 1, 9);
      box(g, x + .75, 10.25, 17, .9, .25, 1, GREY); box(g, x + 1.95, 9.8, 17, .3, .4, 1, { t: '#f1ead2', l: '#c9c0a2', r: '#b0a789' });
    }, n ? { anim(g, t) {                        // a green eye that looks around
      const [a, b] = iso(x + .7, 10.2, 20), look = calm ? 0 : Math.round(Math.sin(Math.floor(t / 2.3) * 2.1) * 3), shut = !calm && t % 6 < .16;
      for (let i = 0; i < 12; i++) {
        const y = b - 8 + (i >> 1), open = shut ? 0 : Math.round(Math.sin((i + .5) / 12 * Math.PI) * 3);
        R(g, '#0f2a18', a + 2 + i, y, 1, 9); R(g, '#7dff9a', a + 2 + i, y + 4 - open, 1, Math.max(1, open * 2)); if (open && Math.abs(i - 6 - look) < 2) R(g, '#0a140d', a + 2 + i, y + 2, 1, 4);
      }
    } } : {});
  });
  thing(8.8, 11.2, .7, .7, g => chair(g, 8.8, 11.2, 2)); thing(13.3, 12.4, .7, .7, g => chair(g, 13.3, 12.4, 3));

  // Chairs in a circle, all turned to the one in the middle, and a camera that is still filming it
  const circle = [[21.6, 13.8, 0], [19.4, 15, 1], [19.4, 17.4, 1], [21.6, 18.8, 2], [24, 17.4, 3], [24, 15, 3], [21.6, 16.2, 2]];
  for (const [x, y, back] of circle) thing(x, y, .7, .7, g => chair(g, x, y, back));
  thing(25.9, 19.1, .8, .8, g => {
    const [x, y] = iso(26.3, 19.5);
    for (const d of [-7, 0, 7]) for (let i = 0; i < 24; i++) R(g, '#2b2822', Math.round(x + d * i / 24), y - 24 + i + (d ? 0 : 2), 1, 1);
    box(g, 26, 19.3, 25, .7, .4, 7, DARK); box(g, 25.75, 19.38, 27, .25, .25, 4, GREY);
  }, { anim(g, t) { if (calm || t % 1.6 < .8) { const [x, y] = iso(26.7, 19.7, 30); R(g, '#ff4d3a', x - 2, y, 2, 2); } } });

  // The party. The cake is fresh.
  thing(3.5, 24.2, 2.6, 1.4, g => {
    box(g, 3.5, 24.2, 0, 2.6, 1.4, 14, { t: '#f4efe2', l: '#d5cdb8', r: '#b5ac94' });
    for (let i = 0; i < 20; i++) { const [a, b] = iso(3.5 + i * .13, 25.6, 14); R(g, i % 2 ? '#d8484a' : '#f4efe2', a, b, 2, 4); }
    const [x, y] = iso(4.7, 24.9, 14); for (const [r, h, c] of [[9, 0, '#7b4a2c'], [9, 2, '#8d5735'], [9, 4, '#f2b6c0'], [6, 6, '#8d5735'], [6, 8, '#f7d5da']]) for (let i = -(r >> 1); i <= r >> 1; i++) { const n = Math.round(r * Math.sqrt(1 - (i / (r / 2 + .5)) ** 2)); R(g, c, x - n, y + i - h - 2, n * 2, 2); }
    for (const d of [-3, 0, 3]) R(g, '#3f8fc0', x + d, y - 15, 1, 5);
    for (const [a, b] of [[3.8, 25.2], [5.6, 24.5], [5.6, 25.2]]) { const [u, v] = iso(a, b, 14); R(g, '#d8484a', u - 1, v - 4, 4, 4); R(g, '#fff', u - 1, v - 4, 4); }
  }, { anim(g, t) { const [x, y] = iso(4.7, 24.9, 14); for (const d of [-3, 0, 3]) { const lean = calm ? 0 : Math.round(Math.sin(t * 5 + d) * .7); R(g, '#ffb03a', x + d, y - 17, 1, 2); R(g, '#fff0a8', x + d + lean, y - 18); } } });
  for (const [x, y, c, high] of BALLOONS) thing(x - .15, y - .15, .3, .3, g => box(g, x - .15, y - .15, 0, .3, .3, 4, DARK), { anim(g, t) {
    const [a, b] = iso(x, y, 4), dx = calm ? 0 : Math.round(Math.sin(t * .8 + x * 3) * 3), top = b - high + (calm ? 0 : Math.round(Math.sin(t * 1.1 + y) * 2));
    for (let i = 0; i < b - top - 7; i++) R(g, '#efe7c6', a + Math.round(dx * (1 - i / (b - top))), top + 8 + i);
    disc(g, '#2a1a1c', a + dx, top, 8); disc(g, c, a + dx, top, 7); R(g, '#ffffff', a + dx - 4, top - 4, 2, 3);
    R(g, '#2a1a1c', a + dx - 2, top - 1, 1, 3); R(g, '#2a1a1c', a + dx + 2, top - 1, 1, 3); R(g, '#2a1a1c', a + dx - 3, top + 3); R(g, '#2a1a1c', a + dx - 2, top + 4, 5); R(g, '#2a1a1c', a + dx + 3, top + 3);
  } });
  thing(9, 26.2, .9, .9, g => { box(g, 9, 26.2, 0, .9, .9, 12, { t: '#5aa3a8', l: '#3f7f86', r: '#2a5a60' }); const [a, b] = iso(9.45, 26.65, 12); R(g, '#e8c23a', a - 5, b - 3, 4, 3); R(g, '#e8c23a', a + 1, b - 3, 4, 3); R(g, '#b8922a', a - 1, b - 2, 2, 3); });

  // A swimming pool, warm and perfectly still, apart from the duck
  const [px, py, pw, pd] = [35.6, 17.8, 5.2, 4.2], quad = (g, o, c, z = 0) => poly(g, [iso(px + o, py + o, z), iso(px + pw - o, py + o, z), iso(px + pw - o, py + pd - o, z), iso(px + o, py + pd - o, z)], c);
  thing(px, py, pw, pd, g => {
    quad(g, 0, '#eef6f2'); quad(g, .22, '#8fb5b2'); quad(g, .28, '#2f8f9a');
    quad(g, .7, '#267c8b'); quad(g, 1.2, '#1c6676'); quad(g, 1.7, '#124b5a');
    for (const y of [20.2, 20.9]) { const [a, b] = iso(px + pw - .1, y); R(g, '#dfe8ea', a, b - 10, 1, 12); R(g, '#dfe8ea', a - 5, b - 10, 5); R(g, '#dfe8ea', a - 5, b - 10, 1, 9); }
  }, { raw: 1, noShadow: 1, anim(g, t) {
    for (let i = 0; i < 26; i++) {
      const k = calm ? .5 : Math.sin(t * .9 + i * 2.4), [x, y] = iso(px + .6 + hash(i, 1) * (pw - 1.4), py + .6 + hash(i, 2) * (pd - 1.4));
      if (k > 0) { g.globalAlpha = k * .5; R(g, '#a8f0ee', x - 3, y, 4 + Math.round(k * 4)); }
    }
    g.globalAlpha = 1;
    const a = calm ? 1 : t * .12, [x, y] = iso(px + pw / 2 + Math.cos(a) * 1.5, py + pd / 2 + Math.sin(a) * 1.1); g.drawImage(duck, x - 5, y - 7);
  } });

  // Vending machine against the left wall
  thing(.05, 13.2, 1.1, 1.7, g => box(g, .05, 13.2, 0, 1.1, 1.7, 46, { t: '#7c3a34', l: '#6a2a26', r: '#4f1d1b', ar: art(27, 46, (g, w, h) => {
    R(g, '#a5352e', 0, 0, w, h); R(g, '#d8574a', 0, 0, w, 1); R(g, '#1c2a2c', 3, 4, 15, 30); R(g, '#f6eecb', 20, 8, 5, 8); R(g, '#2a1a1c', 20, 19, 5, 7); R(g, '#1c1214', 4, 37, 14, 5);
    for (let y = 0; y < 4; y++) { R(g, '#6e8588', 3, 11 + y * 7, 15); for (let x = 0; x < 4; x++) if (hash(x, y) > .45) { R(g, '#f3ead0', 4 + x * 4, 6 + y * 7, 2, 5); R(g, '#c98a4a', 4 + x * 4, 8 + y * 7, 2, 2); } }
  }) }));
  // Stairs that climb into the left wall and stop there
  thing(.05, 31.5, 1.7, 4.2, g => { for (let i = 0; i < 6; i++) box(g, .05, 31.5 + i * .7, 0, 1.7, .7, (6 - i) * 9, { t: '#b7a66a', l: '#8f7f4a', r: '#73653a' }); });

  // A lamp that came down, still live
  thing(39.2, 11.4, 2, 1.1, g => {
    box(g, 39.2, 11.4, 0, 2, 1.1, 3, GREY); poly(g, [iso(39.4, 11.55, 3), iso(41, 11.55, 3), iso(41, 12.35, 3), iso(39.4, 12.35, 3)], '#f4f0d0');
    const [x, y] = iso(41, 11.5, 3); for (let i = 0; i < 26; i++) R(g, '#25221d', x + Math.round(Math.sin(i / 5) * 3), y - i);
    for (let i = 0; i < 9; i++) { const [a, b] = iso(38.9 + hash(i, 1) * 2.6, 11.6 + hash(i, 2) * 1.4); R(g, '#d9d2b4', a, b, 3, 2); }
  }, { anim(g, t) {
    if (calm || t % 3.1 > .5) return;
    const k = t % 3.1 / .5, [x, y] = iso(41, 11.5, 29); for (let i = 0; i < 7; i++) R(g, i % 2 ? '#fff6c0' : '#8fd0ff', x + Math.round((hash(i, 1) - .5) * 26 * k), y + Math.round(k * k * 22 - hash(i, 2) * 10 * k));
  } });

  // A telephone on a stool, off the hook and ringing
  thing(45.4, 11.6, .8, .8, g => {
    box(g, 45.5, 11.7, 0, .6, .6, 12, WOOD); box(g, 45.4, 11.6, 12, .8, .8, 2, WOOD); box(g, 45.55, 11.75, 14, .5, .45, 4, { t: '#c0392f', l: '#96271f', r: '#701a15' });
    const [x, y] = iso(45.8, 11.97, 18); R(g, '#f1ead2', x - 2, y - 1, 4, 2);
  }, { anim(g, t) { const ring = !calm && t % 4 < 1.4, d = ring ? Math.floor(t * 5) % 2 : 0, [x, y] = iso(45.8, 11.97, 18); R(g, '#2a0d0a', x - 7 + d, y - 6, 14, 4); R(g, '#c0392f', x - 6 + d, y - 5, 12, 2); if (ring) for (const s of [-12, 11]) R(g, '#fff6cf', x + s, y - 8, 1, 4); } });

  // The end of the corridor: a television, and a chair that has started to sink
  thing(45.7, 45.2, 1.3, .9, g => { box(g, 45.7, 45.2, 0, 1.3, .9, 18, WOOD); const [x, y] = iso(46.3, 45.5, 18); for (let i = 0; i < 10; i++) { R(g, '#25221d', x - 1 - (i >> 1), y - i); R(g, '#25221d', x + 1 + (i >> 1), y - i); } },
    { anim(g, t) { const [x, y] = iso(45.7, 46.1, 0); snow(g, x + 2, y - 3, 14, 12, t); } });
  thing(46, 42.6, .7, .7, g => chair(g, 46, 42.6, 0, 5));
  for (const [x, y, back, low] of [[32, 24.4, 1, 7], [18.4, 44.6, 3, 9], [8.4, 40.6, 0, 4], [31.4, 37.6, 2, 9], [36.9, 25.6, 0, 6]]) thing(x, y, .7, .7, g => chair(g, x, y, back, low));

  // Somebody cared about safety
  thing(21, 27.2, .7, .5, g => put(g, outline(art(15, 23, g => {
    for (let y = 1; y < 22; y++) { const n = 3 + (y >> 2); R(g, '#f2c832', 7 - n + 1, y, n * 2 - 1); R(g, '#c79a1c', 7 + n - 2, y, 2); }
    R(g, '#2a1a1c', 7, 5, 2, 7); R(g, '#2a1a1c', 7, 14, 2, 2);
  })), 21.35, 27.6), { raw: 1 });
}

const LINES = {
  tv: ['Tonight’s film has no beginning. You are in the middle of it.', 'We now return to the same room.', 'Please do not adjust your walls.'],
  phone: ['It is your own voice, calling from the lobby. It sounds happy.', 'Someone breathes, then reads out the colour of your shoes.', '“The museum is closing. Everyone is accounted for.”'],
  vending: ['Almond water. Exact change only. It wants a currency called Tuesday.', 'Every bottle is already open.'],
  camera: ['REC. The tape has been running for 11,362 days.', 'You press rewind. It shows you walking backwards into a sink.'],
  cake: ['The icing says your name. It is spelled the way only your mother spells it.', 'The candles have been burning since before the party.'],
  pool: ['The water is exactly as warm as you are.', 'You cannot see the bottom. The duck can.'],
  desk: ['C:\\> DIR EXIT\nFile not found.', 'C:\\> WHO IS HERE\n2 users.'],
  stairs: ['Six steps up. Seven steps down.']
};
export const FACTS = [
  { title: 'Television', facts: LINES.tv, x: 46.3, y: 46.3, z: 34, r: 2.2 },
  { title: 'Telephone', facts: LINES.phone, x: 45.8, y: 12.4, z: 34, r: 2 },
  { title: 'Vending machine', facts: LINES.vending, x: 1, y: 14, z: 54, r: 2.2 },
  { title: 'Found footage', facts: LINES.camera, x: 26.3, y: 19.6, z: 42, r: 1.8 },
  { title: 'The party', facts: LINES.cake, x: 4.8, y: 25, z: 40, r: 2.4 },
  { title: 'The pool', facts: LINES.pool, x: 38.2, y: 22.6, z: 24, r: 2 },
  { title: 'Computer', facts: LINES.desk, x: 13.2, y: 10.6, z: 42, r: 2 },
  { title: 'Stairs', facts: LINES.stairs, x: 1, y: 34.6, z: 52, r: 2.2 }
];

// --- doors on the outer walls ---
export const doorArt = art(30, 60, (g, w, h) => {
  R(g, '#5f5126', 0, 0, w, h); R(g, '#e0d088', 1, 1, w - 2, h - 1); R(g, '#3a3118', 3, 4, w - 6, h - 4); R(g, '#8b9488', 4, 5, w - 8, h - 5); R(g, '#a9b2a4', 4, 5, 1, h - 5);
  R(g, '#3a3118', 9, 11, 12, 16); R(g, '#16130e', 10, 12, 10, 14); R(g, '#2f2c22', 11, 13, 3, 8); R(g, '#5f685e', 4, 46, w - 8, 9); R(g, '#d8d2b0', 6, 33, 18, 2); R(g, '#5f685e', 6, 35, 18);
});
export const brickArt = art(30, 60, (g, w, h) => {                     // what is behind the other one
  R(g, '#5f5126', 0, 0, w, h); R(g, '#e0d088', 1, 1, w - 2, h - 1); R(g, '#3b2a24', 3, 4, w - 6, h - 4);
  for (let y = 0; y < 11; y++) for (let x = -1; x < 4; x++) { const a = Math.max(4, x * 8 + (y % 2) * 4 + 4), b = Math.min(w - 4, x * 8 + (y % 2) * 4 + 11); if (b > a) R(g, hash(x, y) > .6 ? '#8a4a38' : '#763c2e', a, 5 + y * 5, b - a, 4); }
  for (let i = 0; i < 4; i++) R(g, '#e9dcc0', 9 + i * 3, 24, 1, 8); for (let i = 0; i < 12; i++) R(g, '#e9dcc0', 8 + i, 31 - (i >> 1));
});
export const exitSign = art(31, 13, (g, w, h) => { R(g, '#16231a', 0, 0, w, h); R(g, '#1f6b3c', 1, 1, w - 2, h - 2); text(g, 'EXIT', 5, 3, '#d8ffe0'); });
