# Stormglass Observatory — region 6 of 10

A playable precision-platforming chapter after Clockwork Arboretum. Six of the planned ten regions are implemented. Direct chapter review: `?chapter=6`.

## Route and difficulty

The entrance introduces one fragile panel over a safe catch floor with a jump back up. Three later glass chains use 76–82-unit panels and short gaps, mixed elevations and safe stone rest banks. Ordinary gaps are at most 100 units. Difficulty comes from accurate landing and departure timing, not longer jumps. Sixteen enemies occupy larger banks or hover above them, never the tiny collapsing panels. Three checkpoints precede the major precision sections. No enemy kills are mandatory.

Standing on a panel starts one crack sound and a 0.4-second warning. It shudders, gains visible fissures and displays a small shrinking amber bar. At release its entire frame falls away and is removed from collision; a player still standing on it loses support. The grace period does not extend this deadline. Released panels return after three seconds. Death, checkpoint restart and loading clear transient collapse states so the player cannot inherit a trapped route. Passing underneath does not trigger collapse.

Three amber seeds power the Watching Eye. E activates the final control, its shutters open over two seconds, then E at the exit completes the chapter. Restoration persists. Two violet memories are on higher optional ledges. Only two shield blooms exist: each requires a 170-unit climb before a hard enemy group. They protect for six seconds or one enemy hit, with a cooldown. Falling remains fatal. Continue restores the checkpoint and progress; chapter selection and replay start at the entrance.

## Artwork and motion

Approved Stormglass concept boards define copper observatory machinery, chipped ivory stone, small turquoise glass panels and warm sunlight against storm clouds. Production terrain uses textured stone/arched copper artwork at uniform scale with clipped tiling, retaining the visible deck/collision alignment. Previously approved player, items, checkpoint, control and gate artwork remain consistent with the game.

The Watching Eye has a complete painted backplate and a separate telescope/cradle layer. The axle stays at (600,575); the whole barrel tilts three degrees each way. The barrel, oblique lens, shutters and emitted beam share that transform, with no length changes or exposed background holes. A fixed bearing cap overlays the joint. Its painted lens rings turn slowly, projected into the original ellipse. A 32-frame textured iris atlas retracts to reveal them. Reduced motion slows the scan and limits it to 0.8 degrees each way; simulation time freezes scenery on pause. Power restoration and the open state persist, rather than repeatedly switching off like the animation study.

Storm Moths use eight articulated wingbeat poses. Lens Crawlers use eight coordinated step poses and a registered foot baseline. Each has separate four-pose attack art, two damage poses and two defeat poses; a defeated unit collapses/falls and fades out within 1.2 seconds, then stops drawing. Tells last 0.85 seconds (crawler) or 0.95 seconds (moth), followed by a 0.32-second strike and a 1.15-second recovery. They cannot damage the player after defeat.

Source paintings and registered key poses are in `art_source/stormglass/`. They were produced with the built-in image generator from approved concepts: transparent white-stone/copper arches, intact/cracked glass panels, copper optical crawler and storm moth locomotion, attack, recoil and collapse art; a stationary observatory backplate, isolated diagonal barrel and painted circular optical assembly. `prepare_stormglass.py` packages them into consistent WebP cells and optical layers; requires Pillow and NumPy. No remote image services run in the game.

## Sound and progression

Quiet glass cracks, falling frame noises, optical servo hum and distinct enemy defeat sounds pass through the existing effects volume. Music and effects remain separately adjustable, with mute and sound off by default. Chapter 5 completion unlocks chapter 6; chapter 6 completion indicates region 7 is still in development and cannot launch it.

## Verification

`node test-stormglass.cjs`: 16 checks covering short-gap geometry, the safe introduction, exact collapse timing, jumping before release, collision removal, panel recovery, death/load/replay behaviour, both optional shields, restoration and exit gating, both enemy tells and defeats, and fixed-pivot/reduced-motion rendering.

The complete keyboard-controller geometry route crosses all three glass chains, collects three seeds and checkpoints and reaches the exit without deaths or position injection, with enemies disabled. Combat behaviours are tested separately; this is not a claim of a complete manual run against all sixteen enemies. `node test-*.cjs` files run individually: 83 total checks pass across all six regions. Browser presentation, input and console checks accompany publication.
