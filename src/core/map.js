// The small room map, opened with the M button or the M key.
// It is drawn at the same angle as the room, so up on the map is up on the screen.
import { art, R, poly } from './pixels.js';

const WIDTH = 132, HEIGHT = 76, MARGIN = 7;      // in map pixels; style.css shows them twice as big

export function createMap(button, canvas) {
  const g = canvas.getContext('2d'), painted = new Map();
  canvas.width = WIDTH; canvas.height = HEIGHT;

  // Room tiles to map pixels, scaled so any room fits
  const project = ([w, d]) => {
    const k = Math.min((WIDTH - MARGIN * 2) / (w + d), (HEIGHT - MARGIN * 2) * 2 / (w + d));
    const left = WIDTH / 2 - (w - d) * k / 2, top = (HEIGHT - (w + d) * k / 2) / 2;
    return (x, y) => [Math.round(left + (x - y) * k), Math.round(top + (x + y) * k / 2)];
  };

  function paint(room) {
    const [w, d] = room.size, at = project(room.size);
    const area = (g, x, y, w, d, c) => poly(g, [at(x, y), at(x + w, y), at(x + w, y + d), at(x, y + d)], c);
    return art(WIDTH, HEIGHT, g => {
      R(g, '#2a1a1c', 0, 0, WIDTH, HEIGHT);
      const rim = 5 / ((WIDTH - MARGIN * 2) / (w + d));                               // walls, a few pixels thick
      area(g, -rim / 2, -rim / 2, w + rim, d + rim, '#7d4428');
      area(g, 0, 0, w, d, '#c08a55');
      for (const [x, y, rw, rd, c] of room.rugs) area(g, x, y, rw, rd, c[0]);
      for (const o of room.obstacles) if (o.x < w && o.y < d) area(g, o.x, o.y, o.width, o.height, '#6b3923');
      for (const { mark: [x, y, color] } of room.doors) {
        const [a, b] = at(x, y); R(g, '#2a1a1c', a - 4, b - 3, 8, 6); R(g, color, a - 3, b - 2, 6, 4);
      }
    });
  }

  function toggle() {
    canvas.hidden = !canvas.hidden;
    button.setAttribute('aria-expanded', !canvas.hidden);
  }
  button.addEventListener('click', toggle);

  return {
    toggle,
    draw(room, me, t) {
      if (canvas.hidden) return;
      if (!painted.has(room)) painted.set(room, paint(room));
      g.drawImage(painted.get(room), 0, 0);
      const [x, y] = project(room.size)(me.x, me.y);
      if (t % 1 < .6) { R(g, '#fff6cf', x - 4, y - 2, 8, 4); R(g, '#fff6cf', x - 2, y - 4, 4, 8); }   // soft blink around her
      R(g, '#2a1a1c', x - 3, y - 2, 6, 4); R(g, '#2a1a1c', x - 2, y - 3, 4, 6); R(g, '#ff4d5e', x - 2, y - 2, 4, 4);
    }
  };
}
