# City Fly-Through

Give a coding agent a city name. It builds a stylized 3D model from maps and photos, then directs two flights through it with original music inspired by the city.

| Film | What you get |
| --- | --- |
| Landscape · 90 s (80–100 s) | A continuous sunrise-to-night flight, a climb to a famous high point and a complete 360° panorama |
| Vertical · 30 s (20–40 s) | Three landmark shots, an uninterrupted climb and a night skyline reveal at 1080 × 1920 and 60 fps |

Each cut can run up to 10 seconds shorter or longer than its target. Request either cut or both, and specify lengths if you prefer. Both versions keep a recognizable beat through changes in musical style. The project includes an offline Three.js player, editable JSON scores and source notes. The workflow draws on the [Berlin fly-through](https://github.com/hellovamsi/berlin-flythrough).

## Install

From the project where you want the skill, run

```sh
npx skills add hellovamsi/skills --skill city-flythrough
```

For a quick check, try the [fictional harbor starter](../skills/city-flythrough/references/starter.md).

## Try it

> Use $city-flythrough for Lisbon, Portugal. Start over the Tagus. Make an 86-second landscape film and a 35-second vertical cut.

> Make a 3D drone fly-through of Kyoto. Choose a high point with a view over the city. Compose a score that connects morning and nightlife.

The agent researches and authors each city, camera path and score. The included scripts handle coordinate projection, beat timing, frame capture, encoding and verification. Allow time for modeling and about 4,500 rendered frames at the default lengths.

Use an agent with access to map and photo references, local files and a terminal. Rendering uses Node.js 22+, Three.js, Playwright, a WebGL-capable Chromium browser, FFmpeg and ffprobe. See the [skill](../skills/city-flythrough/SKILL.md) and [export guide](../skills/city-flythrough/references/export.md) for details.

From the repository root, run `node --test tests/flight.test.cjs` to check the duration ranges, shot timing, beat clock and compass calculations.
