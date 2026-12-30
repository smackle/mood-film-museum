// The three posters behind the sofa. They change at midnight in India, and everyone sees the same three.
// The films come from public/posters.json (see scripts/fetch-posters.mjs). Without it, the drawn posters stay up.
import { OX, OY, LINE, hash } from '../core/iso.js';
import { art, R, slant } from '../core/pixels.js';
import { POSTERS_AT } from './world.js';

const IST = 5.5 * 3600e3, DAY = 24 * 3600e3;     // India is 5 hours 30 minutes ahead of UTC
const WIDTH = 28, HEIGHT = 44;                   // the same size as the drawn posters
const IMAGES = 'https://image.tmdb.org/t/p/w92';
const today = () => Math.floor((Date.now() + IST) / DAY);

let films = [], hung = [], shown = null;         // shown: the day now on the wall

// Shuffle the whole list, hang it three at a time, and shuffle again once every film has had its day
export function pickFor(day, list) {
  const n = POSTERS_AT.length, days = Math.floor(list.length / n), round = Math.floor(day / days), start = day % days * n;
  const order = [...list];
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(hash(i, round % 9973) * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  return order.slice(start, start + n);
}

const load = src => new Promise((done, fail) => { const i = new Image(); i.onload = () => done(i); i.onerror = fail; i.src = src; });
const framed = image => slant(art(WIDTH, HEIGHT, g => {
  R(g, LINE, 0, 0, WIDTH, HEIGHT); R(g, '#b8783f', 1, 1, WIDTH - 2, HEIGHT - 2); R(g, '#e0a660', 1, 1, WIDTH - 2);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(image, 2, 2, 24, 36);              // shrunk to pixel-art size
  R(g, LINE, 2, 38, 24); R(g, '#f3c65f', 9, 40, 10, 2); R(g, '#8f5c2c', 9, 41, 10);
}), -1);

async function change() {
  const day = today();
  if (day === shown || films.length < POSTERS_AT.length) return;
  shown = day;
  try {
    const next = await Promise.all(pickFor(day, films).map(async f => ({ art: framed(await load(IMAGES + f.poster)), text: f.year ? `${f.title} (${f.year})` : f.title })));
    if (shown === day) hung = next;
    document.getElementById('credit').hidden = false;
  } catch { if (shown === day) shown = null; }    // no connection: keep what is up and try again shortly
}

fetch(`${import.meta.env.BASE_URL}posters.json`).then(r => r.ok ? r.json() : []).then(list => {
  films = list;
  change();
  setInterval(change, 20e3);                     // notices midnight, even after the computer has been asleep
}).catch(() => {});                              // no list yet: the drawn posters stay

const corner = ({ u, z }) => [OX - u - WIDTH, OY + ((u + WIDTH) >> 1) - z];   // bottom left, as in onLeft

export function drawPosters(g) {
  hung.forEach((p, i) => { const [x, y] = corner(POSTERS_AT[i]); g.drawImage(p.art, x, y - p.art.height); });
}

// The title of the poster the mouse is over
export function posterAt(sx, sy) {
  for (let i = 0; i < hung.length; i++) {
    const at = POSTERS_AT[i], [x, y] = corner(at), along = sx - x, up = y - along / 2 - sy;
    if (along >= 0 && along < WIDTH && up >= 0 && up < HEIGHT) return { x: 0, y: (at.u + WIDTH / 2) / 16, z: at.z - 2, below: true, text: hung[i].text };
  }
  return null;
}
