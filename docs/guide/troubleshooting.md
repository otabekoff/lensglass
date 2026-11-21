# Troubleshooting

### The glass is just blurred, with no lensing

You are in a browser without `backdrop-filter: url()` support (Safari, Firefox). That's the
intended fallback. Check `supportsSvgBackdrop`. For lensing everywhere WebGPU runs, use the
WebGPU route.

### Icons stay dark on dark glass

Your icon has a fixed colour. Use `currentColor` in SVGs, or `rgb(var(--lg-fg))` in CSS.

### The WebGPU backdrop is black, with "must be same-origin or CORS-enabled" in the console

The image is served from another origin without CORS headers. Serve it from your own
origin, or with `Access-Control-Allow-Origin`.

### GPU glass is hidden behind another element

GPU glass is drawn behind all DOM in the layer's container. Make sure nothing opaque covers
the bound element, or use the CSS route for that element. See
[Mixing both routes](./mixing-routes).

### Glass over an image doesn't change tone

The CSS route can't read image pixels from the DOM. Pass a tone function, or fix the tone:
`applyGlass(el, { tone: 'dark' })`.

### "at most 32 glass shapes"

One `GlassLayer` renders up to 32 shapes in a single pass. Use several layers on separate
containers, or the CSS route for the extra elements.

### Tests hang under jsdom / happy-dom

They shouldn't: the shared tone loop only runs while glass with automatic tone exists. Call
`destroy()` on every controller in your test teardown.
