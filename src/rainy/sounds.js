// What the Rainy room sounds like: three calm pieces that take turns over the rain, and a tune for each prop, or three.
// The recordings are free to use; public/audio/CREDITS.md lists where they come from. Everything else is made here from noise.
// level: how loud, evened out because the recordings differ.
const noises = new WeakMap();
function noise(ctx) {                            // four seconds of hiss, made once and shared
  if (!noises.has(ctx)) {
    const b = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    noises.set(ctx, b);
  }
  return noises.get(ctx);
}
const crackles = new WeakMap();
function crackle(ctx) {                          // the same length, silent but for small snaps
  if (!crackles.has(ctx)) {
    const rate = ctx.sampleRate, b = ctx.createBuffer(1, rate * 4, rate), d = b.getChannelData(0);
    for (let n = 0; n < 34; n++) { const at = Math.floor(Math.random() * (d.length - 800)), loud = .2 + Math.random() * .8; for (let i = 0; i < 800; i++) d[at + i] += (Math.random() * 2 - 1) * loud * Math.exp(-i / (40 + loud * 60)); }
    crackles.set(ctx, b);
  }
  return crackles.get(ctx);
}

// Small building blocks. started collects everything that has to be stopped again.
function kit(ctx, started) {
  const run = node => { node.start(); started.push(node); return node; };
  return {
    gain(to, value) { const g = ctx.createGain(); g.gain.value = value; g.connect(to); return g; },
    hiss(to, type, frequency, q = .7, buffer = noise(ctx)) {
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(); s.buffer = buffer; s.loop = true;
      f.type = type; f.frequency.value = frequency; f.Q.value = q; s.connect(f).connect(to); run(s); return f;
    },
    get crackle() { return crackle(ctx); },
    tone(to, type, frequency) { const o = ctx.createOscillator(); o.type = type; o.frequency.value = frequency; o.connect(to); return run(o); },
    sway(param, rate, depth) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = rate; g.gain.value = depth; o.connect(g).connect(param); run(o); }      // moves a value up and down
  };
}
const synth = build => (ctx, out) => {
  const started = []; build(kit(ctx, started), out, ctx.currentTime);
  return () => { for (const n of started) { n.stop(); n.disconnect(); } };
};

const rain = synth((k, out) => { k.hiss(out, 'lowpass', 900); k.hiss(k.gain(out, .22), 'highpass', 3500); });
const waves = synth((k, out) => {
  const near = k.gain(out, .5), foam = k.gain(out, .1);
  k.sway(near.gain, .11, .4); k.sway(foam.gain, .11, .09); k.hiss(near, 'lowpass', 480); k.hiss(foam, 'highpass', 2200);
});
const BRUSH = 13;                                // seconds of painting before the hem catches fire, as on the easel
const brush = synth((k, out, t) => {
  const strokes = k.gain(out, 1), stroke = k.gain(strokes, .16), fire = k.gain(out, 0);
  k.sway(stroke.gain, .8, .15); k.hiss(stroke, 'bandpass', 2600, .9);
  k.hiss(fire, 'highpass', 900, .7, k.crackle); k.hiss(k.gain(fire, .25), 'lowpass', 260);
  strokes.gain.setValueAtTime(1, t + BRUSH); strokes.gain.linearRampToValueAtTime(0, t + BRUSH + 1.5);
  fire.gain.setValueAtTime(0, t + BRUSH); fire.gain.linearRampToValueAtTime(.9, t + BRUSH + 2.5);
});
const wind = synth((k, out, t) => {
  const air = k.hiss(k.gain(out, 1), 'bandpass', 420, 2.5); k.sway(air.frequency, .13, 160);
  const far = k.gain(out, 0), pitch = k.tone(far, 'triangle', 2350); k.sway(pitch.frequency, 26, 70);              // the whistle: a pea rattles in it
  for (let s = 3; s < 28; s += 6) { far.gain.setValueAtTime(0, t + s); far.gain.linearRampToValueAtTime(.05, t + s + .08); far.gain.setValueAtTime(.05, t + s + .7); far.gain.linearRampToValueAtTime(0, t + s + 1.2); }
});

