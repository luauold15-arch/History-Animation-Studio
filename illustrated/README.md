# The Red Lantern

[Play this fictional reconstruction](https://luauold15-arch.github.io/History-Animation-Studio/#illustrated) in the last section of History Animation Studio. Switch framing during playback or drag the timeline to compare shots. The film is silent. Bellwater, the railway and the events of November 1936 are invented. The peaked cap, badge, tailored coats, steam locomotive and hand lamp evoke the interwar period. They have not been authenticated against a particular railway.

![Mara hears the whistle](stills/mara.jpg)

## Direction and construction

The broken span appears before the messenger. The map then explains the stakes. A match on the warm red light connects the office to the cold platform. The last shot holds on the two witnesses with their backs to us so the audience can see the train stop.

* **score.js** selects one of twelve cuts by absolute seconds. Each format has a separate camera track. Pose curves include the glance before the turn, eye closures, recoil, determination and planted steps. The clock can eventually be supplied by a narration timeline.
* **cast.js** assembles original layered drawings. Four head silhouettes, replacement hands and independent features sit over articulated bodies. The existing local hybrid/skin.js module blends bone transforms across cloth strips. The front arm solves toward a wrist target. Fingers use drawn poses. The coat, torso and face retain graphic shapes.
* **places.js** paints seeded scenic layers once on location changes. The three current 1920 by 1080 RGBA plates require roughly 24 MiB of pixel storage before browser copies. Large transitions can briefly need both sets. **paint.js** caches path commands and supplies the brush primitives.
* **film.js** stages actions, including the seated transition, lamp contact and stopping train. It repositions actors, props and the map for vertical composition. Layer offsets produce parallax. Light pools, window highlights, contact shadows, mist, particles and paper grain are drawn effects.
* **studio.js** initializes near the viewport. It samples elapsed time at up to about 30 drawing updates per second and skips late frames. No backend, audio calls, export, plugins or downloads of the review images are needed for playback.

## Why this renderer

Phase 2.7's WebGL approach gives continuous rotations and perspective. In the earlier station footage, uniform surfaces and facial planes read as solid models. In this film, the broken profile line, warmer shadow shapes and much larger eyes make the whistle reaction easier to read at phone size. The cost is a visible change of drawing as Mara turns. Canvas paths and weighted meshes preserve these silhouettes and allow variable framing on the same timeline. Layering hundreds of individual SVG trees and particles would add DOM updates, though SVG remains useful for authoring. WebGL could accelerate textured layers if profiling justifies it.

Blender and Grease Pencil are free GPL production options for drawing in perspective and authoring more complete turns. Offline rendering can deliver more complex paint and shadows, with additional rendering time, storage and separate framing passes. These are design comparisons. No new Blender bake or cross-renderer benchmark was performed. The deployed scene uses browser Canvas 2D and JavaScript only.

## Review

[Landscape sequence](stills/landscape.jpg) · [Portrait sequence](stills/portrait.jpg) · [Portrait exchange](stills/handoff.jpg) · [Lantern close-up](stills/signal.jpg)

The signal has the clearest silhouette and color separation. The station, valley and street use depth, broken edges and texture, although the houses repeat and the locomotive reads as a flat side view. The rain, snow and falling light bridge the cuts. The office exchange has limited finger motion, the reading insert relies on framing to suggest grip, and the coat moves as a unit when sitting. Deep bends can compress sleeves. Walking has foot locks but limited ankle roll. Arm and eye motion is limited during holds. This is illustrated limited animation.

For regression checks run node tests/illustrated.mjs from the repository root. Review both framings at 12–15 seconds for the turn, 15–21 for ownership of the letter, 31–37 for the rise and pickup and 46–51 for the lamp. A browser capture covered the entire landscape run. The review used one-second samples across the recording and separate direct frame captures in both formats.

## Assets and commercial use

All new drawings, backgrounds, effects, lettering layout, characters and story were authored for this project. There are no added asset license fees or third-party attribution requirements for commercial videos. No third-party artwork, motion packs, fonts or model files are bundled here. Lettering uses browser system fonts. The mesh dependency is existing project code. This statement does not relicense other demos, narration models or the rest of the repository.

## Playback measurement

A headless desktop Chromium run with a 360 × 800 CSS pixel touch viewport, device scale 2 and 720 × 1280 portrait canvas reached the end in 60.015 s. Instrumentation counted 1,761 canvas draw passes (29.3 per second), a 34.3 ms 95th percentile interval and a 237.8 ms maximum interval. These measure JS drawing cadence, not GPU presentation or physical Android performance. Scene painting can hitch. The landscape recording was a separate run with every second browser capture frame requested.
