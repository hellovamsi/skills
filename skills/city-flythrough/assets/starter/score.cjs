// One pulse and a four-note motif for checking the audio and camera timeline.
const fs = require('node:fs');
const { cutPlan, beatClock } = require('./scripts/flight.cjs');

function score(plan) {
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
  for (const note of music.events) {
    const first = Math.round(note.start * plan.rate);
    const count = Math.min(samples - first, Math.round(note.seconds * plan.rate));
    for (let i = 0; i < count; i++) {
      const t = i / plan.rate;
      const envelope = Math.min(1, t * 120, (count - i) / plan.rate * 40) * Math.exp(-5 * t);
      const value = 32767 * note.gain * envelope * Math.sin(2 * Math.PI * note.hz * t);
      const offset = 44 + 4 * (first + i);
      data.writeInt16LE(Math.round(value * (1 - note.pan)), offset);
      data.writeInt16LE(Math.round(value * (1 + note.pan)), offset + 2);
    }
  }
  return data;
}

if (require.main === module) {
  const [cut, seconds] = process.argv.slice(2);
  const plan = cutPlan(cut, seconds === undefined ? undefined : Number(seconds));
  const music = score(plan);
  const wav = synthesize(plan, music);
  const json = cut + '.json';
  if (fs.existsSync(cut + '.wav') || fs.existsSync(json)) throw Error('Choose a fresh output directory');
  fs.writeFileSync(json, JSON.stringify(music, null, 2), { flag: 'wx' });
  fs.writeFileSync(cut + '.wav', wav, { flag: 'wx' });
}
module.exports = { score, synthesize };
