// Four stills from horror films, two on each wall. They change at midnight in India, like the lobby's posters.
// The films are chosen in scripts/fetch-posters.mjs, which saves them to public/stills.json. Without it the frames hang empty.
import { art, R } from '../core/pixels.js';
import { createPrints } from '../core/prints.js';
import { hangDaily } from '../core/daily.js';

const W = 50, H = 28, BORDER = 2, IMAGES = 'https://image.tmdb.org/t/p/w500';
const SPOTS = [true, false].flatMap(left => [200, 258].map(u => ({ left, u, z: 40 })));   // between the two lamps

const frame = art(W + BORDER * 2, H + BORDER * 2, (g, w, h) => {      // black wood, chipped, over a dark empty sheet
  R(g, '#0a090b', 0, 0, w, h); R(g, '#3a3238', 1, 1, w - 2, h - 2); R(g, '#6a5d62', 1, 1, w - 2); R(g, '#6a5d62', 9, h - 2, 5); R(g, '#0a090b', 31, 1, 3);
  R(g, '#0d1012', BORDER, BORDER, W, H); R(g, '#171c1e', BORDER + 2, BORDER + 2, W - 4, H - 4);
});
const prints = createPrints({ spots: SPOTS, frame, border: BORDER, w: W, h: H });
let wall = { hung: [] };

export const loadStills = () => { wall = hangDaily('stills.json', SPOTS.length, f => IMAGES + f.still); };
export const drawStills = g => prints.draw(g, wall.hung);
export const stillPrints = zoom => prints.under(wall.hung, zoom);
export const stillAt = (sx, sy) => prints.at(wall.hung, sx, sy);
