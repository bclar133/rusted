# Distinct interactable identities

Applied to The Waking Yard and Rootworks. Gameplay rules, hitboxes and save keys are unchanged.

- Power seed: compact amber round pod containing a sprout; bobbing collectible; matching HUD icon.
- Checkpoint: tall forked teal beacon anchored to the ground. Dormant beacons are dim and desaturated. Activated beacons light cyan and show a small grounded halo.
- Memory: violet diamond data capsule with ivory frame and three data bars. Larger than the old memory icon and visibly angular. Recovered via the existing E interaction.

Options includes a labelled miniature guide. Collection feedback uses matching amber, cyan and lavender particles.

## Production assets

Native transparent generated source artwork lives in `art_source/items/`. `prepare_item_identity.py` crops visible alpha and packs lossless WebP without colour-key removal, preserving pale ceramic. Final assets are `dist/assets/power_seed_v3.webp`, `dist/assets/checkpoint_beacon_v3.webp` and `dist/assets/memory_capsule_v3.webp`.

Built-in image generation prompt set: premium painterly 2D Rusted props matching worn ivory ceramic, oxidised teal, warm rust and moss, readable small silhouettes, isolated transparent backgrounds, no labels or scene. Individual briefs: round amber sprout pod with bronze ribs; tall grounded teal fork/arch beacon with suspended cyan diamond lamp and repair emblem; compact violet diamond data cassette with three pale data bars and ivory frame. Keep glow restrained and each silhouette distinct.

Validation: 20 existing controller/asset checks pass. Browser checked item assets at gameplay scale, HUD icon and Options legend.
