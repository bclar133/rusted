# The Waking Yard and the dawn artwork

The game and main menu use the same oblique turbine and botanical layers. The top edge moves to the left. The axle, housing, rim and plant attachments stay fixed as the vanes rotate anticlockwise.

## Rotation and airflow

The wheel has ten equally spaced, curved vanes. An interval of 36 degrees covers one repeat. The offline mesh renderer projects the hub, bolts, vanes and rolled edges along a shared axle and calculates shading for every angle. The six WebP sheets store 120 projections in forward order. The runtime reads them in reverse, starting at frame zero and wrapping through frame 119. A full revolution takes 20 seconds. No video or uncompressed source frames are shipped.

The five hanging clusters each have 17 pivoted stem segments, with delayed tip movement. The menu holds a fixed camera and caches two layers until resize or play. Its clock still drives the vanes, fern fronds, hanging ivy and drifting pollen. Simulation time drives gameplay, so the blades and foliage freeze when paused. Reduced motion uses 28% speed, less foliage travel and fewer particles.

## Art and gameplay

The ceramic walking edges align to the existing terrain. Gates, pickup types, enemy collision boxes, moving-platform behaviour, damage rules, save slots and rating times use the original simulation. Feet are driven by ground travel independently of lift movement. The player rig handles running, airborne poses, impact, reaching, damage, shutdown and return. The patrol Warden has separate patrol, warning, discharge, stagger and defeat poses.

The later chapters share the articulated player. Each chapter keeps its own terrain, landmark and timing. The Cairnkeeper’s visual fade begins on camera. The three-seed switch still controls access.

## Development

The game runs directly from dist. Rebuilding the artwork is optional. To repack the yard atlas, use the sources folder from the approved Waking Yard source kit, a C++17 compiler with OpenMP, and Node with sharp. Run the following commands from the repository root. Replace STUDY with the extracted art directory.

```sh
mkdir -p STUDY/wheels
g++ -O3 -ffast-math -fopenmp -std=c++17 art_source/dawn/rotor.cpp -o STUDY/rotor
OMP_NUM_THREADS=5 STUDY/rotor 1100 120 STUDY/wheels/f
node prepare-yard.cjs STUDY
node test-yard-fx.cjs
node test-dawn.cjs
```

The independent water tower, glasshouse and chimney are bundled in dawn_towers.webp. Repacking the rotor does not replace those layers.

Use the diagnostics query parameter to expose the render duration, frame interval and current simulation time on the game canvas. Render duration measures CPU submission time and does not include all GPU work.
