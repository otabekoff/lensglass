# WebGPU route

`GlassLayer` puts a canvas behind the content of a container. It draws a **backdrop** you
provide, then the glass under the DOM elements you bind, all in one shader pass with real
per-pixel lensing.

```js
import { GlassLayer } from '@mohirlab/lensglass';

const layer = await GlassLayer.create({
  container: document.querySelector('.hero'),
  backdrop: '/hero.jpg',
  preset: 'regular',
  light: 'pointer',          // 'pointer' | 'auto' | 'device' | radians
});

const bar = layer.bind(document.querySelector('.tabbar'));
const fab = layer.bind(document.querySelector('.fab'), { pressScale: 1.1 });
```

## Backdrops

| Source | Re-uploaded each frame? |
|---|---|
| URL string or `<img>` | No: once it loads, and again on `refresh()` |
| `<video>` | Yes |
| `<canvas>` | Yes, unless `{ animated: false }`; then call `refresh()` after you draw |
| `(ctx, width, height, time) => void` | Yes: your function draws into the layer's own canvas |
| `ImageBitmap` / `OffscreenCanvas` | Once |

```js
layer.setBackdrop(video);
layer.setBackdrop(myCanvas, { animated: false });   // e.g. a map you redraw yourself
layer.refresh();                                    // after drawing into it
```

::: warning Same origin or CORS
The layer reads backdrop pixels for tone detection and uploads them to the GPU, so images
must be same-origin or served with CORS headers. URL strings are loaded with
`crossOrigin = 'anonymous'`.
:::

## Bound elements

```js
const h = layer.bind(el, { radius, tint: [r, g, b, amount], interactive, pressScale, hoverGlow, hidden });
h.update({ radius: 20, interactive: false });
h.hide();  h.show();      // the glass dematerializes and materializes by modulating lensing
h.unbind();
```

The glass follows the element's box every frame, including during CSS transitions. Animate
`width` or `height` and the glass morphs with it.

## Free-standing shapes

```js
const s = layer.add({ x: 40, y: 40, w: 120, h: 48, radius: 24 });
s.morphTo({ w: 260, h: 220, radius: 30 });   // spring-animated
s.set({ x: 10 });                            // jump
s.press(1, 60, 20);                          // glow from a point
s.remove();
```

Shapes closer than `params.merge` pixels blend together like liquid, as with
`GlassEffectContainer(spacing:)` in SwiftUI.

## Limits

- **32 shapes per layer.** Bound elements and free shapes share this limit.
- **GPU glass is drawn behind all DOM in its container.** A DOM element that covers a
  bound element also covers its glass. For glass that must sit above other DOM, use the CSS
  route ([Mixing both routes](./mixing-routes)).
- **Device loss.** If the GPU device is lost, for example after a driver reset, the layer
  recreates its renderer and carries on.
