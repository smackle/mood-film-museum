// The three posters behind the sofa. They change at midnight in India, and everyone sees the same three.
// The films come from public/posters.json (see scripts/fetch-posters.mjs). Without it, the drawn posters stay up.
import { OX, OY, LINE, hash } from '../core/iso.js';
import { art, R, slant } from '../core/pixels.js';
import { POSTERS_AT } from './world.js';
import { lampGlow, LIGHTS } from './light.js';

const IST = 5.5 * 3600e3, DAY = 24 * 3600e3;     // India is 5 hours 30 minutes ahead of UTC
const WIDTH = 28, HEIGHT = 44;                   // the same size as the drawn posters
const IMAGES = 'https://image.tmdb.org/t/p/w185';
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
// The frame is pixel art like the rest of the room, with a hole for the poster, which is printed finer underneath
const FRAME = 2, PRINT_W = WIDTH - FRAME * 2, PRINT_H = PRINT_W * 1.5;
const hole = slant(art(WIDTH, HEIGHT, g => R(g, '#000', FRAME, FRAME, PRINT_W, PRINT_H)), -1);
const frame = slant(art(WIDTH, HEIGHT, g => {
  R(g, LINE, 0, 0, WIDTH, HEIGHT); R(g, '#b8783f', 1, 1, WIDTH - 2, HEIGHT - 2); R(g, '#e0a660', 1, 1, WIDTH - 2);
  R(g, LINE, 2, 38, 24); R(g, '#f3c65f', 9, 40, 10, 2); R(g, '#8f5c2c', 9, 41, 10);
  g.clearRect(FRAME, FRAME, PRINT_W, PRINT_H);
}), -1);

async function change() {
  const day = today();
  if (day === shown || films.length < POSTERS_AT.length) return;
  shown = day;
  try {
    const next = await Promise.all(pickFor(day, films).map(async f => ({ image: await load(IMAGES + f.poster), text: f.year ? `${f.title} (${f.year})` : f.title })));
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
  hung.forEach((p, i) => {
    const [x, y] = corner(POSTERS_AT[i]);
    g.globalCompositeOperation = 'destination-out'; g.drawImage(hole, x, y - hole.height);
    g.globalCompositeOperation = 'source-over'; g.drawImage(frame, x, y - frame.height);
  });
}

// The posters themselves, on one canvas that is much finer than the room: each of its pixels is TEXEL screen pixels.
// Raise TEXEL to make them blockier.
const TEXEL = 2;
let prints = null, printed = null, printedZoom = 0;
export function posterPrints(zoom) {
  if (!hung.length) return null;
  if (printed === hung && printedZoom === zoom) return prints;
  printed = hung; printedZoom = zoom;
  const k = zoom / TEXEL, spots = POSTERS_AT.map(corner);          // k: fine pixels per room pixel
  const left = Math.min(...spots.map(s => s[0])), top = Math.min(...spots.map(s => s[1])) - HEIGHT - WIDTH;
  const right = Math.max(...spots.map(s => s[0])) + WIDTH, bottom = Math.max(...spots.map(s => s[1]));
  const w = Math.ceil((right - left) * k), h = Math.ceil((bottom - top) * k);
  const canvas = art(w, h, g => {
    hung.forEach((p, i) => {
      const pw = Math.round(PRINT_W * k), ph = Math.round(PRINT_H * k), spare = Math.ceil(k);   // spare: tucked behind the frame
      const flat = art(pw, ph + spare * 2, f => {
        f.imageSmoothingEnabled = true; f.imageSmoothingQuality = 'high';
        f.drawImage(p.image, 0, 0, pw, ph + spare * 2); f.drawImage(p.image, 0, spare, pw, ph);
      });
      const x = Math.round((spots[i][0] - left + FRAME) * k), y = (spots[i][1] - top - HEIGHT + FRAME - FRAME / 2) * k - spare;
      for (let c = 0; c < pw; c++) g.drawImage(flat, c, 0, 1, flat.height, x + c, Math.round(y - c / 2), 1, flat.height);
    });
  });
  // The wall lamps light them just as they light the wall
  const light = art(w, h, g => {
    for (const [x, y] of LIGHTS) g.drawImage(lampGlow, (x - 30 - left) * k, (y - 30 - top) * k, 60 * k, 60 * k);
    g.globalCompositeOperation = 'destination-in'; g.drawImage(canvas, 0, 0);
  });
  const g = canvas.getContext('2d'); g.globalCompositeOperation = 'lighter'; g.drawImage(light, 0, 0);
  return prints = { canvas, x: left, y: top, texel: TEXEL };
}

// The title of the poster the mouse is over
export function posterAt(sx, sy) {
  for (let i = 0; i < hung.length; i++) {
    const at = POSTERS_AT[i], [x, y] = corner(at), along = sx - x, up = y - along / 2 - sy;
    if (along >= 0 && along < WIDTH && up >= 0 && up < HEIGHT) return { x: 0, y: (at.u + WIDTH / 2) / 16, z: at.z - 2, below: true, text: hung[i].text };
  }
  return null;
}
