# A first flight over a fictional harbor

Use this small scene to test the offline workflow before building a real city. It has a lighthouse, a moving boat, a portrait approach, a wide panorama and a four-note stereo pulse. The camera and music share the same duration and beat utilities as the renderer.

From the installed skill directory, copy the starter into a **new** project. The example uses a temporary folder. Use a permanent location for a real project.

```sh
project=$(mktemp -d)
cp -R assets/starter/. "$project/"
cp -R scripts "$project/"
cd "$project"
npm init -y
npm install three@0.187.0
npm install --save-dev esbuild@0.28.2 playwright@1.66.0
npx playwright install chromium
node score.cjs wide
node score.cjs vertical 20
npx esbuild main.js --bundle --outfile=player.js
node scripts/render.cjs vertical preview index.html stills --seconds 20
```

With Google Chrome installed, replace the browser install command with `export BROWSER_CHANNEL=chrome`. Open `index.html` locally and press Play, then Unmute. Append `#vertical` to the file URL for the short flight. Seek back and forth. The sound and camera should track together. Check the stills for summit clearance and framing.

With FFmpeg and ffprobe installed, test the full MP4 pipeline.

```sh
node scripts/render.cjs vertical export index.html vertical.wav harbor.mp4 --seconds 20
node scripts/render.cjs vertical check harbor.mp4 --seconds 20
```

Expect 1,200 frames and stereo audio at 48 kHz. Keep previous files safe by choosing a new project for another run. Replace the geometry and camera in [main.js](../assets/starter/main.js) and composition in [score.cjs](../assets/starter/score.cjs). Rebuild the browser bundle after edits. Use [the export guide](export.md) to finish the player controls, scoring and quality checks for the real film.
