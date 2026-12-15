# The Six O’Clock Train · Phase 2.7

October 1944. A clerk collects a telegram just before departure. A line
has reopened. The station officer reads the relief train order, rises
and signals the clerk. This is a fictional period study, not a depiction
of named individuals or an assertion about a particular railway.

## Pipeline decision

| Candidate | Production assessment |
| --- | --- |
| Three.js and WebGL 2 | Selected. The project can ship a pinned MIT module, weighted GPU skinning, morph targets, depth textures and custom lighting without a backend. Actual rendering and playback were tested in Chromium. |
| Babylon.js | Apache-2.0 and a credible alternative for larger interactive scenes, with an inspector and a full animation system. Those tools would help debugging but would not supply the custom acting or art. No Babylon performance benchmark was run. |
| Blender and Grease Pencil | Blender 4.3.2 is installed. Its curve editor, sculpting, cloth tools and drawn corrections are appropriate for final authored shots. Grease Pencil strokes would need baking or an additional renderer. This environment has no exposed hardware GPU. No Blender render farm, Grease Pencil frames or Cycles production render is claimed. |
| Rigify | Useful as an offline Blender control rig. Bake deform bones and animation for interchange. The web prototype uses a bespoke rig because the two actors share exact hand targets and no fitted Rigify rig was available. |
| glTF / GLB | Preferred future interchange for fitted characters, morphs and clips. The two current assets use compact indexed JSON extracted from the licensed source, with clothing and rigs built in Three.js. There is no GLB importer in this phase. |
| Motion capture and retargeting | Useful for gait and weight shifts if the source and redistribution terms are cleared. CMU motion data and community BVH conversions would require checking the exact files and retargeting feet, wrists and props. Mixamo is not an open asset library. No external motion files are shipped. |
| Key poses, IK and facial morphs | Selected. Absolute-time motion curves and quaternion blends permit repeatable scrubbing. A shared page transform constrains hands. Four relative facial targets and separate eyes, brows and lips support silent reactions. |
| PBR versus stylized rendering | Physically based materials suit realistic surfaces, but the target calls for readable value groups. The shader uses stepped diffuse light, a warm rim, depth contours, grading, fog, local lamp light and soft contact patches. Higher modes add shadow maps and a screen-space depth occlusion approximation. |
| Open-source AI assistance | Pose extraction with tools such as MediaPipe could assist with consented reference footage. No cleared performance footage was supplied. A code license alone does not clear model weights or training inputs. No inference dependency or AI-generated motion is included. |

The comparison above is an engineering assessment. Only the selected pipeline
was implemented and measured. Blender, Python and the browser test harness
are optional offline tools. The published player needs no installation.

## Runtime organization

- `cinema/model.js` creates indexed garment sections, custom materials and
  static batches. `performer.js` assembles the rig, uniforms and hands.
  Upper, intermediate twist and lower bones influence rings through
  quadratic weights. A two-link solver and bend poles position each limb.
  The torso, cap, hair, cuffs and layered uniform panels follow the rig.
- `portrait.js` builds morph displacements on real head topology.
  Blink, concern, mouth opening and relief have independent weights.
  The eye aim is authored, without automatic fixation or speech alignment.
- `scene.js` builds the station in centimetres. Signs, clock, sunset and
  telegram are generated locally. `direction.js` defines ten shots,
  foot targets, anticipation, overlapping reaches and handoff timing.
  The camera and the performance both sample absolute scene seconds.
- `studio.js` initializes the 3D scene near the viewport. The original
  storyboard, audio and earlier demos retain their existing clocks.
  `frames.js` keeps a short rolling image window, pauses for delayed
  frames and supports seeking without downloading the entire film first.

## Rendering modes

| Mode | Output | Lighting and playback |
| --- | --- | --- |
| Mobile Performance | 512 × 288 | Contact patches and four-direction outlines. Default on narrow screens. |
| Balanced | 960 × 540 | 1024 shadow map, filtered shadows, eight-direction outlines and depth occlusion. |
| Maximum Cinematic Quality | 1920 × 1080 | 2048 shadow map, depth occlusion and depth-dependent color sampling for defocus. The scene clock advances at most 1/24 second per update, allowing slow devices to preserve poses. |
| Optional pre-rendered playback | 960 × 540 | 288 local Balanced WebP frames at 12 fps. No live shader work is needed to show them. This option incurs network transfer. |

## Extending the production model

A future shot description can supply a cast list, costume and location
references, performance curves, prop constraints, camera edits and absolute
cue times. Keep the time sampler independent of requestAnimationFrame so an
audio clock or an offline renderer can drive the same scene. A character
library could replace the current extracts with GLBs. Static environment
batches can be shared with buildings, vehicles and map layers. Crowd
instancing and independently scheduled background clips would need profiling.
No structured script compiler, crowd engine, narration coupling, video
assembly or export is implemented here.

