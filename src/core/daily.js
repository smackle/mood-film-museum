// Film pictures that change at midnight in India. Everyone sees the same ones on the same day.
import { hash } from './iso.js';
import { loadImage } from './prints.js';

const IST = 5.5 * 3600e3, DAY = 24 * 3600e3;     // India is 5 hours 30 minutes ahead of UTC
const today = () => Math.floor((Date.now() + IST) / DAY);

// Shuffle the whole list, hang it n at a time, and shuffle again once every film has had its day
export function pickFor(day, list, n) {
  const days = Math.floor(list.length / n), round = Math.floor(day / days), start = day % days * n;
  const order = [...list];
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(hash(i, round % 9973) * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  return order.slice(start, start + n);
}

// file: a list in public/ made by scripts/fetch-posters.mjs. source: a film's picture address.
// The result's hung is empty until pictures have loaded, and stays empty without a list or a connection.
export function hangDaily(file, count, source) {
  const wall = { hung: [] };
  let films = [], shown = null;                  // shown: the day now on the wall
  async function change() {
    const day = today();
    if (day === shown || films.length < count) return;
    shown = day;
    try {
      const next = await Promise.all(pickFor(day, films, count).map(async f => ({ image: await loadImage(source(f)), text: f.year ? `${f.title} (${f.year})` : f.title })));
      if (shown === day) wall.hung = next;
      document.getElementById('credit').hidden = false;
    } catch { if (shown === day) shown = null; }  // no connection: keep what is up and try again shortly
  }
  fetch(`${import.meta.env.BASE_URL}${file}`).then(r => r.ok ? r.json() : []).then(list => {
    films = list;
    change();
    setInterval(change, 20e3);                   // notices midnight, even after the computer has been asleep
  }).catch(() => {});
  return wall;
}
