const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const root = path.join(__dirname, '../skills/city-flythrough');

for (const [cut, seconds, rate] of [['wide', 80, 44100], ['vertical', 20.25, 48000]]) {
  test(cut + ' starter writes a frame-aligned stereo cue without replacing previous work', t => {
    const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'flight-'));
    t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
    fs.cpSync(path.join(root, 'assets/starter'), cwd, { recursive: true });
    fs.cpSync(path.join(root, 'scripts'), path.join(cwd, 'scripts'), { recursive: true });
    const run = () => execFileSync(process.execPath, ['score.cjs', cut, seconds], { cwd, stdio: 'pipe' });
    run();
    const wav = path.join(cwd, cut + '.wav');
    const data = fs.readFileSync(wav);
    assert.equal(data.toString('ascii', 0, 4), 'RIFF');
    assert.equal(data.readUInt16LE(22), 2);
    assert.equal(data.readUInt32LE(24), rate);
    assert.equal(data.readUInt32LE(40), seconds * rate * 4);
    assert.equal(data.length, 44 + seconds * rate * 4);
    const { events } = JSON.parse(fs.readFileSync(path.join(cwd, cut + '.json')));
    assert.equal(events[0].start, 0);
    for (const note of events) {
      assert.ok(note.start + note.seconds <= seconds);
      const offset = 44 + 4 * Math.round((note.start + 0.02) * rate);
      const left = data.readInt16LE(offset), right = data.readInt16LE(offset + 2);
      assert.ok(left && right && left !== right);
    }
    assert.throws(run, /fresh output directory/);
    assert.deepEqual(fs.readFileSync(wav), data);
  });
}
