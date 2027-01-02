// The instant photos from the beach. The paper is pixel art; the pictures are painted softly, once, and shown through a hole
// in it from the finer layer that also carries the film stills (see core/prints.js). The last one has somebody missing.
import { OX, OY } from '../core/iso.js';
import { art, R, slant } from '../core/pixels.js';
import { createPrints } from '../core/prints.js';

const PAPER_W = 24, PAPER_H = 30, BORDER = 2, SIZE = 20, FINE = 160;       // FINE: the size the pictures are painted at
const FIRST = 392, APART = 28, HANG = 39;        // along the left wall and up from the floor, in px
export const STRING = [FIRST - 5, APART * 4 + 4, 63];                      // where the string starts, how long it is, and its height

const fade = (g, y0, y1, colors) => { const f = g.createLinearGradient(0, y0, 0, y1); colors.forEach((c, i) => f.addColorStop(i / (colors.length - 1), c)); return f; };
const shape = (g, fill, draw) => { g.fillStyle = fill; g.beginPath(); draw(g); g.fill(); };
const oval = (g, fill, x, y, rx, ry) => shape(g, fill, () => g.ellipse(x, y, rx, ry, 0, 0, 7));

const COATS = { navy: ['#3d4c74', '#232c47'], red: ['#e2604e', '#a8322b'] };
// Somebody seen from behind, feet at x, y and about 84 tall
function figure(g, x, y, [light, dark], bob) {
  oval(g, 'rgba(70,55,40,.3)', x + 10, y, 24, 5);
  for (const a of [-7, 7]) { g.strokeStyle = '#262b3a'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + a * .8, y - 24); g.lineTo(x + a, y - 3); g.stroke(); }
  const cloth = fade(g, y - 66, y - 18, [light, dark]);
  shape(g, cloth, () => { g.moveTo(x - 9, y - 65); g.quadraticCurveTo(x - 20, y - 60, x - 21, y - 34); g.lineTo(x - 18, y - 18); g.lineTo(x + 18, y - 18); g.lineTo(x + 21, y - 34); g.quadraticCurveTo(x + 20, y - 60, x + 9, y - 65); });
  oval(g, dark, x, y - 60, 12, 8);               // the hood, lying on the back
  oval(g, '#e9c6aa', x, y - 70, 6, 7);
  oval(g, '#2c2226', x, y - 78, bob ? 13 : 11, 12); if (bob) shape(g, '#2c2226', () => g.roundRect(x - 13, y - 78, 26, 15, 5)); // her short bob, his mop
  oval(g, 'rgba(255,255,255,.1)', x - 4, y - 83, 5, 4);
}
function shore(g, sky) {
  R(g, fade(g, 0, 66, sky), 0, 0, FINE, 66);
  R(g, fade(g, 60, 98, ['#7fa3ae', '#4f7f8e', '#7da5ab']), 0, 60, FINE, 38);
  R(g, fade(g, 94, FINE, ['#b9a57f', '#d9c49a', '#c7ae82']), 0, 94, FINE, 66);
  g.lineCap = 'round';
  for (const [y, a, w] of [[72, .35, 2], [82, .5, 3], [95, .9, 5]]) { g.strokeStyle = `rgba(246,250,248,${a})`; g.lineWidth = w; g.beginPath(); g.moveTo(-5, y); g.bezierCurveTo(40, y - 7, 90, y + 8, 165, y - 3); g.stroke(); }
}
const PICTURES = [
  g => { shore(g, ['#b9ccd6', '#dfe3dc', '#f2e3c8']); figure(g, 56, 142, COATS.navy); figure(g, 104, 144, COATS.red, true); },   // the two of them by the sea
  g => {                                         // a sparkler at dusk
    R(g, fade(g, 0, FINE, ['#232a4c', '#3d3f68', '#6b4f66']), 0, 0, FINE, FINE);
    const warm = g.createRadialGradient(112, 62, 2, 112, 62, 92); warm.addColorStop(0, 'rgba(255,226,150,.95)'); warm.addColorStop(.25, 'rgba(255,178,90,.45)'); warm.addColorStop(1, 'rgba(255,150,80,0)');
    shape(g, fade(g, 84, FINE, ['#dc5848', '#8f2a2a']), () => { g.moveTo(2, FINE); g.quadraticCurveTo(6, 104, 36, 98); g.lineTo(62, 98); g.quadraticCurveTo(88, 106, 92, FINE); });
    shape(g, fade(g, 90, 140, ['#dc5848', '#a8322b']), () => { g.moveTo(70, 112); g.lineTo(104, 92); g.lineTo(114, 104); g.lineTo(86, 140); });
    oval(g, '#e9c0a0', 110, 94, 8, 8);
    oval(g, '#f0c9a8', 52, 76, 21, 25); shape(g, '#2a1f26', () => { g.ellipse(46, 62, 29, 26, 0, 0, 7); g.roundRect(17, 62, 26, 34, 9); });
    oval(g, '#f0c9a8', 60, 80, 14, 18); shape(g, '#2a1f26', () => g.ellipse(56, 64, 21, 9, .15, 0, 7));
    g.strokeStyle = '#3a2f33'; g.lineWidth = 2.5; g.beginPath(); g.arc(66, 79, 4, .2, 2.9); g.stroke();                  // an eye closed in a smile
    g.strokeStyle = '#a5544c'; g.beginPath(); g.arc(65, 88, 5, .3, 2.2); g.stroke();
    g.strokeStyle = '#c9c0b4'; g.lineWidth = 2; g.beginPath(); g.moveTo(110, 94); g.lineTo(112, 62); g.stroke();
    R(g, warm, 0, 0, FINE, FINE);
    for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 14 + (i * 7) % 24; g.strokeStyle = i % 3 ? 'rgba(255,232,160,.85)' : '#fffdf0'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(112 + Math.cos(a) * r * .3, 62 + Math.sin(a) * r * .3); g.lineTo(112 + Math.cos(a) * r, 62 + Math.sin(a) * r); g.stroke(); }
    oval(g, '#fffdf0', 112, 62, 6, 6);
  },
  g => {                                         // a bathtub in a field, with him in it
    R(g, fade(g, 0, 70, ['#c3cfd2', '#ebe3cf']), 0, 0, FINE, 70); R(g, fade(g, 62, FINE, ['#8d9160', '#a79c62', '#77753f']), 0, 62, FINE, 98);
    for (const [x, r] of [[14, 20], [46, 14], [128, 17], [152, 22]]) oval(g, '#727a55', x, 64, r, r * .55);
    oval(g, 'rgba(50,50,25,.35)', 82, 134, 66, 8);
    oval(g, '#2c2226', 80, 44, 14, 13); oval(g, '#edcbb0', 80, 51, 10, 12); shape(g, '#2c2226', () => g.ellipse(80, 42, 13, 7, 0, 0, 7));
    for (const x of [76, 84]) oval(g, '#33272a', x, 51, 1.6, 2);
    shape(g, fade(g, 62, 104, COATS.navy), () => { g.moveTo(52, 104); g.quadraticCurveTo(52, 68, 74, 63); g.lineTo(86, 63); g.quadraticCurveTo(108, 68, 108, 104); });
    for (const y of [72, 80]) oval(g, '#e6d8b8', 80, y, 4, 1.6);
    shape(g, fade(g, 84, 132, ['#ffffff', '#dfe0da', '#a9aca8']), () => { g.moveTo(16, 86); g.lineTo(146, 86); g.quadraticCurveTo(142, 130, 112, 130); g.lineTo(50, 130); g.quadraticCurveTo(20, 130, 16, 86); });
    g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(14, 86); g.lineTo(148, 86); g.stroke();
    for (const x of [48, 114]) oval(g, '#6f706a', x, 133, 6, 5); oval(g, '#8f9698', 134, 78, 4, 7);
  },
  g => {                                         // the same place, later, and only him
    shore(g, ['#8f9fae', '#b5bcc0', '#cfc8bd']); figure(g, 56, 142, COATS.navy);
    for (let i = 0; i < 6; i++) oval(g, 'rgba(110,88,58,.5)', 96 + i * 9 + i % 2 * 4, 142 - i * 7, 4 - i * .4, 2.2 - i * .2);       // footprints, going away
    R(g, 'rgba(70,90,120,.14)', 0, 0, FINE, FINE);
  }
];
const developed = paint => art(FINE, FINE, g => {
  paint(g);
  const edge = g.createRadialGradient(80, 78, 50, 80, 80, 118); edge.addColorStop(0, 'rgba(255,236,200,.1)'); edge.addColorStop(1, 'rgba(52,34,30,.42)');
  R(g, edge, 0, 0, FINE, FINE);                  // faded and a little dark at the corners
});

