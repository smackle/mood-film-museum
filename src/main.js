// The Little Film Museum: lobby.
import { W, D, OX, OY, calm, iso, unIso, hash } from './core/iso.js';
import { R, poly } from './core/pixels.js';
import { createCamera } from './core/camera.js';
import { findPath } from './core/path.js';
import { DOORS } from './lobby/wall-art.js';
import { swans, hero, walk, blink, WALK_POSES } from './lobby/characters.js';
import { night, bg } from './lobby/world.js';
import { things } from './lobby/furniture.js';
import { lampGlow, fireGlow, LIGHTS } from './lobby/light.js';
import { ROOM_OBSTACLES } from './lobby/collision-map.js';
import { moveWithCollisions } from './core/collision.js';
import { createRenderQueue } from './core/depth.js';
import { createLayers } from './core/layers.js';
import { startLoop } from './core/loop.js';
import { hasHardwareAcceleration } from './core/gpu.js';
import './style.css';

const view = document.getElementById('game'), say = document.getElementById('say');
const me = { x: 9.3, y: 14.4, dir: 'back', walk: 0, moving: false, radius: .24 };
const birds = [{ x: 8.3, y: 12.9, r: 0 }, { x: 11, y: 13.8, r: 1 }].map(b => ({ ...b, hx: b.x, hy: b.y, tx: b.x, ty: b.y, wait: 1 + b.r * 2, side: b.r }));
const keys = new Set(); let goal = null, path = [], near = null;

const camera = createCamera(), layers = createLayers(view), renderQueue = createRenderQueue();
const resize = () => { camera.resize(me); layers.resize(camera); };
addEventListener('resize', resize); resize();

const MAP = { arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1], arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0] };
addEventListener('keydown', e => { const k = e.key.toLowerCase(); if (MAP[k] && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); keys.add(k); goal = null; } });
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
addEventListener('blur', () => keys.clear());
view.addEventListener('pointerdown', e => {
  const b = view.getBoundingClientRect(), sx = (e.clientX - b.left) / b.width * camera.w + camera.left, sy = (e.clientY - b.top) / b.height * camera.h + camera.top;
  const d = DOORS.find(d => sx >= OX + d.u && sx < OX + d.u + 36 && sy < OY + (sx - OX) / 2 && sy > OY + (sx - OX) / 2 - 70);
  const [x, y] = d ? [d.x, .6] : unIso(sx, sy);
  path = findPath(me, { x: Math.max(.35, Math.min(W - .35, x)), y: Math.max(.35, Math.min(D - .35, y)) }, ROOM_OBSTACLES); goal = path.shift() || null;
});

const STRIDE = 26;                               // art pixels covered by one full walk cycle
function step(dt) {
  let vx = 0, vy = 0;                            // screen-space direction
  for (const k of keys) { vx += MAP[k][0]; vy += MAP[k][1]; }
  vx = Math.sign(vx); vy = Math.sign(vy);
  if (goal) {
    const gx = goal.x - me.x, gy = goal.y - me.y;
    vx = gx - gy; vy = (gx + gy) / 2;
  }
  me.moving = false;
  const n = Math.hypot(vx, vy);
  if (!n) goal = path.shift() || null;           // already standing on it
  else {
    vx /= n; vy /= n;
    const a = vx * 66 * dt / 16, b = vy * 66 * dt / 8, ox = me.x, oy = me.y;
    let dx = (a + b) / 2, dy = (b - a) / 2;
    // land exactly on a waypoint instead of stepping over it
    const arrive = goal && Math.hypot(goal.x - me.x, goal.y - me.y) <= Math.hypot(dx, dy);
    if (arrive) { dx = goal.x - me.x; dy = goal.y - me.y; }
    moveWithCollisions(me, dx, dy, ROOM_OBSTACLES);
    me.dir = Math.abs(vx) > Math.abs(vy) * 1.2 ? (vx > 0 ? 'side' : 'left') : vy < 0 ? 'back' : 'front';
    me.moving = Math.hypot(me.x - ox, me.y - oy) > dt * .3;
    if (arrive) goal = path.shift() || null; else if (!me.moving) goal = null;
    if (me.moving && !near) say.hidden = true;
    // poses follow the distance covered, so her legs always match her speed
    const mx = me.x - ox, my = me.y - oy;
    me.walk += Math.hypot((mx - my) * 16, (mx + my) * 8) / STRIDE * WALK_POSES;
  }
  if (!calm) for (const b of birds) {
    if ((b.wait -= dt) > 0) continue;
    const dx = b.tx - b.x, dy = b.ty - b.y, m = Math.hypot(dx, dy);
    if (m < .08) { b.wait = 1 + Math.random() * 3; b.tx = b.hx + Math.random() * 1.4 - .7; b.ty = b.hy + Math.random() * .8 - .4; }
    else { b.x += dx / m * dt * .7; b.y += dy / m * dt * .7; b.side = dx - dy > 0 ? 1 : 0; b.walk = (b.walk || 0) + dt * 6; }
  }
  near = DOORS.find(d => Math.abs(me.x - d.x) < 1.2 && me.y < 1.9) || null;
  if (near) { say.hidden = false; if (say.textContent !== near.say) say.textContent = near.say; }
  camera.follow(me, dt);
}

