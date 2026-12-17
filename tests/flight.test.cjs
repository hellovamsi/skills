const test = require('node:test');
const assert = require('node:assert/strict');
const {beatClock, project, cutPlan} = require('../skills/city-flythrough/scripts/flight.cjs');

test('Berlin short edit keeps one continuous beat through the tempo ramp', () => {
  const clock = beatClock([[0,120],[13,120],[17,180],[30,180]]);
  assert.deepEqual([0,13,17,30].map(clock.beat), [0,26,36,75]);
  assert.equal(clock.total, 75);
  for (let b = 0; b < clock.total; b += 0.25) {
    const t = clock.time(b);
    assert.ok(Math.abs(clock.beat(t) - b) < 1e-8);
    assert.ok(clock.time(b + 0.25) > t);
  }
  assert.throws(() => clock.time(76), RangeError);
});

test('long edit supports a steady pulse or multiple changes', () => {
  assert.equal(beatClock([[0,96],[94,96]]).total, 150.4);
  const c = beatClock([[0,96],[30,96],[34,120],[62,120],[66,144],[94,144]]);
  assert.ok(Math.abs(c.total - 187.2) < 1e-8);
  assert.throws(() => beatClock([[0,120],[0,90]]));
});

test('local bearings start at north and face clockwise even across the date line', () => {
  const origin = [0,0];
  const points = [[0.01,0],[0,0.01],[-0.01,0],[0,-0.01]];
  assert.deepEqual(points.map(p => project(origin,p).bearing), [0,90,180,270]);
  assert.equal(project(origin,origin).bearing, null);
  const east = project([0,179.99],[0,-179.99],0.5);
  assert.equal(east.bearing,90);
  assert.ok(Math.abs(east.x - 1112) < 1);
  assert.throws(() => project(origin,[91,0]));
});

for (const [cut,target,fps,reference] of [['wide',90,30,94], ['vertical',30,60,30]]) {
  test(cut + ' accepts both limits and rejects durations outside ±10 seconds', () => {
    assert.equal(cutPlan(cut).seconds, target);
    for (const delta of [-10, -3.5, 0, 4, 10]) {
      const plan = cutPlan(cut, target+delta);
      assert.equal(plan.frames, (target+delta)*fps);
      assert.equal(plan.cue(reference), target+delta);
      assert.equal(plan.previews[0], 0);
      assert.equal(plan.previews.at(-1), (plan.frames-1)/fps);
      assert.ok(plan.previews.every((t,i,a) => !i || t > a[i-1]));
      assert.equal(plan.frames * (plan.rate/fps), plan.seconds * plan.rate);
    }
    for (const d of [target-10-1/fps,target+10+1/fps,NaN,Infinity])
      assert.throws(() => cutPlan(cut,d), RangeError);
  });
}

test('music and camera cues follow each independent runtime', () => {
  const wide = cutPlan('wide',86);
  assert.ok(Math.abs(wide.cue(74) - 74*86/94) <= 1/60);
  assert.equal(cutPlan('wide',94).cue(74),74);
  for (const length of [20, 32.5, 35, 40]) {
    const plan = cutPlan('vertical',length);
    const climb = plan.cue(13);
    const c = beatClock([[0,120],[climb,120],[plan.cue(17),180],[plan.seconds,180]]);
    assert.equal(c.time(c.total),length);
    assert.ok(Math.abs(c.time(c.beat(climb))-climb)<1e-8);
    assert.ok(plan.previews.includes(climb));
    assert.ok(plan.previews.includes((Math.round(climb*60)-1)/60));
  }
});
