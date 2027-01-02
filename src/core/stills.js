// A wall of film stills in pixel art frames, changed at midnight in India. Each room brings its own list, places and frame.
// The lists are made by scripts/fetch-posters.mjs. Without one the frames hang empty.
import { art } from './pixels.js';
import { createPrints } from './prints.js';
import { hangDaily } from './daily.js';

const W = 50, H = 28, IMAGES = 'https://image.tmdb.org/t/p/w500';
export const BORDER = 2;

// spots: { left, u, z }, one for each still. paintFrame(g, w, h) draws the frame and the empty sheet in it.
export function hangStills(file, spots, paintFrame) {
  const prints = createPrints({ spots, frame: art(W + BORDER * 2, H + BORDER * 2, paintFrame), border: BORDER, w: W, h: H });
  const wall = hangDaily(file, spots.length, f => IMAGES + f.still);
  return {
    draw: g => prints.draw(g, wall.hung),
    under: zoom => prints.under(wall.hung, zoom),
    at: (sx, sy) => prints.at(wall.hung, sx, sy)
  };
}