function drawLights(g) {
  for (const [x, y] of LIGHTS) g.drawImage(lampGlow, x - 30, y - 30);
  const f = fireGlow[calm ? 0 : Math.floor(clock * 5) % 2], [x, y] = iso(13.4, 1.6, 8);
  g.drawImage(f, x - (f.width >> 1), y - (f.height >> 1));
}

function drawActor(g, img, x, y) {               // x, y is where the feet are
  g.globalAlpha = .35;
  for (let i = -2; i <= 2; i++) R(g, '#2a1218', x - 8 + Math.abs(i) * 2, y + i, 16 - Math.abs(i) * 4);
  g.globalAlpha = 1;
  g.drawImage(img, x - (img.width >> 1), y - img.height + 2);
}
const footprint = o => ({ x: o.x - .2, y: o.y - .2, x2: o.x + .2, y2: o.y + .2 });

let clock = 0;
function draw() {
  const t = clock, { left: L, top: T, w: VW, h: VH } = camera, { back, front } = layers;
  const [heroX, heroY] = layers.begin(camera, ...camera.exact(me.x, me.y));

  R(back, night, L - 2, T - 2, VW + 4, VH + 4);
  back.drawImage(bg, 0, 0);
  for (const d of DOORS) {
    back.drawImage(d === near ? d.open : d.shut, OX + d.u, OY + (d.u >> 1) - 70);
    if (d === near) { back.globalAlpha = .3; poly(back, [iso(d.x - .75, 0), iso(d.x + .75, 0), iso(d.x + 1.2, 2.2), iso(d.x - 1.2, 2.2)], d.glow); back.globalAlpha = 1; }
  }

  // Everything sorted before the hero goes on the back layer, everything after her on the front one
  let g = back;
  for (const o of things) {
    if (o.cx < L + VW && o.cx + o.img.width > L && o.cy < T + VH && o.cy + o.img.height > T)
      renderQueue.add(o, () => { g.drawImage(o.img, o.cx, o.cy); if (o.anim) o.anim(g, t); });
  }
  const img = me.moving ? walk[me.dir][Math.floor(me.walk) % WALK_POSES] : !calm && t % 3.4 < .13 ? blink[me.dir] : hero[me.dir][0];
  renderQueue.add(footprint(me), () => { drawActor(layers.hero, img, heroX, heroY); g = front; });
  for (const b of birds) renderQueue.add(footprint(b), () => drawActor(g, swans[b.side][b.wait > 0 ? 0 : Math.floor(b.walk || 0) % 2], ...iso(b.x, b.y)));
  renderQueue.render();
  layers.light(drawLights);

  if (!calm) for (let i = 0; i < 14; i++) {      // dust drifting in the window light
    const [x, y] = iso(.6 + hash(i, 1) * 3.6, 14.2 + hash(i, 2) * 2, 8 + ((hash(i, 3) * 40 + t * 2) % 40));
    front.globalAlpha = .2 + .2 * Math.sin(t + i * 2); R(front, '#ffe9b0', x + Math.round(Math.sin(t * .5 + i) * 4), y);
  }
  front.globalAlpha = 1;
  if (goal) { const e = path[path.length - 1] || goal, [x, y] = iso(e.x, e.y); for (const [a, b, w] of [[-3, 0, 2], [2, 0, 2], [0, -2, 1], [0, 2, 1]]) R(front, '#ffe59a', x + a, y + b, w); }
}

if (hasHardwareAcceleration()) startLoop((dt, now) => { clock = now; step(dt); draw(); });
else {
  view.hidden = say.hidden = true;
  document.getElementById('gate').hidden = false;
  document.getElementById('retry').addEventListener('click', () => location.reload());
}
