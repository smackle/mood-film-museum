// What Marianne paints, each after a scene in Portrait of a Lady on Fire.
// stages: what the canvas shows after the blank one, each painted over an empty canvas: charcoal, blocked in, finished.
// flames: [x, up] in px on the finished painting, from its left and bottom edge, where something burns.
import { R, disc } from '../core/pixels.js';

export const CW = 32, CH = 42;                   // canvas size in px
const COAL = '#8b7c68', SKIN = '#f0cfae', SHADE = '#cf9f80';
const fill = (g, c, y = 2, h = CH - 2 - y) => R(g, c, 2, y, CW - 4, h);
const gown = (g, c, x, y, rows, w, spread) => { for (let i = 0; i < rows; i++) { const n = Math.floor(i * spread); R(g, c, x - n, y + i, w + n * 2); } };      // a skirt, wider further down

// Her sitter in the green dress, hands folded. The hem burns.
function blockedPortrait(g) {
  fill(g, '#6f6a50'); fill(g, '#5d5a46', 24);
  disc(g, '#b98a4a', 16, 9, 5); R(g, '#dcb594', 14, 7, 5, 11); R(g, '#3f7355', 11, 18, 11, 9); gown(g, '#3f7355', 11, 27, 13, 11, .5);
}
const portrait = {
  flames: Array.from({ length: 8 }, (_, i) => [7 + i * 2, 3]),
  stages: [g => {
    R(g, COAL, 13, 6, 7, 1); R(g, COAL, 12, 7, 1, 7); R(g, COAL, 20, 7, 1, 7); R(g, COAL, 14, 14, 5, 1); R(g, COAL, 15, 15, 1, 3); R(g, COAL, 18, 15, 1, 3);
    for (let i = 0; i < 21; i++) { R(g, COAL, 11 - (i * .3 | 0), 18 + i); R(g, COAL, 22 + (i * .3 | 0), 18 + i); } R(g, COAL, 12, 27, 9, 1);
  }, blockedPortrait, g => {
    blockedPortrait(g);
    disc(g, '#d2a258', 16, 6, 3); R(g, '#edc680', 14, 4, 3); R(g, '#d2a258', 12, 6, 2, 6); R(g, '#edc680', 13, 6, 5);
    R(g, SKIN, 14, 8, 5, 6); R(g, '#7a5032', 14, 9, 2); R(g, '#7a5032', 17, 9, 2); R(g, '#2f3d3a', 15, 10); R(g, '#2f3d3a', 18, 10); R(g, '#b9645a', 16, 13, 2); R(g, SHADE, 18, 12);
    R(g, SKIN, 13, 17, 7, 2); R(g, '#e9e2cf', 12, 19, 9, 1);
    R(g, '#5b9a72', 11, 20, 2, 7); R(g, '#2c5740', 20, 20, 2, 7); R(g, SKIN, 13, 25, 6, 2); R(g, SHADE, 15, 26, 4);
    for (let i = 0; i < 12; i++) { R(g, '#5b9a72', 11 - (i >> 1) + 1, 28 + i); R(g, '#2c5740', 14, 28 + i); R(g, '#2c5740', 19, 28 + i); }
  }]
};

// The bonfire at night, with her standing behind it
function blockedBonfire(g) {
  fill(g, '#25304d'); fill(g, '#33303a', 31);
  disc(g, '#dcb594', 20, 13, 2); R(g, '#35594f', 17, 17, 7, 7); gown(g, '#35594f', 17, 24, 11, 7, .25); disc(g, '#b5562c', 9, 31, 4);
}
const bonfire = {
  flames: [[5, 9], [7, 8], [9, 8], [11, 8], [13, 9], [18, 7], [20, 7]],
  stages: [g => {
    R(g, COAL, 2, 31, CW - 4, 1); R(g, COAL, 18, 10, 5, 1); R(g, COAL, 17, 11, 1, 5); R(g, COAL, 23, 11, 1, 5); R(g, COAL, 18, 16, 5, 1);
    for (let i = 0; i < 18; i++) { R(g, COAL, 16 - (i >> 3), 17 + i); R(g, COAL, 24 + (i >> 3), 17 + i); } for (let i = 0; i < 9; i++) { R(g, COAL, 5 + (i >> 1), 33 - i); R(g, COAL, 14 - (i >> 1), 33 - i); }
  }, blockedBonfire, g => {
    blockedBonfire(g);
    for (const [x, y] of [[5, 5], [11, 8], [16, 4], [26, 6], [28, 12], [7, 13]]) R(g, '#e8ecf4', x, y);
    for (const x of [4, 10, 27]) { R(g, '#1a2136', x - 1, 20, 3, 3); R(g, '#1a2136', x - 2, 23, 5, 9); R(g, '#8a6650', x, 21); }       // the women singing
    R(g, '#d2a258', 18, 9, 5, 3); R(g, '#d2a258', 17, 11, 1, 4); R(g, SKIN, 18, 12, 4, 4); R(g, '#2f3d3a', 18, 13); R(g, '#2f3d3a', 21, 13); R(g, '#b9645a', 19, 15, 2);
    R(g, SKIN, 18, 16, 4, 2); R(g, '#e0894e', 17, 18, 1, 6); for (let i = 0; i < 10; i++) { R(g, '#e0894e', 16 - (i >> 2), 24 + i); R(g, '#22403a', 21, 24 + i); }
    R(g, '#8a4a2c', 3, 34, 13, 2); R(g, '#5e3424', 4, 36, 11, 1); R(g, '#ffb55a', 6, 33, 7, 1);                                       // logs, and a glow on them
  }]
};

