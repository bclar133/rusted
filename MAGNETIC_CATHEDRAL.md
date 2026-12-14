# Magnetic Cathedral — region 7 of 10

Approved illustrated cathedral plate and separated lift/spring components, with existing terrain, HUD, player and enemy animations. No replacement placeholders.

Four automatic spring launches provide fixed boosted arcs, with 0.12-second compression, rigid bases/treads and deforming coils. Ordinary jumps remain variable-height. Air control, coyote time, jump buffering, checkpoints and quick respawns remain shared with earlier regions. The first missed approach has a catch below it. The first three upper routes rise 260 units, beyond the normal 198-unit jump rise. Final spring has a lower impulse to maintain headroom.

Multiple background cage lifts run on vertical guides at different phases and depths. Three designs in each six-lift repeat contain dormant rusty robots. Counterweights move opposite the cages, pulleys turn; cage proportions stay fixed. All animation uses simulation time, freezes when paused and slows with reduced motion. Background cages do not collide with the player. A separate powered freight platform uses the established moving-platform behaviour.

18 existing enemies: crawlers, articulated flying maintenance drones, wheeled fox machines and root-entangled heavy haulers. Landing zones stay clear. Two scarce shield blooms require high optional detours; three seeds power the final core, two memories are optional. Three checkpoints preserve circuit restoration and seed collection. Replay starts at the entrance, Continue uses the checkpoint.

Campaign access: completing Stormglass unlocks Magnetic Cathedral; old completed Stormglass saves unlock it too. Regions 8–10 remain faded and unavailable. Star targets: clean 70 seconds for three stars, 105 seconds for two, any completion one. Previously earned records remain intact.

Sound: quiet spring compression, release and lift machinery routed through the existing effects volume/mute; music remains separately adjustable.

Validation: 16 level-specific checks; controller route with all 18 enemies and blooms unavailable completes cleanly in 44.23 seconds, all seeds/checkpoints and all four launches. Geometry-only traversal 43.58 seconds, no incidental shields. Individual spring landings checked at 60 and 120 Hz with Jump released. Full project suite: 118 checks pass. Browser presentation checked separately.

Implementation: dist/magnetic.js, dist/magnetic-fx.js; approved assets in art_source/magnetic and dist/assets/mag_*.webp. Source preview loops remain separate review deliverables, not playback files inside the game.
