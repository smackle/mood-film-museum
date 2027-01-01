---
name: room-animations
description: Rules for anything that moves, plays, is timed or can be switched on in a museum room (characters, water, blood, fog, flickering lights, pop-ups that wait for something). Use whenever adding or changing an animation, character routine, timer or clickable object in the lobby or in the Warm, Rainy or Cold (horror) room.
---

# Room animations

**An animation only runs while she is in its room. When she leaves a room behind a door, everything in it resets.**

| Room | While she is away | When she comes back |
|---|---|---|
| Warm, Rainy, Cold | Nothing runs | Starts over, as if on a first visit |
| Lobby | Nothing runs | Carries on from where it stopped |

In the Cold room, for example, leaving mid-scene means the water is off, the blood and the masked figure are gone, and the twins are silent again.

**Exception: hints and lines that show only once.** The shower's "Click to turn the shower on" sign goes away after its first use, and the twins ask "Are you lost?" only once. Neither comes back when the room resets, only when the page is reloaded. Do the same for new click hints: show them until first use, then keep only the hand cursor.

## How the code does it

- `src/main.js` updates and draws only the current room. `enter(name)` sets `room.clock = 0` and calls `room.reset?.()` for every room except the lobby.
- Take time only from the `t` passed to `anim`, `paintWalls`, `lights` and `air`, or from the `dt` passed to `update`. Anything drawn purely from `t` resets by itself.
- Anything that remembers something between frames (on/off, phase, position, countdown, what has been said) needs a `reset()` that puts back **every** such value, except one-time flags such as `used` and `heard`. Call it from the room's own `reset()`, as `src/cold/room.js` does for `twins` and `shower`.
- Never use `setTimeout`, `setInterval`, `Date.now()`, `performance.now()` or CSS animations for room effects: they keep running after she leaves. The daily posters are the exception, because they follow the real date.
- When one effect ends another, end them in one place. The shower's `clean()` clears the blood and stops the water together, 30 seconds after she steps out.
- Respect `calm` (reduced motion).

## For the user to try by hand

Do not run these; list the ones that apply when handing over (see the `no-manual-checks` skill).

1. Start the effect, leave halfway through, and come back: the room looks untouched.
2. Wait in the lobby longer than the effect's timer, then return: nothing happened in the meantime.
3. Let the effect finish without leaving: it ends by itself and can be started again.
