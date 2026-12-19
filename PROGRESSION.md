# Route map and completion stars

The main menu keeps the Rusted wordmark and illustrated turbine backdrop. A compact copper route chart connects ten numbered regions along a snaking path. Unavailable regions are faded. Select an earned node to see its targets and best result, then Play/Replay to start at the entrance. Continue retains its checkpoint behaviour. Levels 9–10 are visibly in development and cannot launch.

Completed regions show up to three gold stars. In-play HUD shows the active run clock and highest currently attainable time target. The completion screen shows this run's rating, damage/deaths, time to tenths, and the retained best rating.

| Level | Three stars | Two stars | One star |
|---|---|---|---|
| The Waking Yard | ≤ 0:35, clean | ≤ 0:55 | Finish |
| Rootworks | ≤ 0:55, clean | ≤ 1:25 | Finish |
| The Flooded Exchange | ≤ 0:55, clean | ≤ 1:25 | Finish |
| Sky Gardens | ≤ 0:50, clean | ≤ 1:20 | Finish |
| Clockwork Arboretum | ≤ 1:30, clean | ≤ 2:20 | Finish |
| Stormglass Observatory | ≤ 1:05, clean | ≤ 1:40 | Finish |
| Magnetic Cathedral | ≤ 1:10, clean | ≤ 1:45 | Finish |
| Stonewake Quarry | ≤ 1:10, clean | ≤ 1:45 | Finish |

Clean means no actual energy damage and no deaths anywhere in the run. Shield-absorbed hits do not lose energy and do not disqualify a clean run. A clean finish outside the three-star limit can still earn two stars within the two-star limit. Damage/deaths have no cap for a two-star finish. Pauses and menus add no time; active death/respawn time does count. Boundary comparisons allow only a negligible floating-point tolerance.

`MossWorld` tracks accepted damage in the common hurt path; invulnerability-filtered or shield-blocked contacts never increment it. Total damage, total deaths and simulation time persist through all subclass snapshots, checkpoint restarts and Continue. Checkpoint healing cannot erase damage. A new chapter replay starts a new run at zero. An old in-progress save without damage tracking cannot earn three stars until replayed from the entrance.

Best ratings and best times live separately from checkpoint snapshots under `rusted-progression-v1`. Replaying a level cannot erase its highest stars or fastest time. Legacy completed saves get one star because old damage data is unknown. Previously reached/unlocked chapters retain access to themselves and earlier regions, avoiding relocking old progress; subsequent completions unlock the next region normally. Source targets and rating rules are centralized in `dist/progression.js`.

`node test-progression.cjs` adds 16 checks for rating tiers and boundaries, best-score retention, legacy migration, access, actual damage acceptance, shield/fall distinctions, checkpoint and Continue persistence, clock behaviour and a complete controller-driven rated run. All 136 checks across the project pass. Live menu presentation and input checks accompany release.

Artwork loading uses at most eight parallel requests, with one retry for a failed image. Two additional loader tests cover temporary and persistent failures.

Timing calibration: the player reported a clean 28.5-second Waking Yard finish, so its three-star target is 35 seconds. Existing controller fixtures complete the six routes in approximately 23.5, 36.3, 36.0, 33.3, 61.8 and 44.2 seconds; later fixtures disable enemies to isolate geometry. The new targets leave a similar margin while allowing for the Arboretum machinery. Previously earned best stars are retained.

Magnetic Cathedral and Stonewake Quarry have all-enemy controller fixtures completing cleanly without shield use in approximately 44.2 and 47.6 seconds. Their targets allow extra time for human steering, interaction and recovery while retaining a clean-run requirement.
