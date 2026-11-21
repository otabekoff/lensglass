# applyGlass / CssGlass

## `applyGlass(el, options?) → CssGlass`

Turns `el` into glass over the live page. It is the same as `new CssGlass(el, options)`.

```ts
interface CssGlassOptions {
  preset?: 'regular' | 'clear' | 'thick' | 'physical' | 'reducedTransparency' | Partial<GlassParams>;
  params?: Partial<GlassParams>;
  tone?: 'auto' | 'light' | 'dark' | (() => number | null);
  interactive?: boolean;   // default true
  radius?: number;         // default: the element's border-radius
  lens?: boolean;          // default: true where supported (Chromium)
  hidden?: boolean;        // start dematerialized
}
```

## `CssGlass`

| Member | |
|---|---|
| `el` | The element. |
| `params` | The resolved parameters (defaults, then preset, then overrides). |
| `update(o)` | Change any option. `params` merge into the current overrides; with `replace: true` they replace them. |
| `setHidden(hidden)` | Dematerialize or materialize the glass. The content stays visible. |
| `setLight(radians)` | Fix the highlight direction for this element. |
| `destroy()` | Remove every class, style, variable, listener and SVG filter it added. |

What it adds to the element:

- **Classes:** `.lg`, and while interactive, `.lg-interactive` and `.lg-pressed`.
- **Attributes:** `data-lg-tone="light|dark"`, `data-lg-variant="clear"`.
- **Inline styles:** `backdrop-filter`, plus the variables `--lg-veil`, `--lg-spec`, `--lg-rim`,
  `--lg-shadow*`, `--lg-inner`, `--lg-px`, `--lg-py` and `--lg-light`.

## `autoGlass(selector = '[data-glass]', root = document) → CssGlass[]`

Applies glass to every match. Options come from attributes:

| Attribute | Option |
|---|---|
| `data-glass="clear"` | `preset` (empty means `regular`) |
| `data-glass-tone="dark"` | `tone` |
| `data-glass-static` | `interactive: false` |

An element with an invalid value is skipped with a console warning.

## `followPointerLight(root = document.documentElement) → stop()`

Sets `--lg-light` on `root` from the pointer position, so every CSS glass highlight follows
the pointer. Elements with their own `setLight()` keep it. The returned function stops it
and removes the variable.

## `sampleDomLuminance(el) → number | null`

Luminance (0–1) of the page behind `el`, as used by `tone: 'auto'`. Returns `null` when
only media is found under the element.

## `supportsSvgBackdrop: boolean`

`true` in Chromium-based browsers, where `backdrop-filter: url(#svg)` (real lensing) works.
