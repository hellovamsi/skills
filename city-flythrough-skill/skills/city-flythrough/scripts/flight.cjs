'use strict';
// Local plane for a city-sized model. Three.js axes: east +X, up +Y, north -Z.
function project(origin, point, scale = 1) {
  for (const p of [origin, point]) {
    if (!Array.isArray(p) || p.length !== 2 || !p.every(Number.isFinite)
        || Math.abs(p[0]) > 90 || Math.abs(p[1]) > 180)
      throw Error('Expected [latitude, longitude] in degrees');
  }
  if (!(scale > 0 && Number.isFinite(scale))) throw Error('Expected a positive scale');
  const rad = Math.PI / 180;
  const meters = 6371000 * rad;
  const dx = (point[1] - origin[1] + 540) % 360 - 180;
  const x = dx * meters * Math.cos(origin[0] * rad) * scale;
  const z = (origin[0] - point[0]) * meters * scale;
  const radius = Math.hypot(x, z);
  return {x, z, radius, bearing: radius ? (Math.atan2(x, -z) / rad + 360) % 360 : null};
}

// [seconds, BPM] knots. Smoothstep interpolates tempo. Integrate it to get
// cumulative beats, then invert for accurate note onsets through any ramp.
function beatClock(knots) {
  if (!Array.isArray(knots) || knots.length < 2 || knots.some((p, i) =>
    !Array.isArray(p) || p.length !== 2 || !p.every(Number.isFinite)
    || p[1] <= 0 || (i ? p[0] <= knots[i-1][0] : p[0] !== 0)))
    throw Error('Use increasing [seconds, positive BPM] pairs starting at zero');
  const duration = knots.at(-1)[0];
  function beat(t) {
    if (!Number.isFinite(t) || t < 0 || t > duration) throw RangeError('Outside score');
    let sum = 0;
    for (let i = 1; i < knots.length; i++) {
      const [a, p] = knots[i-1], [b, q] = knots[i];
      const u = Math.min(1, (t-a)/(b-a));
      sum += (b-a) * (p*u + (q-p)*(u**3 - u**4/2)) / 60;
      if (t <= b) break;
    }
    return sum;
  }
  const total = beat(duration);
  function time(b) {
    if (!Number.isFinite(b) || b < 0 || b > total) throw RangeError('Outside score');
    if (b === 0 || b === total) return b === 0 ? 0 : duration;
    let lo = 0, hi = duration;
    for (let i = 0; i < 48; i++) {
      const mid = (lo + hi) / 2;
      if (beat(mid) < b) lo = mid;
      else hi = mid;
    }
    return (lo + hi) / 2;
  }
  return {beat, time, total, duration};
}

const profiles = {
  wide: {width:1600, height:900, fps:30, target:90, rate:44100,
    shots:[0,7,17,25,32,34.5,43,49,56,64,70,74,76,78,81,84,86.5,89,92,94]},
  vertical: {width:1080, height:1920, fps:60, target:30, rate:48000,
    shots:[0,2,4,6.5,9,11,13,15,17,20,23,25,26,28,30]}
};

// The final reference cue marks the original Berlin duration. Scale each
// shot independently of the other cut and snap it to the output frame grid.
function cutPlan(cut, requested) {
  if (!Object.hasOwn(profiles, cut)) throw Error('Choose wide or vertical');
  const {width,height,fps,target,rate,shots} = profiles[cut];
  const duration = requested === undefined ? target : requested;
  if (!Number.isFinite(duration) || Math.abs(duration-target) > 10)
    throw RangeError(cut + ' must be ' + (target-10) + '–' + (target+10) + ' seconds');
  const frames = Math.round(duration*fps);
  const seconds = frames/fps;
  const cue = t => Math.round(t * frames / shots.at(-1)) / fps;
  const indices = shots.map(t => Math.min(frames-1, Math.round(cue(t)*fps)));
  if (cut === 'vertical') {
    for (const t of [4,9,13]) indices.push(Math.round(cue(t)*fps)-1);
  }
  const previews = indices.sort((a,b) => a-b).map(i => i/fps);
  return {width,height,fps,rate,seconds,frames,cue,previews};
}

module.exports = {project, beatClock, cutPlan};
