import { W, D } from './iso.js';

// Worked out on demand, because rooms differ in size.
export const roomBounds = () => ({
  minX: 0.06,
  maxX: W - 0.06,
  minY: 0.06,
  maxY: D - 0.06
});

function circleHitsRect(x, y, radius, obstacle) {
  const nearestX = Math.max(
    obstacle.x,
    Math.min(x, obstacle.x + obstacle.width)
  );

  const nearestY = Math.max(
    obstacle.y,
    Math.min(y, obstacle.y + obstacle.height)
  );

  const dx = x - nearestX;
  const dy = y - nearestY;

  return dx * dx + dy * dy < radius * radius;
}

export function canOccupy(x, y, player, obstacles) {
  const { radius } = player;
  const bounds = roomBounds();

  // Keep player inside the room
  if (
    x < bounds.minX + radius ||
    x > bounds.maxX - radius ||
    y < bounds.minY + radius ||
    y > bounds.maxY - radius
  ) {
    return false;
  }

  // Check furniture and object footprints
  for (const obstacle of obstacles) {
    if (circleHitsRect(x, y, radius, obstacle)) {
      return false;
    }
  }

  return true;
}

export function moveWithCollisions(
  player,
  dx,
  dy,
  obstacles
) {
  // Resolve X and Y separately to allow sliding.
  const nextX = player.x + dx;

  if (canOccupy(nextX, player.y, player, obstacles)) {
    player.x = nextX;
  }

  const nextY = player.y + dy;

  if (canOccupy(player.x, nextY, player, obstacles)) {
    player.y = nextY;
  }
}
