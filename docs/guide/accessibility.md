# Accessibility

Glass is decoration. lensglass keeps your controls as real, focusable DOM elements, and it
follows the user's system preferences.

| Preference | Effect |
|---|---|
| `prefers-reduced-transparency: reduce` | Glass becomes frostier and much more opaque (the `reducedTransparency` preset; the CSS veil rises to 0.82). |
| `prefers-reduced-motion: reduce` | Highlights stop following the pointer or the device and stay at a fixed angle. |
| `prefers-contrast: more` | CSS glass gets a solid outline in the glyph colour. |

## Your responsibilities

- **Contrast.** Adaptive tone keeps glyphs readable over most backgrounds, but check text
  over busy photos. Use `preset: 'regular'` (more frost) rather than `clear` for text, or
  raise `veil`.
- **Labels.** Icon-only glass buttons still need `aria-label`.
- **Focus.** Glass doesn't change focus styles. Keep a visible `:focus-visible` ring.
- **Decorative canvas.** The WebGPU canvas is `aria-hidden`, and so is any backdrop element
  the CSS fallback inserts.
