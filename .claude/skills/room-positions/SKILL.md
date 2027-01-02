---
name: room-positions
description: The user's names for places in every museum room (origin, left bottom corner, center left, front left corner, front center, front right corner, center right, right bottom corner, bottom right, center) and the coordinates they stand for. Use whenever the user says where to add, place, move or remove something in the lobby or the Warm, Rainy or Cold (horror) room, and when telling the user where something is.
---

# Room positions

All names are from the point of view of someone who has **just walked in through the entrance and looks into the room**. "Front" is the far wall ahead of them, "bottom" is the entrance side, and left and right are their own.

```
 front left corner ---- front center ---- front right corner
        |                                        |
   center left             center           center right
        |                                        |
 left bottom corner ------ origin --- bottom right --- right bottom corner
                         (entrance)
```

On screen the room is turned, so front left is the top corner, left bottom the left corner, front right the right corner, and right bottom the lowest corner.

## Coordinates

`x` grows from left to right and `y` from front to entrance, in tiles. `W` and `D` are the room's size: 32 x 32 for Cold and Rainy, 24 x 24 for Warm, 17 x 17 for the lobby. **For the Cold and Rainy rooms, scale the 24 x 24 numbers by 4/3**: origin is 16, 32, center is 16, 16, center left is 0, 16, center right is 32, 16, front center is 16, 0 and bottom right is 24, 32.

| Name | Spot | 24 x 24 rooms | Lobby |
|---|---|---|---|
| **origin** | middle of the entrance | 12, 24 | 9.3, 17 |
| **left bottom corner** | 0, D | 0, 24 | 0, 17 |
| **center left** | middle of the left wall | 0, 12 | 0, 8.5 |
| **front left corner** | 0, 0 | 0, 0 | 0, 0 |
| **front center** | middle of the far wall | 12, 0 | 8.5, 0 |
| **front right corner** | W, 0 | 24, 0 | 17, 0 |
| **center right** | middle of the right side | 24, 12 | 17, 8.5 |
| **right bottom corner** | W, D | 24, 24 | 17, 17 |
| **bottom right** | entrance side, between origin and right bottom corner | 18, 24 | 14, 17 |
| **center** | the carpet | 12, 12 | 8.6, 6.4 |

These are anchors. Place the object's footprint inside the room, next to the anchor: a corner means roughly the 6 x 6 tiles (4 x 4 in the lobby) closest to it.

## In the code

- Left wall: `onLeft(g, art, u, z)` with `u = y * 16`. Far (front) wall: `onRight(g, art, u, z)` with `u = x * 16`.
- **Do not mix up the names.** In the code, `frontWalls` means the low walls nearest the screen: the entrance side and the right side. The user's "front" is the opposite, the far wall. The code's "right wall" is the user's front wall.
- The right side and the entrance side have only a low wall, 10 px high. Pictures and windows cannot hang there; use standing objects.
- Tall objects on the entrance or right side can hide her and what is behind them. Keep them low or close to the edge.
- Keep the way in clear: x 10.4 to 13.6 from the entrance to the carpet in the Warm room, x 14.4 to 17.6 in the Cold and Rainy rooms, x 7.7 to 10.9 in the lobby.

## What is there now

A quick guide only. Read the room's code before placing anything, and update this table when something moves.

| Place | Cold (horror) | Warm | Rainy |
|---|---|---|---|
| origin | twins, just to the right | empty | umbrella stand, just to the right |
| left bottom corner | boarded window with snow under it, leg in a missing wall panel, countdown and keys beside it, steel box with three switches | guitar poster | winter beach with waves, photo camera on a tripod on the sand, string of photos on the wall; red duffel coat just before it |
| center left | two film stills, doll in the missing wall panel below them, shelf of broken toys towards the shower room | poster and window | two film stills; window and a chair she can sit on towards the left bottom corner |
| front left corner | shower room, motel key cabinet just outside it | windows | easel with Marianne painting beside it, stool with a book, sea windows |
| front center | two film stills, lift with a floor dial to their right | poster, fireplace to its right | three film stills |
| front right corner | white room with a mirror and the green box; dressing table, broken floor planks and the flower crown just before it | poster | grassy bank with shelter, pond, tin of fruit drops, fireflies and a little girl playing; window |
| center right | reception desk, room-service trolley, floor drain with the paper lantern | empty | fishing boat in icy water, with Lee smoking on it, chest with three photographs that turn round when clicked; leak and bucket towards the center |
| right bottom corner | feast table | empty | board over a hole with a red whistle, candles |
| bottom right | carved pumpkin | empty | chalk maze on the floor |
| center | torn red rug with the old woman's rocking chair, candles at its corners | red rug | blue rug with the harpsichord and its bench |

The Backrooms (48 x 48, reached through the sink in the Cold room's shower) use the same names: double the 24 x 24 numbers. She arrives at the center, by a twin of the sink. The real EXIT is near the front right corner and the false one near the left bottom corner. The pool is between the center and center right, the party at center left, the television in the right bottom corner. Walls are listed in `src/backrooms/walls.js`, objects in `src/backrooms/props.js`. New walls or objects must stay clear of `SPOTS` in `creature.js`.

## Working with the user

- Use these names when telling the user where something is or will go, not coordinates or screen directions.
- Accept the words in any order ("bottom left corner" is the left bottom corner) and both "center" and "centre".
- "Bottom left" without "corner" mirrors bottom right: the entrance side between the left bottom corner and origin (6, 24).
- If a place already holds something, say so, and either fit the new object beside it or ask before replacing it.
