# History-Animation-Studio
Free AI historical documentary animation generator

## Animation Studio · Phase 1

Scroll below the narrator and any open storyboard to the 1944 meeting room.
Play starts the scene. Pause freezes it for editing. Restart returns to the
opening time and resumes with your current choices. Each character keeps its
own expression and motion until reload. These demo settings stay separate
from storyboard JSON. The demo is silent and has no video export.

- `animation/rig.js` defines the original SVG costumes, joint hierarchy and
  poses. Use `character(role, x, floorY, scale, direction)` to create a rig.
  Append its root to the scene SVG and call `pose` with elapsed seconds,
  action weights and the four face values (brow angle factor, eye opening,
  mouth curve and mouth opening).
- `animation/room.js` draws two fixed-resolution Canvas 2D layers once.
- `animation/studio.js` places the cast, blends pose changes and moves the
  camera. Playback starts paused and targets at most about 30 updates per second.

### Preview and publish

Serve the repository root with a static file server such as
`python3 -m http.server 8000` and open http://localhost:8000/.
ES modules require HTTP or HTTPS for reliable loading. No build, backend,
external assets or keys are needed for the animation. Publish the root
including the entire `animation/` directory alongside `index.html` and
`narration.js` through GitHub Pages. All new paths are relative.

### Smoke checks

1. Verify the frame stays 16:9 at desktop and narrow mobile widths.
2. Play, pause and restart. Change each actor's expression and action,
   then switch actors and check that selections persist.
3. Build a storyboard, edit a title, check the preview and download JSON.
   Verify that the edited title is present and the default speed is 0.90×.
