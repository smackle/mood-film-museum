// The Little Film Museum: the game loop, and walking between rooms.
import { W, D, calm, iso, unIso, useRoomSize } from './core/iso.js';
import { R } from './core/pixels.js';
import { createCamera } from './core/camera.js';
import { findPath } from './core/path.js';
import { night } from './core/shell.js';
import { hero, walk, blink, WALK_POSES } from './lobby/characters.js';
import { lobby } from './lobby/room.js';
import { createWarmRoom } from './warm/room.js';
import { createRainyRoom } from './rainy/room.js';
import { createColdRoom } from './cold/room.js';
import { createBackrooms } from './backrooms/room.js';
import { useNearest } from './core/reach.js';
import { moveWithCollisions } from './core/collision.js';
import { createRenderQueue } from './core/depth.js';
import { createLayers } from './core/layers.js';
import { createMap } from './core/map.js';
import { createBubbles } from './core/bubbles.js';
import { sound } from './core/sound.js';
import { createSongPanel } from './core/song-panel.js';
import { startLoop } from './core/loop.js';
import { hasHardwareAcceleration } from './core/gpu.js';
import './style.css';

const view = document.getElementById('game'), say = document.getElementById('say');
const me = { x: 9.3, y: 14.4, dir: 'back', walk: 0, moving: false, radius: .24 };
// Each room keeps its own clock, which stops while she is somewhere else. The lobby carries on from where it
// stopped; every other room starts over each time she walks in.
const rooms = { lobby }, create = { warm: createWarmRoom, rainy: createRainyRoom, cold: createColdRoom, backrooms: createBackrooms };
const heroine = { hero, walk, blink };           // how she looks, unless the room she is in changes her
let room = lobby, leaving = null;    // leaving: the room she is on her way to
const keys = new Set();
let goal = null, path = [], near = null;

const camera = createCamera(), layers = createLayers(view), renderQueue = createRenderQueue();
const mapButton = document.getElementById('map-button'), map = createMap(mapButton, document.getElementById('map'));
const bubbles = createBubbles(document.getElementById('tag'), document.getElementById('fact'));
const soundButton = document.getElementById('sound-button');
createSongPanel(document.getElementById('song'), soundButton);
let mouse = null, pointing = false;              // where the mouse is over the game, in window px, and whether it shows a hand
const resize = () => { camera.resize(me); layers.resize(camera); };
addEventListener('resize', resize); resize();

// Fade out, swap the room while nothing shows, fade back in
const FADE = .25;                                // seconds each way
let shade = 0;
function changeRoom(dt) {
  if (leaving) {
    shade = calm ? 1 : Math.min(1, shade + dt / FADE);
    if (shade === 1) { enter(leaving); leaving = null; }
  } else shade = calm ? 0 : Math.max(0, shade - dt / FADE);
  view.style.opacity = 1 - shade;
}
function enter(name) {
  const from = Object.keys(rooms).find(k => rooms[k] === room);
  room = rooms[name] ||= { clock: 0, ...create[name]() };
  useRoomSize(...room.size);
  [me.x, me.y, me.dir] = room.arrive[from];
  me.moving = false; goal = near = null; path = [];
  if (room !== lobby) { room.clock = 0; room.reset?.(); }
  sound.enter(room.sound);
  camera.snap(me);
  view.setAttribute('aria-label', room.label);
  say.hidden = !room.hello;
  if (room.hello) say.textContent = room.hello;
  if (import.meta.env.DEV) history.replaceState(null, '', import.meta.env.BASE_URL + (name === 'lobby' ? '' : name));   // a refresh stays in this room
}

// used: what the room's click returned. It is the name of a room when the thing leads there. Was there anything to use?
function follow(used) {
  if (Object.hasOwn(create, used)) { leaving = used; me.moving = false; }
  return !!used;
}

const MAP = { arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1], arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0] };
addEventListener('keydown', e => { 
  const k = e.key.toLowerCase();
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (MAP[k]) { e.preventDefault(); keys.add(k); goal = null; }
  if (e.repeat || mapButton.hidden) return;      // one press, one action
  if (k === 'e' && !leaving) {                   // a door first, then the closest thing she can use
    if (near?.to) { leaving = near.to; me.moving = false; } else follow(useNearest(room, me));
  }
  if (k === 'm') map.toggle();
});
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
addEventListener('blur', () => keys.clear());
// Between window px and the painted room
const toRoom = (x, y) => { const k = camera.ratio / camera.zoom; return [x * k + camera.left, y * k + camera.top]; };
const toScreen = ({ x, y, z }) => { const [a, b] = iso(x, y, z), k = camera.zoom / camera.ratio; return [(a - camera.left) * k, (b - camera.top) * k]; };
view.addEventListener('pointermove', e => { mouse = [e.clientX, e.clientY]; });
view.addEventListener('pointerleave', () => { mouse = null; });
view.addEventListener('pointerdown', e => {
  if (leaving) return;
  const [sx, sy] = toRoom(e.clientX, e.clientY);
  if (follow(room.click?.(sx, sy))) return;      // something she can use from where she stands
  const [x, y] = room.pick(sx, sy) || unIso(sx, sy);
  path = findPath(me, { x: Math.max(.35, Math.min(W - .35, x)), y: Math.max(.35, Math.min(D - .35, y)) }, room.obstacles); goal = path.shift() || null;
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
    moveWithCollisions(me, dx, dy, room.obstacles);
    me.dir = Math.abs(vx) > Math.abs(vy) * 1.2 ? (vx > 0 ? 'side' : 'left') : vy < 0 ? 'back' : 'front';
    me.moving = Math.hypot(me.x - ox, me.y - oy) > dt * .3;
    if (arrive) goal = path.shift() || null; else if (!me.moving) goal = null;
    if (me.moving && !near) say.hidden = true;
    // poses follow the distance covered, so her legs always match her speed
    const mx = me.x - ox, my = me.y - oy;
    me.walk += Math.hypot((mx - my) * 16, (mx + my) * 8) / STRIDE * WALK_POSES;
  }
  if (room.update(dt, me, room.clock) === 'moved') { goal = null; path = []; camera.snap(me); }   // the room put her somewhere else
  near = room.doors.find(d => d.near(me)) || null;
  if (near) { say.hidden = false; if (say.textContent !== near.say) say.textContent = near.say; }
  camera.follow(me, dt);
}

