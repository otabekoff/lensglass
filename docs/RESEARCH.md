# Apple Liquid Glass — research notes

Liquid Glass was introduced at WWDC 2025 (June 9, 2025) as the unified material across
iOS 26, iPadOS 26, macOS Tahoe 26, watchOS 26, tvOS 26 and visionOS 26. These notes collect
what Apple has said publicly (WWDC25 sessions *Meet Liquid Glass* (219), *Get to know the new
design system* (356), *Build a SwiftUI app with the new design* (323), the HIG "Materials"
page, the SwiftUI `Glass` / `glassEffect` docs), plus what can be observed on devices, and
translates each point into something a renderer can implement.

> Apple's own framing: Liquid Glass is "a new digital meta-material that dynamically bends and
> shapes light" — it is *not* a physically correct glass simulation. Where previous materials
> (UIBlurEffect / NSVisualEffectView) **scattered** light (blur), Liquid Glass **bends,
> shapes and concentrates** it in real time.

---

## 1. The layer stack

Apple says the material "is composed of a number of layers that work together", and that
each layer "continuously adapts based on what's behind it". Breaking down what is visible,
from bottom to top:

| # | Layer | What it does | How we render it |
|---|-------|--------------|------------------|
| 1 | **Shadow** | Soft, wide, low-opacity shadow under the element. Gets stronger when text/busy content scrolls underneath (separation), almost invisible over dark content. Larger elements cast deeper shadows. | SDF of the shape offset down, exponential falloff, opacity × background lightness. |
| 2 | **Lensing / refraction** | *The* defining feature. The flat centre is almost undistorted; the curved rim bends the background strongly, so content is compressed and wrapped around the edge (content scrolling toward the bar shows up in the rim before it reaches it). | Height field from the SDF (convex "squircle" bezel profile) → surface normal → Snell refraction → texture offset. |
| 3 | **Dispersion** | Very light chromatic fringing on the strongest-bending part of the rim. | Sample R/G/B with slightly different refraction offsets. |
| 4 | **Scattering (frost)** | The *Regular* variant adds a light blur so text behind it does not compete; *Clear* has almost none. Bigger elements scatter more ("softer scattering of light"). | Mix sharp ↔ pre-blurred background texture. |
| 5 | **Tint / vibrancy** | Background colour is carried *through* the glass (saturation boost). Optional tint colour is applied as a tone like coloured glass, not a flat overlay, and adapts its brightness to the content. | Saturation boost + luminance-preserving tint mix. |
| 6 | **Adaptive veil** | A neutral fill whose brightness flips: light glass with dark glyphs over light content, darker glass with light glyphs over dark content. Small elements (buttons, tab bars) flip; large elements (sidebars, menus) change more gradually and keep a stable look. Clear glass instead gets a *dimming layer* over bright content. | CPU estimates the luminance under each shape (downsampled read of the backdrop), animated with hysteresis → `dark` factor per shape. |
| 7 | **Specular highlights** | Thin bright rim catching a light source; strongest on two opposite corners (light comes from top-left, highlight also appears at the bottom-right). Moves with device motion (gyroscope) and on Lock Screen / icons. | Rim mask × \|dot(edgeNormal, lightDir)\|ⁿ, light direction driven by pointer / animation / device orientation. |
| 8 | **Inner highlight / edge shading** | A subtle brighter band inside the bezel and a faint inner shadow on light backgrounds give thickness. | Fresnel-ish term from the 3-D normal + inner darkening. |
| 9 | **Illumination (interaction)** | `interactive()` glass: on touch it scales up with a bounce, "illuminates from within" — a glow spreading from the touch point, also onto nearby glass, plus a shimmer. | Per-shape `press` spring + radial glow at pointer. |
| 10 | **Content layer** | Glyphs/labels sit *on* the glass, colour picked by the adaptive layer (vibrant, never plain grey). | DOM overlay whose colour follows the `dark` factor. |

## 2. Shape and geometry

* **Capsules and concentric shapes.** Controls are capsules; containers use corner radii
  concentric with the device/window corners (`ConcentricRectangle`, `containerConcentric`).
* **Continuous corners** (superellipse-like) rather than circular arcs.
* **Thickness scales with size.** "When glass expands … it casts deeper, richer shadows, has
  more pronounced lensing and refraction effects, and a softer scattering of light."
