# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses
[Semantic Versioning](https://semver.org/).

## [0.1.0] — 2026-11-21

First public release as `@mohirlab/lensglass`.

### Added
- **CSS route**: `applyGlass`, `autoGlass`, `CssGlass` and `followPointerLight`. Glass over
  live DOM with `backdrop-filter`. Chromium adds real lensing and dispersion through a baked
  SVG displacement map.
- **WebGPU route**: `GlassLayer`, with per-pixel lensing, dispersion, frost, adaptive veil,
  specular rim and shadow, smooth-union merging, morphing that follows the DOM,
  press/hover glow and materialize/dematerialize. Up to 32 shapes per layer.
- `GlassLayer.create()` falls back to `CssGlassLayer` (same API) without WebGPU.
- Low-level `GlassRenderer`, a shared parameter set with presets (`regular`, `clear`,
  `thick`, `physical`, `reducedTransparency`), and the math helpers.
- Adaptive light/dark tone with hysteresis for both routes.
- Accessibility: reduced transparency, reduced motion, increased contrast.
- Builds: ESM (`src/`, tree-shakeable), a single-file ESM bundle, CommonJS, and an IIFE
  global `LensGlass` for `<script>` tags. TypeScript types for every entry point.
- VitePress documentation, six interactive demos and a parameter lab.

### Fixed (before the first release)
- **Glyph colour:** it lost to page resets like `button { color: inherit }`, which left dark
  icons on dark glass.
- **First frame:** glass flashed light on dark pages before the first tone reading.
- **Resizing:** CSS-route glass blinked for a frame while its SVG filter was rebuilt.
- **Presets:** `update({ preset })` kept the previous resolved values.
- **Tone updates:** tone ignored theme changes that came without a scroll or resize.
- **Colour parsing:** DOM tone sampling ignored `oklch()`, `lab()` and `color()`
  backgrounds, and used the OS colour scheme instead of the page's.
- **Import side effects:** importing the CSS route installed global listeners and a timer.
  They now run only while automatic-tone glass exists.
- **Fallback backdrops:** the CSS fallback crashed on `ImageBitmap` backdrops and never
  adapted its tone when it couldn't read the backdrop pixels.
- **Fallback hiding:** `hidden` / `hide()` in the CSS fallback hid the whole element,
  content included.
- **WebGPU recovery and backdrops:** losing the device stopped the GPU layer for good, and
  every `destroy()` logged a false "device lost". One cross-origin backdrop broke every
  later one.
- **User styles:** the GPU layer overwrote a user's inline `scale` and never restored the
  container's inline styles.
- **Leaks and `update()`:** a media-query listener leaked, and `BoundGlass.update()` ignored
  `radius`, `hidden` and `interactive`.
- **Smaller fixes:** style injection now works per document (iframes), `autoGlass` skips bad
  elements instead of throwing partway, and the first tone time step can no longer be
  negative.
