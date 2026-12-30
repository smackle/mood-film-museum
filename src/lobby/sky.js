// What floats past the lobby windows: a red balloon every ten seconds by the bench,
// and the house from Up, hanging in the sky above the fireplace.
import { calm, hash } from '../core/iso.js';
import { art, R, disc, onRight, onLeft } from '../core/pixels.js';
import { WINDOWS } from './world.js';

const EVERY = 10, CROSSING = 5;                  // seconds
const balloon = art(13, 34, g => {
  for (let y = 0; y < 17; y++) R(g, '#f1e4d8', 6 + Math.round(Math.sin(y / 3)), 16 + y);
  disc(g, '#8f1420', 6, 7, 6); disc(g, '#d81e2c', 6, 6, 6); R(g, '#d81e2c', 4, 13, 5); R(g, '#8f1420', 5, 14, 3, 2);
  R(g, '#ff8a8a', 3, 3, 2, 3); R(g, '#fff', 3, 3);
});

// [light, dark] for each colour in the bunch
const BUNCH = [['#f0433a', '#a81f2c'], ['#ffce3a', '#d9922a'], ['#5cc7f0', '#2f7fc4'], ['#8fd644', '#4c9a3a'], ['#f05aa8', '#b02f7c'], ['#ff8a3a', '#cc5524'], ['#8a5ac8', '#553088'], ['#4a78e0', '#2c4aa0']];
const house = art(24, 38, g => {
  for (const x of [5, 8, 11, 14, 17]) for (let i = 0; i < 9; i++) R(g, '#dcebf8', Math.round(9 + (x - 9) * (1 - i / 9)), 17 + i);   // strings down to the chimney
  const rows = [[7, 5], [4, 7], [3, 7], [3, 7], [4, 6], [6, 5], [7, 4], [9, 2]];      // the bunch: left edge, and how many balloons
  rows.forEach(([left, n], row) => { for (let i = 0; i < n; i++) {
    const [light, dark] = BUNCH[(i * 3 + row * 5 + Math.floor(hash(i, row) * 3)) % 8], x = left + i * 3 - row % 2, y = row * 5 >> 1;
    R(g, dark, x, y, 3, 3); R(g, light, x, y, 2, 2); R(g, light, x + 2, y); R(g, '#fff', x, y);
  } });
  R(g, '#7a3b2c', 9, 24, 2, 5);                  // chimney
  for (let i = 0; i < 6; i++) { R(g, '#3f4370', 6 - i, 24 + i, 2 + i * 2); if (i > 1) R(g, '#ffe066', 8 - i, 24 + i, i * 2 - 2); }   // roof and gable
  R(g, '#6fc0ee', 6, 27, 2, 2);
  R(g, '#f6cf48', 2, 30, 10, 5); R(g, '#3f4370', 11, 28, 5, 2); R(g, '#ec8fa0', 12, 30, 3, 5);
  R(g, '#fff6e0', 3, 31, 4, 3); R(g, '#4f9fd6', 4, 31, 2, 3); R(g, '#8a4c2c', 9, 31, 2, 4);
  R(g, '#5a3422', 1, 35, 15); R(g, '#3a211b', 2, 36, 13, 2);
});

const pane = art(36, 48, g => { disc(g, '#000', 18, 18, 13); R(g, '#000', 5, 18, 27, 26); });   // the glass itself
const leaded = art(36, 48, g => {                // the same, without the bars in windowArt
  g.drawImage(pane, 0, 0);
  for (const x of [12, 18, 24]) g.clearRect(x, 0, 1, 48);
  for (const y of [15, 25, 35]) g.clearRect(0, y, 36, 1);
});
const scene = art(36, 48, () => {}), s = scene.getContext('2d');
function outside(glass, img, x, y) {             // the picture, seen only through the glass
  s.globalCompositeOperation = 'source-over'; s.clearRect(0, 0, 36, 48);
  s.drawImage(img, Math.round(x), Math.round(y));
  s.globalCompositeOperation = 'destination-in'; s.drawImage(glass, 0, 0);
  return scene;
}

export function drawSky(g, t) {
  const drift = calm ? 0 : t;
  onRight(g, outside(pane, house, 7 + Math.sin(drift * .4) * 2, 6 + Math.sin(drift * .9) * 1.5), ...WINDOWS.right);

  const k = calm ? .5 : t % EVERY / CROSSING;    // 0 to 1 while the balloon crosses
  if (k < 1) onLeft(g, outside(leaded, balloon, -13 + k * 49, 24 - k * 22 + Math.sin(k * 14) * 1.5), ...WINDOWS.left);
}
