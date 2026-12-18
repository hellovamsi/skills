# Offline playback and export

Use a trusted Node.js 22+ installation with the pinned [toolchain](../assets/toolchain/package.json), a sandbox-capable Chromium browser and FFmpeg with libx264, AAC and ffprobe. No helper installs packages. If tools are missing, deliver editable files and explain the missing prerequisite.

## Provisioning outside the skill

A maintainer can prepare a separate trusted directory before an offline run. Copy [package.json](../assets/toolchain/package.json) and [package-lock.json](../assets/toolchain/package-lock.json) there and use `npm ci --offline --ignore-scripts --no-audit --no-fund` with a populated local cache. Provision the matching Playwright browser separately or use an installed Google Chrome with `BROWSER_CHANNEL=chrome`. Setup requiring downloads needs separate authorization. Never run package setup inside a city project.

Set `CITY_TOOLS` to the absolute path of this directory and `SKILL` to the trusted installed skill directory. Set `CITY_FFMPEG_DIR` if FFmpeg and ffprobe are outside the standard binary directories. Use a clean host environment. Keep these paths under the user's control. Do not source environment files from the project.

## Player and render contract

Use the [starter](starter.md) to create a new project. Author `index.html` and `main.js`. Bundle with `node "$SKILL/scripts/build.cjs"` from the project root. Supported imports are `three`, `./scripts/flight.cjs` (resolved from the skill) and the validated `./city.json`. Load only `player.js` as a classic script. Inline scripts, other resources and network connections are disabled during capture. Keep earlier output directories intact.

- Default to the wide flight. Start muted. Add play/pause, seek, chapter jumps, fullscreen, music toggle and hide-controls. Offer optional landmark names in the panorama. Check desktop and mobile layouts for collisions. Resync audio to the playhead after seeking, pausing and replaying.
- For `#render-wide` and `#render-vertical`, disable the animation loop, UI and live audio. Set pixel ratio to 1, match the viewport exactly, update the projection and wait for assets before exposing `window.drawFlight`. The renderer waits up to 10 seconds after page load for the function.
- Implement this interface around the city's own timeline. Draw into the canvas on every call, even when seeking backwards. Keep overlays outside the captured image.

```js
if (location.hash.startsWith('#render-')) {
  renderer.setPixelRatio(1);
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  window.drawFlight = (cut, seconds, duration) => {
    // Set pose, lens, lighting and animation from this cut's absolute time.
    applyTimeline(cut, seconds, duration);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    return renderer.domElement;
  };
} else {
  startPlayer();
}
```

The third argument is the selected runtime in seconds. Use `cutPlan(cut, duration)` to build the timeline once per cut and duration. Drive the offline player and score from the same plan. Each plan gives `seconds` rounded to the closest frame, `frames` for the expected count and `cue(t)` to map Berlin reference times. Store the chosen runtimes in your project so playback matches the exports.

## Score files

Write editable `wide-notes.json` and `vertical-notes.json` for the requested cuts. Use tempo knots as [seconds, BPM] from zero to the exact frame-aligned duration. Use [the beat clock](direction.md#one-beat) for note onsets and durations. This short example illustrates the data layout for a 35-second cut.

```json
{"tempo":[[0,96],[35,96]],"events":[
  {"start":0,"seconds":0.55,"hz":220,"gain":0.32,"pan":-0.2},
  {"start":0.625,"seconds":0.42,"hz":330,"gain":0.24,"pan":0.2}
]}
```

Fill the complete arrangement. Layer tones at different harmonics with staggered starts and lengths for distinctive timbres. Use 40–240 BPM, 20–20,000 Hz, gain 0–1 and pan −1 to 1. Keep each score within 1 MiB, 64 tempo knots, 12,000 events and 32 times the film duration in summed note lengths. Render only the selected cuts.

```sh
node "$SKILL/scripts/score.cjs" wide 86
node "$SKILL/scripts/score.cjs" vertical 35
```

The [synthesizer](../scripts/score.cjs) writes normalized arrangement JSON and a stereo WAV for playback and export. Leave MIDI out unless requested. Use a fresh project for regenerated files.

Render `wide.wav` at 44,100 Hz and `vertical.wav` at 48,000 Hz. For each cut write exactly `plan.frames * (plan.rate / plan.fps)` samples per channel. Finish the musical phrase at the chosen duration. Check both channels for silence and overload, and listen for rough edits. Leave headroom for AAC encoding.

## Export and verify

Use `--seconds N` to specify the chosen length for each command. These examples use 86 s and 35 s. Without the flag, preview uses the target (90 s wide or 30 s vertical), export uses the WAV duration and check uses the MP4 video duration. Each command enforces the inclusive 80–100 s or 20–40 s range. An explicit length also checks the media against that specific runtime.

```sh
node "$SKILL/scripts/render.cjs" wide preview index.html stills-wide --seconds 86
node "$SKILL/scripts/render.cjs" vertical preview index.html stills-vertical --seconds 35
```

Inspect these frames before the full render. Include extra samples for any changed shot boundaries. Check the actual motion around cuts and the music transition in the player. Then run the exports with new filenames.

```sh
node "$SKILL/scripts/render.cjs" wide export index.html wide.wav city-86s.mp4 --seconds 86
node "$SKILL/scripts/render.cjs" vertical export index.html vertical.wav city-vertical-35s.mp4 --seconds 35
```

The renderer samples `frameIndex / fps` in an offline browser, pipes frames to FFmpeg, encodes H.264 and AAC, checks both streams and fully decodes the MP4. It requires fresh output paths. To check completed files again, run these commands.

```sh
node "$SKILL/scripts/render.cjs" wide check city-86s.mp4 --seconds 86
node "$SKILL/scripts/render.cjs" vertical check city-vertical-35s.mp4 --seconds 35
```

The checks verify format, frame count, timing and decodability. Watch the films with sound for composition, motion and synchronization. Compare sampled encoded frames with the browser previews, especially after dusk. Include rerender instructions and the approved source IDs with the project. Exclude research downloads, audio, images, rendered video and dependency directories from any code-only publication.
