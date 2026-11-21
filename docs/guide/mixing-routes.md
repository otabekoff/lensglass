# Mixing both routes

GPU glass is drawn on a canvas at the back of its container. It can refract the backdrop,
but it can never refract, or sit above, DOM elements in that container. Real interfaces
often need both:

- glass **at the bottom** of the stack, refracting the wallpaper, map or video;
- glass **above other DOM**: menus over widgets, a dock above full-screen windows, dialogs.

Use the WebGPU route for the first group and the CSS route for the second. The desktop demo
does exactly this:

| Element | Route | Why |
|---|---|---|
| Widgets on the wallpaper | WebGPU | They sit directly on the backdrop |
| Dock, Control Center, menus, Spotlight, dialogs | CSS | They float above app windows |
| Window sidebars and toolbars | CSS | They refract the window's own content |

## Tone for CSS glass over a GPU canvas

CSS tone sampling walks the DOM. It cannot see into a canvas, and the layer's canvas has
`pointer-events: none`, so the sampler skips it entirely. Give CSS glass that sits over a
GPU backdrop a tone function that reads your backdrop's pixels:

```js
const small = document.createElement('canvas');   // a 64×40 copy of your backdrop
// … draw your backdrop into it whenever it changes …

function backdropLuma(el) {
  const r = el.getBoundingClientRect();
  // average the pixels of `small` under r, return 0..1
}

applyGlass(menuEl, { tone: () => backdropLuma(menuEl) });
```

The [desktop demo](/demos/macos.html) shows a complete version that also handles windows
behind the glass.
