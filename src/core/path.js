// Click-to-walk routes around the furniture.
import { W } from './iso.js';
import { canOccupy } from './collision.js';

const STEP = .25;

// Flood out from the player on a quarter-tile grid, then cut corners where the line is clear.
// Returns the points to walk through; if the spot is blocked, it ends as near as he can get.
export function findPath(player, to, obstacles) {
  // Prefer a little spare room so he never snags on a corner; squeeze only if he starts in a tight spot
  const roomy = search(player, to, obstacles, player.radius + .04);
  return roomy.length ? roomy : search(player, to, obstacles, player.radius);
}

function search(player, to, obstacles, radius) {
  const COLS = Math.round(W / STEP), at = i => ({ x: (i % COLS) * STEP, y: Math.floor(i / COLS) * STEP });
  const free = p => canOccupy(p.x, p.y, { radius }, obstacles);
  const clear = (a, b) => {
    const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / .04);
    for (let i = 1; i <= n; i++) if (!free({ x: a.x + (b.x - a.x) * i / n, y: a.y + (b.y - a.y) * i / n })) return false;
    return true;
  };

  const from = new Map(), queue = [];
  const open = free(to);
  let best = null, bestDistance = Infinity;
  for (const y of [Math.floor(player.y / STEP), Math.ceil(player.y / STEP)])
    for (const x of [Math.floor(player.x / STEP), Math.ceil(player.x / STEP)]) {
      const i = y * COLS + x;
      if (!from.has(i) && free(at(i)) && clear(player, at(i))) { from.set(i, -1); queue.push(i); }
    }
  for (let head = 0; head < queue.length; head++) {
    const i = queue[head], a = at(i), distance = Math.hypot(a.x - to.x, a.y - to.y);
    if (distance < bestDistance) { bestDistance = distance; best = i; }
    if (open && distance < STEP && clear(a, to)) { best = i; break; }             // there already: no need to flood the rest
    for (const k of [1, -1, COLS, -COLS]) {
      const j = i + k, b = at(j);
      if (!from.has(j) && free(b) && clear(a, b)) { from.set(j, i); queue.push(j); }
    }
  }
  if (best === null) return [];

  const points = [];
  for (let i = best; i !== -1; i = from.get(i)) points.unshift(at(i));
  if (free(to) && clear(points[points.length - 1], to)) points.push(to);

  const route = [];
  let a = player;
  for (let i = 0; i < points.length;) {
    let j = points.length - 1;
    while (j > i && !clear(a, points[j])) j--;
    route.push(a = points[j]);
    i = j + 1;
  }
  return route;
}
