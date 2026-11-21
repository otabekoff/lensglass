// Smoke test: every module parses and the public API is exported.
// The browser-only parts (WebGPU, DOM) are only touched inside functions, so importing in Node is safe.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const lib = await import('../src/index.js');

test('public API is exported', () => {
  for (const name of ['GlassLayer', 'GlassRenderer', 'CssGlass', 'CssGlassLayer', 'ToneTracker', 'Spring']) {
    assert.equal(typeof lib[name], 'function', name);
  }
  for (const name of ['applyGlass', 'autoGlass', 'followPointerLight', 'sampleDomLuminance', 'injectStyles',
    'resolveParams', 'bakeDisplacement', 'lensOffset', 'profile', 'sdRoundBox', 'sizeFactor']) {
    assert.equal(typeof lib[name], 'function', name);
  }
  assert.equal(typeof lib.MAX_SHAPES, 'number');
  assert.equal(typeof lib.STYLES, 'string');
  assert.equal(lib.supportsSvgBackdrop, false, 'no browser in Node');
  assert.equal(lib.GlassRenderer.supported, false, 'no WebGPU in Node');
});

test('package.json version matches VERSION', () => {
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  assert.equal(lib.VERSION, pkg.version);
});

test('package.json export targets exist', async () => {
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  // source entries load in Node without a DOM (dist/ is checked by scripts/check-dist.mjs after a build)
  for (const [key, target] of Object.entries(pkg.exports)) {
    const file = typeof target === 'string' ? target : target.default;
    if (!file.startsWith('./src/')) continue;
    await assert.doesNotReject(import(new URL(`../${file}`, import.meta.url)), key);
    if (typeof target === 'object') assert.equal(target.types, './index.d.ts', `${key} has types`);
  }
});

test('every DEFAULTS key is typed in index.d.ts', () => {
  const dts = readFileSync(new URL('../index.d.ts', import.meta.url), 'utf8');
  const block = dts.slice(dts.indexOf('interface GlassParams'), dts.indexOf('}', dts.indexOf('interface GlassParams')));
  for (const k of Object.keys(lib.DEFAULTS)) assert.match(block, new RegExp(`\\b${k}\\??:`), k);
});