* **Glass never stacks on glass.** Apple's guidance is that glass belongs to the navigation
  layer floating above content; content itself should not be glass.

## 3. Motion

* **Morphing / merging.** Several glass shapes inside a `GlassEffectContainer` are rendered
  in one pass and blend like liquid when close (controlled by the container's `spacing`).
  With `glassEffectID` + a namespace, one shape morphs into another (button → menu).
  → implement as a **smooth-min union** of SDFs, with spring-animated geometry.
* **Materialisation.** Instead of fading, glass appears/disappears "by gradually modulating
  the light bending and lensing". → per-shape `appear` scales lensing, veil and highlights.
* **Fluid response to touch.** Press = scale up + gel-like flex; dragging stretches the shape
  in the direction of motion.

## 4. Variants (SwiftUI `Glass`)

```swift
.glassEffect()                                   // .regular in .capsule
.glassEffect(.regular.tint(.blue).interactive(), in: .rect(cornerRadius: 16))
.glassEffect(.clear)                             // for media-rich backgrounds
GlassEffectContainer(spacing: 20) { … }          // merge/morph group
.glassEffectID("menu", in: namespace)            // morph identity
.buttonStyle(.glass) / .buttonStyle(.glassProminent)
```

* **Regular** – default, adaptive, frosted enough for legibility anywhere.
* **Clear** – highly transparent, no adaptivity of glyph colour; use only over media, with a
  dimming layer when the background is bright.
* **Identity** – no effect (for conditional toggling).
* Accessibility: *Reduce Transparency* makes glass frostier/opaque, *Increase Contrast* adds
  borders and solid colours, *Reduce Motion* tones down the elastic/specular motion.

## 5. Refraction model used here

For a pixel at signed distance `d` (negative inside) from the shape edge:

```
t      = clamp(-d / bezel, 0, 1)                 // 0 at rim → 1 where the top becomes flat
h(t)   = (1 - (1 - t)^p)^(1/p)                   // convex squircle profile, p ≈ 4
height = thickness · h(t)
normal = normalize( thickness·h'(t)/bezel · ∇d , 1 )   // ∇d = outward 2-D edge normal
ray    = refract((0,0,-1), normal, 1/ior)
offset = ray.xy / -ray.z · (height + depth) · lensSign
```

The flat top gives zero offset (clear centre), the steep rim gives a large offset (strong
lensing). `lensSign = -1` samples *outward* (content from outside wraps into the rim, the
iOS look); `+1` samples inward (physical plano-convex glass). Both are kept as options so the
result can be compared against real device captures.

## 6. Web constraints

* A web page cannot read the pixels of arbitrary DOM behind an element from WebGL/WebGPU.
  Two practical routes:
  1. **GPU route** (this lab): the backdrop is something we own (canvas, image, video,
     or a rasterised DOM snapshot) uploaded as a texture; the glass is drawn by a shader.
     Full fidelity (true refraction, dispersion, merging, adaptive tint).
  2. **CSS route**: `backdrop-filter: url(#svg-filter)` with an `feDisplacementMap` built
     from the same height field. Works over live DOM but only in Chromium; Safari/Firefox
     fall back to `blur()` + saturate + highlights. No merging, limited adaptivity.
* A reusable library should ship both: GPU renderer for canvas/media backdrops and the CSS
  fallback for DOM, sharing one parameter set.

## Sources

* Apple — *Meet Liquid Glass*, WWDC25 session 219: https://developer.apple.com/videos/play/wwdc2025/219/
* Apple Newsroom — new software design (June 2025): https://www.apple.com/newsroom/2025/06/apple-introduces-a-delightful-and-elegant-new-software-design/
* SwiftUI `glassEffect(_:in:)`: https://developer.apple.com/documentation/swiftui/view/glasseffect(_:in:)
* SwiftUI `GlassEffectContainer`: https://developer.apple.com/documentation/swiftui/glasseffectcontainer
* SwiftUI `Glass`: https://developer.apple.com/documentation/swiftui/glass
* Community references: LiquidGlassReference (conorluddy/LiquidGlassReference on GitHub),
  "Liquid glass in CSS and SVG" (ekino, Medium), LogRocket "How to create Liquid Glass
  effects with CSS and SVG", liqvued "How it works" (convex squircle bezel profile).
