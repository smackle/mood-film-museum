// The museum's sound. A room has a list of songs that take turns, and a quiet sound underneath (its bed).
// A prop can borrow the floor for a while with a tune of its own. One thing fades out before the next fades in.
//
// A song or tune: { file, or synth(ctx, out) that returns a function to stop it, level, and what the panel shows }.
// Fades run on the browser's audio thread, so they cost no frame time. update() only keeps track of whose turn it is.
const TURN = 30;                                 // seconds each song or tune lasts, fades included
const SLOW = 2.5, QUICK = 1, GAP = .6;           // seconds: fades between songs, fades for a prop, and the silence in between
const MUTED = 'museum-muted';

const remembered = () => { try { return localStorage.getItem(MUTED) === '1'; } catch { return false; } };
let ctx = null, master = null, muted = remembered(), show = () => {};
let songs = [], turn = 0;                        // the room's songs, and which one is due
let now = null, next = null, wait = 0;           // now: { song, left }. next starts once wait has run out
let bed = null, bedPlaying = null;
const voices = new Map(), fading = [];           // one voice for each song; fading: { voice, left, under } on their way out

function glide(param, to, seconds) {
  const t = ctx.currentTime, from = param.value;
  param.cancelScheduledValues(t); param.setValueAtTime(from, t); param.linearRampToValueAtTime(to, t + seconds);
}

function voice(song) {
  if (voices.has(song)) return voices.get(song);
  const gain = ctx.createGain(); gain.gain.value = 0; gain.connect(master);
  let made;
  if (song.file) {
    const player = new Audio(import.meta.env.BASE_URL + song.file), play = () => player.play().catch(() => {});      // a file that will not load just stays silent
    player.preload = 'auto';
    ctx.createMediaElementSource(player).connect(gain);
    made = { gain, start() { player.currentTime = 0; play(); }, stop() { player.pause(); }, resume: play };
  } else {
    let end = null;
    made = { gain, start() { end?.(); end = song.synth(ctx, gain); }, stop() { end?.(); end = null; }, resume() {} };
  }
  voices.set(song, made);
  return made;
}
function fadeIn(song, seconds) {
  const v = voice(song), i = fading.findIndex(f => f.voice === v);
  if (i >= 0) fading.splice(i, 1); else v.start();
  glide(v.gain.gain, song.level, seconds);
}
function fadeOut(song, seconds, under = false) {     // under: it is a bed, which nothing has to wait for
  const v = voice(song);
  glide(v.gain.gain, 0, seconds); fading.push({ voice: v, left: seconds + .1, under });
}

const due = () => songs.length ? songs[turn++ % songs.length] : null;
function change(song, seconds) {
  if (now) { fadeOut(now.song, seconds); show(null); }
  let silent = 0;                                // when the last of them has faded
  for (const f of fading) {
    if (f.under) continue;
    if (f.left > seconds + .1) { glide(f.voice.gain.gain, 0, seconds); f.left = seconds + .1; }      // a slow fade hurries up
    silent = Math.max(silent, f.left);
  }
  now = null; next = song; wait = silent + GAP;
}

// Browsers keep a page silent until the first click or key press
function unlock() {
  if (!ctx) {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    ctx = new Context(); master = ctx.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended' && !document.hidden) ctx.resume();
}
addEventListener('pointerdown', unlock, { capture: true });
addEventListener('keydown', unlock, { capture: true });
document.addEventListener('visibilitychange', () => {                            // silent while another tab is open
  if (!ctx) return;
  if (document.hidden) { if (now) voice(now.song).stop(); ctx.suspend(); return; }
  ctx.resume();
  if (now?.song.file) voice(now.song).resume(); else if (now) voice(now.song).start();
});

export const sound = {
  // tell(song) is called when something starts, and tell(null) when it ends
  onChange(tell) { show = tell; },

  get muted() { return muted; },
  toggle() {
    muted = !muted;
    try { localStorage.setItem(MUTED, muted ? '1' : '0'); } catch { /* not remembered, then */ }
    if (ctx) glide(master.gain, muted ? 0 : 1, .4);
  },

  // what: { songs, bed }, or nothing for a silent room. It starts from its first song on every visit.
  enter(what) {
    songs = what?.songs || []; turn = 0; bed = what?.bed || null;
    change(due(), QUICK);
  },

  update(dt) {
    if (ctx?.state !== 'running') return;
    for (let i = fading.length - 1; i >= 0; i--) if ((fading[i].left -= dt) <= 0) { fading[i].voice.stop(); fading.splice(i, 1); }
    if (bed !== bedPlaying) {
      if (bedPlaying) fadeOut(bedPlaying, QUICK, true);
      if (bed) fadeIn(bed, SLOW);
      bedPlaying = bed;
    }
    if (now) { if ((now.left -= dt) <= SLOW) change(due(), SLOW); return; }
    if (!next || (wait -= dt) > 0) return;
    fadeIn(next, songs.includes(next) ? SLOW : QUICK);
    now = { song: next, left: TURN }; next = null; show(now.song);
    if (songs.length) voice(songs[turn % songs.length]);                         // starts loading the one after
  },

  // For props. Clicking again while its tune plays leaves it alone.
  play(tune) { if (now?.song !== tune && next !== tune) change(tune, QUICK); },
  stop(tune, seconds = QUICK) { if (now?.song === tune || next === tune) change(due(), seconds); },
  once(make) { if (ctx?.state === 'running') make(ctx, master); },               // a short sound, over the music
};
