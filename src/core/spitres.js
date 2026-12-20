
const spriteCache = new Map();

export function loadSprite(path) {
  if (spriteCache.has(path)) {
    return spriteCache.get(path);
  }

  const promise = new Promise((resolve, reject) => {
    const image = new Image();

    image.onload = () => resolve(image);
    image.onerror = () => reject(
      new Error(`Failed to load sprite: ${path}`)
    );

    image.src = path;
  });

  spriteCache.set(path, promise);
  return promise;
}

/**
 * Draw using the bottom-centre of the sprite
 * as its ground anchor.
 */
export function drawSprite(ctx, image, x, y, width, height) {
  if (!image) return;

  ctx.drawImage(
    image,
    Math.round(x - width / 2),
    Math.round(y - height),
    width,
    height
  );
}
