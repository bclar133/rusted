# The Flooded Exchange — chapter 3

Implemented from the approved transit-station concept and Pumps & Passages board, including the requested animated drips and gushing opening pipe.

## Playable route

Broken concourse → first pump basin → upper transit platforms → drone/moth galleries → second pump basin → Hauler chamber → final islands → exchange sluice.

The world spans 8,000 units. Main-route platform jumps are 170–200 units wide. Six enemies use the existing articulated animation assets: two crawlers, two flying maintenance drones, one Reactor Moth and one Rootbound Hauler. Landing areas have space before encounters. Enemy kills are optional. Three checkpoints, three required power seeds, two optional memories.

The two independent pump basins start low. E fills/drains a basin over approximately 3.4 seconds, carrying its guided pontoon between y650 and y520. The fixed banks remain above high water. Both banks have pump controls so the player can recover or explore. Low water reveals the first optional memory ledge. Deep water triggers a quick checkpoint reboot. The final sluice requires three seeds and an explicit interaction.

## Water and sound

The opening burst pipe sits in a parallax background layer. Its water is rendered as one turbulent refracting volume with a procedurally generated texture advected downstream, moving specular highlights, detached ballistic spray, churning impact foam, low mist and expanding ripples; it has no damage volume. Individual timed drips fall from ceiling joints and platform undersides, splash on terrain/water and create small expanding ripples. Water surfaces ripple and shimmer as basins rise and fall. Reduced motion lowers decorative effects while preserving essential pump motion. Effects freeze with the simulation when paused, except ambient surface shimmer.

Soft rushing-water ambience fades with distance from the opening and through the existing effects-volume/mute controls. Pump feedback and occasional quiet drip notes also use effects volume. All sound still defaults off on a new browser. Pause/settings/menu mute the water ambience.

## Campaign and saves

Completing Rootworks now unlocks The Flooded Exchange and offers an entry button. Chapter 3 also has a main-menu entry and direct review URL `?chapter=3`. Selecting/replaying a chapter starts at its entrance. Continue alone restores its saved checkpoint. The chapter uses a separate `rusted-flooded-v1` browser save, preserving chapters 1 and 2, audio preferences and existing unlocks. Pump targets, water levels, collectibles and checkpoint survive respawn/reload. The Glass Canopy remains unimplemented and is labelled Coming next.

## Artwork

Generated production derivatives of the approved concepts are in `art_source/flood/`, packed by `prepare_flood_assets.py` into `dist/assets/fx_*.webp`. Native transparent alpha is retained. Terrain tiles repeat at fixed scale rather than stretching to platform width. Floats also retain native proportions.

Built-in production prompt set: distant flooded ceramic-tiled transit station, teal railway arches, submerged train, warm lamps, green haze, no foreground platforms/characters/UI; separate transparent straight flat-topped ceramic/steel station walkway with support arches; separate 2×2 transparent prop atlas containing pump handwheel console, buoyant float without tall rails, oval sluice exit, and a right-facing broken pipe without painted water. Real-time effects provide all foreground spray and ripples.

## Verification

`node test-game.cjs`: 12 previous controller/asset checks.
`node test-rootworks.cjs`: 10 previous Rootworks checks.
`node test-flooded.cjs`: 8 new checks for route gap sizes/enemy count, both float directions, save/respawn, optional memory visibility, water hazards, sluice gating and full controller-driven traversal with all checkpoints/seeds and no deaths.

Browser inspected opening scene, moving gush/drips, pump/float alignment, rising water, pause information, Rootworks-to-chapter-3 transition, fresh chapter entry, sluice artwork, completion and chapter menu. Temporary inspection harnesses were removed before packaging. Full traversal verification is deterministic controller simulation, not a full manual browser playthrough.

## Pressure-jet visual upgrade

`dist/water-fx.js` replaces the smooth ribbon stream with a continuously textured jet that narrows as it accelerates, deforms at the edges and sheds droplets. Fractal-noise refraction/foam texture is generated once and scrolled along the curved flow, with separately animated glints and splash particles. Rendering follows a dedicated visual clock and stops on pause; reduced motion lowers intensity without freezing the flow. The effect is composited above the background water, behind all gameplay terrain. Gameplay, save keys, item positions and audio settings are unchanged. Browser inspected multiple flow frames and pause state; JavaScript syntax and the 30 controller/asset checks pass.

### Outlet and animation correction

Water uses a dedicated visual clock instead of the capped physics clock. Reduced motion slows the texture flow and reduces spray counts, but never substitutes a constant time. The origin is measured at (366,64) in the cropped 460×481 pipe sprite, with a short horizontal pressure section before gravity bends the jet. The pipe is composited over the water so its jagged mouth masks the start of the stream. Updated scripts use cache version identifiers. Browser captured two different frames of the jet with reduced motion enabled and inspected outlet alignment. `node test-water-fx.cjs` verifies actual renderer texture offsets change over time in both motion modes; the 30 existing gameplay/asset checks also pass.

### Interior aperture and enclosed basin correction

The jet is rendered once into a transparent offscreen buffer. That same animated buffer is composited behind the pipe and through a traced mask of its opaque interior cavity. This reveals the water inside the opening while preserving every foreground section of the jagged metal rim. Each pump basin now has a solid tiled retaining wall at both banks, extending from the walking surface to below the visible water, with wet edge shading and waterline reflections. These walls reuse approved station-pier artwork at fixed scale. Gameplay collision, pump behaviour and saves are unchanged. Browser inspected the interior flow and the full high-water basin; temporary inspection pages were removed.
