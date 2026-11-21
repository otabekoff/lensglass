# Browser support & performance

| Browser | CSS route | WebGPU route |
|---|---|---|
| Chrome / Edge / Opera / Brave (desktop & Android) | Full: SVG lensing and dispersion | Chrome 113+ |
| Safari 18+ (macOS, iOS) | Frosted fallback (no `backdrop-filter: url()`) | Safari 26+ |
| Firefox | Frosted fallback | Firefox 141+ on Windows; elsewhere falls back to CSS |

`GlassLayer.create()` checks for WebGPU and falls back to the CSS route on its own. Pass
`fallback: 'none'` to get an error instead.

## Performance

- **WebGPU:** one full-screen pass plus a quarter-resolution blur. That is about 2.5 ms per
  frame at 1536×1152 with six shapes on a mid-range GPU. The loop pauses while the
  container is off screen, and the device pixel ratio is capped at 2 (`maxDpr`).
- **Static backdrops** (an image, or a canvas with `animated: false`) are uploaded once, not
  every frame.
- **CSS:** each element costs one `backdrop-filter`. Displacement maps are baked once per
  size and parameter set, then cached (64 entries). A large element (about 400×800) takes
  around 10–30 ms to bake, so avoid animating the size of large CSS glass continuously.
- **Tone sampling** uses `elementsFromPoint` at five points per element. It runs only on
  scroll, on resize, and every 400 ms while automatic-tone glass exists.

## Bundle size

| File | Size | gzip |
|---|---|---|
| `dist/lensglass.min.js` (ESM) | 45 kB | 16 kB |
| `dist/lensglass.iife.min.js` (script tag) | 46 kB | 16 kB |

The package is marked `sideEffects: false`, and `src/` is published unbundled, so bundlers
can drop what you don't import. For example, the WebGPU renderer goes away if you only use
`applyGlass`.
