
const COLS = 10;
const ROWS = 7;
const TILE_W = 32;
const TILE_H = 16;
const WALL_H = 44;
const EDGE_H = 8;

const ORIGIN_X = 144;
const ORIGIN_Y = 26;

export function project(x, y) {
  return {
    x: ORIGIN_X + (x - y) * TILE_W / 2,
    y: ORIGIN_Y + (x + y) * TILE_H / 2
  };
}

function polygon(ctx, points, fill, stroke = null) {
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);

  for (const p of points.slice(1)) {
    ctx.lineTo(p.x, p.y);
  }

  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();

  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

function drawPlatform(ctx) {
  const left = project(0, ROWS);
  const right = project(COLS, ROWS);
  const farRight = project(COLS, 0);

  // Front-left raised wooden edge
  polygon(ctx, [
    left,
    right,
    { x: right.x, y: right.y + EDGE_H },
    { x: left.x, y: left.y + EDGE_H }
  ], '#68412f', '#392820');

  // Front-right raised wooden edge
  polygon(ctx, [
    farRight,
    right,
    { x: right.x, y: right.y + EDGE_H },
    { x: farRight.x, y: farRight.y + EDGE_H }
  ], '#805037', '#392820');

  // Wooden trim
  polygon(ctx, [
    left,
    right,
    farRight,
    project(0, 0)
  ], '#b8875d', '#4d3329');
}

function drawFloor(ctx) {
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const p = project(x, y);

      polygon(ctx, [
        p,
        { x: p.x + TILE_W / 2, y: p.y + TILE_H / 2 },
        { x: p.x, y: p.y + TILE_H },
        { x: p.x - TILE_W / 2, y: p.y + TILE_H / 2 }
      ],
      (x + y) % 2 === 0 ? '#bd8b5d' : '#aa7950',
      '#76513b');
    }
  }

  // Floor perimeter
  const corners = [
    project(0, 0),
    project(COLS, 0),
    project(COLS, ROWS),
    project(0, ROWS)
  ];

  ctx.strokeStyle = '#56392b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  corners.forEach((p, i) => {
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.closePath();
  ctx.stroke();
}

function drawWalls(ctx) {
  const a = project(0, 0);
  const b = project(COLS, 0);
  const c = project(0, ROWS);

  // Back wall
  polygon(ctx, [
    a,
    b,
    { x: b.x, y: b.y - WALL_H },
    { x: a.x, y: a.y - WALL_H }
  ], '#8c6048', '#392a26');

  // Left wall
  polygon(ctx, [
    a,
    c,
    { x: c.x, y: c.y - WALL_H },
    { x: a.x, y: a.y - WALL_H }
  ], '#b18a68', '#392a26');

  // Back wall wooden panels
  for (let i = 1; i < COLS; i++) {
    const p = project(i, 0);

    ctx.strokeStyle = '#a87956';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - WALL_H);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  }

  // Left wall panels
  for (let i = 1; i < ROWS; i++) {
    const p = project(0, i);

    ctx.strokeStyle = '#c19a75';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - WALL_H);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  }

  // Wall caps
  ctx.strokeStyle = '#d2a477';
  ctx.lineWidth = 3;

  ctx.beginPath();
  ctx.moveTo(a.x, a.y - WALL_H);
  ctx.lineTo(b.x, b.y - WALL_H);
  ctx.moveTo(a.x, a.y - WALL_H);
  ctx.lineTo(c.x, c.y - WALL_H);
  ctx.stroke();
}

function drawDoor(ctx, worldX, color, label) {
  const p = project(worldX, 0);

  const x = Math.round(p.x - 9);
  const bottom = Math.round(p.y - 2);
  const top = bottom - 32;

  // Outer frame
  ctx.fillStyle = '#392820';
  ctx.fillRect(x - 2, top - 2, 22, 36);

  ctx.fillStyle = '#d2a06b';
  ctx.fillRect(x, top, 18, 32);

  // Door panels
  ctx.fillStyle = color;
  ctx.fillRect(x + 2, top + 2, 14, 28);

  ctx.fillStyle = '#ffffff22';
  ctx.fillRect(x + 4, top + 4, 10, 8);

  ctx.fillStyle = '#56392c';
  ctx.fillRect(x + 4, top + 16, 10, 11);

  // Door handle
  ctx.fillStyle = '#f5d48b';
  ctx.fillRect(x + 13, top + 16, 2, 2);

  // Label
  ctx.fillStyle = '#f3d9ae';
  ctx.font = '4px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + 9, top - 3);
}

function drawPoster(ctx, worldY, color) {
  const p = project(0, worldY);
  const x = Math.round(p.x - 7);
  const y = Math.round(p.y - 27);

  ctx.fillStyle = '#493127';
  ctx.fillRect(x - 2, y - 2, 18, 23);

  ctx.fillStyle = '#e6c99a';
  ctx.fillRect(x, y, 14, 19);

  ctx.fillStyle = color;
  ctx.fillRect(x + 2, y + 2, 10, 11);

  ctx.fillStyle = '#72513c';
  ctx.fillRect(x + 3, y + 15, 8, 1);
  ctx.fillRect(x + 4, y + 17, 6, 1);
}

export function drawWorld(ctx) {
  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = '#29232a';
  ctx.fillRect(0, 0, 320, 180);

  drawPlatform(ctx);
  drawWalls(ctx);
  drawFloor(ctx);

  // Three mood doors
  drawDoor(ctx, 2.2, '#a96b42', 'WARM');
  drawDoor(ctx, 5.1, '#577d91', 'COLD');
  drawDoor(ctx, 8.0, '#88719e', 'FUZZY');

  // Movie posters on the left wall
  drawPoster(ctx, 1.5, '#b76d4f');
  drawPoster(ctx, 3.5, '#647e8e');
  drawPoster(ctx, 5.5, '#a58b61');
}
