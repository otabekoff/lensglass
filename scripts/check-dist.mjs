// Sanity checks on the built bundles before publishing: every entry loads and exposes the API.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)));
const must = ['GlassLayer', 'GlassRenderer', 'CssGlassLayer', 'applyGlass', 'autoGlass', 'resolveParams', 'DEFAULTS', 'PRESETS', 'VERSION'];
const has = (m, where) => { for (const k of must) assert.ok(k in m, `${where} is missing ${k}`); assert.equal(m.VERSION, pkg.version, `${where} VERSION`); };

has(await import('../src/index.js'), 'src');
has(await import('../dist/lensglass.js'), 'dist ESM');
has(await import('../dist/lensglass.min.js'), 'dist ESM min');
has(createRequire(import.meta.url)('../dist/lensglass.cjs'), 'dist CJS');

// the <script> build defines a global without touching the DOM at load time
const ctx = vm.createContext({ console });
vm.runInContext(readFileSync(new URL('../dist/lensglass.iife.min.js', import.meta.url), 'utf8'), ctx);
has(ctx.LensGlass, 'dist IIFE (global LensGlass)');

console.log(`dist OK: ${pkg.name}@${pkg.version}`);
