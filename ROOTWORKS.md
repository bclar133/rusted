# Rootworks — chapter 2

Implemented after approval of the Freight Shaft and Power & Roots concepts.

Route: root tunnels → powered root bridge → freight shaft → moth gallery → steam hall → hauler chamber → root pump and exit.

The bridge begins raised, leaving an open gap. Press E at the first selector to lower it, cross, then use the far-bank selector to power the lift. E switches the shared circuit between the bridge and vertical lift. There are selectors on both banks and at the lower lift station. Lift position, routing, power seeds, memories and checkpoints persist. Three seeds restart the final pump; interacting with the exit completes chapter 2. The Flooded Exchange remains the next, unimplemented chapter.

Chapter 1 completion unlocks chapter 2 and its main-menu entry. Direct review link: `?chapter=2`. Chapter 1's original browser save key is preserved; chapter 2 uses a separate save. The last visited chapter controls Continue, which resumes its saved checkpoint. Selecting a chapter, entering it from the previous chapter, or opening its direct review link always starts a fresh run at the level entrance. Chapter replay starts fresh only for the selected chapter. No network save service.

## Validation

`node test-game.cjs`: 12 controller and asset regression checks.
`node test-rootworks.cjs`: 8 new puzzle, lift, checkpoint, hazard, enemy and completion checks. Both routes complete through controller input without teleporting or deaths.
Browser QA: asset loading, illustrated gameplay composition, movement/jump, seed collection, pause and audio/settings controls. Full route coverage is deterministic simulation rather than a complete manual browser playthrough.

## Artwork provenance and production prompts

Approved environment board and Freight Shaft concept guide the extracted production assets. Approved eight-frame moth/hauler locomotion and attack studies are packed into fixed 256×320 frame atlases. Sprite locomotion uses distinct articulated poses. Defeat additionally collapses/fades the sprite; dedicated damage/defeat drawings for these two enemies remain a future polish task.

Built-in image generation was used for two production derivatives:

1. Rootworks background: derive only a continuous distant background from the approved concepts, immense subterranean rootworks, oxidised teal pipes, massive roots, faded stone arches, distant pumps, green mist, restrained amber lamps and natural light shafts; soft low contrast, wide landscape, no foreground platforms, characters, text or HUD. Saved as `dist/assets/rw_background.webp`.
2. Environment atlas: clean the six approved terrain/lift/selector/bridge/vent/pump designs into an isolated transparent production atlas; remove paper and labels, preserve painterly teal/rust/ivory materials, natural moss and amber lamps, side-on game view. Extracted as `dist/assets/rw_*.webp`. Open background alpha retained.

Walk surfaces are aligned to the platform beams; rails are decorative. Steam has a quiet phase, amber warning, active plume and recovery. Moth volleys are warned and slow. The heavy Hauler can be bypassed on upper platforms; no mandatory kills.

Sound starts muted. Moth wings/pulses and heavy footsteps/slams have separate feedback through the existing effects volume control. Music remains restrained synthesised ambience.

## Hinged bridge update

The 380-unit bridge leaf uses one transparent sprite and a single uniform scale at every angle. Its circular bearing stays at the fixed (1560,568) hinge. Smoothstep rotation moves between vertical and horizontal in 0.65 seconds. The walk surface activates only after the deck lands; switching is locked during movement. Loading a saved circuit restores its final pose. A quiet filtered friction/metal creak runs once per movement through the existing effects gain and mute controls.

Production art: `art_source/bridge/long-leaf.png` and `dist/assets/rw_drawbridge.webp`. Built-in image generation derived a long slender horizontal leaf from the approved root-wrapped bridge, removing fixed ground supports, retaining a left circular bearing, low railing and shallow truss; transparent background, no scene or labels. Native aspect ratio is preserved.

Validation: 22 controller/asset checks, including both bridge directions, switch-spam handling, delayed collision and the full Rootworks route. Browser inspected raised, moving and lowered poses and exercised the sound-enabled switch with no game errors.

## Ambient canopy

Sporadic hanging vines sway gently behind the terrain. Three small, shadowed robotic monkeys climb at different phases with articulated arms, legs and cable tails. Paw positions follow the swaying stems. The misty teal silhouettes are decorative and have no collisions, attacks or rewards. Simulation time freezes the canopy on pause; reduced motion lowers sway and climbing speed. `node test-rootworks-fx.cjs` adds five checks for attachment, movement, articulation, pause and culling.
