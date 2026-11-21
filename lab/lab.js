import { GlassRenderer, DEFAULTS, MAX_SHAPES } from '../src/index.js';
import { SCENES, PHOTO_IDS, photoState, loadPhoto } from './scenes.js';

// ---------------------------------------------------------------- icons
const I = {
  house: '<path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" fill="currentColor"/>',
  grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="2" fill="currentColor"/><rect x="13.5" y="3.5" width="7" height="7" rx="2" fill="currentColor"/><rect x="3.5" y="13.5" width="7" height="7" rx="2" fill="currentColor"/><rect x="13.5" y="13.5" width="7" height="7" rx="2" fill="currentColor"/>',
  music: '<path d="M9 18.5a2.5 2.5 0 1 1-2.5-2.5H9V5l11-2v13.5a2.5 2.5 0 1 1-2.5-2.5H20V7L9 9z" fill="currentColor"/>',
  person: '<circle cx="12" cy="8" r="4.2" fill="currentColor"/><path d="M4 20.5c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5z" fill="currentColor"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" stroke-width="2.4" fill="none"/><path d="m15.5 15.5 5 5" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
  back: '<path d="M15 4 7 12l8 8" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  plus: '<path d="M12 4v16M4 12h16" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
  more: '<circle cx="5" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="19" cy="12" r="2" fill="currentColor"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 7.4 4.5 4.5 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" fill="currentColor"/>',
  share: '<path d="M12 3v12M7.5 7.5 12 3l4.5 4.5" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 11v8.5h12V11" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  play: '<path d="M7 4.5v15l13-7.5z" fill="currentColor"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z" fill="currentColor"/>',
  photo: '<rect x="3" y="5" width="18" height="14" rx="3" stroke="currentColor" stroke-width="2" fill="none"/><path d="m5 17 5-5 4 4 2-2 3 3" stroke="currentColor" stroke-width="2" fill="none"/>',
  doc: '<path d="M6 3h8l4 4v14H6z" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/>',
};
const svg = (name) => `<svg viewBox="0 0 24 24">${I[name]}</svg>`;

// ---------------------------------------------------------------- state
const params = { ...DEFAULTS, merge: 14 };
const state = {
  scene: 'photo', layout: 'ios', lightMode: 'pointer', scroll: 0, scrollSpeed: 60,
  pointer: { x: innerWidth / 2, y: innerHeight / 3 }, menuOpen: false, appearTarget: 1,
};
let shapes = [];

// ---------------------------------------------------------------- springs
function spring(v) { return { x: v, v: 0, t: v }; }
function stepSpring(s, dt, k = 260, c = 22) {
  const a = k * (s.t - s.x) - c * s.v;
  s.v += a * dt; s.x += s.v * dt;
}

function makeShape(o) {
  const s = {
    id: o.id, content: o.content || '', tint: o.tint || [0, 0, 0, 0], interactive: o.interactive !== false,
    g: { x: spring(o.x), y: spring(o.y), w: spring(o.w), h: spring(o.h), r: spring(o.radius ?? 9999) },
    press: spring(0), appear: spring(o.appear ?? 1), dark: 0, darkTarget: 0, stretchX: spring(0), stretchY: spring(0),
    onClick: o.onClick, px: 0, py: 0, el: document.createElement('div'),
  };
  s.el.className = 'glass-content';
  s.el.innerHTML = s.content;
  return s;
}
function setGeom(s, o, jump = false) {
  for (const k of ['x', 'y', 'w', 'h']) if (o[k] !== undefined) { s.g[k].t = o[k]; if (jump) { s.g[k].x = o[k]; s.g[k].v = 0; } }
  if (o.radius !== undefined) { s.g.r.t = o.radius; if (jump) { s.g.r.x = o.radius; s.g.r.v = 0; } }
}

// ---------------------------------------------------------------- layouts
function area() {
  const W = innerWidth, H = innerHeight;
  const right = W > 900 && !panel.classList.contains('collapsed') ? 360 : 0;
  return { W: W - right, H };
}

