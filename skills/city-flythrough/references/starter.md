# A first flight over a fictional harbor

Use this offline diagnostic only with rendering enabled. The harbor has a lighthouse, moving boat, landscape panorama, portrait climb and stereo pulse. Use a fresh Local project and the [preinstalled toolchain](export.md). From the installed skill directory run

```sh
export SKILL="$PWD"
project=$(mktemp -d)
cp -R assets/starter/. "$project/"
cp assets/security.json "$project/"
cd "$project"
node "$SKILL/scripts/score.cjs" wide 90 --demo
node "$SKILL/scripts/score.cjs" vertical 20 --demo
node "$SKILL/scripts/build.cjs"
node "$SKILL/scripts/render.cjs" vertical preview index.html stills --seconds 20
node "$SKILL/scripts/render.cjs" vertical export index.html vertical.wav harbor.mp4 --seconds 20
node "$SKILL/scripts/render.cjs" vertical check harbor.mp4 --seconds 20
```

Expect 1,200 frames and stereo audio at 48 kHz. Inspect the stills for summit clearance and framing. For trusted starter files only, open `index.html` locally and press Play, then Unmute. Append `#vertical` for the short flight. Seek back and forth. The sound and camera should track together.

Use a separate new project for the actual city. Copy the two [starter](../assets/starter/index.html) files, preserve the selected permissions, adapt [main.js](../assets/starter/main.js) and write original note data as described in [the export guide](export.md). Reserve `--demo` for diagnostics.
