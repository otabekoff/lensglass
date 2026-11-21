# Parameters

```js
import { DEFAULTS, PRESETS, resolveParams } from '@mohirlab/lensglass';

resolveParams('clear', { frost: 4 });   // DEFAULTS ← PRESETS.clear ← { frost: 4 }
resolveParams({ ior: 1.8 });            // a partial object works as a preset too
```

| Export | |
|---|---|
| `DEFAULTS` | Frozen object with every parameter's default. |
| `PRESETS` | `regular`, `clear`, `thick`, `physical`, `reducedTransparency`. |
| `resolveParams(preset?, overrides?)` | Merges in that order. Throws on an unknown preset name. |

The meaning of every parameter is in [Guide → Parameters & presets](/guide/parameters).
