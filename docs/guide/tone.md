# Adaptive light & dark

Liquid Glass changes with its background. Over light content the glass is light and its
glyphs are dark. Over dark content the glass turns dark and its glyphs turn light.

<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
<GlassSample backdrop="text" label="over light" />
<GlassSample backdrop="dark" label="over dark" />
</div>

## How it decides

| Route | Source of the background luminance |
|---|---|
| CSS | Five points under the element. At each, the first opaque background colour in the element stack. Any CSS colour works, including `oklch()`, `lab()` and `color()`. If nothing is opaque, the root's `color-scheme` decides. |
| WebGPU | The backdrop pixels under the element, from a small downscaled copy. |

The result goes through a `ToneTracker`. It applies **hysteresis**: a small element flips
to dark below 0.45 and back to light above 0.55, so it never flickers at a boundary. Large
glass (more than 150 px on the short side) uses wider thresholds and changes more slowly,
as on Apple platforms. The **first reading applies instantly**, so a dark page never
flashes light glass.

The tone is re-checked on scroll and resize, and every 400 ms while any automatic glass
exists. That catches theme toggles and content changes that nothing announces.

## Styling with the tone

```css
.toolbar { color: rgb(var(--lg-fg)); }                  /* set for you by default */
.toolbar .divider { background: rgb(var(--lg-fg) / .15); }
.toolbar[data-lg-tone="dark"] .accent { color: #64d2ff; }
```

The glyph colour rule uses class specificity, so resets such as `button { color: inherit }`
don't win, while your own class rules still override it.

## Supplying your own tone

```js
applyGlass(el, { tone: 'dark' });                // fixed
applyGlass(el, { tone: () => videoLuminance() }); // 0 (black) … 1 (white); null = keep current
```
