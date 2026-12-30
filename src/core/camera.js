// Close-up camera that follows the player.
import { W, D, OX, OY, calm } from './iso.js';

// Roughly how many art pixels fit on screen. Lower numbers zoom in.
const VIEW_HEIGHT = 195, VIEW_WIDTH = 200;
// How quickly the camera catches up with her. Higher is tighter.
const FOLLOW = 10;
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

export function createCamera() {
  let x = 0, y = 0;
  const camera = {
    zoom: 4, ratio: 1, w: 0, h: 0,               // whole-number zoom, view size in art pixels
    get left() { return x - camera.w / 2; },
    get top() { return y - camera.h / 2; },

    // Position on the painted room, snapped to real screen pixels so walking stays smooth
    exact(wx, wy) {
      const z = camera.zoom;
      return [Math.round((OX + (wx - wy) * 16) * z) / z, Math.round((OY + (wx + wy) * 8) * z) / z];
    },

    resize(target) {
      camera.ratio = devicePixelRatio || 1;
      const width = innerWidth * camera.ratio, height = innerHeight * camera.ratio;   // real screen pixels
      camera.zoom = Math.max(1, Math.round(Math.min(height / VIEW_HEIGHT, width / VIEW_WIDTH)));
      camera.w = width / camera.zoom;
      camera.h = height / camera.zoom;
      [x, y] = aim(target);
    },

    snap(target) { [x, y] = aim(target); },      // jump straight there, for changing rooms

    follow(target, dt) {
      const [tx, ty] = aim(target), k = calm ? 1 : 1 - Math.exp(-dt * FOLLOW);
      x += (tx - x) * k;
      y += (ty - y) * k;
    }
  };

  // Lean towards the room centre near its edges, so less of the dark outside shows.
  // The limits keep her comfortably on screen in big rooms.
  function aim(target) {
    const [px, py] = camera.exact(target.x, target.y), below = OY + (W + D) * 4 - py;
    return [px + clamp((OX + (W - D) * 8 - px) * .3, -82, 82), py - 24 + clamp(below * (below > 0 ? .1 : .25), -34, 14)];
  }

  return camera;
}
