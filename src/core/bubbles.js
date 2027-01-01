// Dialog boxes that float over things in the room: name tags, and pop-ups that close when clicked.
import { hash } from './iso.js';
import { art, R } from './pixels.js';

const EDGE = 16;                                 // smallest gap to the edge of the window, in px
const PX = 4;                                    // window px per drawn pixel of the box

// A thing to talk about: { x, y, z, r, text }. z is how high the text floats, r how close she has to be.
const closest = (spots, me) => {
  let best = null, least = 1;
  for (const s of spots) { const d = Math.hypot(s.x - me.x, s.y - me.y) / s.r; if (d < least) { best = s; least = d; } }
  return best;
};

// Dark yellow paper with a ragged brown border and a pointer; below: the pointer goes on top.
// The pointer sits in the element's padding, which style.css sets to 4 drawn pixels.
const POINTER = 4;
const paper = (w, h, below) => art(w, h, g => {
  const bottom = h - POINTER, mid = w >> 1, ragged = (i, seed) => hash(i >> 1, seed) > .6 ? 1 : 0;
  if (below) { g.translate(0, h); g.scale(1, -1); }
  for (let y = 0; y < bottom; y++) for (let x = 0; x < w; x++) {
    const l = x - ragged(y, 1), r = w - 1 - x - ragged(y, 2), u = y - ragged(x, 3), d = bottom - 1 - y - ragged(x, 4);
    const in_ = Math.min(l, r, u, d, Math.min(l, r) + Math.min(u, d) - 1);          // the last one trims the corners
    if (in_ >= 0) R(g, in_ < 1 ? '#4a2519' : in_ < 2 ? '#7d4428' : hash(x, y) > .96 ? '#b9852a' : '#cb9a35', x, y);
  }
  for (let i = 0; i <= POINTER; i++) {
    const half = POINTER - i, y = bottom - 1 + i;
    R(g, '#4a2519', mid - half - 1, y, half * 2 + 2);
    if (half) R(g, '#cb9a35', mid - half, y - 1, half * 2);
  }
});

export function createBubbles(tag, fact) {
  const words = fact.querySelector('span'), title = fact.querySelector('b'), told = new Map(), drawn = new Map();
  let open = null;                               // the spot whose pop-up she is standing at
  fact.addEventListener('click', () => { fact.hidden = true; });   // stays closed until she walks up again

  // Point at a spot from above (or from below), kept inside the window
  function float(el, [x, y], below = false) {
    el.classList.toggle('below', below);
    const w = el.offsetWidth, h = el.offsetHeight, key = `${w} ${h} ${below}`;
    if (drawn.get(el) !== key) {
      drawn.set(el, key);
      el.style.backgroundImage = `url(${paper(Math.round(w / PX), Math.round(h / PX), below).toDataURL()})`;
    }
    x = Math.max(w / 2 + EDGE, Math.min(innerWidth - w / 2 - EDGE, x)) - w / 2;
    y = Math.max(EDGE, below ? y : y - h);
    el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  }

  return {
    // hovered: what the mouse is over, if it has something to say. toScreen turns a spot into window px.
    update({ names, facts, hovered, me, toScreen }) {
      const named = hovered?.text ? hovered : closest(names, me);   // some things only change the cursor
      tag.hidden = !named;
      if (named) { if (tag.textContent !== named.text) tag.textContent = named.text; float(tag, toScreen(named), named.below); }

      const spot = closest(facts, me);
      if (spot !== open) {
        open = spot; fact.hidden = !spot;
        if (spot) {                              // any line but the one she saw here last, if there are more
          const fresh = spot.facts.filter(f => f !== told.get(spot)), choices = fresh.length ? fresh : spot.facts;
          const pick = choices[Math.floor(Math.random() * choices.length)];
          told.set(spot, pick); title.textContent = spot.title || ''; title.hidden = !spot.title; words.textContent = pick;
        }
      }
      if (!fact.hidden) float(fact, toScreen(open));
    }
  };
}
