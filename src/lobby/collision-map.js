// Footprints the player cannot walk through, taken from the furniture.
import { things } from './furniture.js';

export const ROOM_OBSTACLES = things
  .filter(o => o.solid)
  .map(o => ({ x: o.x, y: o.y, width: o.x2 - o.x, height: o.y2 - o.y }));
