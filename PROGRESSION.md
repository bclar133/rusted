# Route map and completion stars

The main menu keeps the Rusted wordmark and illustrated turbine backdrop. A compact copper route chart connects ten numbered regions along a snaking path. Unavailable regions are faded. Select an earned node to see its targets and best result, then Play/Replay to start at the entrance. Continue retains its checkpoint behaviour. Levels 7–10 are visibly in development and cannot launch.

Completed regions show up to three gold stars. In-play HUD shows the active run clock and highest currently attainable time target. The completion screen shows this run's rating, damage/deaths, time to tenths, and the retained best rating.

| Level | Three stars | Two stars | One star |
|---|---|---|---|
| The Waking Yard | ≤ 3:00, clean | ≤ 5:00 | Finish |
| Rootworks | ≤ 4:00, clean | ≤ 7:00 | Finish |
| The Flooded Exchange | ≤ 4:00, clean | ≤ 7:00 | Finish |
| Sky Gardens | ≤ 4:00, clean | ≤ 7:00 | Finish |
| Clockwork Arboretum | ≤ 5:00, clean | ≤ 8:00 | Finish |
| Stormglass Observatory | ≤ 4:00, clean | ≤ 7:00 | Finish |

Clean means no actual energy damage and no deaths anywhere in the run. Shield-absorbed hits do not lose energy and do not disqualify a clean run. A clean finish outside the three-star limit can still earn two stars within the two-star limit. Damage/deaths have no cap for a two-star finish. Pauses and menus add no time; active death/respawn time does count. Boundary comparisons allow only a negligible floating-point tolerance.

`MossWorld` tracks accepted damage in the common hurt path; invulnerability-filtered or shield-blocked contacts never increment it. Total damage, total deaths and simulation time persist through all subclass snapshots, checkpoint restarts and Continue. Checkpoint healing cannot erase damage. A new chapter replay starts a new run at zero. An old in-progress save without damage tracking cannot earn three stars until replayed from the entrance.

Best ratings and best times live separately from checkpoint snapshots under `rusted-progression-v1`. Replaying a level cannot erase its highest stars or fastest time. Legacy completed saves get one star because old damage data is unknown. Previously reached/unlocked chapters retain access to themselves and earlier regions, avoiding relocking old progress; subsequent completions unlock the next region normally. Source targets and rating rules are centralized in `dist/progression.js`.

`node test-progression.cjs` adds 16 checks for rating tiers and boundaries, best-score retention, legacy migration, access, actual damage acceptance, shield/fall distinctions, checkpoint and Continue persistence, clock behaviour and a complete controller-driven rated run. All 101 checks across the project pass. Live menu presentation and input checks accompany release.

Artwork loading uses at most eight parallel requests, with one retry for a failed image. Two additional loader tests cover temporary and persistent failures.