// The two of them on the beach under the cliffs
function blockedShore(g) {
  fill(g, '#b9cad0'); fill(g, '#4f8792', 17); fill(g, '#cdb78c', 30);
  for (let i = 0; i < 20; i++) R(g, '#8f7a5c', 2, 9 + i, 11 - (i >> 2));
}
const shore = {
  flames: [[23, 5], [25, 5]],
  stages: [g => {
    R(g, COAL, 13, 17, 17, 1); R(g, COAL, 2, 9, 10, 1); for (let i = 0; i < 20; i++) R(g, COAL, 12 - (i >> 2), 9 + i); R(g, COAL, 2, 30, CW - 4, 1);
    for (const x of [14, 19]) { R(g, COAL, x, 26, 2, 2); R(g, COAL, x - 1, 28, 1, 7); R(g, COAL, x + 2, 28, 1, 7); }
  }, blockedShore, g => {
    blockedShore(g);
    R(g, '#e9f0f0', 15, 5, 9, 2); R(g, '#e9f0f0', 19, 4, 7, 2); R(g, '#d5e0e2', 6, 4, 6, 1);                                             // clouds
    R(g, '#7f9f62', 2, 8, 11, 2); for (let i = 0; i < 18; i += 3) { R(g, '#b39c78', 3 + (i % 4), 11 + i, 4); R(g, '#6b5942', 7 + (i % 3), 12 + i, 2); }
    for (const [x, y, n] of [[15, 19, 8], [22, 22, 7], [11, 24, 9], [17, 27, 11]]) { R(g, '#a9d0d2', x, y, n, 1); R(g, '#356a78', x + 1, y + 1, n - 2, 1); } R(g, '#f4f8f6', 2, 29, CW - 4, 1);
    for (const [x, hair, dress] of [[14, '#3a2620', '#b5473a'], [19, '#d2a258', '#3f7355']]) { R(g, hair, x, 26, 2, 2); R(g, SKIN, x + 1, 27); R(g, dress, x, 28, 2, 3); R(g, dress, x - 1, 31, 4, 4); }
    R(g, '#6b4a34', 22, 37, 6, 1);                                                                                                     // a small fire of driftwood
  }]
};

// The vision in the dark corridor: her in the white dress
function blockedVision(g) {
  fill(g, '#2b2733'); R(g, '#453d48', 8, 5, 16, 33);
  disc(g, '#dcb594', 16, 12, 2); R(g, '#cfc8ba', 13, 16, 7, 7); gown(g, '#cfc8ba', 13, 23, 15, 7, .3);
}
const vision = {
  flames: [[27, 17]],
  stages: [g => {
    R(g, COAL, 8, 5, 16, 1); R(g, COAL, 7, 5, 1, 33); R(g, COAL, 24, 5, 1, 33); R(g, COAL, 14, 9, 5, 1); R(g, COAL, 13, 10, 1, 5); R(g, COAL, 19, 10, 1, 5); R(g, COAL, 14, 15, 5, 1);
    for (let i = 0; i < 22; i++) { R(g, COAL, 12 - (i >> 2), 16 + i); R(g, COAL, 20 + (i >> 2), 16 + i); }
  }, blockedVision, g => {
    blockedVision(g);
    R(g, '#6a5d62', 7, 4, 18, 1); R(g, '#6a5d62', 7, 5, 1, 33); R(g, '#6a5d62', 24, 5, 1, 33);                                           // the door frame
    R(g, '#d2a258', 14, 8, 5, 3); R(g, '#d2a258', 13, 10, 1, 4); R(g, '#edc680', 15, 8, 2); R(g, SKIN, 14, 11, 4, 4); R(g, '#2f3d3a', 14, 12); R(g, '#2f3d3a', 17, 12); R(g, '#b9645a', 15, 14, 2);
    R(g, SKIN, 14, 15, 5, 2); R(g, '#fbf7ee', 13, 17, 3, 6); R(g, '#a9a296', 19, 17, 1, 6); R(g, SKIN, 14, 22, 5, 1);
    for (let i = 0; i < 14; i++) { R(g, '#fbf7ee', 14 - (i >> 2), 23 + i, 2); R(g, '#a9a296', 18 + (i >> 3), 23 + i); R(g, '#e8e2d5', 16, 23 + i); }
    R(g, '#f4e9d0', 27, 26, 2, 5); R(g, '#c9a24a', 26, 31, 4, 1); R(g, '#c9a24a', 27, 32, 2, 6);                                         // a candle
  }]
};

export const PAINTINGS = [portrait, bonfire, shore, vision];
