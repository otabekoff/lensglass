# CSS route (live DOM)

`applyGlass(el, options)` turns any element into glass over whatever the page shows behind
it. It returns a `CssGlass` controller.

```js
import { applyGlass, autoGlass, followPointerLight } from '@mohirlab/lensglass';

const glass = applyGlass(document.querySelector('.toolbar'), {
  preset: 'regular',
  params: { frost: 4, refraction: 1.2 },
  tone: 'auto',
  interactive: true,
});

followPointerLight();   // optional: highlights follow the pointer
```

## How it is built

| Layer | Implementation |
|---|---|
| Frost and refraction | `backdrop-filter: blur() url(#svg-filter) saturate() brightness()`. The SVG filter holds an `feImage` displacement map baked from the lens model, plus three `feDisplacementMap` passes for dispersion. |
| Veil (light/dark fill) | The element's background, driven by `--lg-veil` and `data-lg-tone`. |
| Shadow and inner shade | `box-shadow`. |
| Specular rim | `::after` with a masked `conic-gradient` that follows `--lg-light`. |
| Hover and press glow | `::before`, with `scale` on press. |

The displacement map is re-baked when the element's size changes (throttled to 80 ms). The
old filter is removed only after the new one is in use, so there is never a blank frame.
Maps are cached by size and parameters.

## Options

| Option | Default | |
|---|---|---|
| `preset` | `'regular'` | `'regular'`, `'clear'`, `'thick'`, `'physical'`, `'reducedTransparency'` or a partial parameter object |
| `params` | `{}` | Overrides on top of the preset ([parameters](./parameters)) |
| `tone` | `'auto'` | `'auto'` samples the page; `'light'` / `'dark'` fix it; a function `() => luminance` (0–1) supplies your own |
| `interactive` | `true` | Hover highlight, press bounce and glow from the pointer |
| `radius` | element's `border-radius` | Override the lens shape's corner radius |
| `lens` | `true` in Chromium | Force SVG lensing on or off |
| `hidden` | `false` | Start dematerialized; content stays visible |

## Declarative: `autoGlass`

```html
<nav data-glass>…</nav>                       <!-- regular, auto tone, interactive -->
<div data-glass="clear" data-glass-tone="dark" data-glass-static>…</div>
```

```js
const controllers = autoGlass();              // or autoGlass('.my-glass', someRoot)
```

## Updating and removing

```js
glass.update({ params: { frost: 8 } });                        // merges into current overrides
glass.update({ preset: 'clear', params: {}, replace: true });  // overrides become exactly {}
glass.setHidden(true);                                         // the material fades, content stays
glass.setLight(-2.3);                                          // radians, screen space
glass.destroy();                                               // removes everything it added
```

## Limits

- **Lensing in other browsers.** Real lensing needs `backdrop-filter: url()`, which only
  Chromium supports. Safari and Firefox get frosted glass with the same veil, shadow and
  highlights.
- **Tone over media.** Tone sampling reads solid background colours. Over images and video
  it keeps its current tone; pass `tone: () => myLuminance` to supply your own value.
- **Nested glass.** Glass inside glass works, but the inner element only sees the content
  of the outer one. That is what `backdrop-filter` does by design.
