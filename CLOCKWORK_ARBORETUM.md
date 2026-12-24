# Clockwork Arboretum — region 5 of 10

The next region in Rusted's ten-region campaign, using the approved botanical clock and conservatory visual direction.

## Implemented

- A 10,400-unit side-scrolling route, three checkpoints, three required amber power seeds and two optional violet memories.
- Twelve enemies including articulated clockwork groundskeepers. Their pruning shears have a 1.1-second warning, brief strike and clear recovery. Returning foxes, wasps, sentinels and crawlers keep their existing behavior and animations.
- The rail carriage, vertical lift and later shuttle start parked. Use E at each machine’s own switch to start it. Each stays on for the rest of the run, including checkpoint returns and Continue. Starting a fresh run parks all three again.
- Two shield blooms, each 170 units above the main route on an optional ledge, before harder encounters. Land beside a bloom to gain six seconds of protection or absorb one hit. The existing regrowth, expiration, invulnerability and fall rules apply.
- Separate illustrated clock ring, gear, leaf-petal and seed-chamber layers. Rings counter-rotate, gears turn and six hinged petals open and close. Synchronising the clock brightens its chamber and opens the petals further. Water from the background irrigation outlet has continuously moving flow and mist, including slower flow with reduced motion enabled. All these effects use simulation time and freeze when paused.
- Completing Sky Gardens unlocks this chapter. Restoring the clock and exiting opens Stormglass Observatory.

## Artwork and runtime

The approved style is reflected in production source artwork under `art_source/arboretum/`. `prepare_arboretum.py` extracts isolated components and normalises the groundskeeper's four walk and four attack poses into fixed, grounded frame bounds. It requires Pillow, NumPy and SciPy; the ready-to-play game requires no asset tooling or build step. Production images are local WebP files in `dist/assets/arb_*`.

## Verification

Run `node test-arboretum.cjs` for independent switches, save compatibility, rider movement, combat, shields, rendering and traversal. `node test-crossings.cjs` replays a complete run with enemies enabled and checks all three machines, all seeds, damage and deaths.
