// Portrait of a Lady on Fire: Marianne, in her red dress and apron, at work beside the easel.
import { calm, iso } from '../core/iso.js';
import { art, R, sprite, outline, flip, put } from '../core/pixels.js';
import { limb } from '../cold/panels.js';

const COLORS = { h: '#3a2620', H: '#614233', s: '#f0c39c', S: '#cf9a74', e: '#2a1512', m: '#ab463c', D: '#b5473a', d: '#85302a', W: '#efe6d6', w: '#cfc2ae', b: '#2c2123' };
const SLEEVE = ['#d0655a', '#b5473a', '#85302a'], SKIN = ['#f0c39c', '#cf9a74'], WOOD = ['#c99a68', '#a9794e', '#80583a'];
const WAIST = '..dDDDWWWWW..', HIP = '.dDDDDWWWWWW.', HEM = 'dDDDDDWWWWWWw';
const figure = sprite([                          // facing right, her hair pinned up
  '..hhh........', '.hHHhhhhh....', '.hhhhHHhhh...', '..hhHhhhhhs..', '..hhhhhssss..', '..hhhhhssss..', '..hhhhssses..', '...hhhssses..',
  '...hhSssssss.', '....hSsssm...', '.....SSsss...', '.....SSs.....', '....WWWWw....', '...DDDDDWw...', '..dDDDDDDD...', '..dDDDDDDDD..',
  '..dDDDDDDDD..', '..dDDDDDDDD..', '...dDDDDDD...', '...dDDDDDD...', '...wWWWWWW...', WAIST, WAIST, HIP, HIP, HIP, HEM, HEM, HEM,
  'dDDDDDwwwwwww', 'dDdDDDDdDDDDd', 'ddDDdDDDDDdDD', '..bbb..bbb...'], COLORS);
const W = 31, H = figure.height, BODY = 8;       // the body sits in the middle of a wider picture, with room for her arm
const body = flip(art(W, H, g => {
  g.drawImage(figure, BODY, 0);
  g.drawImage(outline(art(W, H, g => {           // the palette in her other hand
    limb(g, [[20, 21, 2.6], [23, 20, 2.2]], WOOD); R(g, '#f6efe2', 19, 20); R(g, '#5b9a72', 21, 19); R(g, '#d9503f', 23, 19); R(g, '#e8b54a', 22, 21);
  })), 0, 0);
}));
// Her painting arm, for each place the hand can be
const arm = (elbow, [x, y], tip) => flip(outline(art(W, H, g => {
  limb(g, [[14.5, 16.5, 2], [...elbow, 1.8], [x, y, 1.4]], SLEEVE); limb(g, [[x + .5, y, 1.5]], SKIN);
  for (let i = 1; i < 5; i++) R(g, i < 4 ? '#8a5a3a' : '#3f7355', Math.round(x + i), Math.round(y + tip * i));
})));
const strokes = [[9, 15], [11, 16], [14, 18], [12, 17]].map(([y, elbow]) => arm([18, elbow], [22, y], -.5)), resting = arm([16, 21], [19, 25], .7);

const AT = [5.6, 4.35], HALF = .25, PACE = 2.2;  // where she stands; strokes a second
export function painter(thing, busy) {           // busy(): is there something left to paint?
  const [x, y] = iso(...AT), left = x - (W >> 1), top = y - H + 2;
  thing(AT[0] - HALF, AT[1] - HALF, HALF * 2, HALF * 2, g => put(g, body, ...AT), { raw: 1, anim(g, t) {
    g.drawImage(busy() ? strokes[calm ? 0 : Math.floor(t * PACE) % strokes.length] : resting, left, top);
  } });
}
