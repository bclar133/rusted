# Rusted

An illustrated 2D platformer about a small maintenance robot restoring an abandoned city reclaimed by nature.

The ten playable regions are **The Waking Yard**, **Rootworks**, **The Flooded Exchange**, **Sky Gardens**, **Clockwork Arboretum**, **Stormglass Observatory**, **Magnetic Cathedral**, **Stonewake Quarry**, **The Leviathan Express** and **The Heart Engine**.

## Play locally

No build step or package installation is required. Serve the game folder:

```sh
python3 -m http.server 8080 --directory dist
```

Open http://localhost:8080. All artwork, animations and fonts are included locally; the game needs no API keys or backend.

- A / D or arrow keys: move.
- Space / W / Up: jump; hold for extra height.
- E / Enter: interact.
- Escape / P: pause.
- R: return to the checkpoint.
- Touch controls appear on touch devices.

Collect power seeds, restore machinery and reach each region's exit. Optional memories reward exploration. Continue resumes your saved checkpoint; selecting a level starts it from the beginning. Progress is saved in this browser on the current website, so saves from another host do not transfer automatically. Music and effects start muted, with separate controls.

## Checks

```sh
node test-game.cjs
node test-rootworks.cjs
node test-flooded.cjs
node test-water-fx.cjs
node test-enemy-render.cjs
node test-sky.cjs
node test-arboretum.cjs
node test-yard-fx.cjs
node test-dawn.cjs
node test-rootworks-fx.cjs
node test-stormglass.cjs
node test-magnetic.cjs
node test-stonewake.cjs
node test-express.cjs
node test-heart.cjs
node test-crossings.cjs
node test-progression.cjs
node test-loading.cjs
```

These checks cover movement, collisions, level traversal, bridge rotation, checkpoints, pumps, enemies, asset references and changing water animation frames. The Express test replays a complete, damage-free run from the inputs in `express-route.cjs`.

## Project layout

- `dist/`: the complete static game, ready to host.
- `art_source/`: included source artwork used for recent asset refinements.
- `art_review/`: animation inspection previews.
- `ROOTWORKS.md`, `FLOODED_EXCHANGE.md`, `ITEM_ART.md`: implementation and art notes.
- Python preparation scripts record the original asset workflow. Some reference the original art workspace; they are not required to play or publish the included game.

## GitHub Pages

The `gh-pages` branch contains the contents of `dist/` at its root. In repository Settings → Pages, choose **Deploy from a branch**, **gh-pages**, **/(root)**. Subsequent releases should publish the updated contents of `dist/` to that branch.

The artwork and game source are included for this project. The bundled font's license is included alongside its asset.

Sky Gardens adds ten enemies, animated waterfalls and a drifting Garden Keeper airship. Three rare cyan shield blooms on optional high platforms protect for six seconds or one hit and regrow after fourteen seconds. See `SKY_GARDENS.md`.

Clockwork Arboretum adds animated botanical clock machinery, independently switched carriages and a lift, twelve enemies and two high shield detours. See `CLOCKWORK_ARBORETUM.md`.

Each of the three machines starts parked. Press **E** at its own switch to start it. Once started it stays powered for that run, including after a checkpoint reload.

The Waking Yard opens in a sunlit depot with an anticlockwise turbine inside a fixed housing. The articulated player and chapter-specific artwork run on the game clock. See `WAKING_YARD_TURBINE.md`.

Stormglass Observatory introduces short precision jumps on glass panels that fall 0.4 seconds after contact and stay gone until a death respawn or a new run, sixteen enemies, two high shield detours and the tilting Watching Eye telescope. See `STORMGLASS.md` for behaviour and validation scope.

The main menu has a ten-region snaking progression map. Each completion earns 1–3 stars for time, damage and deaths; best stars persist across replays. Targets appear on the selected map node and the active run clock. See `PROGRESSION.md` for initial targets, save migration and rating rules.

Magnetic Cathedral adds four spring launches, independent background cage lifts, eighteen existing enemies and a powered freight lift. See `MAGNETIC_CATHEDRAL.md`.

Stonewake Quarry adds thirteen contact-triggered boulder platforms, animated Colossus machinery, eighteen enemies and the Cairnkeeper opening the gate above the final stone stairs. See `STONEWAKE_QUARRY.md`.

## Chapter nine · The Leviathan Express

Finish Stonewake Quarry to board the train. Steer right as the teal springs launch you. Jump clear of the orange-striped decks within 0.42 seconds of touching down and watch for red steam warnings.

Collect all three power seeds and press **E** or **Enter** at the whistle. Outrun the collapsing track and jump from the locomotive onto the Leviathan’s brow. A missed escape sends you back to the whistle with your seeds. Replaying from the map starts at the first carriage.

Earn three stars for a damage-free, death-free finish within 1:12, two for finishing within 1:50, or one for any other finish.

## Chapter ten · The Heart Engine

Finish the Leviathan Express to open the final chapter. Jump from the Leviathan to the storm gate. Collect three seeds through the forge. Dodge the presses when the red lamps flare and leave striped platforms within 0.43 seconds. Press **E** at the brass altar to save the arena checkpoint.

Lure the Last Gardener onto either blue disc, dodge when the target locks red, then jump onto the glowing fist. Steer towards the exposed core as it launches you. Jump over shockwaves, get above the floor for the cannon and keep moving once the fire markers appear. After six successful hits, approach the open hand and press **E**. The timer freezes during the ending. Press **E** after seven seconds to skip it.

A clean run within 3:30 earns three stars. Finish within 5:00 for two, or finish at any pace for one. Continue resumes an unfinished run at its checkpoint. Replaying from the map always starts on the Leviathan. A retry in the arena restarts the boss at full strength.

The restored city appears on the main menu after completion. All 30 stars grant a golden casing on subsequent runs. Collect 20 unique memories across the campaign to open the art gallery in Settings. Existing memories are imported from the chapter saves on this browser.

Run `node test-heart.cjs` to replay the recorded inputs in `heart-route.cjs` and verify the arena, rewards and ending.