const LAYOUTS = {
  ios: { name: 'iOS bars + morph', build() {
    const { W, H } = area();
    const barW = Math.min(330, W - 120), bx = (W - barW - 76) / 2;
    const menuBtn = makeShape({ id: 'menu', x: W - 72, y: 24, w: 48, h: 48, content: svg('plus') });
    menuBtn.onClick = () => toggleMenu(menuBtn);
    return [
      makeShape({ id: 'back', x: 24, y: 24, w: 48, h: 48, content: svg('back') }),
      makeShape({ id: 'pair', x: W - 72 - 14 - 100, y: 24, w: 100, h: 48, content: `<div class="pair">${svg('heart')}${svg('share')}</div>` }),
      menuBtn,
      makeShape({ id: 'tabbar', x: bx, y: H - 94, w: barW, h: 64,
        content: `<div class="tabs"><div class="tab sel">${svg('house')}Home</div><div class="tab">${svg('grid')}Browse</div><div class="tab">${svg('music')}Library</div><div class="tab">${svg('person')}Profile</div></div>` }),
      makeShape({ id: 'search', x: bx + barW + 12, y: H - 94, w: 64, h: 64, content: svg('search') }),
      makeShape({ id: 'pill', x: W / 2 - 80, y: H / 2 - 26, w: 160, h: 52, content: `<span>${svg('play')}</span>&nbsp;&nbsp;Play` , tint: [0.04, 0.52, 1.0, 0.0] }),
    ];
  } },
  controls: { name: 'Controls & panels', build() {
    const { W, H } = area();
    return [
      makeShape({ id: 'side', x: 24, y: 24, w: Math.min(300, W * .35), h: H - 48, radius: 34,
        content: `<div class="panel-text"><div class="big">Sidebar</div>${['photo', 'music', 'doc', 'heart', 'bolt'].map((n, i) => `<div class="row">${svg(n)}${['Photos', 'Music', 'Documents', 'Favorites', 'Shortcuts'][i]}</div>`).join('')}</div>` }),
      makeShape({ id: 'tog', x: W * .5, y: 60, w: 70, h: 32, radius: 16, content: '' }),
      makeShape({ id: 'b1', x: W * .5, y: 120, w: 110, h: 48, content: 'Cancel' }),
      makeShape({ id: 'b2', x: W * .5 + 122, y: 120, w: 110, h: 48, content: 'Done', tint: [0.04, 0.52, 1, .55] }),
      makeShape({ id: 'knob', x: W * .5 + 40, y: 210, w: 64, h: 40, content: '<span class="knob-label">50%</span>' }),
      makeShape({ id: 'card', x: W * .5, y: 290, w: Math.min(380, W * .45), h: 220, radius: 38,
        content: '<div class="panel-text"><div class="big">Now Playing</div><div class="row">Liquid Glass · WWDC25</div></div>' }),
    ];
  } },
  merge: { name: 'Merge playground', build() {
    const { W, H } = area();
    return [0, 1, 2, 3].map(i => makeShape({ id: 'blob' + i, x: W / 2 - 160 + i * 92, y: H / 2 - 45, w: 90, h: 90,
      content: svg(['bolt', 'heart', 'music', 'search'][i]) }));
  } },
  lens: { name: 'Single big lens', build() {
    const { W, H } = area();
    return [makeShape({ id: 'lens', x: W / 2 - 200, y: H / 2 - 130, w: 400, h: 260, radius: 64, content: '' })];
  } },
  buttons: { name: 'Button sizes', build() {
    const { W, H } = area();
    const out = []; let y = 40;
    [[36, 36], [44, 44], [64, 64], [120, 44], [200, 56], [280, 80], [360, 120]].forEach(([w, h], i) => {
      out.push(makeShape({ id: 'bs' + i, x: 40 + (i % 2) * 20, y, w, h, content: `${w}×${h}` })); y += h + 16;
    });
    return out;
  } },
};

function toggleMenu(s) {
  const { W } = area();
  state.menuOpen = !state.menuOpen;
  if (state.menuOpen) {
    setGeom(s, { x: W - 24 - 230, y: 24, w: 230, h: 250, radius: 30 });
    s.el.innerHTML = `<div class="menu">${[['photo', 'New Photo'], ['doc', 'New Document'], ['music', 'New Playlist'], ['bolt', 'Shortcut']].map(([i, t]) => `<div>${svg(i)}${t}</div>`).join('')}</div>`;
    s.el.style.opacity = 0; setTimeout(() => (s.el.style.opacity = 1), 140);
  } else {
    setGeom(s, { x: W - 72, y: 24, w: 48, h: 48, radius: 24 });
    s.el.innerHTML = svg('plus');
  }
  // controls the menu grows over dematerialize (lensing fades out) and come back when it closes
  const m = state.menuOpen ? { x: W - 24 - 230, y: 24, w: 230, h: 250 } : null;
  for (const o of shapes) {
    if (o === s) continue;
    const covered = m && o.g.x.t < m.x + m.w + 16 && o.g.x.t + o.g.w.t > m.x - 16 && o.g.y.t < m.y + m.h + 16 && o.g.y.t + o.g.h.t > m.y - 16;
    o.appear.t = covered ? 0 : 1;
  }
}

