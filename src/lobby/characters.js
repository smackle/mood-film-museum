// The hero, cats, Hachiko, swans and the rat.
import { LINE } from '../core/iso.js';
import { art, R, sprite, flip } from '../core/pixels.js';

const SIT = ['..A...A', '..AA.AA', '..AAAAAA', '.AEAAEAA', '.AAAnAAA', '..AAAAAA', '...CAAAAA', '..CCAAAAAA', '..CCAAAAAAA', '..CCAAAAAAA', '..CAAAAAAAAA', '..AAaAAAAAAA', '..AAaAAAAAAA', '..AAaAAAAAAA.A', '.AAaAAAAAAAAAA', '.CC.CCaaaaAAA'];
const LOAF = ['..A..A', '..AAAA..AAAA', '.AAAAAAAAAAAAA', '.AeAAeAAAAAAAAA', '.AAnAAAaAAAAAAA', '..AAAAaAAAAAAAAA', '.AAAAAAAAAAAAaAA', '.CCAAAAAAAAAaAAA', '..AAAAAAAAAAAAA'];
const orange = { A: '#e2843f', a: '#b85d2b', C: '#f7d2a0', E: '#2a1a1c', e: '#8a3f22', n: '#c4504c' };
const white = { A: '#f2ebe0', a: '#cbbfb8', C: '#fff', E: '#2a1a1c', e: '#8d7f80', n: '#e39a9a' };
const CAT = ['..A..A...........A', '..AAAA..........AA', '.AEAAEA..........A', '.AAnAAAAAAAAAAAAAA', '..CCAAAAAAAAAAAAA', '...CAAAaAAAAaAAA', '...CAAAAAAAAAAAA'];
const STEPS = [['...AA..Aa...AA..Aa', '...AA..Aa...AA..Aa', '..CC..CC...CC..CC'], ['....AaA......AaA', '....AaA......AaA', '....CCC......CCC']];
const cat = c => {
  const walk = STEPS.map(legs => sprite([...CAT, ...legs], c));
  return { sit: sprite(SIT, c), loaf: sprite(LOAF, c), walk: [walk, walk.map(flip)] };   // art faces left, then right
};
export const snowbell = cat(white), puss = cat(orange);

const DOG = { G: '#d99a56', g: '#e8b98a', W: '#fbf1e0', E: '#2a1a1c', N: '#23202b', P: '#e58a8f' };
const DOG_SIT = ['...G....G', '...GG..GG', '...GgGGgG', '..GGGGGGGG', '..GWWGGWWG', '..GWEWWEWG', '..WWWWWWWW', '..WWWNNWWW', '...WWWWWW', '...WWPPWW....GG', '...GWWWWG...GGGG', '..GGWWWWGG..GGWG', '..GWWWWWGGG.GGWW', '..GWWWWWGGGG.GGW', '..GWWWWWGGGGGGW', '..GWWWWGGGGGGG', '..GWWGWGGGGGG', '..GWWGWWGGGGG', '..GWWGWWGGGGG', '..WWW.WWWGGGW', '..WWW.WWWWWWW'];
// Sitting with the tail swung by some px. The tip swings furthest.
const dogSit = swing => sprite(DOG_SIT.map((row, y) => {
  if (y < 9 || y > 13) return row.padEnd(19);
  const by = y < 12 ? swing : Math.round(swing / 2);
  return row.slice(0, 11).padEnd(11 + 1 + by) + row.slice(12);
}), DOG);
const DOG_WALK = ['..G...G', '..GG.GG........GGG', '..GGGGGG......GGWWG', '.GWGGWGG......GW.GG', '.WEWWEWGG.....GG', 'NNWWWWWGGGGGGGGGG', '.WWWWWWGGGGGGGGGGG', '..PWWWWGGGGGGGGGGG', '....WWWWGGGGGGGGGG', '....WWWWWWWWWWGGGG'];
const DOG_STEPS = [['....WW..GG...GG..GG', '....WW..GG...GG..GG', '...WW..WW...WW..WW', '...WW..WW...WW..WW'], ['.....WWG......GGG', '.....WWG......GGG', '.....WWW......WWW', '.....WWW......WWW']];
const dogWalk = DOG_STEPS.map(legs => sprite([...DOG_WALK, ...legs], DOG));
export const dog = { sit: [0, 1, 2, 1, 0, -1].map(dogSit), walk: [dogWalk, dogWalk.map(flip)] };
const swanPal = { W: '#fbf8f0', w: '#c9cbd3', O: '#f0913a', E: '#23202b', K: '#23202b' };
const swanTop = ['...WWW', '..WWWWW', 'OOWEWWW', 'OOKWWWW', '....WWW', '.....WW', '....WWW', '...WWW', '...WWW....ww', '...WWWWWWWWWWw', '..WWWWwWWWWWWWW', '..WWWWWwwWWWWw', '..WWWWWWWwwWw', '...WWWWWWWWw', '....wwwwwww'];
const swanF = [['.....O..O', '.....O..O', '....OO.OO'], ['.....O..O', '....OO..O', '.......OO']].map(l => sprite([...swanTop, ...l], swanPal));
export const swans = [swanF, swanF.map(flip)];