## Visual evidence

These are frames from the shipped Balanced sequence. They are the same
images used in pre-rendered playback.

| Pickup | Shared grip |
| --- | --- |
| ![Clerk collecting the telegram](cinema/frames/066.webp) | ![Two hands at opposite edges of the page](cinema/frames/131.webp) |
| **Officer reaction** | **Dispatch gesture** |
| ![Officer looking up](cinema/frames/195.webp) | ![Officer signals to the clerk](cinema/frames/252.webp) |

The 3D station adds real perspective, facial volume, changing silhouettes,
depth occlusion and lighting across the turn. The Phase 2.6 officer remains
crisper at low resolutions and its single-person action is smoother on
the same software renderer. The station still looks like stylized 3D.
Its fitted sleeves, shoulder transitions and rigid jacket details can
show seams or intersections. The grip follows authored targets and
finger morphs and does not solve collision or pressure. The eye lines
and facial response are approximate. Foot positions are constrained, but
the IK solver allows small changes in limb length. The paper stays rigid.
The period wardrobe and signs are fictional interpretations.

## Measured checks

- `node tests/cinema.mjs` samples 721 poses at 30 Hz. It checks mixed skin
  weights, face targets, support feet, stationary ankle positions, camera
  distances, page targets and the shared handoff. There were eight samples
  with both grips fully engaged. Maximum requested reach relative to
  nominal length was 1.024 for arms and 1.049 for legs. The contact test
  measures a local grip anchor and cannot prove the fingers never clip.
- Chromium was run with touch emulation, 360 × 740 CSS pixels, 2× device
  scale and ANGLE SwiftShader on a CPU-only cloud instance. The page fit
  widths 320, 360 and 412. Each live mode was measured over a 24-second
  real-time clock trial without recording, including the reset update.

| Live mode | Update count | Elapsed | Approx. updates/s | 95th percentile interval |
| --- | ---: | ---: | ---: | ---: |
| Mobile Performance | 209 | 24.10 s | 8.7 | 162 ms |
| Balanced | 44 | 24.03 s | 1.8 | 648 ms |
| Maximum | 12 | 24.20 s | 0.5 | 2532 ms |

These are browser clock updates, not GPU presentation timings or a physical
Android benchmark. After those trials the Maximum clock was capped to avoid
skipping large portions of the animation. Its full playback now takes longer
on a slow renderer. In the earlier Phase 2.6 test the lighter Canvas scene
reached about 30 updates/s. No claim of 30 fps WebGL playback is supported
by these measurements.

With WebGL deliberately disabled, the final fallback displayed all 288
distinct frame indices in 24.07 seconds on the same local server. The WebP
files total 13,531,466 bytes, excluding HTTP overhead. Remote network
conditions can cause stalls. A complete second of buffered playback is
not guaranteed. Live rendering does not request the WebP files.

## Reproduction

Serve the repository root over HTTP. Use `node tests/cinema.mjs`,
`node tests/meeting.mjs` and `node tests/hybrid.mjs` on Node 24. The committed
JSON and WebP assets are sufficient for deployment. To rebuild them offline:

1. Download the four files listed in [the license inventory](cinema/LICENSES.md)
   at the stated commit into a scratch directory. From that directory run
   `python /path/to/repository/tools/anatomy.py` with NumPy installed.
   It applies the adult targets and extracts the face and hand subsets.
2. From the repository root serve the app with `python -m http.server 8000`.
   Run `python tools/station_frames.py` with Playwright and WebGL-capable
   Chromium. This samples the Balanced view on the existing 0.01-second
   scrubber grid and replaces the WebP cache. Local software rendering of
   the cache took roughly three minutes. Check the result before publishing.

These helpers are development tools. They add no web API or video export.

## Review record

A complete 24-second Mobile Performance playback was recorded locally
with Chromium DevTools screencasting and reviewed as sequential frames
against the Phase 2.6 recording. The final capture delivered 204 screen
samples. Its review copy repeats samples to maintain a constant video
timebase. Neither recording is part of the site. Balanced frames and
Maximum stills were also inspected. Changes following visual inspection
included realigning the facial mesh, shortening the handoff distance,
changing the wrist roll, opening the cap sightline and reframing the reaction.
Browser smoke checks included playback, reset, pause, scrubbing, quality
selection, a forced WebGL failure, storyboard editing and JSON download.
The old animation modules, narration file, existing main markup and inline
scripts were compared against 2b40312. No new speech inference was run.
