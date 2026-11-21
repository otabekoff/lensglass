# GlassRenderer

The low-level WebGPU renderer that `GlassLayer` uses. Use it directly when you already own
a render loop and a backdrop canvas.

```js
import { GlassRenderer, DEFAULTS } from '@mohirlab/lensglass/renderer';

if (GlassRenderer.supported) {
  const r = await GlassRenderer.create(canvas);   // canvas sized in device pixels
  r.onLost = info => console.warn(info.reason);

  function frame(t) {
    r.setBackdrop(backdropCanvas);                // same size as `canvas`
    r.render(DEFAULTS, [
      { x: 40, y: 40, w: 200, h: 56, radius: 28, dark: 0, appear: 1 },
    ], t / 1000, devicePixelRatio);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
```

| Member | |
|---|---|
| `static supported` | `navigator.gpu` exists. |
| `static create(canvas)` | Requests an adapter and device and configures the canvas. |
| `setBackdrop(source)` | Uploads a canvas, image, video, `ImageBitmap` or `OffscreenCanvas` of the canvas's size. |
| `render(params, shapes, time, dpr)` | Draws one frame. Shapes are in CSS px; up to `MAX_SHAPES` (32). |
| `device`, `canvas`, `onLost` | |
| `destroy()` | Releases textures, buffers and the device. |

Shape fields:

- `x`, `y`, `w`, `h`, `radius`;
- `press` (0–1);
- `dark` (0–1, the tone);
- `appear` (0–1);
- `tint: [r, g, b, a]`;
- `px`, `py` (glow origin).
