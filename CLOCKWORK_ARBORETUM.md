# Clockwork Arboretum — region 5 of 10

The next region in Rusted's ten-region campaign, using the approved botanical clock and conservatory visual direction. Regions 6–10 remain in development; this chapter does not end the game.

## Implemented

- A 10,400-unit side-scrolling route, three checkpoints, three required amber power seeds and two optional violet memories.
- Twelve enemies including articulated clockwork groundskeepers. Their pruning shears have a 1.1-second warning, brief strike and clear recovery. Returning foxes, wasps, sentinels and crawlers keep their existing behavior and animations.
- First rail carriage and vertical lift share a power circuit. Switches on both shores and the upper landing safely alternate power. A later shuttle runs independently. Endpoint dwells make boarding readable; moving-platform collision transfers both horizontal and vertical movement.
- Two shield blooms, each 170 units above the main route on an optional ledge, before harder encounters. Land beside a bloom to gain six seconds of protection or absorb one hit. The existing regrowth, expiration, invulnerability and fall rules apply.
- Separate illustrated clock ring, gear, leaf-petal and seed-chamber layers. Rings counter-rotate, gears turn and six hinged petals open and close. Synchronising the clock brightens its chamber and opens the petals further. Water from the background irrigation outlet has continuously moving flow and mist, including slower flow with reduced motion enabled. All these effects use simulation time and freeze when paused.
- Region four now leads to Clockwork Arboretum. Continue resumes the saved checkpoint; selecting or replaying the region starts at its entrance. Completion acknowledges the halfway point and the planned sixth region.

## Artwork and runtime

The approved style is reflected in production source artwork under `art_source/arboretum/`. `prepare_arboretum.py` extracts isolated components and normalises the groundskeeper's four walk and four attack poses into fixed, grounded frame bounds. It requires Pillow, NumPy and SciPy; the ready-to-play game requires no asset tooling or build step. Production images are local WebP files in `dist/assets/arb_*`.

## Verification

Run `node test-arboretum.cjs`, plus the six earlier test scripts listed in the README (57 checks total). New tests exercise switch routing, a complete round trip on each moving platform, checkpoint persistence, enemy warning/attack/recovery and defeat, reachable optional shield jumps, actual clock draw transforms in normal/reduced motion, seed gating, and a controller-driven full traversal that crosses both carriage gaps and rides the vertical lift without teleportation or deaths. The full geometry traversal disables enemies; enemy interactions are tested separately. Browser checks cover the live artwork, movement, audio and menu integration.