function buildLayout() {
  overlay.innerHTML = '';
  state.menuOpen = false;
  shapes = LAYOUTS[state.layout].build().slice(0, MAX_SHAPES);
  shapes.forEach(s => overlay.appendChild(s.el));
}

// ---------------------------------------------------------------- canvas / renderer
const canvas = document.getElementById('gl');
const overlay = document.getElementById('overlay');
const panel = document.getElementById('panel');
const bg = document.createElement('canvas');
const bgCtx = bg.getContext('2d');
const lum = document.createElement('canvas'); lum.width = 96; lum.height = 64;
const lumCtx = lum.getContext('2d', { willReadFrequently: true });
let dpr = 1, renderer;

function resize() {
  dpr = Math.min(devicePixelRatio || 1, 2);
  const w = Math.round(innerWidth * dpr), h = Math.round(innerHeight * dpr);
  canvas.width = bg.width = w; canvas.height = bg.height = h;
}

// adaptive luminance under each shape (CPU, downsampled backdrop)
let lumData = null, lumFrame = 0;
function updateLuminance() {
  lumCtx.drawImage(bg, 0, 0, lum.width, lum.height);
  lumData = lumCtx.getImageData(0, 0, lum.width, lum.height).data;
}
function regionLuma(x, y, w, h) {
  if (!lumData) return 1;
  const sx = lum.width / innerWidth, sy = lum.height / innerHeight;
  const x0 = Math.max(0, Math.floor((x - 8) * sx)), x1 = Math.min(lum.width - 1, Math.ceil((x + w + 8) * sx));
  const y0 = Math.max(0, Math.floor((y - 8) * sy)), y1 = Math.min(lum.height - 1, Math.ceil((y + h + 8) * sy));
  let sum = 0, n = 0;
  for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
    const k = (j * lum.width + i) * 4;
    const r = (lumData[k] / 255) ** 2.2, g = (lumData[k + 1] / 255) ** 2.2, b = (lumData[k + 2] / 255) ** 2.2;
    sum += (0.2126 * r + 0.7152 * g + 0.0722 * b) ** (1 / 2.2); n++;
  }
  return n ? sum / n : 1;
}

// ---------------------------------------------------------------- pointer interaction
let drag = null;
function hit(x, y) {
  for (let i = shapes.length - 1; i >= 0; i--) {
    const s = shapes[i];
    if (s.appear.x < .5) continue;
    const gx = s.g.x.x, gy = s.g.y.x, gw = s.g.w.x, gh = s.g.h.x;
    if (x >= gx && x <= gx + gw && y >= gy && y <= gy + gh) return s;
  }
  return null;
}
canvas.addEventListener('pointerdown', e => {
  const s = hit(e.clientX, e.clientY);
  if (!s) return;
  canvas.setPointerCapture(e.pointerId);
  drag = { s, ox: e.clientX - s.g.x.t, oy: e.clientY - s.g.y.t, sx: e.clientX, sy: e.clientY, lx: e.clientX, ly: e.clientY, moved: false };
  s.press.t = 1;
});
canvas.addEventListener('pointermove', e => {
  state.pointer = { x: e.clientX, y: e.clientY };
  if (!drag) { canvas.style.cursor = hit(e.clientX, e.clientY) ? 'grab' : 'default'; return; }
  const { s } = drag;
  if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 4) drag.moved = true;
  if (drag.moved) {
    s.g.x.t = e.clientX - drag.ox; s.g.y.t = e.clientY - drag.oy;
    // gel-like stretch along the motion direction
    s.stretchX.t = Math.max(-.25, Math.min(.25, (e.clientX - drag.lx) * .02));
    s.stretchY.t = Math.max(-.25, Math.min(.25, (e.clientY - drag.ly) * .02));
  }
  drag.lx = e.clientX; drag.ly = e.clientY;
});
const endDrag = () => {
  if (!drag) return;
  const { s, moved } = drag;
  s.press.t = 0; s.stretchX.t = 0; s.stretchY.t = 0;
  if (!moved && s.onClick) s.onClick();
  drag = null;
};
canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', endDrag);
canvas.addEventListener('wheel', e => { state.scroll += e.deltaY; e.preventDefault(); }, { passive: false });

