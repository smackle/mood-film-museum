// A heavy crown of flowers and beads, left on the floor at the near end of the broken planks, a few steps from the white room.
import { art, R, put, outline } from '../core/pixels.js';

const AT = [25.4, 4.5], PETALS = ['#4f6fd0', '#f2a33c', '#f6efe2', '#e8685a', '#b98ad8'], BEADS = ['#d8342f', '#f6efe2', '#2f9a8f', '#f3cf63'];

const crown = outline(art(28, 22, g => {
  const ring = Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return [Math.round(14 + Math.cos(a) * 9), Math.round(8 + Math.sin(a) * 4), i]; }).sort((a, b) => a[1] - b[1]);
  for (const [x, y] of ring) { R(g, '#2f5a35', x - 2, y - 1, 5, 3); R(g, '#4f8a4a', x - 3, y, 1, 2); }       // leaves
  for (const [x, y, i] of ring) {
    const c = PETALS[i * 3 % PETALS.length];
    if (i % 2 && y < 8) { R(g, c, x - 1, y - 1, 2, 2); continue; }               // buds at the back
    R(g, c, x - 1, y - 2, 3, 3); R(g, c === '#f2a33c' ? '#8a3f1e' : '#f3cf63', x, y - 1);
  }
  for (const [from, to, sag] of [[5, 13, 4], [14, 22, 4], [8, 19, 6]])           // strings of beads across the front
    for (let x = from, i = 0; x <= to; x += 2, i++) { const k = (x - from) / (to - from); R(g, BEADS[i % BEADS.length], x, Math.round(12 + 4 * sag * k * (1 - k)), 2, 1); }
}));

export const placeCrown = thing => thing(AT[0] - .5, AT[1] - .35, 1, .6, g => put(g, crown, AT[0], AT[1] + .35), { raw: 1 });
