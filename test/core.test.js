import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sdRoundBox, profile, sizeFactor, lensOffset, bakeDisplacement, ToneTracker, Spring, luma255 } from '../src/core/math.js';
import { DEFAULTS, PRESETS, resolveParams } from '../src/core/params.js';

const close = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} ≉ ${b}`);

test('sdRoundBox: inside negative, outside positive, edge zero', () => {
  assert.ok(sdRoundBox(0, 0, 50, 20, 10) < 0);
  close(sdRoundBox(0, -20, 50, 20, 10), 0);
  close(sdRoundBox(60, 0, 50, 20, 10), 10);
  close(sdRoundBox(0, 0, 50, 20, 10), -20);
});

test('sdRoundBox: capsule corner is circular for n = 2', () => {
  // capsule 100×40: right end is a circle of radius 20 centred at (30, 0)
  const a = Math.PI / 4;
  close(sdRoundBox(30 + 20 * Math.cos(a), 20 * Math.sin(a), 50, 20, 999, 2), 0, 1e-9);
});

test('sdRoundBox: continuous corners (n > 2) bulge beyond the circular arc', () => {
  const p = [45, 15]; // near the corner of a 100×40 r=10 box
  assert.ok(sdRoundBox(...p, 50, 20, 10, 4) < sdRoundBox(...p, 50, 20, 10, 2));
});

test('profile: 0 at rim, 1 at flat top, monotonic', () => {
  for (const p of [2, 2.2, 4]) {
    close(profile(0, p), 0);
    close(profile(1, p), 1);
    let prev = -1;
    for (let t = 0; t <= 1.0001; t += 0.05) { const h = profile(t, p); assert.ok(h >= prev); prev = h; }
  }
});

test('sizeFactor: 0 for small, 1 for large, scaled', () => {
  close(sizeFactor(10), 0);
  close(sizeFactor(500), 1);
  close(sizeFactor(500, 0.5), 0.5);
});

test('lensOffset: zero outside and at the flat centre', () => {
  assert.deepEqual(lensOffset(5, 1, 0, DEFAULTS), [0, 0]);
  const [x, y] = lensOffset(-500, 1, 0, DEFAULTS);
  assert.ok(Math.abs(x) < 1e-3 && Math.abs(y) < 1e-3, `centre offset ${x},${y}`);
});

test('lensOffset: lensSign -1 samples outward, +1 inward', () => {
  const out = lensOffset(-4, 1, 0, { ...DEFAULTS, lensSign: -1 });
  const inw = lensOffset(-4, 1, 0, { ...DEFAULTS, lensSign: 1 });
  assert.ok(out[0] > 0, 'outward along +x normal');
  assert.ok(inw[0] < 0, 'inward');
  close(out[0], -inw[0]);
  close(out[1], 0);
});

test('lensOffset: refraction scales linearly, 0 disables', () => {
  const a = lensOffset(-6, 0, 1, DEFAULTS)[1];
  const b = lensOffset(-6, 0, 1, { ...DEFAULTS, refraction: 2 })[1];
  close(b, 2 * a);
  close(lensOffset(-6, 0, 1, { ...DEFAULTS, refraction: 0 })[1], 0);
});

test('lensOffset: the rim bends more than the inner bezel', () => {
  const rim = Math.abs(lensOffset(-2, 1, 0, DEFAULTS)[0]);
  const inner = Math.abs(lensOffset(-22, 1, 0, DEFAULTS)[0]);
  assert.ok(rim > inner);
});

test('bakeDisplacement: neutral centre, symmetric edges, correct scale', () => {
  const m = bakeDisplacement(200, 120, 30, DEFAULTS); // taller than 2× bezel → flat centre
  assert.equal(m.width, 200); assert.equal(m.height, 120);
  assert.equal(m.data.length, 200 * 120 * 4);
  const px = (x, y) => { const k = (y * m.width + x) * 4; return [m.data[k], m.data[k + 1]]; };
  const [cr, cg] = px(100, 60);
  assert.ok(Math.abs(cr - 128) <= 1 && Math.abs(cg - 128) <= 1, 'centre is neutral');
  const [lr] = px(2, 60), [rr] = px(197, 60);
  assert.ok(lr < 128 && rr > 128, 'outward on both sides');
  assert.ok(Math.abs((lr - 128) + (rr - 128)) <= 2, 'mirror symmetric');
  assert.ok(m.scale > 0 && Math.abs(m.scale - m.maxOffset * 2 * 255 / 254) < 1e-9);
});

test('ToneTracker: hysteresis avoids flicker around mid-grey', () => {
  const t = new ToneTracker();
  t.update(0.5, 1); assert.equal(t.target, 0, 'mid grey keeps light');
  t.update(0.3, 1); assert.equal(t.target, 1, 'dark content → dark glass');
  t.update(0.5, 1); assert.equal(t.target, 1, 'mid grey keeps dark');
  t.update(0.8, 1); assert.equal(t.target, 0);
});

test('ToneTracker: large glass needs more contrast to flip', () => {
  const small = new ToneTracker(), large = new ToneTracker({ large: true });
  small.update(0.9, 1); large.update(0.9, 1);          // both start light
  small.update(0.4, 1); large.update(0.4, 1);
  assert.equal(small.target, 1); assert.equal(large.target, 0);
});

test('ToneTracker: first reading sets the tone instantly (no light flash on dark pages)', () => {
  const t = new ToneTracker();
  assert.equal(t.update(0.05, 0.001), 1, 'dark immediately, even with a tiny dt');
  const u = new ToneTracker();
  assert.equal(u.update(0.95, 0.001), 0);
});

test('Spring converges to its target', () => {
  const s = new Spring(0, 260, 22); s.t = 10;
  for (let i = 0; i < 200; i++) s.step(1 / 60);
  close(s.x, 10, 1e-3); assert.ok(s.settled);
});

test('Spring stays stable with a large time step', () => {
  const s = new Spring(0, 420, 16); s.t = 1;
  s.step(0.5);
  assert.ok(Number.isFinite(s.x) && Math.abs(s.x) < 3);
});

test('luma255', () => { close(luma255(255, 255, 255), 1); close(luma255(0, 0, 0), 0); });

test('resolveParams merges defaults, preset and overrides', () => {
  const p = resolveParams('clear', { bezel: 40 });
  assert.equal(p.variant, PRESETS.clear.variant);
  assert.equal(p.bezel, 40);
  assert.equal(p.ior, DEFAULTS.ior);
  assert.equal(resolveParams({ ior: 2 }).ior, 2);
  assert.throws(() => resolveParams('nope'), /Unknown glass preset/);
});