// A little rat in a chef's hat
const ratF = [['...o..o...o', '..........'], ['..o....o.o', '..........']].map(([legs]) => sprite(
  ['...HHH', '..HHHHH', '...HHH', '..PPAA', '.AAPAAAAAA', 'AEAAAAAAAAA..T', 'NAAAAAAAAAAA..T', '..CCAAAAAAAATTT', legs],
  { H: '#fff8ea', A: '#7f8aa3', C: '#c3cad8', P: '#f0a8a8', E: '#1c1a2a', N: '#f08a94', T: '#e59a9a', o: '#e59a9a' }));
export const rat = [ratF, ratF.map(flip)];

// The hero: dark hair fading to red, ladybug earrings, Twin Peaks tee with a flower, long black skirt, boots.
// 'o' is her outline, drawn by hand so it also separates hair, arms and shirt.
const HERO = {
  o: LINE, h: '#2f2422', H: '#574540', r: '#701c27', R: '#a62f3a',             // hair
  s: '#f0a262', S: '#c9773d', e: '#2a1512', w: '#fff', m: '#ab463c', L: '#ec3b30',   // face, earrings
  T: '#f4eee8', t: '#cbbfb8', x: '#4a4343', p: '#ffd3d3', P: '#f07f8e', g: '#93a03f', // tee, flower
  k: '#292123', K: '#4b3f41', b: '#211b1d', B: '#756a6d'                         // skirt, boots
};
const SKIRT = ['...okkKkkkKkkko...', '..okkokkkkkokkko..', '..okKkkkKkkkKkko..', '.okkKkkkKkkkKkkko.', '.okKkkkkKkkkkKkko.', '.ookkkkkkkkkkkkoo.', '...oooooooooooo...'];
const HERO_ART = {
  front: [
    '......oooooo......', '....oohHHhhhoo....', '...ohHHhhhhHhho...', '..ohHhhhhhhhhHho..', '..ohhhhSssShhhho..',
    '.ohhhhssssssHhhho.', '.ohhhssssssssHhho.', '.ohhseesssseeshho.', '.orhswessssewshro.', '.oreLeSssssSeLero.',
    '.oRLLeSsmmsSeLLRo.', 'orRrrhSssssShrrRro', 'oRrRrooSssSoorRrRo', '.orRrTTtSStTTrRro.', '.oTrRTTTttTTTRrTo.',
    'oTTtrTxxTxxxTrtTTo', 'oTTtTTTTTTTTTTtTTo', 'ottoTTxxxTxxTTotto', '.ooSoTTTTTTTToSoo.', '.osSotTTTTTPToSso.',
    '.ossotTTTTpgPosso.', '.oSsottttttPtosSo.', '..ookkKkkkkKkkoo..', ...SKIRT],
  back: [
    '......oooooo......', '....oohHHhhhoo....', '...ohHHhhhhHhho...', '..ohHhhhhhhhhHho..', '..ohHhhhhhhhhHho..',
    '.ohhhhhHhhhhhhhho.', '.ohhhhHhhhhHhhhho.', '.ohhhhHhhhhHhhhho.', '.orhhhhhhhhhhhhro.', '.orRhhrhhrhhrhRro.',
    '.oRrRhRrhRrhRrrRo.', 'orRrRrRrrRrrRrRRro', 'oRrRrRrRrRrRrRrRro', '.orRrRrRrRrRrRrRo.', '.oTrRrRrrRrRrRrTo.',
    'oTTtrRrRrRrRrrtTTo', 'oTTtTrTrRrTrTTtTTo', 'ottoTTTTrTTTTTotto', '.ooSoTTTTTTTToSoo.', '.osSotTTTTTTToSso.',
    '.ossotTTTTTTtosso.', '.oSsottttttttosSo.', '..ookkKkkkkKkkoo..', ...SKIRT],
  side: [                                        // facing right; her arm is drawn separately
    '......oooooo......', '....oohHHhhhoo....', '...ohHHhhhhhhho...', '..ohHhhhhhhhhhho..', '..ohhhhhhhhssho...',
    '..ohhhhhhhssssso..', '..ohhhhhhhssssso..', '..ohhhhhhssseeso..', '..orhhhhhsssewso..', '..orRhhLLessssso..',
    '..oRrRheLeSssmo...', '.orRrRrrhSssSo....', '.oRrRrRrooSSo.....', '.orRrRrrTTtTTo....', '.ooRrRrTTTTTTTo...',
    '..oorRrtTTTTTxo...', '...otTTTTTTTTTo...', '...otTTTTTTTTxo...', '...otTTTTTTTTTo...', '...otTTTTTTTTTo...',
    '...otTTTTTTTTTo...', '...otttttttttto...', '...ookkkkKkkkoo...', ...SKIRT]
};
const BOOT = { left: ['.obo', '.obBo', 'obbbo', 'ooooo'], right: ['.obo', 'oBbo', 'obbbo', 'ooooo'], side: ['.obo', '.obBo', '.obbbo', '.ooooo'] };
const HERO_ROWS = 33, HEM = 25;                  // height without the bob; first skirt row that sways

