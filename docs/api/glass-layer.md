# GlassLayer

## `GlassLayer.create(options) → Promise<GlassLayer | CssGlassLayer>`

```ts
interface GlassLayerOptions {
  container: HTMLElement;          // the canvas fills this element
  backdrop?: BackdropSource;       // url | <img> | <video> | <canvas> | ImageBitmap | OffscreenCanvas | (ctx, w, h, t) => void
  animated?: boolean;              // re-upload every frame (default: true for video, canvas and draw functions)
  fit?: 'cover' | 'contain' | 'fill';
  preset?: Preset;
  params?: Partial<GlassParams>;
  light?: 'pointer' | 'auto' | 'device' | number;
  adaptive?: boolean;              // light/dark from the backdrop (default true)
  maxDpr?: number;                 // default 2
  fallback?: 'css' | 'none';       // without WebGPU: CSS layer (default) or throw
}
```

`layer.mode` is `'gpu'` or `'css'`. Both layer types share the API below.

The container gets `position: relative` (if it was static) and `isolation: isolate`. Both
are restored on `destroy()`.

## Layer methods

| Method | |
|---|---|
| `bind(el, o?) → BoundGlass` | Draw glass under `el`. |
| `add(shape) → GlassShape` | A free-standing shape (WebGPU only; a no-op in CSS mode). |
| `setParams(partial)` | Merge parameter overrides. |
| `setPreset(preset, overrides?)` | Switch preset; `overrides` replaces the current overrides when given. |
| `setLight(mode)` | `'pointer'`, `'auto'`, `'device'` or radians. |
| `setBackdrop(src \| null, { animated? })` | Replace the backdrop. |
| `refresh()` | Re-read a static backdrop after you redraw it. |
| `destroy()` | Remove the canvas, listeners and GPU resources, and unbind everything. |

## `bind(el, options?)`

```ts
interface BindOptions {
  radius?: number;                          // default: el's border-radius
  tint?: [r: number, g: number, b: number, amount: number];   // 0..1, WebGPU only
  interactive?: boolean;                    // default true
  pressScale?: number;                      // default 1.06
  hoverGlow?: number;                       // default 0.25, WebGPU only
  hidden?: boolean;                         // start dematerialized
}
```

The returned `BoundGlass` has:

- `update(o)`: honours `radius`, `tint`, `interactive`, `pressScale`, `hoverGlow` and `hidden`;
- `show()` and `hide()`;
- `unbind()`;
- `element`.

Bound elements get `.lg-bound`, `--lg-fg` and `data-lg-tone`. On WebGPU, a press scales the
element through inline `scale`, multiplied with any inline `scale` you set yourself.

## `add(shape)`

```ts
const s = layer.add({ x, y, w, h, radius, tint, appear, onTone: dark => {} });
s.set({ x: 100 });         // jump
s.morphTo({ w: 300 });     // spring
s.press(1, px, py);        // glow from a point
s.show(); s.hide(); s.tone; s.remove();
```

## `CssGlassLayer`

This is what `create()` returns without WebGPU. The backdrop becomes a real element in the
container, and bound elements become [`CssGlass`](./css-glass). Differences:

- `add()` is a no-op;
- `tint` and `hoverGlow` are ignored;
- `light: 'auto' | 'device'` fall back to a fixed angle.