let deviceAngle = null;
addEventListener('deviceorientation', e => {
  if (e.gamma == null) return;
  deviceAngle = Math.atan2(-(e.beta - 45) / 45, -e.gamma / 45);
});

// drop an image anywhere
addEventListener('dragover', e => e.preventDefault());
addEventListener('drop', e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) useFile(f); });
addEventListener('paste', e => { const f = [...e.clipboardData.files][0]; if (f) useFile(f); });
function useFile(f) {
  const img = new Image();
  img.onload = () => { photoState.user = img; setScene('photo'); };
  img.src = URL.createObjectURL(f);
}

// ---------------------------------------------------------------- panel UI
const SLIDERS = [
  ['Lensing', [['refraction', 'Refraction', 0, 3, .01], ['bezel', 'Bezel width', 2, 80, 1], ['thickness', 'Thickness', 0, 60, .5], ['depth', 'Depth', 0, 40, .5], ['ior', 'IOR', 1, 2.4, .01], ['profile', 'Bezel profile', 1, 8, .1], ['lensSign', 'Lens direction', -1, 1, 2], ['dispersion', 'Dispersion', 0, 2, .01]]],
  ['Scattering & tone', [['frost', 'Frost radius', 0, 30, .5], ['frostMix', 'Frost mix', 0, 1, .01], ['saturation', 'Saturation', 0, 2.5, .01], ['brightness', 'Brightness', .5, 1.5, .01], ['veil', 'Adaptive veil', 0, .8, .01]]],
  ['Light', [['specular', 'Specular', 0, 2, .01], ['rimWidth', 'Rim width', .3, 6, .1], ['innerShadow', 'Inner shade', 0, 1, .01], ['lightAngle', 'Light angle', -3.14, 3.14, .01]]],
  ['Shadow', [['shadow', 'Shadow', 0, 1, .01], ['shadowBlur', 'Shadow blur', 0, 80, 1], ['shadowOffset', 'Shadow offset', 0, 40, 1]]],
  ['Shape', [['cornerN', 'Corner smooth', 2, 6, .1], ['merge', 'Merge spacing', 0, 80, 1], ['sizeScaling', 'Size scaling', 0, 2, .01]]],
];
const inputs = {};
function buildSliders() {
  const root = document.getElementById('sliders');
  root.innerHTML = '';
  for (const [title, list] of SLIDERS) {
    root.insertAdjacentHTML('beforeend', `<div class="group-title">${title}</div>`);
    for (const [key, label, min, max, step] of list) {
      const row = document.createElement('label'); row.className = 'slider';
      row.innerHTML = `<span>${label}</span><input type="range" min="${min}" max="${max}" step="${step}"><output></output>`;
      const inp = row.querySelector('input'), out = row.querySelector('output');
      inp.value = params[key]; out.textContent = (+params[key]).toFixed(step < 1 ? 2 : 0);
      inp.addEventListener('input', () => { params[key] = +inp.value; out.textContent = (+inp.value).toFixed(step < 1 ? 2 : 0); if (key === 'lightAngle') { state.lightMode = 'fixed'; lightSel.value = 'fixed'; } });
      inputs[key] = { inp, out, step };
      root.appendChild(row);
    }
  }
}
function syncSliders() {
  for (const [k, { inp, out, step }] of Object.entries(inputs)) { inp.value = params[k]; out.textContent = (+params[k]).toFixed(step < 1 ? 2 : 0); }
  document.getElementById('variant').value = params.variant;
}

const PRESETS = {
  regular: { ...DEFAULTS, merge: 14 },
  clear: { ...DEFAULTS, merge: 14, variant: 1, frost: 1.5, frostMix: .3, veil: .1, saturation: 1.15, specular: 1.1, shadow: .12 },
  thick: { ...DEFAULTS, merge: 14, bezel: 40, thickness: 36, depth: 10, dispersion: .7, refraction: 1.2 },
  physical: { ...DEFAULTS, merge: 14, lensSign: 1, refraction: 1.3 },
};