export const ROOM = {
  bed: { synth: rain, level: .035 },
  songs: [
    { file: 'audio/chopin-nocturne-20.mp3', level: .6, title: 'Chopin, Nocturne No. 20', film: 'Heard in The Pianist', credit: 'Recording: Musopen, CC0' },
    { file: 'audio/debussy-clair-de-lune.mp3', level: 1, title: 'Debussy, Clair de Lune', film: 'Heard in Atonement', credit: 'Recording: Laurens Goedhart, public domain' },
    { file: 'audio/ravel-une-barque.mp3', level: .6, title: 'Ravel, Une barque sur l’océan', film: 'Heard in Call Me by Your Name', credit: 'Recording: Lviv Conservatory', licence: ['CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/'] }
  ]
};
export const TUNES = {
  harpsichord: [                                 // each click moves on to the next
    { file: 'audio/bach-goldberg-aria.mp3', level: 1.15, title: 'Bach, Goldberg Variations: Aria', film: 'Heard in The English Patient', credit: 'Recording: Kimiko Ishizaka, CC0' },
    { file: 'audio/satie-gymnopedie-1.mp3', level: 2.1, title: 'Satie, Gymnopédie No. 1', film: 'Heard in My Dinner with Andre', credit: 'Recording: Robin Alciatore, public domain' },
    { file: 'audio/chopin-raindrop-prelude.mp3', level: .75, title: 'Chopin, “Raindrop” Prelude', film: 'Heard in Dreams, by Akira Kurosawa', credit: 'Recording: Musopen, CC0' }
  ],
  sweets: { file: 'audio/home-sweet-home.mp3', level: .8, title: 'Home! Sweet Home!', film: 'Heard in Grave of the Fireflies', credit: 'Recording: Amelita Galli-Curci, 1917, public domain' },
  boat: { file: 'audio/handel-pastoral-symphony.mp3', level: .9, title: 'Handel, Messiah: Pastoral Symphony', film: 'Handel is heard in Manchester by the Sea', credit: 'Recording: Victor Mixed Chorus, 1914, public domain' },
  beach: { synth: waves, level: .3, title: 'Waves on a winter beach', film: 'For Submarine' },
  easel: { synth: brush, level: .35, title: 'A brush, and then a fire', film: 'For Portrait of a Lady on Fire' },
  hole: { synth: wind, level: .4, title: 'Wind, and a whistle far below', film: 'For Prisoners' }
};

// Short sounds that play over the music: a burst of hiss, or a note that dies away
function burst(ctx, out, { at = 0, long, level, frequency, tone }) {
  const t = ctx.currentTime + at, g = ctx.createGain(), s = tone ? ctx.createOscillator() : ctx.createBufferSource();
  g.gain.setValueAtTime(level, t); g.gain.exponentialRampToValueAtTime(.0001, t + long); g.connect(out);
  if (tone) { s.frequency.value = frequency; s.connect(g); }
  else { const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = frequency; s.buffer = noise(ctx); s.connect(f).connect(g); }
  s.onended = () => g.disconnect();
  s.start(t); s.stop(t + long);
}
export const shutter = (ctx, out) => { burst(ctx, out, { long: .05, level: .5, frequency: 3200 }); burst(ctx, out, { at: .09, long: .07, level: .35, frequency: 1700 }); };
export const clink = (ctx, out) => { burst(ctx, out, { long: .18, level: .09, frequency: 1900, tone: true }); burst(ctx, out, { at: .07, long: .22, level: .06, frequency: 2500, tone: true }); };
export const knock = (ctx, out) => { burst(ctx, out, { long: .12, level: .3, frequency: 190, tone: true }); burst(ctx, out, { long: .04, level: .2, frequency: 900 }); };
