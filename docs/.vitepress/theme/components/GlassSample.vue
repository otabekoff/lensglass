<script setup>
// Small live example for guide pages: one glass element over a backdrop, CSS route.
import { ref, onMounted, onBeforeUnmount } from 'vue';
const props = defineProps({
  preset: { type: String, default: 'regular' },
  backdrop: { type: String, default: 'photo' },   // photo | dark | stripes | text
  shape: { type: String, default: 'pill' },       // pill | circle | card
  label: { type: String, default: 'Glass' },
  params: { type: Object, default: () => ({}) },
});
const BG = {
  photo: 'center / cover url(https://picsum.photos/id/1043/1200/600)',
  dark: 'center / cover url(https://picsum.photos/id/1069/1200/600)',
  stripes: 'repeating-linear-gradient(115deg,#ff3b30 0 30px,#ff9500 30px 60px,#ffcc00 60px 90px,#34c759 90px 120px,#0a84ff 120px 150px,#af52de 150px 180px)',
  text: '#fff',
};
const el = ref(null);
let g = null;
onMounted(async () => {
  const { applyGlass } = await import('../../../../src/index.js');
  g = applyGlass(el.value, { preset: props.preset, params: props.params });
});
onBeforeUnmount(() => g?.destroy());
</script>

<template>
  <div class="gs" :style="{ background: BG[backdrop] }">
    <p v-if="backdrop === 'text'" class="gs-text">The rim of the glass lenses this text; the centre stays clear. The rim of the glass lenses this text; the centre stays clear. The rim of the glass lenses this text.</p>
    <div ref="el" :class="['gs-el', shape]">{{ label }}</div>
  </div>
</template>

<style scoped>
.gs { position: relative; height: 170px; border-radius: 18px; overflow: hidden; display: grid; place-items: center; margin: 16px 0; box-shadow: 0 0 0 1px var(--vp-c-divider); }
.gs-text { position: absolute; inset: 0; margin: 0; padding: 18px; color: #111; font-size: 17px; line-height: 1.6; }
.gs-el { font-weight: 600; font-size: 15px; display: grid; place-items: center; }
.gs-el.pill { height: 56px; padding: 0 28px; border-radius: 28px; }
.gs-el.circle { width: 72px; height: 72px; border-radius: 50%; }
.gs-el.card { width: 240px; height: 110px; border-radius: 26px; }
</style>
