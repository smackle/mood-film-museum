// The three posters behind the sofa. They change at midnight in India, and everyone sees the same three.
// The films come from public/posters.json (see scripts/fetch-posters.mjs). Without it, the drawn posters stay up.
import { LINE } from '../core/iso.js';
import { art, R } from '../core/pixels.js';
import { createPrints } from '../core/prints.js';
import { hangDaily } from '../core/daily.js';
import { POSTERS_AT } from './world.js';
import { lampGlow, LIGHTS } from './light.js';

const WIDTH = 28, HEIGHT = 44;                   // the same size as the drawn posters
const IMAGES = 'https://image.tmdb.org/t/p/w185';
const wall = hangDaily('posters.json', POSTERS_AT.length, f => IMAGES + f.poster);

const FRAME = 2, PRINT_W = WIDTH - FRAME * 2, PRINT_H = PRINT_W * 1.5;
const frame = art(WIDTH, HEIGHT, g => {
  R(g, LINE, 0, 0, WIDTH, HEIGHT); R(g, '#b8783f', 1, 1, WIDTH - 2, HEIGHT - 2); R(g, '#e0a660', 1, 1, WIDTH - 2);
  R(g, LINE, 2, 38, 24); R(g, '#f3c65f', 9, 40, 10, 2); R(g, '#8f5c2c', 9, 41, 10);
});
const prints = createPrints({ spots: POSTERS_AT.map(p => ({ ...p, left: true })), frame, border: FRAME, w: PRINT_W, h: PRINT_H, lamps: { glow: lampGlow, points: () => LIGHTS } });

export const drawPosters = g => { if (wall.hung.length) prints.draw(g, wall.hung); };
export const posterPrints = zoom => prints.under(wall.hung, zoom);
export const posterAt = (sx, sy) => prints.at(wall.hung, sx, sy);   // the title of the poster the mouse is over
