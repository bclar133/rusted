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

## Ambient canopy — approved painted replacement

Eleven sporadic hanging vines use three textured botanical cutouts. Three vines have a small resting robotic monkey with both hands and both feet wrapped around the same stem. The complete body/vine sprite shares a single fixed-root pendulum transform (seven degrees each way). No climbing translation or procedural stick figure remains. Plain vines bend in overlapping textured strips with greater movement at their tips.

A separate 64-frame head/gaze atlas overlays an exact transparent slot in the body art. Gentle head tilt, small eye glances and a short blink animate without disturbing the four grip points. This is an ambient timed glance, not live player tracking. All canopy motion uses simulation time, stops on pause, and runs slower with a smaller swing under reduced motion. Teal atmospheric tint places it behind the terrain; canopy objects have no collisions, damage or rewards.

Approved source paintings are in `art_source/rootworks_canopy/`. Built-in image generation produced a resting macaque with four explicit grip contacts on a continuous mossy stem, looking down toward the viewer, and three irregular botanical lianas, matching the approved Rootworks illustration. `prepare_rootworks_canopy.py` packages the paintings and the approved local head/eye animation into WebP production assets. It requires Pillow and NumPy. Body/root registration is (275,8) in a 512×768 frame; head slot is (140,151,108,102), with 8×8 atlas cells. Alpha is preserved.

`node test-rootworks-fx.cjs` covers fixed roots, stronger/reduced sway, four-contact registration through rotation, separate head frames, pause and culling. All 67 automated checks pass, including the full Rootworks route. Production raster inspection confirms the transparent head slot and 64 unique equal-sized animation frames.
