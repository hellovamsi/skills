# Directing the flight

## Model and bearings

Make a table of landmarks with coordinates, source links, a defining visual feature, approximate dimensions, viewing direction and the shot where each should read. Use the high point as origin. For a city-sized area, `project([lat0, lon0], [lat, lon], scale)` in `scripts/flight.cjs` returns eastward X, southward Z, horizontal radius and clockwise bearing from north. Inputs are degrees. Scale defaults to one scene unit per meter. Use Y for elevation above a common datum. The origin itself has no bearing.

Check the model against a map at the same orientation. If compressing the distant skyline, shorten radial distance smoothly while keeping each bearing. Adjust intervening terrain, roads and occlusion too. Retain any genuinely open view across water or countryside. Save a direction guide keyed to the panorama times.

## Adapt the Berlin timings

The tables below describe the original 94 s and 30 s Berlin edits. Choose a landscape duration of 80–100 s (default 90) and a portrait duration of 20–40 s (default 30). For each cut, map the reference times through its own `cue` function. Use the wide mapping for the last column of the portrait table.

```js
const {cutPlan} = require('./scripts/flight.cjs');
const wide = cutPlan('wide', 86);
const portrait = cutPlan('vertical', 35);
const panorama = [wide.cue(74), wide.seconds];
const climb = portrait.cue(13);
const lightsAtClimb = wide.cue(51);
```

Retune the holds and transitions after previewing. Keep the last camera key at the chosen endpoint. Use the same revised cues for music, chapters and preview checks.

## Landscape shot plan

| Seconds | Berlin example | What to reproduce |
| --- | --- | --- |
| 0–17 | Spree and Oberbaumbrücke | Begin near the surface. Use a foreground crossing, moving vehicle or architectural opening to show scale. Fly through a clear gap or rise over it. |
| 17–34.5 | Berliner Dom | Glide in a shallow arc around the second landmark. Show enough side elevation for the viewer to understand its volume. |
| 34.5–49 | Rotes Rathaus | Track along the third façade in warmer light. Let the destination grow behind it. |
| 49–74 | Fernsehturm | Dip toward the base, tilt upward, spiral past the observation deck and clear the antenna. For a hill, follow the slope and crest the ridge. |
| 74–94 | Moonlit Berlin | Hold the viewpoint above the summit. Lead the eye around the skyline with the river, streets and lit landmarks. Ease into the final bearing. |

Use time-aware cubic interpolation for position, field of view, pitch, unwrapped yaw and modest bank. Keep velocity through intermediate keys. Test between keys for overshoot. Slow the camera around identifying details and carry speed through connectors. Keep the near plane clear of the foreground.

For a clockwise heading `h` measured from north, Three.js camera rotation in radians can use `camera.rotation.set(pitch, -h, roll, 'YXZ')`. Store a continuous heading from `h0` to `h0 + 2π`. Interpolating two identical endpoint orientations can cancel the turn. Sample at 0.1 s intervals including the mathematical endpoint at the chosen duration. Check that the signed change totals 360°, the motion stays in one direction, and the same skyline sector returns without a jump. Export frames on the half-open interval [0, duration).

## Portrait shot plan

Recompose with its own camera distance, aim, tilt and vertical field of view. Match the direction of motion across edits. Give the main silhouette margin at the top and sides. Try this mapping if the long film drives the sun and city lights.

| Portrait seconds | Action | Approximate long-film lighting time |
| --- | --- | --- |
| 0–4 | Low approach | 0.5–6.5 |
| 4–9 | Close arc around the second sight | 23–31 |
| 9–13 | Warm third sight | 41–49 |
| 13–17 | Start the unbroken climb as twilight falls | 51–64 |
| 17–26 | Pass the crown and tip the camera outward | 64–78 |
| 26–30 | Ease across a recognizable night view | 78–93 |

Interpolate these lighting times independently of camera angles and moving objects. In Berlin the last few seconds showed only part of the full turn. A 14-second edit felt rushed. Keep the longer holds even when the score accelerates.

## One beat

Berlin originally moved from classical piano and strings to synth-pop to hardcore techno. The portrait arrangement kept a kick, offbeat hats and a recurring clap while synths replaced the pop lead. Carry that continuity into the landscape film too. Choose instruments and groove from the new city. Keep a single meter and anchor pattern through the arrangement, including quiet passages.

Build a single list of beat positions per film. Schedule all layers from the same clock. A constant tempo works. To accelerate, set tempo knots with flat sections around a smooth ramp. This example defaults to Berlin’s original short timing. Pass the selected portrait duration as the second argument to `cutPlan` for other lengths.

```js
const {beatClock, cutPlan} = require('./scripts/flight.cjs');
const short = cutPlan('vertical');
const clock = beatClock([[0,120], [short.cue(13),120], [short.cue(17),180], [short.seconds,180]]);
const pulse = [];
for (let b = 0; b < clock.total; b++) {
  pulse.push({beat:b, start:clock.time(b), accent:b % 4 === 0});
}
```

Beat numbers start at zero. At 30 s, the first 13 seconds contain 26 beats, the ramp adds 10 and the last section adds 39. Beat 36 lands at 17 s, and beat 75 is the end boundary. For other durations, use `clock.total` and `clock.beat(t)` to find beat counts at the end and at transitions. Compute note lengths as `clock.time(Math.min(b + length, clock.total)) - clock.time(b)`. Avoid restarting a loop at a cut. Fade departing layers and introduce the new timbre on subdivisions of that same beat. Keep releases within the final mix.

For a long-film example, try `[[0,96],[30,96],[34,120],[62,120],[66,144],[94,144]].map(([t,bpm]) => [wide.cue(t),bpm])` with the wide plan above. Adapt the tempi to the music. Check the actual rendered percussion against the clock at section changes. Listen across each transition with the picture running.
