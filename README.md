# lensglass

Apple-style **Liquid Glass** for the web. The glass bends light rather than just blurring it.
Its curved rim wraps the content around it, and the glass adapts between light and dark,
catches specular highlights and merges like liquid.

> *lensglass* is a working name. "Liquid Glass" is Apple's name for its material. This
> project is not affiliated with Apple.

There are two routes, sharing one parameter set and one lens model:

| | **GPU route**: `GlassLayer` | **CSS route**: `applyGlass` |
|---|---|---|
| Backdrop | image, video, canvas or a draw function | the live page (any DOM) |
| Lensing / refraction | ✅ per-pixel (WebGPU) | ✅ Chromium (SVG `feDisplacementMap`), frosted fallback elsewhere |
| Dispersion | ✅ | ✅ Chromium |
| Shapes merge like liquid | ✅ smooth union | — |
| Adaptive light↔dark | ✅ reads the backdrop pixels | ✅ samples DOM background colours |
| Morphing | ✅ follows DOM size, or `shape.morphTo()` | follows DOM size (lens re-baked) |
| Browsers | Chrome/Edge 113+, Safari 26, Firefox 141+ (Windows) | all modern; lensing in Chromium |

`GlassLayer.create()` falls back to the CSS route automatically when WebGPU is missing.

## Quick start

No build step: the package is plain ES modules.

### GPU route: controls over a photo, video or canvas

```html
<div class="hero" id="hero">
  <nav class="tabbar">…</nav>
  <button class="fab">+</button>
</div>

<script type="module">
  import { GlassLayer } from 'lensglass';

  const layer = await GlassLayer.create({
    container: document.getElementById('hero'),
    backdrop: 'https://example.com/photo.jpg',   // or <img>, <video>, <canvas>, (ctx, w, h, t) => {}
    preset: 'regular',                            // 'regular' | 'clear' | 'thick' | 'physical'
    light: 'pointer',                             // 'pointer' | 'auto' | 'device' | radians
  });
  layer.bind(document.querySelector('.tabbar'));
  layer.bind(document.querySelector('.fab'));
</script>
```

* Glass is drawn **under** each bound element at its exact size and `border-radius`. If you
  animate the element's size with CSS, the glass morphs with it.
* Bound elements get `--lg-fg` (`"0 0 0"` or `"255 255 255"`) and `data-lg-tone="light|dark"`,
  so glyphs can follow the adaptive tone: `color: rgb(var(--lg-fg))` is applied by default.
* Pressing a bound element scales it with a bounce and lights it from the touch point.
* Free-standing shapes: `layer.add({ x, y, w, h, radius })` → `shape.morphTo({...})`, `shape.hide()`.
* Image backdrops must be same-origin or served with CORS.

### CSS route: glass over the live page

```html
<nav class="toolbar" data-glass>…</nav>
<button class="fab" data-glass="clear">…</button>

<script type="module">
  import { autoGlass, followPointerLight } from 'lensglass';
  autoGlass();          // every [data-glass]; data-glass-tone="auto|light|dark", data-glass-static
  followPointerLight(); // optional: specular highlight follows the pointer
</script>
```

or per element: `applyGlass(el, { preset: 'regular', tone: 'auto', interactive: true })`.

## Parameters

All lengths are CSS px. `layer.setParams({...})`, `layer.setPreset('clear')`, or `params` in options.

| Group | Parameters |
|---|---|
| Lensing | `refraction`, `bezel`, `thickness`, `depth`, `ior`, `profile`, `lensSign` (−1 wraps content into the rim, +1 physical), `dispersion` |
| Scattering & tone | `frost`, `frostMix`, `saturation`, `brightness`, `veil` |
| Light | `specular`, `rimWidth`, `innerShadow`, `lightAngle` |
| Shadow | `shadow`, `shadowBlur`, `shadowOffset` |
| Shape | `cornerN` (2 = circular, > 2 continuous corners), `merge`, `sizeScaling` |
| Variant | `variant` (0 regular, 1 clear) |

**Demos** (`demos/`): six realistic, fully interactive interfaces built on the library.

| Demo | Route | What to try |
|---|---|---|
| `macos.html` Desktop | WebGPU (widgets) + CSS (dock, Control Center, menus, dialogs) | Dock magnification, Control Center, menu bar (hover between menus), right-click the desktop, Spotlight (⌃Space), Finder / Notes / Calculator / Settings / Photos / Music windows: drag, resize, zoom, tile, full screen, dark mode, wallpapers |
| `article.html` Lumen | CSS over live DOM | Sliding nav pill, search, subscribe, share menu, text settings, listen mode, dark photo essay |
| `music.html` Tempo | CSS over live DOM | Sidebar views and search, back/forward, playback, shuffle/repeat, seek, right-click songs, light/dark |
| `photos.html` iPhone Photos | CSS over live DOM | Select mode, iOS menus, grid density, Collections, bottom search, viewer with share sheet, info, filters, delete, swipe |
| `maps.html` Atlas Maps | WebGPU over a canvas map | Pan/zoom, search and categories, place cards, directions with route, map styles |
| `controls.html` Controls | CSS over live DOM | Switch/slider knobs that become lenses, liquid segmented controls, popup menus, alerts, sheets, toasts |

They share a small glass UI kit, `demos/shared/ui.js` (menus, popovers, dialogs, action sheets, toasts).

**Mixing routes.** GPU glass is drawn on a canvas behind all DOM, so it can only sit at the bottom of the
stack (widgets, map panels). Anything that must float above other DOM, such as app windows, menus or a dock
above full-screen windows, uses the CSS route. The desktop demo does both.

The **lab** (`lab/`) has a slider for each of these, plus 13 test surfaces and debug views.
Use **Copy params** to get a JSON object you can pass straight to `params`.

## Accessibility

* `prefers-reduced-transparency` → frostier, more opaque glass (GPU and CSS).
* `prefers-reduced-motion` → the light stops following the pointer and device.
* `prefers-contrast: more` → CSS glass gets an outline.
* The GPU canvas is `aria-hidden`. Your controls stay real, focusable DOM elements.

## Project layout

```
src/core/      params.js (defaults, presets) · math.js (SDF, lens model, displacement bake, tone, springs)
src/gpu/       renderer.js (WGSL shader) · glass-layer.js (GlassLayer)
src/css/       glass-css.js (applyGlass, autoGlass) · css-layer.js (fallback) · styles.js
demos/         macos · article · music · photos · maps · controls, shared/ui.js
examples/      gpu.html · css.html
lab/           parameter lab with test surfaces
docs/          RESEARCH.md: how Apple's material is built and how each layer maps to the shader
test/          node:test unit tests for the core math
```

## Develop

```powershell
npm start      # serves on http://localhost:5173 (python http.server)
npm test       # unit tests (Node 22+)
npm run typecheck  # validate index.d.ts
```

## Limits

* Up to 32 glass shapes per `GlassLayer`.
* The GPU route needs a backdrop it can read: it cannot see arbitrary DOM behind it. Use the CSS
  route for that.
* CSS route tone sampling reads solid background colours. Over images it keeps its current tone;
  pass `tone: () => luminance` to supply your own value.
* The look is calibrated by eye against Apple's published imagery, not yet against device
  captures of the same content.

## License

MIT
