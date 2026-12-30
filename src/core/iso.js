// The room grid and how it maps to the screen.

export const WALL = 96;                                // wall height in px
export const EXT = 10, UP = 150;                       // how far the shadowy surroundings reach (tiles, px)
export const OY = WALL + UP;                           // back corner of the room on the painted layer, with OX
export let W, D, OX, CW, CH;                           // floor size in tiles, corner, painted layer size

// Switch every measurement to another room. Call it before painting or showing that room.
export function useRoomSize(w, d) {
  W = w; D = d;
  OX = (D + EXT) * 16;
  CW = (W + D + EXT * 2) * 16; CH = OY + (W + D + EXT * 2) * 8;
}
useRoomSize(17, 17);                                   // the lobby
export const LINE = '#2a1a1c';
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// x runs down-right along the door wall, y runs down-left along the poster wall, z is up in px
export const iso = (x, y, z = 0) => [Math.round(OX + (x - y) * 16), Math.round(OY + (x + y) * 8 - z)];
export const unIso = (sx, sy) => { const a = (sx - OX) / 16, b = (sy - OY) / 8; return [(a + b) / 2, (b - a) / 2]; };
export const hash = (a, b = 0) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); };
