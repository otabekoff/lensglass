# API overview

```js
import {
  // CSS route: glass over live DOM
  applyGlass, autoGlass, CssGlass, followPointerLight, sampleDomLuminance, supportsSvgBackdrop,
  // WebGPU route
  GlassLayer, CssGlassLayer, GlassRenderer, MAX_SHAPES,
  // parameters
  DEFAULTS, PRESETS, resolveParams,
  // math and helpers
  bakeDisplacement, lensOffset, profile, sdRoundBox, sizeFactor, ToneTracker, Spring,
  injectStyles, STYLES, VERSION,
} from '@mohirlab/lensglass';
```

| Export | Page |
|---|---|
| `applyGlass`, `autoGlass`, `CssGlass`, `followPointerLight` | [applyGlass / CssGlass](./css-glass) |
| `GlassLayer`, `CssGlassLayer` | [GlassLayer](./glass-layer) |
| `GlassRenderer`, `MAX_SHAPES` | [GlassRenderer](./renderer) |
| `DEFAULTS`, `PRESETS`, `resolveParams` | [Parameters](./parameters) |
| Math, tone and spring helpers, styles | [Utilities](./utilities) |

## Entry points

| Import | What you get |
|---|---|
| `@mohirlab/lensglass` | Everything, as ES modules from `src/` (tree-shakeable) |
| `@mohirlab/lensglass/css` | CSS route only |
| `@mohirlab/lensglass/gpu` | `GlassLayer` only |
| `@mohirlab/lensglass/renderer` | Low-level `GlassRenderer` |
| `@mohirlab/lensglass/core`, `/params` | Math and parameters (no DOM) |
| `@mohirlab/lensglass/bundle` | Single minified ESM file |
| `require('@mohirlab/lensglass')` | CommonJS build |
| `dist/lensglass.iife.min.js` | `<script>` build, global `LensGlass` |

TypeScript types ship in `index.d.ts` and cover every entry point.
