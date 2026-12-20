
export function createRenderQueue() {
  const queue = [];

  return {
    add(depth, draw, id = '') {
      queue.push({ depth, draw, id });
    },

    render(ctx) {
      queue.sort((a, b) => a.depth - b.depth);

      for (const item of queue) {
        item.draw(ctx);
      }

      queue.length = 0;
    }
  };
}
