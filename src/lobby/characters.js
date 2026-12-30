// The hero, cats, husky and swans.
import { art, R, outline, sprite, flip } from '../core/pixels.js';

export const SIT = ['..A...A', '..AA.AA', '..AAAAAA', '.AEAAEAA', '.AAAnAAA', '..AAAAAA', '...CAAAAA', '..CCAAAAAA', '..CCAAAAAAA', '..CCAAAAAAA', '..CAAAAAAAAA', '..AAaAAAAAAA', '..AAaAAAAAAA', '..AAaAAAAAAA.A', '.AAaAAAAAAAAAA', '.CC.CCaaaaAAA'];
export const LOAF = ['..A..A', '..AAAA..AAAA', '.AAAAAAAAAAAAA', '.AeAAeAAAAAAAAA', '.AAnAAAaAAAAAAA', '..AAAAaAAAAAAAAA', '.AAAAAAAAAAAAaAA', '.CCAAAAAAAAAaAAA', '..AAAAAAAAAAAAA'];
export const black = { A: '#35313f', a: '#211e29', C: '#4a4556', E: '#ffd84f', e: '#ffd84f', n: '#c98b8b' };
export const orange = { A: '#e2843f', a: '#b85d2b', C: '#f7d2a0', E: '#2a1a1c', e: '#8a3f22', n: '#c4504c' };
export const grey = { A: '#a9a5a6', a: '#827c80', C: '#d6d1cd', E: '#2a1a1c', e: '#5d585d', n: '#d08e8e' };
export const white = { A: '#f2ebe0', a: '#cbbfb8', C: '#fff', E: '#2a1a1c', e: '#8d7f80', n: '#e39a9a' };
export const husky = sprite(['...G....G', '...GG..GG', '...GgGGgG', '..GGGGGGGG', '..GWWGGWWG', '..GWEWWEWG', '..WWWWWWWW', '..WWWNNWWW', '...WWWWWW', '...WWPPWW....GG', '...GWWWWG...GGGG', '..GGWWWWGG..GGWG', '..GWWWWWGGG.GGWW', '..GWWWWWGGGG.GGW', '..GWWWWWGGGGGGW', '..GWWWWGGGGGGG', '..GWWGWGGGGGG', '..GWWGWWGGGGG', '..GWWGWWGGGGG', '..WWW.WWWGGGW', '..WWW.WWWWWWW'],
  { G: '#5d6272', g: '#c98b8b', W: '#f2efe9', E: '#3b78b8', N: '#23202b', P: '#e58a8f' });
const swanPal = { W: '#fbf8f0', w: '#c9cbd3', O: '#f0913a', E: '#23202b', K: '#23202b' };
const swanTop = ['...WWW', '..WWWWW', 'OOWEWWW', 'OOKWWWW', '....WWW', '.....WW', '....WWW', '...WWW', '...WWW....ww', '...WWWWWWWWWWw', '..WWWWwWWWWWWWW', '..WWWWWwwWWWWw', '..WWWWWWWwwWw', '...WWWWWWWWw', '....wwwwwww'];
const swanF = [['.....O..O', '.....O..O', '....OO.OO'], ['.....O..O', '....OO..O', '.......OO']].map(l => sprite([...swanTop, ...l], swanPal));
export const swans = [swanF, swanF.map(flip)];

