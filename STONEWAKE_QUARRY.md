# Stonewake Quarry — region 8 of 10

Approved painterly rock, copper, moss and alpine quarry art, with the Sleeping Colossus, animated furnace fires behind the chest grille, mouth and empty arm bearing, with restrained drifting smoke. The Cairnkeeper uses eight aligned goat poses for idle, blink, acknowledgment and articulated hoof stamp. His gate uses rigid leaves foreshortened around their outer hinges.

Thirteen rockfall platforms trigger only on top contact. Introductory warning/fall window: 0.64 seconds (0.40 warning + 0.24 fall), with a catch ledge below. Subsequent windows: 0.50 seconds (0.26 warning + 0.24 fall). Pebbles, shadows and restrained audio precede impact. Boulders approach from the upper left at 12 degrees from vertical, hit the platform centre and continue along the same line below it. Warning pebbles follow the same slant. Boulder damage follows this visible inset silhouette. Impact removes the platform collider and drops independently rotating stone/support pieces; support/coyote and buffered escape are cleared if the robot is still standing there. Boulders crush through shields; ordinary enemies retain the usual shield and invulnerability behaviour. Destroyed platforms stay gone until checkpoint restart or Continue, both of which reset transient rockfalls. Required seeds sit on stable terrain.

Eighteen existing animated enemies occupy the stable galleries; fragile chains and summit stairs remain clear. Two optional shield blooms sit 160 units above the main path. Three checkpoints, two optional memories, three power seeds and one restoration pedestal retain established controls. No new attack ability is introduced.

The final stone stair collision surfaces follow the approved sanctuary painting. Shallow risers auto-step while walking; other ledges still need a normal jump. Restoring the quarry requires three seeds. Speaking to the goat then triggers his stamp and a 1.1-second gate opening after the initial 0.65-second acknowledgment. Entering the separate gate completes the level. The next two regions remain visibly unbuilt; level nine access is earned for its later release.

Saves retain quarry restoration, gate permission, seeds, memories, checkpoint, accepted damage, deaths and simulation time. Continue uses the checkpoint with settled gate restoration; Replay starts at the entrance. Existing completed Magnetic Cathedral saves unlock region eight. Star targets: three stars at 70 seconds with no damage/deaths, two at 105 seconds, one for any completion; previous best stars never decrease.

Validation: 21 level-specific checks; geometry controller traversal and delayed rock departures at 60/120 Hz; all-enemy, no-shield clean traversal at the production fixed 120 Hz step finishes in about 47.6 seconds with all seeds/checkpoints and thirteen impacts. Dedicated checks cover learning recovery, crush collision, persistent destruction, stair ascent, restoration/keeper/exit order, save and replay, shields, enemy defeat, pose changes and rating eligibility. Full suite: 139 checks. Production-renderer inspections cover opening, rockfall and summit. Browser presentation is checked on release.

Runtime: dist/stonewake.js, dist/stonewake-fx.js. Approved packed source: art_source/stonewake. Runtime images: dist/assets/sw_*.webp. prepare_stonewake.py records extraction/packing from the approved preview layers. render-stonewake.cjs optionally renders inspection scenes using the development workspace's @napi-rs/canvas; it is not required to play the game.


## Staircase and machinery correction

The sanctuary is a transparent foreground cutout. Its original snowy mountain panorama is removed, including through the gate opening, so the same quarry/Colossus backdrop continues across the whole level. A shallow gate-floor riser follows the corrected artwork and remains walkable.

The drill, cog and all rotor playback have been removed. The original painting now shows the empty arm bearing. Time-driven curved flames burn inside traced chest, mouth and bearing openings; the chest slats are composited above the fire to retain their original perspective. Soft translucent smoke rises from these openings. Motion uses world time, pauses with the game and slows with reduced motion. Retired drill atlases remain in source history but are no longer loaded.

prepare_stonewake_fixes.py preserves the transparent foreground and removes retired machinery from the manifest. Regression checks cover changing flame geometry, deterministic playback, reduced motion, clipped openings, smoke and absence of drill draws, plus background continuity at the stairs. Full suite: 139 checks.
