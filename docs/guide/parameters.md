# Parameters & presets

Both routes share one parameter set. Lengths are in CSS pixels. Pass overrides as
`params` on top of a `preset`:

```js
applyGlass(el, { preset: 'clear', params: { refraction: 1.4, frost: 2 } });
layer.setPreset('thick', { dispersion: 0.8 });
layer.setParams({ specular: 1.2 });
```

## Presets

| Preset | Use it for |
|---|---|
| `regular` | The default. Adaptive, frosted enough for text, works anywhere. |
| `clear` | Very transparent glass for media-rich backgrounds (photos, video). Glyphs stay light. |
| `thick` | Large panels with stronger lensing and dispersion. |
| `physical` | Bends inward like real plano-convex glass, instead of wrapping the surroundings into the rim. |
| `reducedTransparency` | Applied automatically when the user prefers reduced transparency. |

<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
<GlassSample preset="regular" label="regular" />
<GlassSample preset="clear" label="clear" />
<GlassSample preset="thick" shape="card" label="thick" />
<GlassSample preset="physical" backdrop="text" label="physical" />
</div>

## All parameters

| Group | Parameter | Default | Effect |
|---|---|---|---|
| Lensing | `refraction` | `1` | Scales the lens offset. `0` turns lensing off. |
| | `bezel` | `26` | Width of the curved rim. |
| | `thickness` | `24` | Height of the glass dome. |
| | `depth` | `10` | Distance from the glass to the backdrop. |
| | `ior` | `1.5` | Index of refraction. |
| | `profile` | `2.2` | Squircle exponent of the rim profile (higher = steeper edge). |
| | `lensSign` | `-1` | `-1` wraps surrounding content into the rim (the iOS look), `+1` bends inward. |
| | `dispersion` | `0.35` | Chromatic fringing on the rim. |
| Scattering | `frost` | `3` | Blur radius. |
| | `frostMix` | `1` | How much of the blur shows (0–1). |
| | `saturation` | `1.35` | Vibrancy carried through the glass. |
| | `brightness` | `1` | Brightness of the content behind. |
| | `veil` | `0.18` | Opacity of the adaptive light/dark fill. |
| Light | `specular` | `0.9` | Rim highlight strength. |
| | `rimWidth` | `1.6` | Highlight width. |
| | `innerShadow` | `0.5` | Bezel shading and edge hairline on light content. |
| | `lightAngle` | `-2.3` | Light direction in radians (screen space, y down); `-2.3` ≈ top-left. |
| Shadow | `shadow` | `0.16` | Shadow strength. |
| | `shadowBlur` | `26` | Shadow softness. |
| | `shadowOffset` | `5` | Vertical offset. |
| Shape | `cornerN` | `2.6` | `2` = circular corners, more = continuous (superellipse) corners. |
| | `merge` | `14` | Smooth-union radius: how close shapes must be to merge (WebGPU only). |
| | `sizeScaling` | `1` | Larger glass gets thicker, more refractive and softer. |
| Variant | `variant` | `0` | `0` regular, `1` clear. |
| Debug | `debug` | `0` | WebGPU debug views: 1 SDF, 2 normals, 3 refraction offset, 4 height. |

Use the [lab](/lab/) to tune everything live and copy the result as JSON.
