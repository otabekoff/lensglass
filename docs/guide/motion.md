# Motion & interaction

## Press and hover

Interactive glass (the default) responds to the pointer:

- **Hover:** a faint highlight. On the WebGPU route the glass also glows slightly (`hoverGlow`).
- **Press:** the element scales up with a springy overshoot, and the glass lights up from
  the touch point.

```js
applyGlass(el, { interactive: false });                    // static glass
layer.bind(el, { pressScale: 1.1, hoverGlow: 0.3 });        // WebGPU tuning
```

If you set an inline `scale` on a bound element yourself, the WebGPU route keeps it and
multiplies its press effect on top.

## Morphing

**WebGPU route:** glass follows its element every frame. Animate the element's size with
CSS and the glass morphs with it, like a button growing into a menu:

```css
.fab { transition: width .5s cubic-bezier(.3,1.25,.4,1), height .5s cubic-bezier(.3,1.25,.4,1); }
.fab.open { width: 220px; height: 210px; border-radius: 30px; }
```

**CSS route:** the lens map is re-baked during size changes, throttled to 80 ms. Size
animations work, but the lensing updates in steps.

## Merging

On the WebGPU route, glass shapes within `params.merge` pixels of each other blend like
drops of liquid. Set `merge: 0` to keep them separate.

## Materializing

Apple's glass doesn't fade in. It appears by gradually bending more light. On the WebGPU
route, `hide()` and `show()` do exactly that. On the CSS route they fade the material while
the element's content stays visible.

```js
const h = layer.bind(menu, { hidden: true });
openButton.onclick = () => h.show();
```

## Highlights that follow the light

```js
const layer = await GlassLayer.create({ …, light: 'pointer' });   // 'auto' animates, 'device' uses the gyroscope
const stop = followPointerLight();                                // CSS route
```

With `prefers-reduced-motion`, highlights stay at a fixed angle.
