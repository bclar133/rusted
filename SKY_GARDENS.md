# Chapter Four — Sky Gardens

Implemented from the approved hanging greenhouse and Garden Keeper concepts.

- 9,000-unit route; fourteen main platforms, two optional upper memory ledges, three checkpoints and three required amber power seeds.
- Ten enemies: three glasswing wasps, two wheeled foxes, two reactor sentinels, two crawlers and one moth. New enemies use distinct four-pose animation atlases; existing crawler and moth animation atlases retain their articulated sequences. Attacks have visible warnings and recovery windows. All enemies fade out after defeat.
- Nine cyan shield blooms. Contact gives six seconds of protection or absorbs one enemy hit, whichever comes first. An on-player ring and shrinking bar show remaining protection. Blooms dim after use and regrow after fourteen active gameplay seconds. Shields cannot prevent falling; reboot regrows the blooms. Pause freezes gameplay timers.
- All visible waterfalls are procedural animated layers with descending highlights and mist; none are painted into the background. Every repeating background tile has five falls anchored to its gardens. Reduced-motion mode retains slower flow.
- Garden Keeper drifts through the background with rotating propellers and a slight bank. Vines and pollen move separately. Illustration details on the airship itself are mostly part of its painted sprite.
- Restore garden irrigation with all three seeds, then interact at the greenhouse exit. Chapter Three now leads into Sky Gardens. Chapter Four completion previews the planned Heart Engine; that fifth chapter is not implemented.
- Level selection and replay start at the entrance. Continue resumes the saved chapter and checkpoint.

## Verification

`node test-sky.cjs` covers shield activation, expiration, regrowth, hit absorption, invulnerability, fall behavior, saved state, replay, enemy tells/recovery, changing waterfall frames (including reduced motion), and a controller-driven full route with all ten enemies active, all seeds and checkpoints, and no deaths.

Run the five earlier test scripts as well. Total: 42 checks.

## Artwork

Source PNGs are in `art_source/sky/`; optimized runtime WebP assets are in `dist/assets/sky_*`. `prepare_sky.py` regenerates production crops and animation atlases from those sources using Pillow, NumPy and SciPy. No preparation dependencies are needed to play the game. The background and airship follow the approved preview; terrain and enemy sprites were generated as matching production assets and normalized to fixed frame bounds and ground alignment.
