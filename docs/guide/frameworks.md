# Frameworks

lensglass works with plain DOM elements, so in any framework you:

1. apply glass after the element mounts;
2. destroy it before the element unmounts.

The library has no import-time side effects and is safe to import during server-side
rendering. It only touches the DOM when you call it.

## React

```jsx
import { useEffect, useRef } from 'react';
import { applyGlass } from '@mohirlab/lensglass';

export function GlassBar({ preset = 'regular', children }) {
  const ref = useRef(null);
  const glass = useRef(null);
  useEffect(() => {
    glass.current = applyGlass(ref.current, { preset });
    return () => glass.current.destroy();
  }, []);
  useEffect(() => { glass.current?.update({ preset }); }, [preset]);
  return <nav ref={ref} className="toolbar">{children}</nav>;
}
```

WebGPU route (async setup):

```jsx
useEffect(() => {
  let layer, cancelled = false;
  GlassLayer.create({ container: hero.current, backdrop: '/hero.jpg' }).then(l => {
    if (cancelled) return l.destroy();
    layer = l;
    layer.bind(bar.current);
  });
  return () => { cancelled = true; layer?.destroy(); };
}, []);
```

## Vue

```vue
<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { applyGlass } from '@mohirlab/lensglass';

const el = ref(null);
let glass;
onMounted(() => { glass = applyGlass(el.value, { preset: 'clear' }); });
onBeforeUnmount(() => glass?.destroy());
</script>

<template><nav ref="el" class="toolbar"><slot /></nav></template>
```

## Svelte

```svelte
<script>
  import { applyGlass } from '@mohirlab/lensglass';
  // a Svelte action: use:glass={{ preset: 'regular' }}
  export function glass(node, options) {
    const g = applyGlass(node, options);
    return { update: o => g.update(o), destroy: () => g.destroy() };
  }
</script>

<nav class="toolbar" use:glass={{ preset: 'regular' }}>…</nav>
```

## Next.js / Nuxt / SvelteKit

The examples above already only run in the browser, because effects, `onMounted` and
actions don't run during SSR. To be safe at module level, guard with
`typeof window !== 'undefined'`. No dynamic import is needed.
