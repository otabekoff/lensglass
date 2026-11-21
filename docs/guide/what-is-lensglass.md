# What is lensglass?

lensglass recreates the look and behaviour of Apple's **Liquid Glass** material
(iOS 26, macOS Tahoe) for the web.

Earlier "glassmorphism" was a blur with a white overlay. Liquid Glass works differently:
it **bends** light. The curved rim of a glass control acts like a lens, so the content
behind it is compressed and wrapped around the edge, with a hint of colour fringing.
The flat centre stays almost perfectly clear. The material also adapts:

- **Tone.** It turns light over light content and dark over dark content, and the glyphs
  on it follow.
- **Shadow.** It casts a soft shadow that is stronger over busy, light content.
- **Highlights.** Its specular highlights follow the light.
- **Size.** Bigger pieces of glass look thicker, refract more and scatter more.

<GlassSample backdrop="text" label="Lensing" />

## What you get

| | |
|---|---|
| **CSS route**: `applyGlass(el)` | Glass over any live page, built on `backdrop-filter`. In Chromium it adds real lensing through an SVG displacement map. |
| **WebGPU route**: `GlassLayer` | Per-pixel lensing, dispersion and frost over an image, video, canvas or draw function. Shapes merge and morph like liquid. |
| **One parameter set** | The same refraction model and presets drive both routes. |
| **Automatic fallback** | `GlassLayer.create()` uses the CSS route when WebGPU is not available. |

Read [How Liquid Glass works](./research) for the layer-by-layer breakdown this library implements.

::: info Not affiliated with Apple
"Liquid Glass" is Apple's name for its material. lensglass is an independent, MIT-licensed
implementation for the web.
:::