const HERO = { H: '#4d2f26', h: '#74493a', S: '#f2bd94', s: '#d3946f', E: '#2a1a1c', B: '#3c74b8', b: '#2a5490', J: '#303a5c', K: '#6e3f28' };
const HEAD = {
  front: ['....HHHHHH', '..HHhhhhHHHH', '.HHhhhhhHHHHH', '.HhhhHHHHHHHH', 'HHhHHHHHHHHHHH', 'HHHHHHHHHHHHHH', 'HHHSHHHSHHSHHH', 'HHSSHSSSHSSSHH', '.HSESSSSSSESH', '.sSESSSSSSESs', '..SSSSSSSSSS', '...sSSSSSSs'],
  back: ['....HHHHHH', '..HHhhhhHHHH', '.HHhhhhhHHHHH', '.HhhhHHHHHHHH', 'HHhHHHHHHHHHHH', 'HHHHHHHHHHHHHH', 'HHHHHHHHHHHHHH', 'HHHHHHHHHHHHHH', '.HHHHHHHHHHHH', '.sHHHHHHHHHHs', '..HHHHHHHHHH', '...HsHHHHsH'],
  side: ['....HHHHHH', '..HHhhhhHHH', '.HHhhhhhHHHH', '.HhhhHHHHHHHH', 'HHhHHHHHHHHHH', 'HHHHHHHHHHHHH', 'HHHHHHHSHHSSH', 'HHHHHHSSSSSS', '.HHHsSSSSESS', '.HHHsSSSSESS', '..HHSSSSSSS', '....sSSSSS']
};
const BODY = {
  front: ['....bssssb', '...BBBBBBBB', '..BBBBBBBBBB', '.BBBBBBBBBBbB', '.BbBBBBBBBbbB', '.SbBBBBBBBbbS', '.S.bbbbbbbb.S'],
  back: ['....bBBBBb', '...BBBBBBBB', '..BBBBBBBBBB', '.BBBBBBBBBBbB', '.BbBBBBBBBbbB', '.SbBBBBBBBbbS', '.S.bbbbbbbb.S'],
  side: ['.....ssss', '....BBBBBB', '....BBBBBBB', '....BbbBBBB', '....BbbBBBB', '....BbbBBBB', '....bSSbbb']
};
const LEGS = {
  front: [['...JJJJJJJJ', '...JJJ..JJJ', '...JJJ..JJJ', '...JJJ..JJJ', '...KKK..KKK'], ['...JJJJJJJJ', '...JJJ..JJJ', '...JJJ..JJJ', '...KKK..JJJ', '........KKK'], ['...JJJJJJJJ', '...JJJ..JJJ', '...JJJ..JJJ', '...JJJ..KKK', '...KKK']],
  side: [['....JJJJJJ', '....JJJJJ', '....JJJJJ', '....JJJJJ', '....KKKKKK'], ['....JJJJJJ', '...JJJ.JJJ', '..JJJ...JJJ', '..KKK...JJJ', '........KKKK'], ['....JJJJJJ', '....JJJJJ', '....JJJJ', '....KKJJJ', '......KKKK']]
};
LEGS.back = LEGS.front;
export const hero = {};
for (const k of ['front', 'back', 'side']) hero[k] = LEGS[k].map(l => sprite([...HEAD[k], ...BODY[k], ...l], HERO));
hero.left = hero.side.map(flip);

// Walk cycle: 8 poses, drawn from one swing so legs, arms and the little bob stay in step
export const WALK_POSES = 8;
const pose = (dir, i) => outline(art(16, 27, g => {
  const a = i / WALK_POSES * Math.PI * 2, swing = Math.cos(a), bob = Math.abs(Math.sin(a)) > .6 ? 1 : 0, side = dir === 'side';
  const px = (k, x, y) => R(g, HERO[k] || k, x + 1, y + 2);
  // legs, far one first; a leg lifts while it swings forward
  for (const s of [-1, 1]) {
    const lift = Math.round(Math.max(0, -Math.sin(a) * s) * 2), foot = 23 - lift, cloth = side && s < 0 ? '#252d49' : 'J';
    for (let y = 19 - bob; y <= foot; y++) for (let x = 0; x < 3 + (side && y === foot); x++) {
      const at = side ? 5 + Math.round(swing * s * 3 * Math.max(0, y - 19) / 4) : s < 0 ? 3 : 8;
      px(y === foot ? 'K' : cloth, at + x, y);
    }
  }
  for (let x = side ? 4 : 3; x < (side ? 9 : 11); x++) px('J', x, 19 - bob);
  // head and body; seen from front or back the arms swing up and down
  [...HEAD[dir], ...BODY[dir]].forEach((row, y) => [...row].forEach((k, x) => {
    if (!HERO[k]) return;
    if (side && y > 14 && x > 3 && x < 7) k = 'B';
    const arm = !side && y > 14 && (x < 2 || x > 11);
    px(k, x, y - bob + (arm ? Math.round(swing) * (x < 2 ? 1 : -1) : 0));
  }));
  if (side) for (let r = 0; r < 5; r++) for (let x = 0; x < 2; x++) px(r === 4 ? 'S' : 'b', 5 + x - Math.round(swing * r * .7), 14 + r - bob);
}));
export const walk = {};
for (const k of ['front', 'back', 'side']) walk[k] = Array.from({ length: WALK_POSES }, (_, i) => pose(k, i));
walk.left = walk.side.map(flip);

// eyes closed, swapped in for a moment now and then while he stands still
export const blink = { front: sprite([...HEAD.front, ...BODY.front, ...LEGS.front[0]], { ...HERO, E: '#d3946f' }), side: sprite([...HEAD.side, ...BODY.side, ...LEGS.side[0]], { ...HERO, E: '#d3946f' }) };
blink.back = hero.back[0]; blink.left = flip(blink.side);
