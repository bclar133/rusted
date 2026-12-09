# Waking Yard turbine and airflow

The opening scenery and main-menu backdrop now use independently animated turbine and foliage layers.

- The original oblique housing and right-projecting stepped bearing remain fixed. The blade plane rotates behind that bearing inside the matching elliptical projection. A fully opaque, textured teal interior and continuous backing fill prevent black or transparent wedges between blades; the foreground frame and bearing occlude the rotating layer.
- Five separately rooted hanging clumps use a 14-band deformation, with sustained airflow and several gust/flutter frequencies. Displacement grows towards the tips and is stronger near the fan.
- Menu animation follows presentation time. In-level animation follows simulation time, so pausing freezes the fan and vines. Reduced motion retains slower rotation and smaller foliage movement.
- The new effect stays in the background layer. Level geometry, collision surfaces, player movement, enemies and saved progression are unchanged.

Source artwork is in `art_source/yard_turbine/`. `prepare_yard_turbine.py` extracts the runtime WebP layers and their fixed pivots; it requires Pillow, NumPy and SciPy. The game itself is buildless and needs no preparation tools.

Run `node test-yard-fx.cjs` for rotor transform order, stationary housing/pivot/aperture, rooted foliage deformation, reduced motion and frozen-time frames. The seven existing test scripts continue to pass, for 62 checks in total. Live browser inspection checks appearance and animation as well.
