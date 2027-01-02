// Five stills from sad films, two on the left wall and three on the far one. They change at midnight in India, like the other
// rooms' pictures. The films are chosen in scripts/fetch-posters.mjs.
import { R } from '../core/pixels.js';
import { hangStills, BORDER } from '../core/stills.js';

const SPOTS = [[true, 154], [true, 216], [false, 154], [false, 216], [false, 278]].map(([left, u]) => ({ left, u, z: 40 }));

export const hangSadStills = () => hangStills('rainy-stills.json', SPOTS, (g, w, h) => {  // pale driftwood round a blank sheet
  R(g, '#3a4557', 0, 0, w, h); R(g, '#c3b8a4', 1, 1, w - 2, h - 2); R(g, '#e6ddcb', 1, 1, w - 2); R(g, '#9a8f7c', 14, h - 2, 9);
  R(g, '#5b6d87', BORDER, BORDER, w - BORDER * 2, h - BORDER * 2); R(g, '#6d809c', BORDER + 2, BORDER + 2, w - BORDER * 2 - 4, h - BORDER * 2 - 4);
});
