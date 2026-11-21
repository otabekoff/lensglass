# Choosing a route

A web page cannot hand the pixels behind an element to a GPU shader, so lensglass offers
two ways to draw glass.

| | CSS route: `applyGlass` | WebGPU route: `GlassLayer` |
|---|---|---|
| Behind the glass | **Anything on the page**: text, images, video, other components | A backdrop you give it: image, video, canvas or draw function |
| Lensing | Chromium: real, via an SVG displacement map. Elsewhere: frosted fallback | Real, per pixel |
| Colour fringing (dispersion) | Chromium | Yes |
| Shapes merge like liquid | No | Yes (smooth union) |
| Light / dark adaptation | Reads background colours from the DOM | Reads the backdrop pixels |
| Layering | Above any DOM, like a normal element | Drawn on a canvas **behind** all DOM in its container |
| Cost | Cheap: one `backdrop-filter` per element | One WebGPU pass per frame (about 2–3 ms at 1.7 MP) |
| Browsers | All modern browsers | Chrome / Edge 113+, Safari 26, Firefox 141+ (Windows); falls back to CSS |

## Rules of thumb

- **Toolbars, tab bars, menus and dialogs over a normal page:** use the CSS route.
- **Controls over a hero photo, a video, a map or a canvas scene:** use the WebGPU route.
- **Glass that must float above other DOM, such as a dock above app windows or a menu
  above widgets:** use the CSS route. GPU glass sits *under* all DOM in its container,
  because it is drawn on a canvas behind it. See [Mixing both routes](./mixing-routes).

<GlassSample backdrop="stripes" shape="card" label="CSS route" />