// One pose. swing runs -1 to 1 with her legs, lift raises the [left, right] boot, bob raises her body
function drawHero(dir, { swing = 0, lift = [0, 0], bob = 0, blink = false } = {}) {
  return art(20, HERO_ROWS + 1, g => {
    const side = dir === 'side', sway = Math.round(swing * .8);
    const px = (k, x, y) => HERO[k] && R(g, HERO[k], x + 1, y + 1);
    const stamp = (rows, x, y) => rows.forEach((row, j) => [...row].forEach((k, i) => px(k, x + i, y + j)));
    // boots first, so the skirt hides their tops
    if (side) for (const s of [0, 1]) stamp(BOOT.side, 5 + Math.round(swing * (s ? 3 : -3)), 29 - lift[s]);
    else { stamp(BOOT.left, 3, 29 - lift[0]); stamp(BOOT.right, 10, 29 - lift[1]); }

    HERO_ART[dir].forEach((row, y) => [...row].forEach((k, x) => {
      if (blink && y === 7 && k === 'e') k = 's';
      if (blink && y === 8 && k === 'w') k = 'e';
      const arm = !side && y > 17 && y < 22 && (x < 4 || x > 13);   // seen from front or back her arms swing up and down
      if (arm && y === 18) px(k, x, y - bob);
      px(k, x + (y >= HEM ? sway : 0), y - bob + (arm ? Math.round(swing) * (x < 4 ? 1 : -1) : 0));
    }));
    if (side) ['otTo', 'otTo', 'otto', 'oSso', 'oSso', 'oSso', '.oo.'].forEach((row, r) => stamp([row], 6 - Math.round(swing * r * .5), 15 + r - bob));
  });
}

const DIRS = ['front', 'back', 'side'];
export const hero = {}, walk = {}, blink = {};

// Walk cycle: 8 poses, drawn from one swing so boots, arms, skirt and the little bob stay in step
export const WALK_POSES = 8;
const pose = (dir, i) => {
  const a = i / WALK_POSES * Math.PI * 2, up = s => Math.round(Math.max(0, -Math.sin(a) * s) * 2);
  return drawHero(dir, { swing: Math.cos(a), lift: [up(-1), up(1)], bob: Math.abs(Math.sin(a)) > .6 ? 1 : 0 });
};
for (const k of DIRS) {
  hero[k] = [drawHero(k)];
  walk[k] = Array.from({ length: WALK_POSES }, (_, i) => pose(k, i));
  blink[k] = drawHero(k, { blink: true });       // eyes closed, swapped in now and then while she stands still
}
hero.left = hero.side.map(flip); walk.left = walk.side.map(flip); blink.left = flip(blink.side);
