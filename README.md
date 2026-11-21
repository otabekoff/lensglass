# lensglass

**Apple-style Liquid Glass for the web.** Real refraction that bends what is behind it,
adaptive light and dark, specular highlights and liquid motion. It uses WebGPU where
available and a CSS/SVG route for glass over any live page.

```sh
npm install @mohirlab/lensglass
```

📖 **Docs, live playground and demos:** https://otabekoff.github.io/lensglass/

> "Liquid Glass" is Apple's name for its material. This project is independent and not
> affiliated with Apple.

## Quick start

### Glass over your page (CSS route)

```html
<nav class="toolbar" data-glass>…</nav>
<button class="fab" data-glass="clear">+</button>

<script type="module">
  import { autoGlass, followPointerLight } from '@mohirlab/lensglass';
  autoGlass();          // every [data-glass]
  followPointerLight(); // optional: highlights follow the pointer
</script>
```

Or per element:

```js
import { applyGlass } from '@mohirlab/lensglass';
const glass = applyGlass(el, { preset: 'regular', tone: 'auto' });
glass.update({ preset: 'clear' });
glass.destroy();
```

### Glass over an image, video or canvas (WebGPU route)

```js
import { GlassLayer } from '@mohirlab/lensglass';

const layer = await GlassLayer.create({
  container: document.querySelector('.hero'),
  backdrop: '/hero.jpg',            // or <img>, <video>, <canvas>, (ctx, w, h, t) => {}
});
layer.bind(document.querySelector('.tabbar'));
```

Without WebGPU, `create()` returns a CSS-route layer with the same API.

### Without a bundler

```html
<script src="https://unpkg.com/@mohirlab/lensglass/dist/lensglass.iife.min.js"></script>
<script>LensGlass.autoGlass();</script>
```

## Which route?

| | CSS route: `applyGlass` | WebGPU route: `GlassLayer` |
|---|---|---|
| Behind the glass | Anything on the page | An image, video, canvas or draw function |
| Lensing and dispersion | Chromium (SVG displacement map); frosted elsewhere | Everywhere WebGPU runs |
| Shapes merge like liquid | — | ✅ |
| Adaptive light/dark | From DOM colours | From backdrop pixels |
| Stacking | Above any DOM | Behind the DOM in its container |

## Features

- **Lensing:** a convex squircle bezel and Snell refraction wrap the surroundings into the
  rim, with chromatic dispersion; the centre stays clear.
- **Adaptive tone:** the glass and its glyphs flip between light and dark with hysteresis.
  The first frame is already right, and `--lg-fg` and `data-lg-tone` are there for styling.
- **Motion:** press bounce and glow, hover highlight, morphing that follows CSS size
  transitions, liquid merging, and lensing-based materialize/dematerialize.
- **Presets:** `regular`, `clear`, `thick`, `physical`, plus 25 parameters.
- **Accessibility:** follows reduced transparency, reduced motion and increased contrast.
- **Packaging:** about 16 kB gzipped and dependency-free. ESM, CJS and a script tag, with
  TypeScript types and SSR-safe imports.

## Development

```sh
npm install          # also builds dist/
npm start            # demos, lab and examples on http://localhost:5173
npm run docs:dev     # documentation site
npm run check        # type-check, tests, build, bundle checks
```

See [CONTRIBUTING.md](CONTRIBUTING.md) and [CHANGELOG.md](CHANGELOG.md).

## License

MIT © Mohirlab
