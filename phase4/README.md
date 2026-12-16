# The Priority Order

A fictional railway vignette set in 1917. This is a limited-animation pilot. No named event, individual or exact unit is represented.

[Play landscape](film.mp4) · [Play portrait](portrait.mp4) · [Courier sheet](art/courier.png)

## What the frames show

| Reference | Frame from encoded landscape film | Review |
|---|---|---|
| Winter street | [16 s](street.jpg) | The helmet rim, checked scarf, stubble, heavy pack and cold shadows read clearly. The soldier sits beside supplies and turns toward the train. The reference has a more crowded foreground and stronger diagonal movement. |
| Command room | [32 s](room.jpg) | The general has dark brows, silver temples, olive cloth and gold trim. The finger meets the marked map. The shelves, lantern and window shafts match the warm direction of the supplied panorama. The smaller cast leaves space for the courier. |
| Station | [52 s](platform.jpg) | The brown cap, satchel, officer's red hat band, wax seal and backlit steam carry across the exchange. The glove and bare hand hold opposite edges. The station clock markings and background faces are less precise than the principal characters. |

The courier changes screen direction between the room and the station. Cheek marks, eye contours and cap seams vary between drawings. The model sheet establishes a reusable design, not a guarantee of exact anatomy. The source panels measure about 971 × 540 or 1024 × 512. The 1080p encodes enlarge this material. Close views and portrait crops expose softness. The supplied references were visually inspected in chat and are not bundled.

## Production workflow

1. Use the root studio for topic development, English narration, sources and editable visual descriptions. Export JSON there. Editorial selection and mapping into the ordered scene IDs, titles and sentence arrays of story.json are manual. The studio does not generate or fact-check episodes automatically.
2. Commission or draw three equal stacked, aligned full scene cels per scene in art/ID.png. Keep action inside the edge crop. The art directory is the reusable source library. The model sheet includes turnaround, facial studies, hands and poses. Compare silhouettes, expression, wardrobe and props before running `node lock.mjs --approve`. The renderer rejects changes to pinned files or the courier record. It cannot detect inconsistencies inside approved art.
3. Set shot start fractions, scale and normalized focus coordinates in production.json. Portrait focus is separate. Pose cues select source rows. Delayed rectangular replacements require an unchanged background at their seams. The courier responds 240 ms after the general. The lids are small keyed masks specific to these poses. Update them in stage.mjs when replacing artwork. The handoff uses three joint poses to keep the prop attached. No optical-flow interpolation is used.
4. Existing WAV and timing files are sufficient for rendering. To regenerate after editing, install kokoro-onnx in a Python environment and run `python3 voice.py MODEL_DIRECTORY` with [v1.0 model files](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0). The offline pass uses bm_george, en-gb and 0.90 speed. It writes adjacent PCM samples and records exact sentence durations. Each scene has 800 ms of opening picture and about 1.2 s after speech. No silence is inserted between sentences. Review pose cues after any script change.
5. From this directory with Node 24, FFmpeg and ffprobe installed, run `npm ci`, then `node render.mjs film 24` and `node render.mjs portrait 30`. Run `node check.mjs` for the shipped pair. Other choices include `node render.mjs preview 24` and `node render.mjs uhd 24`. The latter requests 3840 × 2160 and was not benchmarked. Each mode overwrites its own named outputs. Run jobs sequentially because the concat list is shared.
6. The Skia Canvas renderer streams raw frames under pipe backpressure into FFmpeg. It saves completed silent clips by hash of source, settings, code, frame count and mode. A failed scene restarts on the next invocation. Audio and captions are assembled afresh. Keep the cache on disk between jobs and clear it after dependency upgrades. No entire movie frame array is retained. Longer episodes require storage for clips and final output. The final mux opens all scene audio files, so very large projects should be split into reels. No 10–30 minute production test has been run.

## Technology and licensing

Canvas plus offline H.264/AAC keeps generation off the phone. The site uses native video controls, English WebVTT and no paid API. Skia via @napi-rs/canvas (MIT wrapper, Skia BSD) preserves ink in held poses. WebGL and weighted meshes remain in earlier studies. Without separated occluded detail, moving a mesh across an eye or hand risks pulling outlines. Blender and Grease Pencil are free GPL authoring options for replacement drawings. No comparative GPU or Blender benchmark was run. No local visual model was validated for consistent identity, performance and commercial terms. The supplied pilot includes finished generated drawings. New drawings require an artist or a separately cleared tool.

FFmpeg licensing depends on build flags. libx264 is GPL and the encoder binaries are not shipped here. Commercial use of the tools is possible, subject to redistribution obligations and applicable codec patents. Review [FFmpeg legal guidance](https://ffmpeg.org/legal.html), [Kokoro model terms](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0 model card), voice provenance and local likeness laws before commercial release. Artwork was generated with OpenAI image generation using the supplied designs. No rights to the references or blanket commercial clearance are asserted. Check reference permissions and applicable service terms. No third-party stock music is used.

## Boundaries

The sequence uses held drawings and abrupt changes of pose. It lacks continuous in-between acting, full facial dialogue, articulated walking cycles, separated body rigs, reusable independent prop layers and fully animated crowds. Station steam, dust, snow, local glow and fades are composited. Most shadows, reflections and perspective are painted in. There is no general depth map, dynamic relighting, true multilayer camera parallax or library covering every requested environment. The mobile player does not run the offline renderer. Physical Android testing and historical uniform verification remain open.

## Measured pilot results

Two CPU quota cores, 8 GiB memory limit. Final 24 fps landscape scene encodes took 16.22, 18.76 and 17.08 seconds (52.06 s combined, 1515 frames). Portrait at 30 fps took 23.04, 19.48 and 16.95 seconds (59.47 s combined, 1894 frames). These are scene wall times excluding artwork, speech generation and final mux. ffprobe confirmed matching track durations within one frame. In touch-enabled Chromium at 390 × 844 over local HTTP with range support, chapter samples reached 0.98, 22.59 and 44.49 s, with no dropped frames reported during those short samples. A basic server without range support restarted playback on early seeks. Test streaming on the target network.

All four legacy Node test scripts passed. The browser check confirmed George and 0.90 defaults, sentence splitting of a 10,800-character input, editing and JSON download. Browser model download, long speech playback and timeout recovery were not exercised end to end. The original narration.js was left unchanged.