const sceneSel = document.getElementById('scene');
const layoutSel = document.getElementById('layout');
const lightSel = document.getElementById('lightMode');
for (const [k, v] of Object.entries(SCENES)) sceneSel.add(new Option(v.name, k));
for (const [k, v] of Object.entries(LAYOUTS)) layoutSel.add(new Option(v.name, k));
function setScene(k) { state.scene = k; sceneSel.value = k; }
sceneSel.onchange = () => setScene(sceneSel.value);
layoutSel.onchange = () => { state.layout = layoutSel.value; buildLayout(); };
lightSel.onchange = () => (state.lightMode = lightSel.value);
document.getElementById('variant').onchange = e => (params.variant = +e.target.value);
document.getElementById('debug').onchange = e => (params.debug = +e.target.value);
document.getElementById('scrollSpeed').oninput = e => (state.scrollSpeed = +e.target.value);
document.getElementById('nextPhoto').onclick = () => {
  photoState.user = null;
  const i = (PHOTO_IDS.findIndex(id => photoState.src.includes(`/id/${id}/`)) + 1) % PHOTO_IDS.length;
  photoState.src = `https://picsum.photos/id/${PHOTO_IDS[i]}/2400/1600`; loadPhoto(photoState.src); setScene('photo');
};
document.getElementById('file').onchange = e => e.target.files[0] && useFile(e.target.files[0]);
document.getElementById('appear').onclick = () => { state.appearTarget = state.appearTarget ? 0 : 1; shapes.forEach(s => (s.appear.t = state.appearTarget)); };
document.getElementById('copy').onclick = () => navigator.clipboard?.writeText(JSON.stringify(params, null, 2));
document.getElementById('reset').onclick = () => { Object.assign(params, PRESETS.regular); syncSliders(); };
document.querySelectorAll('[data-preset]').forEach(b => (b.onclick = () => { Object.assign(params, PRESETS[b.dataset.preset]); syncSliders(); }));
document.getElementById('collapse').onclick = () => { panel.classList.toggle('collapsed'); buildLayout(); };

// URL hash state for reproducible screenshots: #scene=zebra&layout=lens&scroll=300
function readHash() {
  const h = new URLSearchParams(location.hash.slice(1));
  if (h.get('scene') && SCENES[h.get('scene')]) state.scene = h.get('scene');
  if (h.get('layout') && LAYOUTS[h.get('layout')]) state.layout = h.get('layout');
  if (h.has('scroll')) state.scroll = +h.get('scroll');
  if (h.has('speed')) state.scrollSpeed = +h.get('speed');
  if (h.get('preset') && PRESETS[h.get('preset')]) Object.assign(params, PRESETS[h.get('preset')]);
  if (h.has('debug')) params.debug = +h.get('debug');
  if (h.get('panel') === '0') panel.classList.add('collapsed');
  for (const k of Object.keys(DEFAULTS)) if (h.has(k)) params[k] = +h.get(k);
  sceneSel.value = state.scene; layoutSel.value = state.layout;
  document.getElementById('scrollSpeed').value = state.scrollSpeed;
  document.getElementById('debug').value = params.debug;
}

// ---------------------------------------------------------------- frame loop
let last = performance.now(), t0 = last, frames = 0, fpsT = last;
const fpsEl = document.getElementById('fps');

