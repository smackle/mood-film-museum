---
name: game-performance
description: Mandatory performance and code quality rules for this game. Use before writing, changing or reviewing ANY game code (src/, index.html, style.css), including small fixes, new objects, animations, rooms, sounds and refactors, so the game never lags and the code stays excellent.
---

# No lag, excellent code

**Required for every agent and every code change.** The game must stay smooth at 60 frames a second. Everything done in one frame, across all files, has to fit in about 16 ms, and on slower computers than the user's.

If a requested effect cannot be made smooth, say so and offer a cheaper version that looks close. Do not add it and hope.

## Know which code runs every frame

| Runs every frame: keep it tiny | Runs once: heavy work belongs here |
|---|---|
| `update`, `anim`, `paintWalls`, `paint`, `lights`, `air`, `mood`, `over`, `look`, `names`, `hover` | module level, `create...Room()`, `paintRoom`, `build`, the `fn` given to `thing()` |

`lights` runs **three times** a frame, once for each layer.

## Every frame

- **Paint once, then reuse.** Anything that does not change goes into `bg` or an `art(...)` canvas made once, and is drawn with one `drawImage`. Art sheared onto a wall is prepared with `slant`, not `onLeft`, `onRight` or `face`. Animations with a few poses get a few ready-made canvases.
- **Never per frame:** making a canvas (`art`, `sprite`, `outline`, `flip`, `dark`, `glow`), `getImageData`, `toDataURL`, gradients, `shadowBlur`, `ctx.filter`, or filling large areas pixel by pixel with `R`, `poly` or `disc`.
- **Little garbage.** Avoid building new arrays, objects, closures and strings in loops that run every frame. Work out fixed positions (`iso(...)` of something that never moves) once, outside.
- **Stop early.** When an effect is off or finished, return on the first line.
- **Limit the amount.** Particles have a fixed maximum and are reused or worked out from `t`. Nothing may grow the longer she stays.
- **Few sorted objects.** The render queue in `src/core/depth.js` compares every visible thing with the others, so its cost climbs steeply. Flat or wall-mounted decoration belongs in `bg` or `paintWalls`, and small objects that stand together can be one `thing`.
- **Leave the page alone.** Change the DOM only when the value has changed, and move elements with `transform`. Do not mix layout reads (`offsetWidth`) with style writes in a loop.

## Loading and memory

- Build a room the first time she enters it, as `create` in `src/main.js` does, never at page load.
- Keep canvases as small as the art. Cache by a limited set of keys, never by time or position.
- Load pictures at the size they are shown. Waiting for the network must never hold up a frame.
- Add event listeners once, not each time a room is entered.
- Prefer no new dependency. Ask the user before adding one.

## Keep what already works

- One game loop, `src/core/loop.js`: 60 fps limit, movement by `dt`. Never start a second loop or timer for effects.
- The hardware acceleration check in `src/core/gpu.js` stays. It is **not** a reason to skip the rules above: most lag comes from JavaScript, which the graphics card does not help with.
- Rooms are drawn at their true pixel size and enlarged by the browser. Do not draw at screen resolution.
- Only the current room updates and draws.

## Code quality

- Read the surrounding code first. Reuse the helpers in `src/core/` instead of writing another version.
- One clear job per function and file. A new feature gets its own file in its room's folder rather than swelling `room.js` or `main.js`.
- Clear names, named constants for numbers that matter, and short comments that explain why.
- Handle missing pictures, failed loading and empty lists without breaking the loop: an error in one frame repeats in all of them.
- Remove what a change leaves unused: code, imports, files, debug logging.
- Fix causes, not symptoms. Do not make code unreadable for a gain nobody would notice.

## Before handing over

Check by reading, not by running (see `no-manual-checks`):

1. What did this add to each frame, and could any of it be done once?
2. Does anything grow over time or stay behind after she leaves? (see `room-animations`)
3. Is anything duplicated or unused?

Tell the user which room and effect to watch for lag, and mention any remaining cost honestly. Never claim that it is smooth without a measurement. If the user reports lag, measure to find the cause before changing code.