function drawActor(g, img, [x, y], shadow = true) {               // x, y is where the feet are
  if (shadow) {
    g.globalAlpha = .35;
    for (let i = -2; i <= 2; i++) R(g, '#2a1218', x - 8 + Math.abs(i) * 2, y + i, 16 - Math.abs(i) * 4);
    g.globalAlpha = 1;
  }
  g.drawImage(img, x - (img.width >> 1), y - img.height + 2);
}
const footprint = o => ({ x: o.x - .2, y: o.y - .2, x2: o.x + .2, y2: o.y + .2 });

function draw() {
  const t = room.clock, { left: L, top: T, w: VW, h: VH } = camera, { back, front } = layers;
  const [heroX, heroY] = layers.begin(camera, ...camera.exact(me.x, me.y));

  R(back, night, L - 2, T - 2, VW + 4, VH + 4);
  back.drawImage(room.bg, 0, 0);
  room.paintWalls(back, near, t);
  layers.showUnder(room.under?.(camera.zoom), camera);

  // Everything sorted before the hero goes on the back layer, everything after her on the front one
  let g = back;
  for (const o of room.things) {
    if (o.cx < L + VW && o.cx + o.img.width > L && o.cy < T + VH && o.cy + o.img.height > T)
      renderQueue.add(o, () => { g.globalAlpha = o.alpha ?? 1; g.drawImage(o.img, o.cx, o.cy); g.globalAlpha = 1; if (o.anim) o.anim(g, t); });
  }
  const look = room.look?.() || heroine;
  const img = me.moving ? look.walk[me.dir][Math.floor(me.walk) % WALK_POSES] : !calm && t % 3.4 < .13 ? look.blink[me.dir] : look.hero[me.dir][0];
  renderQueue.add(footprint(me), () => { drawActor(layers.hero, img, [heroX, heroY], !look.seated); g = front; });
  for (const p of room.pets) renderQueue.add(p.over || footprint(p), () => drawActor(g, p.img, iso(p.x, p.y, p.z), !p.z));
  renderQueue.render();
  layers.light(g => room.lights(g, t));

  if (!calm) room.air(front, t);
  front.globalAlpha = 1;
  room.mood?.(front, me, camera);                // a tint or darkness over everything
  if (goal) { const e = path[path.length - 1] || goal, [x, y] = iso(e.x, e.y); for (const [a, b, w] of [[-3, 0, 2], [2, 0, 2], [0, -2, 1], [0, 2, 1]]) R(front, '#ffe59a', x + a, y + b, w); }
}

function talk() {
  const spot = mouse && toRoom(...mouse), hovered = spot && room.hover(...spot);
  // A hand over anything to click, such as a door. Everywhere else, the floor included, the plain arrow.
  const clickable = !leaving && !!spot && !!(hovered?.hand || room.pick(...spot));
  if (clickable !== pointing) { pointing = clickable; view.style.cursor = clickable ? 'pointer' : ''; }
  bubbles.update({ names: room.names(), facts: room.facts, hovered, me, toScreen });
}

if (hasHardwareAcceleration()) {
  mapButton.hidden = soundButton.hidden = false;
  // Only on localhost (npm run dev): /cold, /warm, /rainy or /backrooms after the address opens that room. The build leaves this out.
  if (import.meta.env.DEV) {
    const name = location.pathname.split('/').filter(Boolean).pop()?.toLowerCase();
    if (Object.hasOwn(create, name)) enter(name);
  }
  startLoop((dt, now) => { changeRoom(dt); if (!leaving) { room.clock += dt; step(dt); } draw(); map.draw(room, me, calm ? 0 : now); talk(); sound.update(dt); });
} else {
  view.hidden = say.hidden = true;
  document.getElementById('gate').hidden = false;
  document.getElementById('retry').addEventListener('click', () => location.reload());
}
