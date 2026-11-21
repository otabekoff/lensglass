<script setup>
// Live playground: the real library, either route, over a few backdrops.
import { ref, reactive, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue';

const BACKDROPS = {
  photo: { label: 'Photo', css: 'center / cover url(https://picsum.photos/id/1015/1600/1000)', src: 'https://picsum.photos/id/1015/1600/1000' },
  stripes: { label: 'Colour', css: 'repeating-linear-gradient(115deg,#ff3b30 0 40px,#ff9500 40px 80px,#ffcc00 80px 120px,#34c759 120px 160px,#0a84ff 160px 200px,#af52de 200px 240px)' },
  text: { label: 'Text', css: '#fff' },
  dark: { label: 'Dark', css: 'center / cover url(https://picsum.photos/id/1069/1600/1000)', src: 'https://picsum.photos/id/1069/1600/1000' },
};
const stage = ref(null), bar = ref(null), fab = ref(null), card = ref(null);
const state = reactive({ route: 'css', preset: 'regular', backdrop: 'photo', refraction: 1, frost: 3, bezel: 26, dispersion: 0.35, specular: 0.9 });
const gpuAvailable = ref(false), status = ref('');
let lib = null, handles = [], layer = null, stopLight = null;

const params = computed(() => ({ refraction: state.refraction, frost: state.frost, bezel: state.bezel, dispersion: state.dispersion, specular: state.specular }));
const code = computed(() => state.route === 'css'
  ? `import { applyGlass } from '@mohirlab/lensglass';\n\napplyGlass(el, {\n  preset: '${state.preset}',\n  params: ${JSON.stringify(params.value).replace(/"/g, '').replace(/,/g, ', ')},\n});`
  : `import { GlassLayer } from '@mohirlab/lensglass';\n\nconst layer = await GlassLayer.create({\n  container: stage,\n  backdrop: '${BACKDROPS[state.backdrop].src || 'your-image.jpg'}',\n  preset: '${state.preset}',\n  params: ${JSON.stringify(params.value).replace(/"/g, '').replace(/,/g, ', ')},\n});\nlayer.bind(el);`);

function teardown() {
  handles.forEach(h => h.destroy?.() ?? h.unbind?.());
  handles = [];
  layer?.destroy(); layer = null;
}
async function mount() {
  teardown();
  if (!lib) return;
  const els = [bar.value, fab.value, card.value];
  if (state.route === 'gpu') {
    const src = BACKDROPS[state.backdrop].src;
    // the GPU route needs a backdrop it can read: an image, or a draw function for the others
    const backdrop = src || ((ctx, w, h) => {
      if (state.backdrop === 'stripes') { const c = ['#ff3b30', '#ff9500', '#ffcc00', '#34c759', '#0a84ff', '#af52de']; ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate(-0.44); for (let i = -40; i < 40; i++) { ctx.fillStyle = c[(i % 6 + 6) % 6]; ctx.fillRect(i * 40, -w, 40, w * 2); } ctx.restore(); }
      else { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#111'; ctx.font = '600 15px system-ui'; for (let y = 24; y < h; y += 24) ctx.fillText('Liquid Glass bends and concentrates light in real time — lensing, not blurring.', 16, y); }
    });
    layer = await lib.GlassLayer.create({ container: stage.value, backdrop, animated: false, preset: state.preset, params: params.value });
    handles = els.map(el => layer.bind(el));
    status.value = layer.mode === 'gpu' ? 'WebGPU renderer' : 'CSS fallback (WebGPU unavailable)';
  } else {
    handles = els.map(el => lib.applyGlass(el, { preset: state.preset, params: params.value }));
    status.value = lib.supportsSvgBackdrop ? 'CSS route · SVG lensing' : 'CSS route · frosted fallback (no SVG lensing in this browser)';
  }
}
watch(() => [state.route, state.backdrop], () => nextTick(mount));
watch(() => [state.preset, state.refraction, state.frost, state.bezel, state.dispersion, state.specular], () => {
  if (layer) layer.setPreset(state.preset, params.value);
  else handles.forEach(h => h.update({ preset: state.preset, params: params.value, replace: true }));
});

onMounted(async () => {
  lib = await import('../../../../src/index.js');
  gpuAvailable.value = lib.GlassRenderer.supported;
  stopLight = lib.followPointerLight();
  mount();
});
onBeforeUnmount(() => { teardown(); stopLight?.(); });
const copy = () => navigator.clipboard?.writeText(code.value);
</script>

<template>
  <div class="pg">
    <div ref="stage" class="pg-stage" :style="state.route === 'css' ? { background: BACKDROPS[state.backdrop].css } : {}">
      <div v-if="state.backdrop === 'text' && state.route === 'css'" class="pg-text">
        <p v-for="i in 14" :key="i">Liquid Glass bends and concentrates light in real time. The rim lenses the content behind it, the centre stays clear, and the tone adapts to what is underneath.</p>
      </div>
      <nav ref="bar" class="pg-bar">
        <button aria-label="Home"><svg viewBox="0 0 24 24"><path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" fill="currentColor"/></svg></button>
        <button aria-label="Browse"><svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="7" height="7" rx="2" fill="currentColor"/><rect x="13.5" y="3.5" width="7" height="7" rx="2" fill="currentColor"/><rect x="3.5" y="13.5" width="7" height="7" rx="2" fill="currentColor"/><rect x="13.5" y="13.5" width="7" height="7" rx="2" fill="currentColor"/></svg></button>
        <button aria-label="Library"><svg viewBox="0 0 24 24"><path d="M9 18.5a2.5 2.5 0 1 1-2.5-2.5H9V5l11-2v13.5a2.5 2.5 0 1 1-2.5-2.5H20V7L9 9z" fill="currentColor"/></svg></button>
        <button aria-label="Profile"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4.2" fill="currentColor"/><path d="M4 20.5c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5z" fill="currentColor"/></svg></button>
      </nav>
      <button ref="fab" class="pg-fab" aria-label="Search"><svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" stroke-width="2.4" fill="none"/><path d="m15.5 15.5 5 5" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button>
      <div ref="card" class="pg-card"><b>Now Playing</b><span>Afterglow · Neon Harbor</span></div>
      <span class="pg-status">{{ status }}</span>
    </div>

    <div class="pg-controls">
      <div class="pg-seg">
        <button :class="{ on: state.route === 'css' }" @click="state.route = 'css'">CSS route</button>
        <button :class="{ on: state.route === 'gpu' }" @click="state.route = 'gpu'" :title="gpuAvailable ? '' : 'No WebGPU here: falls back to the CSS route'">WebGPU route</button>
      </div>
      <div class="pg-seg">
        <button v-for="(b, k) in BACKDROPS" :key="k" :class="{ on: state.backdrop === k }" @click="state.backdrop = k">{{ b.label }}</button>
      </div>
      <div class="pg-seg">
        <button v-for="p in ['regular', 'clear', 'thick', 'physical']" :key="p" :class="{ on: state.preset === p }" @click="state.preset = p">{{ p }}</button>
      </div>
      <label>Refraction <input type="range" min="0" max="3" step="0.05" v-model.number="state.refraction"><output>{{ state.refraction.toFixed(2) }}</output></label>
      <label>Bezel <input type="range" min="4" max="60" step="1" v-model.number="state.bezel"><output>{{ state.bezel }}</output></label>
      <label>Frost <input type="range" min="0" max="20" step="0.5" v-model.number="state.frost"><output>{{ state.frost }}</output></label>
      <label>Dispersion <input type="range" min="0" max="1.5" step="0.05" v-model.number="state.dispersion"><output>{{ state.dispersion.toFixed(2) }}</output></label>
      <label>Specular <input type="range" min="0" max="2" step="0.05" v-model.number="state.specular"><output>{{ state.specular.toFixed(2) }}</output></label>
      <div class="pg-code"><pre><code>{{ code }}</code></pre><button @click="copy">Copy</button></div>
    </div>
  </div>
</template>

<style scoped>
.pg { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; margin: 24px 0; }
.pg-stage { position: relative; height: 420px; border-radius: 22px; overflow: hidden; background: #ddd; box-shadow: 0 0 0 1px var(--vp-c-divider); }
.pg-text { position: absolute; inset: 0; padding: 14px 18px; color: #111; font-size: 15px; line-height: 1.5; overflow: hidden; }
.pg-text p { margin: 0 0 10px; }
.pg-bar { position: absolute; left: 50%; bottom: 24px; translate: -50% 0; margin-left: -38px; height: 62px; padding: 0 10px; border-radius: 31px; display: flex; gap: 6px; align-items: center; }
.pg-bar button { width: 52px; height: 48px; border-radius: 24px; display: grid; place-items: center; }
.pg-bar svg, .pg-fab svg { width: 24px; height: 24px; }
.pg-fab { position: absolute; left: 50%; bottom: 24px; margin-left: 98px; width: 62px; height: 62px; border-radius: 50%; display: grid; place-items: center; }
.pg-card { position: absolute; left: 24px; top: 24px; width: 220px; padding: 18px 20px; border-radius: 26px; display: grid; gap: 4px; }
.pg-card b { font-size: 17px; }
.pg-card span { font-size: 13px; opacity: .7; }
.pg-status { position: absolute; right: 12px; top: 10px; font-size: 11px; padding: 3px 8px; border-radius: 8px; background: rgb(0 0 0 / .45); color: #fff; }
.pg-controls { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 10px 20px; align-content: start; font-size: 13px; min-width: 0; }
.pg-seg, .pg-code { grid-column: 1 / -1; }
.pg-controls label { display: grid; grid-template-columns: 82px 1fr 40px; align-items: center; gap: 8px; }
.pg-controls output { text-align: right; font-variant-numeric: tabular-nums; color: var(--vp-c-text-2); }
.pg-controls input { accent-color: var(--vp-c-brand-1); }
.pg-seg { display: flex; padding: 3px; border-radius: 12px; background: var(--vp-c-bg-soft); gap: 2px; }
.pg-seg button { flex: 1; height: 30px; border-radius: 9px; font-size: 12.5px; font-weight: 500; text-transform: capitalize; }
.pg-seg button.on { background: var(--vp-c-bg); box-shadow: 0 1px 3px rgb(0 0 0 / .12); }
.pg-code { position: relative; }
.pg-code pre { margin: 0; padding: 12px; border-radius: 12px; background: var(--vp-code-block-bg); font-size: 12px; line-height: 1.5; overflow-x: auto; }
.pg-code button { position: absolute; right: 8px; top: 8px; font-size: 11px; padding: 2px 8px; border-radius: 6px; background: var(--vp-c-bg-soft); }
</style>
