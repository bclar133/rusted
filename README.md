# Rusted

An illustrated 2D platformer about a small maintenance robot restoring an abandoned city reclaimed by nature.

Eight playable regions are included: **The Waking Yard**, **Rootworks**, **The Flooded Exchange**, **Sky Gardens**, **Clockwork Arboretum**, **Stormglass Observatory**, **Magnetic Cathedral**, and **Stonewake Quarry**. The campaign is planned for ten regions; regions 9–10 are not implemented yet.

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
node test-progression.cjs
node test-loading.cjs
```

These 147 checks cover movement, collisions, level traversal, bridge rotation, checkpoints, pumps, enemies, asset references and changing water animation frames.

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

Clockwork Arboretum adds animated botanical clock machinery, power-routed carriages and a lift, twelve enemies and two high shield detours. See `CLOCKWORK_ARBORETUM.md`.

The Waking Yard opens in a sunlit depot with an anticlockwise turbine inside a fixed housing. The articulated player and chapter-specific artwork run on the game clock. See `WAKING_YARD_TURBINE.md`.

Stormglass Observatory introduces short precision jumps on glass panels that fall 0.4 seconds after contact, sixteen enemies, two high shield detours and the tilting Watching Eye telescope. See `STORMGLASS.md` for behaviour and validation scope.

The main menu has a ten-region snaking progression map. Each completion earns 1–3 stars for time, damage and deaths; best stars persist across replays. Targets appear on the selected map node and the active run clock. See `PROGRESSION.md` for initial targets, save migration and rating rules.

Magnetic Cathedral adds four spring launches, independent background cage lifts, eighteen existing enemies and a powered freight lift. See `MAGNETIC_CATHEDRAL.md`.

Stonewake Quarry adds thirteen contact-triggered boulder platforms, animated Colossus machinery, eighteen enemies and the Cairnkeeper opening the gate above the final stone stairs. See `STONEWAKE_QUARRY.md`.
