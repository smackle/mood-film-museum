// The E key uses whatever a click would use, starting with what is closest to her. Each thing decides for itself
// whether she is near enough, just as it does for a click, so nothing has to be listed here.
import { iso } from './iso.js';

const RANGE = 120, STEP = 4, CHEST = 14;         // px: how far to look, how finely, and how high above her feet to start
const AROUND = [];                               // spots to try, nearest first
for (let y = -RANGE; y <= RANGE; y += STEP) for (let x = -RANGE; x <= RANGE; x += STEP) if (Math.hypot(x, y) <= RANGE) AROUND.push([x, y]);
AROUND.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));

// Returns what the room's click returned, or false when there is nothing in reach. Runs once for a key press.
export function useNearest(room, me) {
  if (!room.click) return false;
  const [x, y] = iso(me.x, me.y, CHEST);
  for (const [dx, dy] of AROUND) { const used = room.click(x + dx, y + dy); if (used) return used; }
  return false;
}
