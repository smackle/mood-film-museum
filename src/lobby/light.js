// Lamp and fire glow.
import { OX, OY, iso } from '../core/iso.js';
import { art, disc } from '../core/pixels.js';

export const glow = (r, col, a) => art(r * 2, r * 2, g => { g.globalAlpha = a; for (let i = 1; i <= 5; i++) disc(g, col, r, r, Math.round((r - 2) * i / 5)); });
export const lampGlow = glow(30, '#ffb04a', .05), fireGlow = [glow(56, '#ff8a3a', .045), glow(60, '#ff8a3a', .045)];
export const LIGHTS = [17, 68, 122, 175].map(u => [OX + u + 5, OY + (u >> 1) - 46]).concat([iso(1.9, 9.1, 34)], [0, 1, 2].map(i => [OX - 80 - i * 31, OY + 40 + i * 15 - 72]));
