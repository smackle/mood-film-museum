// Real film pictures hung in pixel art frames. The frame is drawn with the room and has a hole in it; the picture
// shows through from a much finer canvas underneath (see showUnder in layers.js).
import { OX, OY } from './iso.js';
import { art, R, slant } from './pixels.js';

const TEXEL = 2;                                 // screen pixels per picture pixel, unless a room asks for another. Higher is blockier.

export const loadImage = src => new Promise((done, fail) => { const i = new Image(); i.onload = () => done(i); i.onerror = fail; i.src = src; });

// spots: { left, u, z }, on the left or right wall. frame: flat art, whose edge is border px wide.
// w, h: size of the picture. texel: see above. lamps: a glow and the points it shines from, if they light the pictures.
export function createPrints({ spots, frame, border, w, h, lamps, texel = TEXEL }) {
  const { width, height } = frame, both = a => ({ left: slant(a, -1), right: slant(a, 1) });
  const frames = both(frame), holes = both(art(width, height, g => R(g, '#000', border, border, w, h)));
  // Bottom left corner of a hung frame, as in onLeft and onRight
  const corner = ({ left, u, z }) => left ? [OX - u - width, OY + ((u + width) >> 1) - z] : [OX + u, OY + (u >> 1) - z];
  let made = null, madeFrom = null, madeZoom = 0;

  return {
    // Frames without a picture yet show whatever the frame art has in the middle
    // n: how many hang, if not all of them
    draw(g, pictures, n = spots.length) {
      for (let i = 0; i < n; i++) {
        const s = spots[i], side = s.left ? 'left' : 'right', [x, y] = corner(s), top = y - (s.left ? frames.left.height : height);
        g.drawImage(frames[side], x, top);
        if (!pictures[i]) continue;
        g.globalCompositeOperation = 'destination-out'; g.drawImage(holes[side], x, top);
        g.globalCompositeOperation = 'source-over';
      }
    },

    under(pictures, zoom) {
      if (!pictures.length) return null;
      if (madeFrom === pictures && madeZoom === zoom) return made;
      madeFrom = pictures; madeZoom = zoom;
      const k = zoom / texel, at = spots.map(corner);              // k: fine pixels per room pixel
      const left = Math.min(...at.map(s => s[0])), top = Math.min(...at.map(s => s[1])) - height - width;
      const right = Math.max(...at.map(s => s[0])) + width, bottom = Math.max(...at.map((s, i) => s[1] + (spots[i].left ? 0 : width / 2)));
      const cw = Math.ceil((right - left) * k), ch = Math.ceil((bottom - top) * k);
      const canvas = art(cw, ch, g => pictures.forEach((p, i) => {
        const dir = spots[i].left ? -1 : 1, pw = Math.round(w * k), ph = Math.round(h * k), spare = Math.ceil(k);   // spare: tucked behind the frame
        const flat = art(pw, ph + spare * 2, f => {
          f.imageSmoothingEnabled = true; f.imageSmoothingQuality = 'high';
          f.drawImage(p.image, 0, 0, pw, ph + spare * 2); f.drawImage(p.image, 0, spare, pw, ph);
        });
        const x = Math.round((at[i][0] - left + border) * k), y = (at[i][1] - top - height + border + dir * border / 2) * k - spare;
        for (let c = 0; c < pw; c++) g.drawImage(flat, c, 0, 1, flat.height, x + c, Math.round(y + dir * c / 2), 1, flat.height);
      }));
      if (lamps) {                               // the wall lamps light them just as they light the wall
        const light = art(cw, ch, g => {
          for (const [x, y] of lamps.points()) { const r = lamps.glow.width / 2; g.drawImage(lamps.glow, (x - r - left) * k, (y - r - top) * k, r * 2 * k, r * 2 * k); }
          g.globalCompositeOperation = 'destination-in'; g.drawImage(canvas, 0, 0);
        });
        const g = canvas.getContext('2d'); g.globalCompositeOperation = 'lighter'; g.drawImage(light, 0, 0);
      }
      return made = { canvas, x: left, y: top, texel };
    },

    // The title of the picture at this point of the painted room, for the name tag
    at(pictures, sx, sy) {
      for (let i = 0; i < pictures.length; i++) {
        const s = spots[i], [x, y] = corner(s), along = sx - x, up = y + (s.left ? -along : along) / 2 - sy, mid = (s.u + width / 2) / 16;
        if (along >= 0 && along < width && up >= 0 && up < height) return { x: s.left ? 0 : mid, y: s.left ? mid : 0, z: s.z - 2, below: true, text: pictures[i].text };
      }
      return null;
    }
  };
}