export function createPhotos() {
  const pictures = PICTURES.map(p => ({ image: developed(p) })), spots = PICTURES.map((_, i) => ({ left: true, u: FIRST + i * APART, z: HANG }));
  const paper = art(PAPER_W, PAPER_H, (g, w, h) => { R(g, '#4a5568', 0, 0, w, h); R(g, '#f8f5ec', 1, 1, w - 2, h - 2); R(g, '#dcd6c6', 1, h - 2, w - 2); R(g, '#c98b3c', w / 2 - 1, 0, 2, 3); R(g, '#8a5a24', w / 2, 0, 1, 3); });
  const prints = createPrints({ spots, frame: paper, border: BORDER, w: SIZE, h: SIZE, texel: 1 });
  const blank = slant(art(PAPER_W, PAPER_H, g => R(g, '#8b9a92', BORDER, BORDER, SIZE, SIZE)), -1);
  const corners = spots.map(({ u, z }) => [OX - u - PAPER_W, OY + ((u + PAPER_W) >> 1) - z - blank.height]);
  return {
    count: PICTURES.length,
    under: zoom => prints.under(pictures, zoom),
    // The first n photos; the last of them is still developing: 0 is blank, 1 is done
    draw(g, n, done) {
      prints.draw(g, pictures, n);
      if (n && done < 1) { g.globalAlpha = 1 - done; g.drawImage(blank, ...corners[n - 1]); g.globalAlpha = 1; }
    }
  };
}
