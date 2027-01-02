// Manchester by the Sea: Lee stands at the back of his boat, turned to the wall, and smokes.
import { calm, iso } from '../core/iso.js';
import { art, R, disc, sprite, outline } from '../core/pixels.js';
import { limb } from '../cold/panels.js';

const COLORS = { h: '#4a3426', H: '#6b4d38', s: '#e3b48c', S: '#c08f6a', G: '#8b95a3', J: '#33435c', j: '#232f43', B: '#54627a', b: '#3d4960', k: '#3a2a22' };
const COAT = ['#4a5d7b', '#33435c', '#28354a'], SKIN = ['#e3b48c', '#c08f6a'], PAPER = '#fbf7ee', EMBER = '#ff7a3c';
const ARM = 'jJjJJJJJJJj..', LEG = '...BBb.bBB...';
const body = sprite([                            // from behind, without his right arm
  '....hhhhh....', '...hHHhhhh...', '...hHhhhhh...', '...hhhhhhh...', '..shhhhhhhs..', '..shhhhhhhs..', '...hhhhhhh...', '....hhhhh....', '....sSSSs....',
  '...GGGGGGG...', '..JJGGGGGJJ..', '.JJJJGGGJJJ..', 'jJJJJJJJJJj..', ARM, ARM, ARM, ARM, ARM, ARM, 'ssjjjjjjjjj..',
  '...BBBBBBB...', '...BBBbBBB...', LEG, LEG, LEG, LEG, LEG, '...kkk.kkk...', '..kkkk.kkkk..'], COLORS);
const W = 24, H = 32;                            // the arms are drawn on a wider picture with the same left edge as the body's
const arm = (joints, [hx, hy], [cx, cy]) => outline(art(W, H, g => {
  limb(g, joints, COAT); limb(g, [[hx, hy, 1.5]], SKIN); R(g, PAPER, cx, cy, 2, 1); R(g, EMBER, cx + 2, cy);
}));
const TIP = { down: [18, 21], up: [16, 6] };     // the lit end, on the arm's picture
const arms = {
  down: arm([[13, 13, 1.9], [14.5, 17, 1.8], [14, 19.5, 1.6]], [14.5, 21], [16, 21]),
  up: arm([[13, 13, 1.9], [17, 14.5, 1.8], [14, 10, 1.5]], [13, 8], [14, 6])
};
const puffs = [2, 3].map(r => art(r * 2 + 1, r * 2 + 1, g => disc(g, '#dfe5ea', r, r, r)));

const ROUND = 7, LIFT = 4.3, LOWER = 6.1, BREATH = 2.4;            // seconds: a round, when the cigarette goes up and comes down, and how long the smoke hangs
// at: where he stands. z: how high the deck is, in px
export function smoker(at, z) {
  const [x, y] = iso(...at, z), left = x - (body.width >> 1), top = y - body.height + 2;
  function wisp(g, sx, sy, k, r, drift) {        // k: 0 when it leaves, 1 when it is gone
    const p = puffs[r]; g.globalAlpha = (1 - k) * .55; g.drawImage(p, Math.round(sx + k * drift) - r - 2, Math.round(sy - k * 20) - r - 2);
  }
  // lift: how far the boat has dipped, in px
  return (g, t, lift) => {
    const now = calm ? 0 : t % ROUND, pose = now > LIFT && now < LOWER ? 'up' : 'down', [a, b] = TIP[pose], dy = top + lift;
    g.drawImage(body, left, dy); g.drawImage(arms[pose], left, dy);
    if (calm) return;
    for (let i = 0; i < 2; i++) wisp(g, left + a, dy + b, (t * .6 + i / 2) % 1, 0, 3);
    const out = t - LOWER, k = out % ROUND / BREATH;                             // he breathes out over his shoulder
    if (out > 0) for (let i = 0; i < 3; i++) { const own = k - i * .12; if (own > 0 && own < 1) wisp(g, left + 12, dy + 7, own, 1, 10 + i * 4); }
    g.globalAlpha = 1;
  };
}
