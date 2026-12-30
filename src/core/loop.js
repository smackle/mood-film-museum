// Runs the game at 60 frames a second, whatever the screen's refresh rate.
// Movement uses the real time that passed, so a slower computer shows fewer frames
// but the game itself never runs slower or faster.
const FRAME = 1000 / 60;
const EARLY = 1;                                 // ms of slack, so 60 Hz screens never miss a frame

export function startLoop(update) {
  let due = 0, drawn = 0;

  function tick(now) {
    requestAnimationFrame(tick);
    if (now < due - EARLY) return;

    // Keep to the 60 fps timetable, but start afresh after a pause instead of rushing to catch up
    due = now - due > FRAME ? now + FRAME : Math.min(due + FRAME, now + FRAME);

    const dt = Math.min((now - drawn) / 1000, .05);
    drawn = now;
    update(dt, now / 1000);
  }

  requestAnimationFrame(tick);
}
