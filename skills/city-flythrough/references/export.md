# Offline playback and export

Use Node.js 22+, Three.js, Playwright with Chromium or Chrome, and FFmpeg with libx264, AAC and ffprobe. Copy the skill's `scripts/flight.cjs` and `scripts/render.cjs` into the city project's `scripts/` so the project remains reproducible. Run the following in the project root. Use installed equivalents if available.

```sh
npm init -y
npm install three
npm install --save-dev playwright esbuild
npx playwright install chromium
```

Skip initialization for an existing package. For installed Google Chrome, skip the browser download and set `BROWSER_CHANNEL=chrome` in the environment. Keep dependencies local, pin the resolved versions with a lockfile and retain required notices.

## Player and render contract

Build an offline `index.html` with local scripts. For module-based source, bundle it for direct file playback with `npx esbuild main.js --bundle --platform=browser --outfile=player.js` and load `player.js` as a classic script. Eliminate network and server dependencies at playback time.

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

Implement the composition and synthesis in editable code. Write a project command that regenerates each JSON score and renders stereo PCM WAV from it. Store tempo knots, instrument definitions, random seeds, event order, pitches, onsets, lengths, gain, pan and releases. Reuse the synthesis for the player. Compare the regenerated samples against the composition. Leave MIDI out unless requested.

Render `wide.wav` at 44,100 Hz and `vertical.wav` at 48,000 Hz. For each cut write exactly `plan.frames * (plan.rate / plan.fps)` samples per channel. Finish the musical phrase at the chosen duration. Check both channels for silence and overload, and listen for rough edits. Leave headroom for AAC encoding.

## Export and verify

Use `--seconds N` to specify the chosen length for each command. These examples use 86 s and 35 s. Without the flag, preview uses the target (90 s wide or 30 s vertical), export uses the WAV duration and check uses the MP4 video duration. Each command enforces the inclusive 80–100 s or 20–40 s range. An explicit length also checks the media against that specific runtime.

```sh
node scripts/render.cjs wide preview index.html stills-wide --seconds 86
node scripts/render.cjs vertical preview index.html stills-vertical --seconds 35
```

Inspect these frames before the full render. Include extra samples for any changed shot boundaries. Check the actual motion around cuts and the music transition in the player. Then run the exports with new filenames.

```sh
node scripts/render.cjs wide export index.html wide.wav city-86s.mp4 --seconds 86
node scripts/render.cjs vertical export index.html vertical.wav city-vertical-35s.mp4 --seconds 35
```

The renderer samples `frameIndex / fps` in an offline browser, pipes frames to FFmpeg, encodes H.264 and AAC, checks both streams and fully decodes the MP4. It requires fresh output paths. To check completed files again, run these commands.

```sh
node scripts/render.cjs wide check city-86s.mp4 --seconds 86
node scripts/render.cjs vertical check city-vertical-35s.mp4 --seconds 35
```

The checks verify format, frame count, timing and decodability. Watch the films with sound for composition, motion and synchronization. Compare sampled encoded frames with the browser previews, especially after dusk. Include rerender instructions and the map, photo and music sources with the project. Exclude research downloads, audio, images, rendered video and dependency directories from any code-only publication.
