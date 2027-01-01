// The Grady twins from The Shining. They stand by the door, speak when she first comes back to them, and never again.
import { calm, iso } from '../core/iso.js';
import { art, put, sprite } from '../core/pixels.js';

const AT = [14.6, 21.2], NEAR = 3, AWAY = 5;     // where they stand; tiles she must be within, or have gone, for them to speak
const COLOURS = { h: '#4a3026', H: '#6d4a38', B: '#6f9fd0', s: '#ecd9cc', S: '#c9ab9f', e: '#1a1216', m: '#8d4f50', d: '#a9c4dc', D: '#7f9dba', w: '#f2f3ef', p: '#e2a0ae', P: '#b8707f', k: '#1a171b' };
const GIRL = [
  '....hhhh....', '...hHhhHh...', '..hHhhhhHh..', '..Bhsssshh..', '..hsssssSh..', '..hsessesh..', '..hssssssh..', '..hhsmmShh..',
  '..hhsssShh..', '...hdssdh...', '..dddwwdDD..', '.dddddddDDD.', '.dDdddddDDD.', '.wwdddddDww.', '.s.dddddD.s.', '.s.ppPppP.s.',
  '.ssddPpdDss.', 's.dddPddDD.s', 's.ddddddDD.s', '.ddDddddDdD.', '.ddDddddDdD.', '.dddddddddD.', '.wDwwDwwDww.', '...ww..wS...', '...ww..wS...', '...ww..wS...', '..kkk..kkk..'];
const pair = rows => sprite(rows.map(r => r + r), COLOURS);        // side by side, hand in hand
const eyesOpen = pair(GIRL), eyesShut = pair(GIRL.map(r => r.replaceAll('e', 'S')));

const LINE = { x: AT[0], y: AT[1], z: 34, r: NEAR, facts: ['Are you lost?'] };

export function createTwins(thing) {
  const facts = [];                              // what they have to say right now
  let heard = false;                             // kept for good, even when the room resets
  const stand = art(eyesOpen.width, eyesOpen.height, g => g.drawImage(eyesOpen, 0, 0));
  thing(AT[0] - .8, AT[1] - .3, 1.6, .6, g => put(g, stand, ...AT), { raw: 1, anim(g, t) {
    if (calm || t % 5 > .16) return;             // they blink together
    const [x, y] = iso(...AT); g.drawImage(eyesShut, x - (eyesShut.width >> 1), y - eyesShut.height + 2);
  } });
  return {
    facts,
    reset() { facts.length = 0; },               // the first meeting, as she walks in, is silent
    update(me) {
      const far = Math.hypot(me.x - AT[0], me.y - AT[1]);
      if (far < NEAR) heard ||= facts.length > 0;
      else if (heard) facts.length = 0;
      else if (far > AWAY && !facts.length) facts.push(LINE);
    }
  };
}
