const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const timing = require('../src/timing-core.js');
const config = timing.settings({ fps: 24, duration: 24, travel: 520, stagger: 4 });

test('all curves hold their endpoints before and after the movement', () => {
  for (const { id } of timing.presets) {
    assert.ok(Math.abs(timing.progress(id, -1)) < 1e-12);
    assert.ok(Math.abs(timing.progress(id, 2) - 1) < 1e-12);
    for (let i = 0; i <= 1000; i++) assert.ok(Number.isFinite(timing.progress(id, i / 1000)));
  }
});
test('motion intentions are distinct and bounded', () => {
  assert.equal(timing.progress('smooth', 0.5), 0.5);
  assert.ok(timing.progress('accelerate', 0.5) < 0.5);
  assert.ok(timing.progress('decelerate', 0.5) > 0.5);
  assert.ok(timing.progress('anticipate', 0.2) < 0);
  assert.ok(timing.progress('overshoot', 0.8) > 1);
  for (const { id } of timing.presets) {
    for (let i = 0; i <= 1000; i++) {
      const p = timing.progress(id, i / 1000);
      assert.ok(p >= -0.101 && p <= 1.101);
      assert.ok(400 + 640 * p > 320 && 400 + 640 * p < 1120);
    }
  }
});
test('generated AE expressions agree with browser math, including live slider clamps', () => {
  for (const sliders of [[24, 520, 4], [0, 5000, 99], [500, 0, -1]]) {
    const [duration, travel, stagger] = sliders;
    const effective = { duration: Math.round(timing.clamp(duration, 6, 120)), travel: timing.clamp(travel, 160, 640), stagger: Math.round(timing.clamp(stagger, 0, 12)) };
    timing.presets.forEach(({ id }, row) => {
      for (const frame of [0, 18, 24, 31, 55, 180, 287]) {
        const context = { time: frame / config.fps, thisComp: {
          frameDuration: 1 / config.fps,
          layer: () => ({ effect: name => () => ({ 'Duration (frames)': duration, 'Travel (px)': travel, 'Stagger (frames)': stagger })[name] })
        } };
        const actual = vm.runInNewContext(timing.expression(id, row, 205 + 76 * row), context);
        assert.ok(Math.abs(actual[0] - (400 + effective.travel * timing.sample(id, frame, row, effective))) < 1e-9);
        assert.equal(actual[1], 205 + 76 * row);
      }
    });
  }
});
test('validation rejects partial input, non-numbers, fractions, and unsupported rates', () => {
  const base = { fps: 24, duration: 24, travel: 520, stagger: 0 };
  for (const [key, value] of [['fps', 29], ['duration', '24oops'], ['duration', ''], ['duration', 0], ['travel', 641], ['stagger', 1.5], ['stagger', -1], ['travel', NaN]]) {
    assert.throws(() => timing.settings({ ...base, [key]: value }));
  }
  assert.throws(() => timing.progress('missing', 0.5));
});
test('every supported configuration finishes before the 12-second composition ends', () => {
  for (const fps of [24, 25, 30, 60]) {
    const extreme = timing.settings({ fps, duration: 120, travel: 640, stagger: 12 });
    assert.ok(timing.endFrame(extreme) / fps < 12);
    assert.equal(timing.sample('linear', 18 + 5 * config.stagger, 5, config), 0);
  }
});
test('distributable and browser core are reproducible from source', () => {
  assert.equal(fs.readFileSync(require.resolve('../docs/timing-core.js'), 'utf8'), fs.readFileSync(require.resolve('../src/timing-core.js'), 'utf8'));
  const built = fs.readFileSync(require.resolve('../dist/MotionTimingLab.jsx'), 'utf8');
  const expected = fs.readFileSync(require.resolve('../src/panel.jsx'), 'utf8').replace('// @CORE@', fs.readFileSync(require.resolve('../src/timing-core.js'), 'utf8'));
  assert.equal(built, expected);
  new vm.Script(built);
});
