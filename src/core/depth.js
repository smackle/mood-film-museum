// Painter's order for things with a floor footprint { x, y, x2, y2 }:
// always draw something that has nothing left behind it.
const EDGE = 0.001;
const before = (a, b) => a.x2 <= b.x + EDGE || a.y2 <= b.y + EDGE;
const isBehind = (a, b) => before(a, b) && !before(b, a);

export function createRenderQueue() {
  const queue = [];

  return {
    add(box, draw) {
      queue.push({ box, draw });
    },

    render() {
      while (queue.length) {
        const next = queue.findIndex(a =>
          !queue.some(b => b !== a && isBehind(b.box, a.box))
        );

        const [item] = queue.splice(Math.max(next, 0), 1);
        item.draw();
      }
    }
  };
}
