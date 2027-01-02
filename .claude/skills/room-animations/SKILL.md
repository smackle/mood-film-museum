---
name: room-animations
description: Rules for anything that moves, plays, is timed or can be switched on in a museum room (characters, water, blood, fog, flickering lights, pop-ups that wait for something). Use whenever adding or changing an animation, character routine, timer or clickable object in the lobby or in the Warm, Rainy or Cold (horror) room.
---

# Room animations

**An animation only runs while she is in its room. When she leaves a room behind a door, everything in it resets.**

| Room | While she is away | When she comes back |
|---|---|---|
| Warm, Rainy, Cold, Backrooms | Nothing runs | Starts over, as if on a first visit |
| Lobby | Nothing runs | Carries on from where it stopped |

In the Cold room, for example, leaving mid-scene means the water is off, the blood and the masked figure are gone, and the twins are silent again.

**Exception: hints and lines that show only once.** The twins ask "Are you lost?" only once, and again only when the page is reloaded. Things to click have no dialog box at all, only the hand cursor: that is how the user wants the shower, the green box and the rocking chair.

**The old woman** in the rocking chair at the center (`src/cold/sitter.js`) rocks steadily, facing right, and does not turn as the player walks around. A click within a few steps makes her spin round and part her hair from her skull, and flies come out; after 7 seconds she hides again.

**The doll at center left** comes out after she has stayed there for 10 seconds, goes back in after 30, and comes out again after another 10 seconds nearby. There is no longer wait between visits, and it resets like everything else.

**The green box in the front right corner** has no dialog box and does not blink: it only glows. Using the syringe makes the box disappear and turns her into a monster. Leaving the room undoes both: she is herself again everywhere else, and the box is back on the next visit.

**The Backrooms** are behind the sink in the Cold room's shower. The sink is a secret: give it no hint, name tag or special cursor. Inside, the lights stay on for 40 seconds and go out for 12. In the dark the creature comes for her, and if it touches her she wakes up elsewhere in the room.

**Smaller Cold room details** (wet footprints, writing on the steamed mirror, the countdown by the leg, wildflowers round the crown, slime and the cracked mirror as the monster) live in `src/cold/details.js`, and the props with a trick of their own (trolley, lift, toys, switches, dressing table, feast, pumpkin, lantern) in `src/cold/props.js`. Clicking the tall chair at the feast sits her down; any step stands her up. Each has its own `reset()`, which the room calls.

**The Rainy room** gives each place to one film, in its own file in `src/rainy/`: the easel and the harpsichord (`portrait.js`; `painter.js` is Marianne, `paintings.js` what she paints), the fireflies (`fireflies.js`) and the little girl who plays with one (`child.js`), the beach and its camera (`seaside.js`), the boat (`harbour.js`) and Lee, who smokes on it (`smoker.js`), and the maze and the board over the hole (`search.js`). Everything clickable uses `clickable()` from `scene.js`. Clicking the bench at the harpsichord (`bench.js`) or the chair near the beach (`chair.js`) sits her down; any step stands her up. Both use `seat.js`. Marianne starts another painting every 45 seconds, or at a click, and reveals it over 14. The beach sound dies away over 3 seconds once she walks off. Clicking the harpsichord seats her and plays, and each further click moves on to the next of three pieces. A piece lasts 30 seconds, or dies away over 5 once she gets up. The photos from the beach camera (`photos.js`) are painted once on the fine layer under the room, like the film stills. Five stills from a list of 40 hang each day. It is sad, not frightening, and brighter than the Cold room: no darkness round her, no scares.

**The E key** uses the closest thing a click would use (`src/core/reach.js`), after doors. Anything a room's `click` handles works with it by itself, so a click must return something truthy only when it did something, and must check how near she is.

**Sound** is in `src/core/sound.js`. A room's `sound` lists its songs, which take turns every 30 seconds, and its bed, such as rain. A prop calls `sound.play(tune)`, `sound.stop(tune, seconds)` or `sound.once(...)`. One thing always fades out before the next fades in. Only use recordings that are free to use, list each in `public/audio/CREDITS.md`, and ask the user before choosing a song.

## How the code does it

- `src/main.js` updates and draws only the current room. `enter(name)` sets `room.clock = 0` and calls `room.reset?.()` for every room except the lobby.
- Take time only from the `t` passed to `anim`, `paintWalls`, `lights` and `air`, or from the `dt` passed to `update`. Anything drawn purely from `t` resets by itself.
- Anything that remembers something between frames (on/off, phase, position, countdown, what has been said) needs a `reset()` that puts back **every** such value, except one-time flags such as `heard`. Call it from the room's own `reset()`, as `src/cold/room.js` does for `twins` and `shower`.
- Never use `setTimeout`, `setInterval`, `Date.now()`, `performance.now()` or CSS animations for room effects: they keep running after she leaves. The daily posters are the exception, because they follow the real date.
- When one effect ends another, end them in one place. The shower's `clean()` clears the blood and stops the water together, 30 seconds after she steps out.
- A room can change how she looks with `look()`, which returns a set of sprites (`hero`, `walk`, `blink`) or null for her normal self. It only applies while she is in that room.
- Blink or flash less than three times a second.
- Respect `calm` (reduced motion).

## For the user to try by hand

Do not run these; list the ones that apply when handing over (see the `no-manual-checks` skill).

1. Start the effect, leave halfway through, and come back: the room looks untouched.
2. Wait in the lobby longer than the effect's timer, then return: nothing happened in the meantime.
3. Let the effect finish without leaving: it ends by itself and can be started again.
