// The room is drawn at its true pixel size and enlarged by the browser, which is far less work.
// Three stacked canvases: what is behind the hero, the hero, and what is in front of her.
// Under them all, a room can show finer pictures through holes it leaves in the back layer.
// She sits on her own canvas so she can glide between art pixels instead of jumping a whole one.
const HERO_W = 22, HERO_H = 36, HERO_FOOT = 33;

export function createLayers(parent) {
  const make = () => {
    const c = parent.appendChild(document.createElement('canvas'));
    return { c, g: c.getContext('2d'), spare: document.createElement('canvas') };
  };
  const under = parent.appendChild(document.createElement('div')), back = make(), hero = make(), front = make();
  size(hero, HERO_W, HERO_H);

  function size(layer, w, h) {
    layer.c.width = layer.spare.width = w;
    layer.c.height = layer.spare.height = h;
  }
  const place = (layer, x, y, scale, ratio) => { layer.c.style.transform = `translate(${x / ratio}px, ${y / ratio}px) scale(${scale / ratio})`; };

  return {
    back: back.g, hero: hero.g, front: front.g,

    resize(camera) {
      for (const layer of [back, front]) size(layer, Math.ceil(camera.w) + 2, Math.ceil(camera.h) + 2);
    },

    // Clear, line the drawing up with the room, and slide the canvases by whole screen pixels
    begin(camera, footX, footY) {
      const { zoom: z, ratio } = camera, left = Math.floor(camera.left), top = Math.floor(camera.top);
      const shiftX = Math.round(camera.left * z), shiftY = Math.round(camera.top * z);
      const heroX = Math.round(footX), heroY = Math.round(footY);
      for (const [layer, x, y] of [[back, left, top], [front, left, top], [hero, heroX - HERO_W / 2, heroY - HERO_FOOT]]) {
        layer.x = x; layer.y = y;
        layer.g.setTransform(1, 0, 0, 1, 0, 0);
        layer.g.clearRect(0, 0, layer.c.width, layer.c.height);
        layer.g.setTransform(1, 0, 0, 1, -x, -y);
      }
      place(back, left * z - shiftX, top * z - shiftY, z, ratio);
      place(front, left * z - shiftX, top * z - shiftY, z, ratio);
      place(hero, Math.round((footX - HERO_W / 2) * z) - shiftX, Math.round((footY - HERO_FOOT) * z) - shiftY, z, ratio);
      return [heroX, heroY];
    },

    // pictures: one, or a list in which some may be missing. Each is { canvas, x, y, texel }. x, y is its corner in the painted room, texel how many screen pixels each of its pixels covers
    showUnder(pictures, camera) {
      const { zoom: z, ratio } = camera;
      let n = 0;
      for (const p of Array.isArray(pictures) ? pictures : [pictures]) {
        if (!p) continue;
        if (under.children[n] !== p.canvas) under.insertBefore(p.canvas, under.children[n] || null);
        place({ c: p.canvas }, p.x * z - Math.round(camera.left * z), p.y * z - Math.round(camera.top * z), p.texel, ratio);
        n++;
      }
      while (under.children.length > n) under.lastChild.remove();
    },

    // Add light only where a layer has something painted, so nothing is lit twice
    light(drawLights) {
      for (const layer of [back, hero, front]) {
        const s = layer.spare.getContext('2d');
        s.setTransform(1, 0, 0, 1, 0, 0);
        s.globalCompositeOperation = 'source-over';
        s.clearRect(0, 0, layer.spare.width, layer.spare.height);
        s.setTransform(1, 0, 0, 1, -layer.x, -layer.y);
        s.globalCompositeOperation = 'lighter';
        drawLights(s);
        s.setTransform(1, 0, 0, 1, 0, 0);
        s.globalCompositeOperation = 'destination-in';
        s.drawImage(layer.c, 0, 0);
        layer.g.globalCompositeOperation = 'lighter';
        layer.g.drawImage(layer.spare, layer.x, layer.y);
        layer.g.globalCompositeOperation = 'source-over';
      }
    }
  };
}
