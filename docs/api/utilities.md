# Utilities

The math is DOM-free and runs in Node too, which makes it useful for tests or for baking
maps on a server.

| Function | |
|---|---|
| `sdRoundBox(px, py, hw, hh, r, n?)` | Signed distance to a rounded box centred at the origin. `n` > 2 gives continuous corners. |
| `profile(t, p)` | Convex squircle bezel profile: 0 at the rim, 1 at the flat top. |
| `sizeFactor(minHalf, scaling?)` | 0–1 "how large" a shape is. |
| `lensOffset(d, gx, gy, params, size?)` | Snell-refraction sampling offset for a point at signed distance `d` with outward normal `(gx, gy)`. |
| `bakeDisplacement(w, h, radius, params, res?)` | RGBA bytes of an SVG `feDisplacementMap`, plus the `scale` to use with it. |
| `new ToneTracker({ large? })` | Light/dark decision with hysteresis. `.update(luminance, dt)` returns 0 (light) … 1 (dark). |
| `new Spring(x, k?, c?)` | Damped spring. Set `.t`, call `.step(dt)`, read `.x`. |
| `injectStyles(doc?)` | Adds the base CSS once per document (it is called for you). |
| `STYLES` | The base CSS as a string. |
| `VERSION` | Package version. |

```js
import { bakeDisplacement, DEFAULTS } from '@mohirlab/lensglass/core';
const map = bakeDisplacement(200, 56, 28, DEFAULTS);   // { width, height, data, scale, maxOffset }
```

::: tip
`@mohirlab/lensglass/core` exports only the math. `DEFAULTS` comes from
`@mohirlab/lensglass/params` or the main entry.
:::