function frame(now) {
  const dt = Math.min(.033, (now - last) / 1000); last = now;
  const time = (now - t0) / 1000;
  state.scroll += state.scrollSpeed * dt;
  if (canvas.width !== Math.round(innerWidth * dpr) || !canvas.width) resize();
  if (!canvas.width || !canvas.height) { requestAnimationFrame(frame); return; }

  // backdrop
  const scene = SCENES[state.scene];
  bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  scene.draw(bgCtx, innerWidth, innerHeight, time, state.scroll);
  renderer.setBackdrop(bg);
  if (lumFrame++ % 3 === 0) updateLuminance();

  // light direction
  if (state.lightMode === 'pointer') {
    const { W, H } = area();
    params.lightAngle = Math.atan2(state.pointer.y - H / 2 + H * .6, state.pointer.x - W / 2 + W * .6) + Math.PI;
  } else if (state.lightMode === 'auto') params.lightAngle = -2.3 + Math.sin(time * .7) * .9;
  else if (state.lightMode === 'device' && deviceAngle != null) params.lightAngle = deviceAngle;
  if (inputs.lightAngle && state.lightMode !== 'fixed') { inputs.lightAngle.inp.value = params.lightAngle; inputs.lightAngle.out.textContent = params.lightAngle.toFixed(2); }

  const list = [];
  for (const s of shapes) {
    for (const k of ['x', 'y', 'w', 'h', 'r']) stepSpring(s.g[k], dt, 210, 21);
    stepSpring(s.press, dt, 420, 16);          // underdamped → bounce
    stepSpring(s.appear, dt, 120, 20);
    stepSpring(s.stretchX, dt, 300, 18); stepSpring(s.stretchY, dt, 300, 18);

    const pr = Math.max(0, s.press.x);
    const scale = 1 + .08 * pr;
    const sx = 1 + Math.abs(s.stretchX.x) - Math.abs(s.stretchY.x) * .5;
    const sy = 1 + Math.abs(s.stretchY.x) - Math.abs(s.stretchX.x) * .5;
    const w = s.g.w.x * scale * sx, h = s.g.h.x * scale * sy;
    const x = s.g.x.x + (s.g.w.x - w) / 2, y = s.g.y.x + (s.g.h.x - h) / 2;

    // adaptivity: small elements flip quickly with hysteresis, large ones change slowly
    const L = regionLuma(x, y, w, h);
    const large = Math.min(w, h) > 150;
    if (params.variant === 1) s.darkTarget = 1;     // clear: light glyphs, no flip
    else if (s.darkTarget < .5 && L < (large ? .35 : .45)) s.darkTarget = 1;
    else if (s.darkTarget >= .5 && L > (large ? .65 : .55)) s.darkTarget = 0;
    s.dark += (s.darkTarget - s.dark) * Math.min(1, dt * (large ? 3 : 9));

    if (drag?.s === s) { s.px = state.pointer.x; s.py = state.pointer.y; }
    const appear = Math.max(0, Math.min(1, s.appear.x));
    list.push({ x, y, w, h, radius: s.g.r.x, press: pr, dark: s.dark, appear, tint: s.tint, px: s.px, py: s.py });

    // overlay content follows the glass; glyph colour follows the adaptive layer
    const fg = Math.round(255 * s.dark);
    s.el.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;--fg:${fg},${fg},${fg};opacity:${appear};transform:scale(${1 + .02 * pr})`;
  }
  renderer.render(params, list, time, dpr);
  if (inspectReq) { const r = inspectReq; inspectReq = null; showInspect(r, canvas.toDataURL('image/png')); }

  frames++;
  if (now - fpsT > 500) { fpsEl.textContent = `${Math.round(frames * 1000 / (now - fpsT))} fps`; frames = 0; fpsT = now; }
  requestAnimationFrame(frame);
}

// debug: magnified capture of a canvas region, e.g. __lab.inspect(100, 500, 3); __lab.inspect() closes
let inspectReq = null, inspectEl = null;
function showInspect({ x, y, s }, url) {
  inspectEl?.remove();
  inspectEl = document.createElement('div');
  inspectEl.style.cssText = `position:fixed;inset:0;z-index:30;overflow:hidden;background:#000`;
  const img = new Image(); img.src = url;
  img.style.cssText = `position:absolute;left:0;top:0;width:${innerWidth}px;height:${innerHeight}px;transform-origin:0 0;transform:scale(${s}) translate(${-x}px,${-y}px);image-rendering:auto`;
  inspectEl.appendChild(img); document.body.appendChild(inspectEl);
}
function inspect(x, y, s = 3) {
  if (x === undefined) { inspectEl?.remove(); inspectEl = null; return; }
  inspectReq = { x, y, s };
}

async function main() {
  try {
    resize();
    renderer = await GlassRenderer.create(canvas);
  } catch (err) {
    const el = document.getElementById('error');
    el.hidden = false; el.textContent = `WebGPU could not start: ${err.message}. Use a recent Chrome / Edge / Safari 26.`;
    return;
  }
  buildSliders();
  readHash();
  syncSliders();
  buildLayout();
  addEventListener('resize', () => { resize(); buildLayout(); });
  addEventListener('hashchange', () => { readHash(); syncSliders(); buildLayout(); });
  window.__lab = { params, state, shapes: () => shapes, inspect, renderer: () => renderer };
  requestAnimationFrame(frame);
}
main();
