// Four stills from horror films, two on each wall. The films are chosen in scripts/fetch-posters.mjs.
import { R } from '../core/pixels.js';
import { hangStills, BORDER } from '../core/stills.js';

const SPOTS = [true, false].flatMap(left => [200, 258].map(u => ({ left, u, z: 40 })));   // between the two lamps

export const hangHorrorStills = () => hangStills('stills.json', SPOTS, (g, w, h) => {     // black wood, chipped, over a dark empty sheet
  R(g, '#0a090b', 0, 0, w, h); R(g, '#3a3238', 1, 1, w - 2, h - 2); R(g, '#6a5d62', 1, 1, w - 2); R(g, '#6a5d62', 9, h - 2, 5); R(g, '#0a090b', 31, 1, 3);
  R(g, '#0d1012', BORDER, BORDER, w - BORDER * 2, h - BORDER * 2); R(g, '#171c1e', BORDER + 2, BORDER + 2, w - BORDER * 2 - 4, h - BORDER * 2 - 4);
});
