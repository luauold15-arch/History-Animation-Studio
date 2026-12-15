# History-Animation-Studio
Free AI historical documentary animation generator

## Animation Studio · Phase 2.5

*The Last Carriage* is a fictional 54-second evacuation briefing set in 1944.
Play, pause, restart or drag the time slider. The film stops at the end.
Dialogue is captioned. The film does not play audio or change storyboard data.

Open **Rehearse a character** to override expressions or try an action.
The View selector exposes front, three-quarter, side and rear poses.
Choosing an action or a view switches the cast to a wide rehearsal view without the film’s props.
Choose an action during playback to see it start, or while paused to inspect
its pose. Restart replays chosen actions. Close the panel to restore direction.

### Animation modules

- `animation/timeline.js` samples the scene at an absolute time in seconds.
  Each dialogue cue records start, end, cast index and caption. A future
  narration player can supply elapsed seconds to `sample` and replace the
  estimated vowel timing with alignment data. No audio clock is connected.
- `animation/blocking.js` sequences eye, neck and chest turns from attention
  cues. It supplies foot placements and projects both grips from one page
  transform. The viewer sees the back of the list while the actors read it.
- `animation/anatomy.js` draws each sleeve and trouser leg as one contour.
  It also builds facial landmarks, jacket seams and finger shapes from pose
  parameters. Views are projected illustrations with a separate rear pose.
- `animation/rig.js` builds the SVG cast. The pose solver uses two-link
  inverse kinematics, with projected limb lengths for depth. The officer’s
  fingertip and the painted station share one target. Both grips follow
  the same sheet during the transfer.
- `animation/room.js` paints fixed Canvas 2D layers once. Camera crops use
  the same 960 × 540 coordinate system as the SVG.
- `animation/studio.js` renders the cast, shared document, shot and captions.
  Playback targets 30 updates per second and pauses when the tab is hidden.

### Preview and publish

Serve the repository root with a static file server such as
`python3 -m http.server 8000` and open http://localhost:8000/.
ES modules require HTTP or HTTPS for reliable loading. No build, backend,
external assets or keys are needed for the animation. Publish the root
including the entire `animation/` directory alongside `index.html` and
`narration.js` through GitHub Pages. All new paths are relative.

### Smoke checks

Run `node tests/meeting.mjs` with Node 24 to sample every frame at 30 fps
and check camera bounds, speech, joint displacement, stationary feet, seated
pelvis height, eyelids, brow changes, pointing and palm contact. These checks
measure geometry. Review playback as well to evaluate acting and silhouettes.

1. Check 16:9 framing on desktop and narrow mobile screens.
2. Inspect the station at 6 seconds, walk at 16, standing at 24,
   transfer at 36.3, reading at 39 and return to the chair at 44.4.
3. Try the rehearsal controls, close the panel and confirm the film resumes
   its directed poses. Check pause, restart and the stop at 54 seconds.
4. Build a storyboard, edit a title, verify the preview and download JSON.
   Check the edited title and the default narration speed of 0.90×.

## Phase 2.6 · Hybrid officer prototype

Scroll below the 54-second meeting for a separate 15-second Canvas study.
Use the timeline to inspect contact at 8.1 seconds. Try quarter speed for
the eye shift and turn at 2–3 seconds. Character view pauses the scene
and shows a standing turnaround. Play or scrub to resume the directed
sequence. Skeleton and Mesh are independent and initially off.

See the [implementation and verification report](HYBRID.md) for the
rendering model, measurements and constraints. Run `node tests/hybrid.mjs`
and `node tests/meeting.mjs` with Node 24. Publish the entire `hybrid/`
directory alongside the existing application.

## Phase 2.7 · The Six O’Clock Train

Open [the station scene](https://luauold15-arch.github.io/History-Animation-Studio/#cinematic)
or scroll below the officer study. The new silent 24-second prototype
uses WebGL 2. Select **Use pre-rendered playback** for slower devices.
The player also selects the WebP frames if live rendering is unavailable.

See [CINEMA.md](CINEMA.md) for decisions, tests, limitations and optional
offline tools and [cinema/LICENSES.md](cinema/LICENSES.md) for source
licenses. Publish the entire repository root including `cinema/`. No build
step, account or external renderer is needed to view it.
