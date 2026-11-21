# Getting started

## Install

::: code-group
```sh [npm]
npm install @mohirlab/lensglass
```
```sh [pnpm]
pnpm add @mohirlab/lensglass
```
```sh [yarn]
yarn add @mohirlab/lensglass
```
```sh [bun]
bun add @mohirlab/lensglass
```
:::

### Without a bundler

ES module from a CDN:

```html
<script type="module">
  import { applyGlass } from 'https://cdn.jsdelivr.net/npm/@mohirlab/lensglass/dist/lensglass.min.js';
  applyGlass(document.querySelector('.toolbar'));
</script>
```

A classic script tag, which exposes a global `LensGlass`:

```html
<script src="https://unpkg.com/@mohirlab/lensglass/dist/lensglass.iife.min.js"></script>
<script>
  LensGlass.autoGlass();
</script>
```

::: tip Pin a version
In production, pin the version in CDN URLs, for example `@mohirlab/lensglass@0.1.0`.
:::

## 1. Glass over your page

Mark elements with `data-glass` and call `autoGlass()` once:

```html
<nav class="toolbar" data-glass>…</nav>
<button class="fab" data-glass="clear">+</button>

<script type="module">
  import { autoGlass } from '@mohirlab/lensglass';
  autoGlass();
</script>
```

Or call it on an element directly:

```js
import { applyGlass } from '@mohirlab/lensglass';

const glass = applyGlass(document.querySelector('.toolbar'), {
  preset: 'regular',        // 'regular' | 'clear' | 'thick' | 'physical'
  tone: 'auto',             // light/dark follows the page behind the element
  interactive: true,        // press bounce + glow
});

// later
glass.update({ preset: 'clear' });
glass.destroy();
```

<GlassSample label="applyGlass(el)" />

The glass takes its shape from your element's `border-radius`. A capsule is just
`border-radius: 999px`.

## 2. Glass over an image, video or canvas (WebGPU)

```js
import { GlassLayer } from '@mohirlab/lensglass';

const layer = await GlassLayer.create({
  container: document.querySelector('.hero'),   // the canvas fills this element
  backdrop: '/photos/hero.jpg',                 // or <img>, <video>, <canvas>, (ctx, w, h, t) => {}
});

layer.bind(document.querySelector('.hero .tabbar'));
layer.bind(document.querySelector('.hero .search'));
```

The glass is drawn under each bound element, at its exact size and corner radius. When
you animate the element's size with CSS, the glass follows. Without WebGPU, `create()`
returns a CSS-route layer with the same API.

## 3. Let the glyphs follow the tone

Glass elements get two things from the library:

- a `--lg-fg` CSS variable, set to `0 0 0` or `255 255 255`;
- a `data-lg-tone="light|dark"` attribute.

Text colour follows automatically. Use the variable for icons and borders:

```css
.toolbar svg { color: rgb(var(--lg-fg)); }
.toolbar .divider { background: rgb(var(--lg-fg) / .15); }
.toolbar[data-lg-tone="dark"] .badge { background: #fff; }
```

## Next

- [Choosing a route](./routes)
- [Parameters & presets](./parameters)
- [Live demos](/demos)
