// Grave of the Fireflies: the little sister, on the grassy bank. She runs after a firefly, jumps for it, holds it in her
// hands for a moment and lets it go. All of it follows the room's clock, so it starts over on every visit.
import { calm, iso } from '../core/iso.js';
import { R, sprite, flip } from '../core/pixels.js';
import { glow } from '../lobby/light.js';
import { ease } from './scene.js';

const STOPS = [[26, 3.3], [29.6, 3.6], [30.3, 5.7], [29.6, 3.6]];                // a way between the shelter and the pond, and back
const SPEED = 2.3, CATCH = 2.1, HOLD = 2.4, JUMPS = 3, HIGH = 9;                 // tiles a second; seconds; jumps before she has it, and their height in px
const COLORS = { h: '#2a1f22', H: '#4f3f42', s: '#f3c9a0', S: '#d9a57e', e: '#2a1512', c: '#ee9a86', m: '#ab463c', W: '#f6f0e4', w: '#d3c8b8', P: '#b5535a', p: '#8b3b44', f: '#5b3f34' };

const LEGS = ['...PPPPPPPP...', '...PPPppPPP...', '...PPp..pPP...', '...ss....ss...', '...ff....ff...'];
const reaching = sprite([
  's...hhhhhh...s', 's..hhHHhhhh..s', 'W.hhHhhhhhhh.W', 'WWhhhhhhhhhhWW', '.WhhsshhsshhW.', '.WhsssssssshW.', '.WhsesssseshW.', '..hsesssseshW.',
  '..hcssmmssch..', '..hhssmmsshh..', '....ssssss....', '...WWWWWWWW...', '...WWWWWWWW...', '...wWWWWWWw...', '...PPPPPPPP...', ...LEGS], COLORS);
const holding = sprite([                         // looking down into her hands
  '....hhhhhh....', '...hhHHhhhh...', '..hhHhhhhhhh..', '..hhhhhhhhhh..', '..hhsshhsshh..', '..hssssssssh..', '..hssssssssh..', '..hseesseesh..',
  '..hcssssssch..', '..hhssmmsshh..', '....ssssss....', '...WWWWWWWW...', '..wWWWssWWWw..', '..wWWssssWWw..', '...wwSssSww...', ...LEGS], COLORS);
const running = [['..pPPP.PPPP..', '.ppP....PPs..', 'fs.......sff.'], ['....PPPPP....', '....pPPP.....', '.....sff.....']].map(legs => sprite([
  '...hhhhhh....', '..hhHHhhhh...', '.hhHhhhhhhh..', '.hhhhhhhhhs..', '.hhhhhhssss..', '.hhhhhsssss..', '.hhhhhssess..', '.hhhhhssesss.',
  '..hhhScsssm..', '...hhSssss...', '.....SSs.....', '....WWWWW.s..', '....WWWWWWss.', '....wWWWWWs..', '....wWWWW....', '....PPPPP....', '....PPPPP....', ...legs], COLORS));
const RUN = { right: running, left: running.map(flip) };

export function child() {
  const runs = STOPS.map((from, i) => {
    const to = STOPS[(i + 1) % STOPS.length], dx = to[0] - from[0], dy = to[1] - from[1];
    return { from, dx, dy, long: Math.hypot(dx, dy) / SPEED, side: dx > dy ? 1 : -1 };
  });
  const whole = runs.reduce((sum, r) => sum + r.long + CATCH + HOLD, 0), shine = glow(13, '#d8f07a', .12);
  const her = { x: STOPS[0][0], y: STOPS[0][1], z: 0, img: holding };
  const START = { ahead: 0, up: 26 }, fly = { ...START, sx: 0, sy: 0 };          // the firefly: px in front of her and above her feet, and where that is
  return {
    pet: her,
    reset() { Object.assign(fly, START); },
    update(dt, me, t) {
      let k = calm ? runs[0].long + CATCH : t % whole, i = 0;                    // with reduced motion she just stands there, holding it
      while (i < runs.length - 1 && k >= runs[i].long + CATCH + HOLD) { k -= runs[i].long + CATCH + HOLD; i++; }
      const { from, dx, dy, long, side } = runs[i], way = Math.min(1, k / long);
      her.x = from[0] + dx * way; her.y = from[1] + dy * way; her.z = 0;
      let ahead = 0, up = 8;                     // in her hands
      if (k < long) {
        her.img = RUN[side > 0 ? 'right' : 'left'][Math.floor(k * 7) % 2]; ahead = side * 15; up = 24 + Math.sin(t * 5) * 4;
      } else if (k < long + CATCH) {
        const jump = (k - long) / CATCH; her.img = reaching; her.z = Math.abs(Math.sin(jump * Math.PI * JUMPS)) * HIGH;
        if (jump < .85) up = 34 + Math.sin(t * 4) * 3;
      } else {
        her.img = holding; if (k > long + CATCH + HOLD - .4) up = 24;            // and off it goes
      }
      fly.ahead = ease(fly.ahead, ahead, dt * 45); fly.up = ease(fly.up, up, dt * 70);
      [fly.sx, fly.sy] = iso(her.x, her.y, fly.up); fly.sx += Math.round(fly.ahead);
    },
    build() {},
    lights(g) { g.drawImage(shine, fly.sx - 13, fly.sy - 13); },
    air(g) { R(g, '#f0ffa8', fly.sx - 1, fly.sy, 2, 2); }
  };
}
