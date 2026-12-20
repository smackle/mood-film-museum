import { drawWorld, project } from './lobby/world.js';
import { createRenderQueue } from './core/depth.js';
import { moveWithCollisions } from './core/collision.js';
import { ROOM_OBSTACLES } from './lobby/collision-map.js';
import './style.css';



const WIDTH = 320;
const HEIGHT = 180;
const canvas = document.querySelector('#game');
const ctx = canvas.getContext('2d');

const player = {
  x: 5,
  y: 4,
  speed: 2.5,
  radius: 0.22
};
const renderQueue = createRenderQueue();


const keys = new Set();

const clamp = (value, min, max) =>
  Math.max(min, Math.min(max, value));

window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright',
       'w', 'a', 's', 'd'].includes(key)) {
    e.preventDefault();
    keys.add(key);
  }
});

window.addEventListener('keyup', (e) => {
  keys.delete(e.key.toLowerCase());
});

window.addEventListener('blur', () => keys.clear());

function rect(x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function drawHall() {
  // Background and walls
  rect(0, 0, WIDTH, HEIGHT, '#493c43');
  rect(8, 8, 304, 164, '#92765f');
  rect(8, 8, 304, 65, '#69534e');

  // Floor
  rect(8, 73, 304, 99, '#b18a68');

  // Floor tiles
  for (let x = 8; x < 312; x += 16) {
    rect(x, 73, 1, 99, '#9c795f');
  }
  for (let y = 73; y < 172; y += 16) {
    rect(8, y, 304, 1, '#9c795f');
  }

  // Wall trim
  rect(8, 70, 304, 3, '#e1b987');

  // Doors
  drawDoor(105, 22, '#b47a48', 'WARM');
  drawDoor(150, 22, '#678b9a', 'COLD');
  drawDoor(195, 22, '#987eaa', 'FUZZY');

  // Movie posters
  drawPoster(23, 24, '#bd805e');
  drawPoster(273, 24, '#718b91');
  drawPoster(23, 49, '#a58aaf');
  drawPoster(273, 49, '#c5a35d');

  // Decorative plants
  rect(12, 145, 9, 12, '#76513b');
  rect(13, 139, 7, 8, '#57734c');
  rect(298, 145, 9, 12, '#76513b');
  rect(299, 139, 7, 8, '#57734c');
}

function drawDoor(x, y, color, label) {
  rect(x, y, 20, 43, '#44332f');
  rect(x + 2, y + 2, 16, 41, color);
  rect(x + 5, y + 6, 10, 13, '#00000022');
  rect(x + 15, y + 22, 2, 2, '#f5d68c');

  ctx.fillStyle = '#f5e4c5';
  ctx.font = '5px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + 10, y + 50);
}

function drawPoster(x, y, color) {
  rect(x, y, 17, 21, '#493a35');
  rect(x + 2, y + 2, 13, 17, '#e5cda8');
  rect(x + 4, y + 4, 9, 9, color);
  rect(x + 5, y + 15, 7, 1, '#66534a');
  rect(x + 7, y + 17, 4, 1, '#66534a');
}

// Simple placeholder characters
function drawCompanion(x, y, type) {
  const colors = {
    dog: ['#d6b48a', '#f0d8ad'],
    cat: ['#25242c', '#77717d'],
    swan: ['#eee9df', '#b7c8ce']
  };

  const [body, detail] = colors[type];

  rect(x, y + 4, 10, 6, body);
  rect(x + 2, y + 1, 6, 6, body);
  rect(x + 3, y, 4, 2, detail);

  if (type === 'dog') {
    rect(x + 1, y + 1, 2, 4, '#98714e');
    rect(x + 7, y + 1, 2, 4, '#98714e');
  }

  if (type === 'cat') {
    rect(x + 2, y - 2, 2, 3, body);
    rect(x + 6, y - 2, 2, 3, body);
  }

  if (type === 'swan') {
    rect(x + 7, y - 2, 2, 5, detail);
    rect(x + 9, y - 2, 2, 1, '#d99a55');
  }
}

function drawCompanions() {
  // Vertical lineup in the bottom-left area
  drawCompanion(35, 111, 'dog');
  drawCompanion(35, 126, 'cat');
  drawCompanion(35, 141, 'swan');
  drawCompanion(48, 141, 'swan');
}

function drawPlayer() {
  const p = project(player.x, player.y);
  const x = Math.round(p.x);
  const y = Math.round(p.y);

  rect(x - 3, y - 2, 7, 3, '#755c50');
  rect(x - 3, y - 11, 6, 8, '#365e83');
  rect(x - 2, y - 17, 5, 6, '#edbd91');
  rect(x - 2, y - 18, 5, 2, '#49352e');
  rect(x - 3, y - 3, 2, 2, '#392d30');
  rect(x + 1, y - 3, 2, 2, '#392d30');
}


function update(dt) {
  let dx = 0;
  let dy = 0;

  if (keys.has('arrowleft') || keys.has('a')) dx--;
  if (keys.has('arrowright') || keys.has('d')) dx++;
  if (keys.has('arrowup') || keys.has('w')) dy--;
  if (keys.has('arrowdown') || keys.has('s')) dy++;

  // Normalize diagonal movement
  if (dx !== 0 && dy !== 0) {
    dx *= Math.SQRT1_2;
    dy *= Math.SQRT1_2;
  }

  const velocityX = dx * player.speed * dt;
  const velocityY = dy * player.speed * dt;

  moveWithCollisions(
    player,
    velocityX,
    velocityY,
    ROOM_OBSTACLES
  );
}


function render() {
  // Background, floor and architectural walls
  drawWorld(ctx);

  // Main character
  const position = project(player.x, player.y);

  renderQueue.add(
    position.y,
    drawPlayer,
    'player'
  );

  // Render everything in depth order
  renderQueue.render(ctx);
}
let previousTime = 0;

function loop(timestamp) {
  const dt = Math.min((timestamp - previousTime) / 1000, 0.05);
  previousTime = timestamp;

  update(dt);
  render();

  requestAnimationFrame(loop);
}

render();
requestAnimationFrame(loop);
