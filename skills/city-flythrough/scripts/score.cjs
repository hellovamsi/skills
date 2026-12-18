// One pulse and a four-note motif for checking the audio and camera timeline.
const fs = require('node:fs');
const { cutPlan, beatClock } = require('./flight.cjs');

function demo(plan) {
  const tempo = [[0, 96], [plan.seconds, 96]];
  const clock = beatClock(tempo);
  const events = [];
  for (let beat = 0; beat < clock.total; beat++) {
    const start = clock.time(beat);
    events.push({
      start, seconds: Math.min(0.58, plan.seconds - start),
      hz: [220, 329.63, 440, 293.66][beat % 4],
      gain: beat % 4 === 0 ? 0.42 : 0.3, pan: beat % 2 ? 0.3 : -0.3
    });
  }
  return { tempo, events };
}

// Only numeric arrangement data reaches the trusted synthesizer.
function score(plan, cut) {
  const name = cut + '-notes.json';
  if (!fs.lstatSync(name,{throwIfNoEntry:false})) {
    if (process.argv[4] !== '--demo') throw Error('Supply ' + name + ' or select --demo');
    return demo(plan);
  }
  const {read} = require('./permissions.cjs');
  const fail = () => { throw Error('Invalid note data'); };
  let input;
  try { input = JSON.parse(read(name,1024**2)); } catch { fail(); }
  if (!input || !Array.isArray(input.tempo) || !Array.isArray(input.events) ||
      input.tempo.length > 64 || input.events.length < 1 || input.events.length > 12000 ||
      Object.keys(input).length !== 2) fail();
  const clock = beatClock(input.tempo);
  if (clock.duration !== plan.seconds || input.tempo.some(([,bpm]) => bpm < 40 || bpm > 240)) fail();
  let length = 0;
  const events = input.events.map(n => {
    if (!n || Object.keys(n).length !== 5) fail();
    const {start,seconds,hz,gain,pan} = n;
    if (![start,seconds,hz,gain,pan].every(Number.isFinite) || start < 0 ||
        seconds <= 0 || start + seconds > plan.seconds + 1e-8 ||
        hz < 20 || hz > 20000 || gain < 0 || gain > 1 || Math.abs(pan)>1) fail();
    length += seconds;
    if (length > 32*plan.seconds) fail();
    return {start,seconds,hz,gain,pan};
  });
  return {tempo:input.tempo,events};
}

function synthesize(plan, music) {
  const samples = plan.frames * (plan.rate / plan.fps);
  const data = Buffer.alloc(44 + samples * 4);
  data.write('RIFF');
  data.writeUInt32LE(data.length - 8, 4);
  data.write('WAVEfmt ', 8);
  data.writeUInt32LE(16, 16);
  data.writeUInt16LE(1, 20); // PCM
  data.writeUInt16LE(2, 22);
  data.writeUInt32LE(plan.rate, 24);
  data.writeUInt32LE(plan.rate * 4, 28);
  data.writeUInt16LE(4, 32);
  data.writeUInt16LE(16, 34);
  data.write('data', 36);
  data.writeUInt32LE(samples * 4, 40);
  const mix = new Float32Array(samples*2);
  for (const note of music.events) {
    const first = Math.round(note.start * plan.rate);
    const count = Math.min(samples - first, Math.round(note.seconds * plan.rate));
    for (let i = 0; i < count; i++) {
      const t = i / plan.rate;
      const envelope = Math.min(1, t * 120, (count - i) / plan.rate * 40) * Math.exp(-5 * t);
      const value = 32767 * note.gain * envelope * Math.sin(2 * Math.PI * note.hz * t);
      const offset = 2 * (first + i);
      mix[offset] += value * (1 - note.pan);
      mix[offset+1] += value * (1 + note.pan);
    }
  }
  let peak = 30000;
  for (const sample of mix) peak = Math.max(peak,Math.abs(sample));
  for (let i=0; i<mix.length; i++) data.writeInt16LE(Math.round(mix[i]*30000/peak),44+i*2);
  return data;
}

if (require.main === module) {
  require('./permissions.cjs').gate('score');
  const [cut, seconds] = process.argv.slice(2);
  const plan = cutPlan(cut, seconds === undefined ? undefined : Number(seconds));
  const music = score(plan,cut);
  const wav = synthesize(plan, music);
  const json = cut + '.json';
  if (fs.existsSync(cut + '.wav') || fs.existsSync(json)) throw Error('Choose a fresh output directory');
  fs.writeFileSync(json, JSON.stringify(music, null, 2), { flag: 'wx' });
  fs.writeFileSync(cut + '.wav', wav, { flag: 'wx' });
}
module.exports = { score, synthesize };
