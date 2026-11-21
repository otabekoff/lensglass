---
layout: home
hero:
  name: lensglass
  text: Liquid glass for the web
  tagline: Real refraction, adaptive light and dark, and liquid motion. WebGPU when it's there, CSS when it isn't.
  image:
    src: /favicon.svg
    alt: lensglass
  actions:
    - theme: brand
      text: Get started
      link: /guide/getting-started
    - theme: alt
      text: See the demos
      link: /demos
    - theme: alt
      text: GitHub
      link: https://github.com/otabekoff/lensglass
features:
  - icon: 🔍
    title: Lensing, not just blur
    details: The rim bends the content behind it the way a convex lens does, with a little colour fringing. The centre stays clear.
  - icon: 🌗
    title: Adapts to what is behind it
    details: Glass and glyphs flip between light and dark with hysteresis, so they never flicker. Large panels change slowly, small controls quickly.
  - icon: 💧
    title: Liquid motion
    details: Shapes merge like drops and morph with your layout. Presses bounce and light up from the touch point.
  - icon: ⚡
    title: Two routes, one API
    details: A WebGPU renderer for images, video and canvas backdrops, and a CSS/SVG route for glass over any live page. It falls back automatically.
  - icon: ♿
    title: Accessible by default
    details: Respects reduced transparency, reduced motion and increased contrast. Your controls stay real, focusable DOM.
  - icon: 📦
    title: Small and dependency-free
    details: About 16 kB gzipped. Use it as ES modules, CommonJS or a script tag, with TypeScript types included.
---

## Try it

<GlassPlayground />

<p class="lg-demo-note">Lensing in the CSS route needs a Chromium-based browser; Safari and Firefox get a frosted fallback with the same highlights. The WebGPU route works wherever WebGPU does.</p>

```sh
npm install @mohirlab/lensglass
```

```js
import { applyGlass } from '@mohirlab/lensglass';

applyGlass(document.querySelector('.toolbar'));
```
