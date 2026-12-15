# Phase 2.6 · Officer study

This independent Canvas 2D scene follows one fictional officer for 15 seconds.
The original meeting, narration and storyboard remain separate. The new
modules load by relative URL and use browser APIs alone.

## Direction

| Seconds | Action | Animation detail |
| --- | --- | --- |
| 0–2 | Weigh a decision | Hand at chin, small breath and a held pose |
| 2–3.8 | Notice the dispatch | Eyes lead the head, shoulders follow, fingers uncurl |
| 3.8–7.1 | Cross the room | Weight shifts back before departure, feet alternate, jacket trails the stop |
| 7.1–9.1 | Retrieve the sheet | Knees and torso lower, grip closes before the page rises |
| 9.1–12.45 | Read | Eye scan, lowered chin, brow tension and a catch of breath |
| 12.45–15 | Respond to someone offscreen | Gaze leads the reversal, grip drops, lips press together |

## Implementation

- **Motion.** `hybrid/acting.js` samples absolute time using monotone cubic
  key tracks, independent attention and expression channels, timed foot
  targets and a shared paper coordinate system. Scrubbing requires no
  physics warm-up. The acting and stage marks are specific to this shot.
- **Skeleton.** `hybrid/actor.js` derives projected chains for the trunk,
  two legs and two arms. Mid-joints use two-link geometry with bend poles
  and pose overrides. A parent direction and a hand or foot direction
  influence the first and last rings of each garment.
- **Skin.** `hybrid/skin.js` stores five strips of 25 rings × 7 vertices.
  Each strip shares an index buffer for 288 triangles. Four stored weights
  per vertex blend adjacent bind-space transforms, with single-bone regions
  away from the joints. The normalized transverse basis limits collapse.
  A pose-dependent tangent arc corrects tight folds at deep bends.
  Barycentric sampling attaches the silhouette, shadows, highlights, folds
  and cuff bands to the triangles. Canvas fills these material regions as
  paths. The optional wireframe uses the same deformed buffers.
- **Replacement drawings.** `hybrid/art.js` caches vector paths. Seven
  facing and passing head drawings plus a rear head change the silhouette,
  ears, temples and visible eyes. Hand drawings substitute at the chin,
  approach, pinch and grip. Front and three-quarter uniforms share some
  details. Profile and rear use different jacket construction.
- **Face.** The portrait consumes independent yaw, pitch, gaze, eyelid,
  blink, brow height and slope, cheek, jaw, lip and mouth-shape values.
  A future alignment track could supply jaw and mouth values at scene time.
  The study is silent and does not use the narration engine.
- **Rendering.** `hybrid/office.js` draws a cached 1440 × 810 plate.
  `hybrid/study.js` renders to a 960 × 540 canvas. The two RGBA surfaces
  represent about 6.4 MiB of pixel data before browser overhead. This is
  an estimate, not a measurement of resident memory. Typed mesh buffers,
  paths and the background are reused. Sampling still creates small
  temporary arrays. Playback stops at 15 seconds and pauses on tab hiding.

## Verification and limits

The geometry test samples the film at 120 Hz, including both endpoints,
and checks four additional standing views. It perturbs a bone to verify
partial influence, checks weight normalization and tests triangle winding,
support feet, camera bounds, gesture order, facial changes and the shared
grip position. The test checks 2,599,200 triangle instances and 829 grip
samples. A separate regression test covers the Phase 2.5 meeting.

Chromium playback was recorded locally for visual review at 15 fps.
Sequential frames were inspected around the turn, walk and grasp. Review
led to a wider pickup shot, an elbow fold correction and a change to the
wrist path. The recording is a development check and is excluded from
the published app. No recording or video export controls were added.

A 360 × 740 touch-emulated Chromium run at device scale factor 2 produced
450 render updates over the 15-second sequence. The 95th percentile
interval between clock updates after drawing was 35 ms, with a maximum
of 40.8 ms. These are JavaScript update timings on a cloud computer.
They do not measure physical Android display presentation or battery use.

This is limited animation. The drawings change on selected frames and can
step visibly, particularly across profile. Cloth motion is authored, the
body is a planar projection, and the sheet uses a single grip and affine
perspective approximation. No cloth simulation, finger collision solver,
audio alignment or fully hand-drawn in-between sequence is included.
The tests cannot establish whether acting reads naturally to a viewer.

A repeat run also produced 450 updates, with a 34.5 ms 95th percentile
and 38.7 ms maximum. Browser checks covered 320, 360 and 412 CSS pixel
widths, all four speeds, pause and restart, deterministic seeking, four
distinct standing views and both debug overlays. Storyboard title editing,
preview and JSON download passed. The original inline scripts and
`narration.js` were compared against f87f75c without running voice inference.
