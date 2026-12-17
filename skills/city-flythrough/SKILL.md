---
name: city-flythrough
description: >-
  Create a stylized 3D drone flight through a real city using Three.js,
  maps, photos and an original score. Use for animated city tours, landmark
  fly-throughs, aerial skyline panoramas and vertical travel reels.
license: MIT
compatibility: Requires map and photo references, Node.js 22+, Three.js, Playwright, WebGL Chromium, FFmpeg and ffprobe.
metadata:
  author: hellovamsi
  version: "1.0.0"
---

# City Fly-Through

Turn a city name into two finished MP4s using one reusable 3D model. Honor any route, landmark, style, or single-cut request. If the city is ambiguous and context cannot resolve it, ask which place. Otherwise choose the route and viewpoint from the evidence.

Choose each duration independently to suit the route and musical phrasing. Use the targets by default and honor requested lengths within the inclusive ranges. Keep the final reveal unhurried. Report the actual durations.

| Cut and target | Picture | Stereo audio | Finish |
| --- | --- | --- | --- |
| Landscape · 90 s (80–100 s) | 1600 × 900, 30 fps | 44.1 kHz AAC | Full 360° turn from the summit |
| Vertical · 30 s (20–40 s) | 1080 × 1920, 60 fps | 48 kHz AAC | Continuous climb into a slower skyline reveal |

For a single cut, apply only its steps and deliverables throughout. If a duration falls outside the supported range, explain the limit and agree on a length before rendering.

## Check the environment

Verify access to map and photo references, local files, a terminal, Node.js 22+, Three.js, Playwright, WebGL Chromium, FFmpeg and ffprobe. Use the [offline starter](references/starter.md) to check the camera, frame capture and stereo audio in a new project. Replace its fictional scene and score for the requested city. Preserve existing project code.

## 1. Research and build the city first

1. Inspect a real map, aerial imagery, street-level photographs of each featured landmark and views from or near a famous high point. Choose a recognizable tower, hill, lookout or ridge with a clear view. Check bearings and obstructions. Record links, coordinates, credit and the detail each source informed in the project notes. Use supplied references when available. If essential evidence is missing, identify the gap before claiming accuracy.
2. Start low over a defining feature such as a river, avenue, waterfront or valley. Thread a plausible route through three distinctive sights to the base of the high point. Pick features that look different from one another. Let the summit appear in the distance early so the viewer can follow the approach.
3. Build real geometry in Three.js. Place terrain, water, street axes, crossings, landmarks and skyline in one coordinate system. Use `project` in [scripts/flight.cjs](scripts/flight.cjs) for local coordinates. Preserve compass order, riverbanks, relative heights and sight lines. Compress long journeys and emphasize small silhouettes when needed. Record departures from scale.
4. Model the details that identify each place without labels. Match rooflines, openings, materials, proportions and colors to the photos. Use a stylized low-poly finish. Reserve the route, rail lines, water and open spaces before filling blocks with seeded buildings and trees. Add local movement such as ferries or trains where it belongs.
5. Check the static model from overhead, the approach angles and eight directions at the summit **before animating**. Compare to the references. Fill empty sectors with visible local features, including terrain or coastline. Fix floating geometry, blocked views, intersections and repeated generic roofs. Berlin used about 20 additional landmarks. Let the actual view determine the count.

## 2. Choreograph two flights

Use the [Berlin shot timings and camera checks](references/direction.md) as proportions. Use `cutPlan` in `scripts/flight.cjs` to map Berlin cues to each chosen duration. Share the resulting timeline across camera, lighting, moving objects, music, chapters and export. Preview at playback speed.

- **Landscape** — Make one continuous flight. Begin at sunrise, move through daylight to golden hour about a third of the way through and reach night around two thirds. Ascend from the base past the crown starting near halfway. For the final fifth, look outward and turn exactly once, returning to the opening bearing.
- **Vertical** — Direct the shots separately at 9:16. Give the opening sights about 43% of the runtime, then climb as the music shifts. Clear the summit around 85% and let the view settle. At the short end, drop a sight if needed to keep the others legible. Use a partial sweep from the full panorama as in Berlin. If a full turn is requested in both, reserve more time by dropping an earlier shot. Avoid rushing, cropping the wide film or speeding it up wholesale.
- Interpolate the sky, shadows, fog, reflections, window lights, streetlights and landmark illumination together. Keep the night skyline readable and the horizon stable.

## 3. Compose and arrange original music

Research the city's musical traditions and present-day scenes through local sources. Cite the influences and explain a specific choice of rhythm, instrument or phrasing. Write a new motif that works in both cuts. Let the arrangement move from morning intimacy through a melodic evening to a more energetic night. Berlin's genres are an example.

Keep **one identifiable beat throughout each cut**, including style changes. Preserve the recurring accents, pulse sound and beat phase. Change instruments, harmony and density over it. For the short cut, bring the melodic arrangement forward, blend into the faster night arrangement across the middle of the cut (roughly 43–57%), then carry it to the end. Use the [beat clock and score recipe](references/direction.md#one-beat) for smooth tempo changes. Compose a musical ending for each length.

## 4. Render, review and deliver

Follow [the export guide](references/export.md) for the offline player, score files, preview and [renderer](scripts/render.cjs). Work inside a new city project or the requested project, keeping previous cuts intact.

- Inspect the rendered cuts at normal speed and the portrait framing at phone size. Check cut boundaries, transitions, summit clearance and every panorama sector. Listen for beat resets, clipping, abrupt tails and drift. Fix problems and recheck the affected export.
- Lead with links to the requested MP4s. Include the offline player, editable source, JSON scores, regeneration commands and source notes. Report checks, approximations and any missing deliverables. Keep rendered media local and out of source control. Publish only if asked.
