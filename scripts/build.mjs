// Builds the distributable bundles into dist/.
//   lensglass.js          ESM, readable, with source map
//   lensglass.min.js      ESM, minified
//   lensglass.cjs         CommonJS (require)
//   lensglass.iife.min.js <script> / CDN build, global `LensGlass`
import { build } from 'esbuild';
import { readFileSync, rmSync, mkdirSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)));
const banner = `/*! ${pkg.name} v${pkg.version} | MIT | ${pkg.homepage} */`;
const common = { entryPoints: ['src/index.js'], bundle: true, target: ['es2022'], banner: { js: banner }, legalComments: 'none', logLevel: 'warning' };

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist');
await Promise.all([
  build({ ...common, format: 'esm', outfile: 'dist/lensglass.js', sourcemap: true }),
  build({ ...common, format: 'esm', outfile: 'dist/lensglass.min.js', minify: true, sourcemap: true }),
  build({ ...common, format: 'cjs', outfile: 'dist/lensglass.cjs', platform: 'neutral' }),
  build({ ...common, format: 'iife', globalName: 'LensGlass', outfile: 'dist/lensglass.iife.min.js', minify: true, sourcemap: true }),
]);

for (const f of ['lensglass.js', 'lensglass.min.js', 'lensglass.cjs', 'lensglass.iife.min.js']) {
  const path = `dist/${f}`;
  const kb = statSync(path).size / 1024, gz = gzipSync(readFileSync(path)).length / 1024;
  console.log(`${f.padEnd(24)} ${kb.toFixed(1).padStart(6)} kB   gzip ${gz.toFixed(1).padStart(5)} kB`);
}
