import { GlassLayer, applyGlass, followPointerLight } from '../src/index.js';
import { menu, toast, setDefaultTone } from './shared/ui.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const mapEl = $('#map');

// ================================================================== a small procedural city (seeded, so it is the same every time)
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const WORLD = { w: 6000, h: 4200 };
const coastX = y => 4300 + 260 * Math.sin(y / 620) + 120 * Math.sin(y / 210 + 1);
const river = []; for (let x = -100; x <= 4400; x += 100) river.push([x, 2000 + 260 * Math.sin(x / 700) + 90 * Math.sin(x / 260)]);
const riverY = x => 2000 + 260 * Math.sin(x / 700) + 90 * Math.sin(x / 260);
const parks = Array.from({ length: 9 }, (_, i) => ({ x: 400 + rnd() * 3400, y: 300 + rnd() * 3500, rx: 140 + rnd() * 260, ry: 120 + rnd() * 200, rot: rnd() * 3 }));
parks.push({ x: 2150, y: 1250, rx: 420, ry: 260, rot: .2, name: 'Glasshouse Park' });
const BLOCK = 180;
const blocks = [];
for (let x = 0; x < 4300; x += BLOCK) for (let y = 0; y < WORLD.h; y += BLOCK) {
  if (x + BLOCK > coastX(y)) continue;
  if (Math.abs(riverY(x + BLOCK / 2) - (y + BLOCK / 2)) < 120) continue;
  const b = []; const n = 2 + Math.floor(rnd() * 4);
  for (let i = 0; i < n; i++) b.push([x + 14 + rnd() * 90, y + 14 + rnd() * 90, 30 + rnd() * 60, 30 + rnd() * 60]);
  blocks.push({ x, y, b });
}
const AVENUES = [[720, 'Lens Avenue'], [1440, 'Prism Avenue'], [2160, 'Glass Avenue'], [2880, 'Aperture Avenue'], [3600, 'Harbor Avenue']];
const STREETS = [[540, 'North St'], [1260, 'Crystal St'], [2700, 'Quartz St'], [3420, 'Meridian St']];
const DISTRICTS = [[900, 700, 'NORTH QUARTER'], [2500, 600, 'OLD TOWN'], [3400, 1500, 'HARBOR'], [1000, 2900, 'RIVERSIDE'], [2600, 3300, 'SOUTH BAY'], [5100, 2000, 'GLASS BAY']];
// category: [colour, name, glyph path (24x24, filled white)] — one path so the canvas can draw it with Path2D
const CAT = {
  coffee: ['#a2845e', 'Coffee', 'M5 9h11v4a5 5 0 0 1-10 0zM16 10h1.5a2.5 2.5 0 0 1 0 5H16v-1.6h1.5a.9.9 0 0 0 0-1.8H16z'],
  food: ['#ff9500', 'Restaurant', 'M7 3h1v6h1V3h1v7a2 2 0 0 1-1.2 1.8V21H6.8v-9.2A2 2 0 0 1 5.6 10V3h1v6h.4zM16 3c1.6.4 2.5 3.2 2.5 7H16.4v11h-1.9V4.2c0-.7.6-1.2 1.5-1.2z'],
  park: ['#34c759', 'Park', 'M12 2.5 6 12.5h3.6L6.5 18H11v3.5h2V18h4.5l-3.1-5.5H18z'],
  museum: ['#af52de', 'Museum', 'M3 9.5 12 4l9 5.5zM5 11h2.2v7H5zM9.5 11h2.2v7H9.5zM12.3 11h2.2v7h-2.2zM16.8 11H19v7h-2.2zM3 19h18v2H3z'],
  fuel: ['#0a84ff', 'Charging', 'M13.5 2.5 6 13.2h5.2L10 21.5l7.6-10.8h-5.3z'],
  shop: ['#ff2d55', 'Shop', 'M5.5 8h13l-1.2 12.5H6.7zM8.6 8V7a3.4 3.4 0 0 1 6.8 0v1h-1.7V7a1.7 1.7 0 0 0-3.4 0v1z'],
};
const GLYPH = Object.fromEntries(Object.entries(CAT).map(([k, v]) => [k, new Path2D(v[2])]));
const POIS = [
  ['Lumen Coffee Roasters', 'coffee', 1450, 1180, 4.7], ['Prism Espresso Bar', 'coffee', 2860, 900, 4.5], ['Harbor Beans', 'coffee', 3700, 1700, 4.3],
  ['Refract Kitchen', 'food', 2200, 820, 4.6], ['Saltwater Grill', 'food', 3950, 2400, 4.4], ['Old Town Noodles', 'food', 2620, 560, 4.8], ['Riverside Bistro', 'food', 1180, 2280, 4.2],
  ['Glasshouse Park', 'park', 2150, 1250, 4.9], ['Riverside Gardens', 'park', 900, 2500, 4.6],
  ['Museum of Light', 'museum', 2420, 1500, 4.8], ['Harbor Maritime Museum', 'museum', 3900, 1250, 4.5],
  ['Quartz Supercharger', 'fuel', 1700, 3100, 4.1], ['Aperture EV Hub', 'fuel', 2880, 2700, 4.0],
  ['Facet Design Store', 'shop', 1900, 600, 4.4], ['Crystal Market', 'shop', 1300, 1350, 4.3],
].map(([name, cat, x, y, rating], i) => ({ id: i, name, cat, x, y, rating, photo: 1040 + i * 3 }));
const ME = { x: 1600, y: 1600 };

// ================================================================== camera + drawing
const cam = { x: 1900, y: 1500, z: 0.6 };
const STYLES = {
  explore: { land: '#f2efe9', water: '#a8d4f2', park: '#c8e6b0', block: '#e6e1d8', bld: '#dcd6cb', road: '#ffffff', casing: '#d8d2c6', major: '#ffd97a', majorCasing: '#e6b94c', label: '#5d5a55', district: '#8a8378' },
  driving: { land: '#eceff3', water: '#9cc8ee', park: '#cfe6c4', block: '#e3e6ea', bld: '#d9dde3', road: '#ffffff', casing: '#cdd2d8', major: '#ffb340', majorCasing: '#e69a20', label: '#555', district: '#888' },
  transit: { land: '#f0f0f0', water: '#b5d6ef', park: '#d4e8c8', block: '#e7e7e7', bld: '#dedede', road: '#fafafa', casing: '#d8d8d8', major: '#f2f2f2', majorCasing: '#cfcfcf', label: '#666', district: '#999', lines: true },
  night: { land: '#1d2230', water: '#0e1a2e', park: '#1e3326', block: '#262c3b', bld: '#2e3546', road: '#3a4256', casing: '#2a3142', major: '#5a5f3a', majorCasing: '#3f4230', label: '#c8ccd8', district: '#8790a8' },
  satellite: { land: '#5c6b47', water: '#183a55', park: '#3f5a2e', block: '#7a7466', bld: '#8d877a', road: '#a8a296', casing: '#6b665c', major: '#c9c1ad', majorCasing: '#8c8574', label: '#fff', district: '#eee', noise: true },
};
let style = 'explore';
const canvas = document.createElement('canvas');
const ctx = canvas.getContext('2d');
let dpr = 1, W = 0, H = 0, route = null, dirty = true, hits = [], hoverPoi = null, selected = null;
const lumCanvas = document.createElement('canvas'); lumCanvas.width = 80; lumCanvas.height = 50;
const lumCtx = lumCanvas.getContext('2d', { willReadFrequently: true });
let lumData = null;

function resize() {
  dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
  if (!W || !H) return;
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  dirty = true;
}
const toScreen = (x, y) => [(x - cam.x) * cam.z + W / 2, (y - cam.y) * cam.z + H / 2];
const toWorld = (sx, sy) => [(sx - W / 2) / cam.z + cam.x, (sy - H / 2) / cam.z + cam.y];

function draw() {
  if (!W) return;
  const S = STYLES[style], z = cam.z;
  ctx.setTransform(dpr * z, 0, 0, dpr * z, dpr * (W / 2 - cam.x * z), dpr * (H / 2 - cam.y * z));
  const [x0, y0] = toWorld(0, 0), [x1, y1] = toWorld(W, H);
  // water everywhere, then land up to the coast
  ctx.fillStyle = S.water; ctx.fillRect(x0 - 10, y0 - 10, x1 - x0 + 20, y1 - y0 + 20);
  ctx.beginPath(); ctx.moveTo(-2000, y0 - 200);
  for (let y = y0 - 200; y <= y1 + 200; y += 40) ctx.lineTo(coastX(y), y);
  ctx.lineTo(-2000, y1 + 200); ctx.closePath(); ctx.fillStyle = S.land; ctx.fill();
  if (S.noise) { ctx.save(); ctx.globalAlpha = .18; for (let i = 0; i < 400; i++) { const x = x0 + ((i * 7919) % 1000) / 1000 * (x1 - x0), y = y0 + ((i * 104729) % 1000) / 1000 * (y1 - y0); ctx.fillStyle = i % 2 ? '#2f3a22' : '#8a8a6a'; ctx.fillRect(x, y, 60 / z, 40 / z); } ctx.restore(); }
  // river
  ctx.beginPath(); river.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.strokeStyle = S.water; ctx.lineWidth = 150; ctx.lineCap = 'round'; ctx.stroke();
  // parks
  ctx.fillStyle = S.park;
  for (const p of parks) { ctx.beginPath(); ctx.ellipse(p.x, p.y, p.rx, p.ry, p.rot, 0, Math.PI * 2); ctx.fill(); }
  // blocks + buildings (only when zoomed in enough to read them)
  for (const b of blocks) {
    if (b.x > x1 || b.x + BLOCK < x0 || b.y > y1 || b.y + BLOCK < y0) continue;
    ctx.fillStyle = S.block; ctx.fillRect(b.x + 12, b.y + 12, BLOCK - 24, BLOCK - 24);
    if (z > 0.55) { ctx.fillStyle = S.bld; for (const [bx, by, bw, bh] of b.b) ctx.fillRect(bx, by, Math.min(bw, b.x + BLOCK - 14 - bx), Math.min(bh, b.y + BLOCK - 14 - by)); }
  }
  // streets (grid), then avenues on top
  const line = (ax, ay, bx, by) => { ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); };
  ctx.lineCap = 'butt';
  for (const [w, col] of [[22, S.casing], [16, S.road]]) {
    ctx.strokeStyle = col; ctx.lineWidth = w;
    for (let x = 0; x < 4400; x += BLOCK) if (x > x0 - 50 && x < x1 + 50) line(x, Math.max(0, y0), x, Math.min(WORLD.h, y1));
    for (let y = 0; y < WORLD.h; y += BLOCK) if (y > y0 - 50 && y < y1 + 50) line(Math.max(0, x0), y, Math.min(coastX(y) - 40, x1), y);
  }
  for (const [w, col] of [[44, S.majorCasing], [34, S.major]]) {
    ctx.strokeStyle = col; ctx.lineWidth = w;
    for (const [x] of AVENUES) line(x, -100, x, WORLD.h + 100);
    for (const [y] of STREETS) line(-100, y, coastX(y) - 40, y);
    ctx.beginPath(); ctx.moveTo(300, 3600); ctx.lineTo(3800, 300); ctx.stroke();   // diagonal boulevard
  }
  if (S.lines) { // transit lines
    for (const [col, pts] of [['#ff3b30', [[400, 540], [2880, 540], [2880, 3800]]], ['#0a84ff', [[720, 300], [720, 2700], [3600, 2700]]], ['#34c759', [[1440, 3900], [1440, 1260], [3800, 1260]]]]) {
      ctx.strokeStyle = col; ctx.lineWidth = 14; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
    }
  }
  // route
  if (route) {
    for (const [w, col] of [[40, '#0b5ed7'], [28, '#2f8cff']]) {
      ctx.strokeStyle = col; ctx.lineWidth = w / Math.max(.6, z) * .9; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      ctx.beginPath(); route.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
    }
  }
  // labels in screen space
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (z < 1.3) {
    ctx.font = '700 12px -apple-system, "Segoe UI", system-ui, sans-serif'; ctx.fillStyle = S.district;
    for (const [x, y, n] of DISTRICTS) { const [sx, sy] = toScreen(x, y); ctx.save(); ctx.letterSpacing = '3px'; ctx.fillText(n, sx, sy); ctx.restore(); }
  }
  if (z > .45) {
    ctx.font = '600 11px -apple-system, "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = S.label; ctx.strokeStyle = style === 'night' || style === 'satellite' ? 'rgb(0 0 0 / .6)' : 'rgb(255 255 255 / .9)'; ctx.lineWidth = 3;
    for (const [x, n] of AVENUES) { const [sx] = toScreen(x, 0); const sy = H * .62; ctx.save(); ctx.translate(sx, sy); ctx.rotate(-Math.PI / 2); ctx.strokeText(n, 0, 0); ctx.fillText(n, 0, 0); ctx.restore(); }
    for (const [y, n] of STREETS) { const [, sy] = toScreen(0, y); const sx = W * .55; ctx.strokeText(n, sx, sy); ctx.fillText(n, sx, sy); }
  }
  // pins and my location are part of the map image, so the glass panels refract them like the streets
  hits = [];
  const [mx, my] = toScreen(ME.x, ME.y);
  ctx.fillStyle = 'rgb(10 132 255 / .18)'; ctx.beginPath(); ctx.arc(mx, my, 22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(mx, my, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0a84ff'; ctx.beginPath(); ctx.arc(mx, my, 8, 0, Math.PI * 2); ctx.fill();
  const night = style === 'night' || style === 'satellite';
  for (const p of POIS) {
    const [sx, sy] = toScreen(p.x, p.y);
    if (sx < -40 || sx > W + 40 || sy < -40 || sy > H + 40) continue;
    const sel = p.id === selected, hov = p.id === hoverPoi, r = sel ? 21 : hov ? 17 : z < .5 ? 11 : 15;
    const cy = sy - r - 4;
    ctx.save(); ctx.shadowColor = 'rgb(0 0 0 / .3)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 2;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(sx, cy, r + 2.5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    ctx.fillStyle = CAT[p.cat][0]; ctx.beginPath(); ctx.arc(sx, cy, r, 0, Math.PI * 2); ctx.fill();
    if (sel) { ctx.beginPath(); ctx.moveTo(sx - 6, cy + r); ctx.lineTo(sx, sy); ctx.lineTo(sx + 6, cy + r); ctx.fillStyle = CAT[p.cat][0]; ctx.fill(); }
    const k = r / 15 * .72;
    ctx.save(); ctx.translate(sx - 12 * k, cy - 12 * k); ctx.scale(k, k); ctx.fillStyle = '#fff'; ctx.fill(GLYPH[p.cat]); ctx.restore();
    if (z >= .5 || sel) {
      ctx.font = `${sel ? 700 : 600} ${sel ? 13 : 11.5}px -apple-system, "Segoe UI", system-ui, sans-serif`;
      ctx.lineWidth = 3.5; ctx.strokeStyle = night ? 'rgb(0 0 0 / .7)' : 'rgb(255 255 255 / .95)'; ctx.fillStyle = night ? '#fff' : '#333';
      ctx.strokeText(p.name, sx, sy + 9); ctx.fillText(p.name, sx, sy + 9);
    }
    hits.push({ id: p.id, x: sx, y: cy, r: r + 4 });
  }
  // luminance copy for the CSS-route glass (menus, toasts) that sits over this map
  lumCtx.drawImage(canvas, 0, 0, lumCanvas.width, lumCanvas.height);
  lumData = lumCtx.getImageData(0, 0, lumCanvas.width, lumCanvas.height).data;
}
function mapLuma(el) {
  if (!lumData) return 0.8;
  const r = el.getBoundingClientRect();
  let s = 0, n = 0;
  for (let fx = .1; fx < 1; fx += .2) for (let fy = .1; fy < 1; fy += .2) {
    const i = Math.max(0, Math.min(79, Math.floor((r.left + r.width * fx) / W * 80))), j = Math.max(0, Math.min(49, Math.floor((r.top + r.height * fy) / H * 50)));
    const k = (j * 80 + i) * 4; s += (0.2126 * lumData[k] + 0.7152 * lumData[k + 1] + 0.0722 * lumData[k + 2]) / 255; n++;
  }
  return s / n;
}
setDefaultTone(mapLuma);

// ================================================================== scale bar
function placeMarkers() {
  const m = 80 / cam.z, nice = [20, 50, 100, 200, 500, 1000, 2000, 5000].find(v => v >= m * .6) || 5000;
  $('#scaleBar').style.width = `${nice * cam.z}px`; $('#scaleTxt').textContent = nice >= 1000 ? `${nice / 1000} km` : `${nice} m`;
}
const hitPoi = (x, y) => { for (let i = hits.length - 1; i >= 0; i--) { const h = hits[i]; if (Math.hypot(x - h.x, y - h.y) <= h.r) return h.id; } return null; };

// ================================================================== GPU glass over the map
resize(); draw();
const layer = await GlassLayer.create({ container: mapEl, backdrop: canvas, animated: false, params: { merge: 10 }, light: 'pointer' });
const panelGlass = layer.bind($('#panel'), { interactive: false });
layer.bind($('#ctlTop'), { interactive: false });
layer.bind($('#ctlZoom'), { interactive: false });
layer.bind($('#compass'), { pressScale: 1.08 });
followPointerLight();
(function loop() {
  if (dirty) { draw(); placeMarkers(); layer.refresh(); dirty = false; }
  requestAnimationFrame(loop);
})();
addEventListener('resize', () => { resize(); dirty = true; });

// ================================================================== pan / zoom
let drag = null, vel = [0, 0];
mapEl.addEventListener('pointermove', e => {
  if (drag || e.target.closest?.('.panel, .ctl, .compass, .ui-layer')) return;
  const h = hitPoi(e.clientX, e.clientY);
  if (h !== hoverPoi) { hoverPoi = h; mapEl.style.cursor = h != null ? 'pointer' : ''; dirty = true; }
});
mapEl.addEventListener('pointerdown', e => {
  if (e.target.closest?.('.panel, .ctl, .compass, .ui-layer')) return;
  drag = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y, t: performance.now(), lx: e.clientX, ly: e.clientY };
  try { mapEl.setPointerCapture(e.pointerId); } catch {} mapEl.classList.add('dragging'); vel = [0, 0]; cancelFly();
});
mapEl.addEventListener('pointermove', e => {
  if (!drag) return;
  cam.x = drag.cx - (e.clientX - drag.x) / cam.z; cam.y = drag.cy - (e.clientY - drag.y) / cam.z;
  vel = [(e.clientX - drag.lx), (e.clientY - drag.ly)]; drag.lx = e.clientX; drag.ly = e.clientY;
  dirty = true;
});
mapEl.addEventListener('pointerup', e => {
  if (!drag) return;
  const moved = Math.hypot(e.clientX - drag.x, e.clientY - drag.y);
  drag = null; mapEl.classList.remove('dragging');
  if (moved < 5) { const h = hitPoi(e.clientX, e.clientY); if (h != null) { panel.classList.remove('min'); place(h); return; } }
  // a little inertia
  (function coast() { vel = vel.map(v => v * .9); if (Math.hypot(...vel) < .3) return; cam.x -= vel[0] / cam.z; cam.y -= vel[1] / cam.z; dirty = true; requestAnimationFrame(coast); })();
});
const zoomAt = (f, sx = W / 2, sy = H / 2) => {
  const [wx, wy] = toWorld(sx, sy);
  cam.z = Math.max(.18, Math.min(3, cam.z * f));
  cam.x = wx - (sx - W / 2) / cam.z; cam.y = wy - (sy - H / 2) / cam.z; dirty = true;
};
mapEl.addEventListener('wheel', e => { if (e.target.closest?.('.panel')) return; e.preventDefault(); zoomAt(Math.exp(-e.deltaY * .0015), e.clientX, e.clientY); }, { passive: false });
mapEl.addEventListener('dblclick', e => { if (!e.target.closest?.('.panel, .ctl, .compass') && hitPoi(e.clientX, e.clientY) == null) zoomAt(2, e.clientX, e.clientY); });
$('#zin').onclick = () => zoomAt(1.5); $('#zout').onclick = () => zoomAt(1 / 1.5);
$('#compass').onclick = () => flyTo(1900, 1500, .6);
addEventListener('keydown', e => {
  if (e.target.closest?.('input')) return;
  const k = { ArrowLeft: [-80, 0], ArrowRight: [80, 0], ArrowUp: [0, -80], ArrowDown: [0, 80] }[e.key];
  if (k) { cam.x += k[0] / cam.z; cam.y += k[1] / cam.z; dirty = true; }
  if (e.key === '+' || e.key === '=') zoomAt(1.4); if (e.key === '-') zoomAt(1 / 1.4);
  if (e.key === '/') { e.preventDefault(); $('#q').focus(); }
});
let flying = null;
function cancelFly() { if (flying) cancelAnimationFrame(flying); flying = null; }
function flyTo(x, y, z = cam.z) {
  cancelFly();
  const s = { x: cam.x, y: cam.y, z: cam.z }, t0 = performance.now(), D = 700;
  // keep the target clear of the panel on the left
  const off = innerWidth > 640 ? 190 / z : 0;
  const tick = now => {
    const t = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - t, 3);
    cam.x = s.x + (x - off - s.x) * e; cam.y = s.y + (y - s.y) * e; cam.z = s.z + (z - s.z) * e; dirty = true;
    flying = t < 1 ? requestAnimationFrame(tick) : null;
  };
  flying = requestAnimationFrame(tick);
}

// ================================================================== panel content (height morphs; the GPU glass follows every frame)
const panel = $('#panel'), body = $('#body'), q = $('#q');
const dist = p => Math.hypot(p.x - ME.x, p.y - ME.y);
const fmtDist = m => (m > 950 ? `${(m / 1000).toFixed(1)} km` : `${Math.round(m / 10) * 10} m`);
const ICON = c => `<span class="ic" style="background:${CAT[c][0]}"><svg viewBox="0 0 24 24"><path d="${CAT[c][2]}" fill="#fff"/></svg></span>`;
const SV = p => `<svg viewBox="0 0 24 24">${p}</svg>`;
let saved = new Set([0, 7]), view = 'home', mode = 'drive';
function setBody(html) {
  // measure old → new height so the glass morphs instead of jumping
  const from = panel.offsetHeight;
  body.innerHTML = html;
  panel.style.height = 'auto';
  const to = Math.min(panel.scrollHeight, innerHeight - 24);
  panel.style.height = `${from}px`;
  requestAnimationFrame(() => (panel.style.height = `${to}px`));
}
function home() {
  view = 'home'; selected = null; route = null; dirty = true; 
  setBody(`<div class="chips">${Object.entries(CAT).map(([k, [c, n]]) => `<button class="chip" data-cat="${k}"><i style="background:${c}"></i>${n}</button>`).join('')}</div>
    <h4>Favorites</h4><div class="favs">
      <button class="fav" data-go="me"><span class="ic">${SV('<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z" fill="currentColor"/>')}</span>Home</button>
      <button class="fav" data-poi="9"><span class="ic">${SV('<rect x="4" y="7" width="16" height="13" rx="2" fill="currentColor"/><path d="M9 7V5h6v2" stroke="currentColor" stroke-width="2" fill="none"/>')}</span>Work</button>
      ${[...saved].map(id => `<button class="fav" data-poi="${id}"><span class="ic">${SV('<path d="M12 20s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 7.4 4.5 4.5 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" fill="#ff375f"/>')}</span>${POIS[id].name.split(' ')[0]}</button>`).join('')}
    </div>
    <h4>Recents</h4>${[3, 9, 1].map(id => row(POIS[id])).join('')}
    <h4>Nearby</h4>${POIS.slice().sort((a, b) => dist(a) - dist(b)).slice(0, 3).map(row).join('')}`);
}
const row = p => `<button class="row" data-poi="${p.id}">${ICON(p.cat)}<span><b>${p.name}</b><small>${CAT[p.cat][1]} · ★ ${p.rating}</small></span><span class="dist">${fmtDist(dist(p))}</span></button>`;
function results(list, title) {
  view = 'results';
  setBody(`<h4>${title}</h4>${list.length ? list.map(row).join('') : '<div style="opacity:.6;padding:12px 6px">No places found. Try “coffee” or “museum”.</div>'}`);
}
function place(id) {
  const p = POIS[id]; selected = id; view = 'place'; route = null; dirty = true;
  flyTo(p.x, p.y, Math.max(cam.z, .9));
  const open = p.id % 4 !== 3;
  setBody(`<div class="place"><div class="top"><div><h2>${p.name}</h2><div class="meta">${CAT[p.cat][1]} · ★ ${p.rating} · ${fmtDist(dist(p))}</div></div><button class="round" data-close aria-label="Close">${SV('<path d="m6 6 12 12M18 6 6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>')}</button></div>
    <div class="actions">
      <button class="act primary" data-dir>${SV('<path d="M12 3 4 20l8-4 8 4z" fill="currentColor"/>')}${Math.max(2, Math.round(dist(p) / 320))} min</button>
      <button class="act" data-call>${SV('<path d="M6 3h3l2 5-2 1.5a11 11 0 0 0 5.5 5.5L16 13l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2z" fill="currentColor"/>')}Call</button>
      <button class="act" data-web>${SV('<circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="2" fill="none"/><path d="M3.5 12h17M12 3.5c3 3 3 14 0 17M12 3.5c-3 3-3 14 0 17" stroke="currentColor" stroke-width="1.6" fill="none"/>')}Website</button>
      <button class="act${saved.has(id) ? ' on' : ''}" data-save>${SV(`<path d="M12 20s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 7.4 4.5 4.5 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" ${saved.has(id) ? 'fill="currentColor"' : 'stroke="currentColor" stroke-width="2" fill="none"'}/>`)}${saved.has(id) ? 'Saved' : 'Save'}</button>
    </div>
    <div class="photos">${[0, 1, 2].map(k => `<img src="https://picsum.photos/id/${p.photo + k}/400/300" alt="">`).join('')}</div>
    <div class="facts"><div><span>Hours</span><b class="${open ? 'open' : ''}" style="${open ? '' : 'color:#ff453a'}">${open ? 'Open · closes 22:00' : 'Closed · opens 08:00'}</b></div><div><span>Address</span><b>${12 + p.id * 7} ${AVENUES[p.id % 5][1]}</b></div><div><span>Phone</span><b>+998 71 200 ${String(1000 + p.id * 37).slice(0, 4)}</b></div></div>
  </div>`);
}
function directions() {
  const p = POIS[selected]; view = 'dir';
  // a simple city route: along the street grid, snapped to blocks
  const sx = Math.round(ME.x / BLOCK) * BLOCK, ty = Math.round(p.y / BLOCK) * BLOCK;
  route = [[ME.x, ME.y], [sx, ME.y], [sx, ty], [p.x, ty], [p.x, p.y]]; dirty = true;
  const d = route.reduce((s, pt, i) => i ? s + Math.hypot(pt[0] - route[i - 1][0], pt[1] - route[i - 1][1]) : 0, 0);
  const speed = { drive: 420, walk: 80, transit: 260, bike: 230 }[mode];
  const mins = Math.max(2, Math.round(d / speed));
  const arr = new Date(Date.now() + mins * 60000).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const modes = [['drive', '<path d="M5 16h14v-4l-2-5H7l-2 5zM7 16v2M17 16v2" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/>'], ['walk', '<circle cx="13" cy="4.5" r="2" fill="currentColor"/><path d="m10 21 2-6 3 2v4M8 12l3-4 3 1 2 4M11 8l-1 5" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'], ['transit', '<rect x="6" y="3" width="12" height="14" rx="3" stroke="currentColor" stroke-width="2" fill="none"/><path d="M6 11h12M8 21l2-4M16 21l-2-4" stroke="currentColor" stroke-width="2"/>'], ['bike', '<circle cx="6" cy="16" r="3.5" stroke="currentColor" stroke-width="2" fill="none"/><circle cx="18" cy="16" r="3.5" stroke="currentColor" stroke-width="2" fill="none"/><path d="m6 16 4-7h5l3 7M10 9l2 7" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/>']];
  setBody(`<div class="place"><div class="top"><div><h2 style="font-size:20px">To ${p.name}</h2><div class="meta">From My Location</div></div><button class="round" data-back aria-label="Back">${SV('<path d="M15 4 7 12l8 8" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')}</button></div>
    <div class="modes" data-modes><span class="knob" style="width:calc(25% - 3px);left:calc(${['drive', 'walk', 'transit', 'bike'].indexOf(mode)} * 25% + 3px)"></span>${modes.map(([k, s]) => `<button data-mode="${k}" aria-label="${k}">${SV(s)}</button>`).join('')}</div>
    <div class="eta"><div><b>${mins} min</b><small>${fmtDist(d)} · arrive ${arr}</small></div><button class="go" data-go-nav>Go</button></div>
    <div class="steps">${[['Head east on your street', fmtDist(Math.abs(sx - ME.x) + 20)], [`Turn ${ty > ME.y ? 'right' : 'left'} onto ${AVENUES[Math.max(0, Math.min(4, Math.round(sx / 720) - 1))][1]}`, fmtDist(Math.abs(ty - ME.y))], [`Turn ${p.x > sx ? 'left' : 'right'} and continue`, fmtDist(Math.abs(p.x - sx))], ['Arrive at destination', '']].map(([t, m]) => `<div class="step">${SV('<path d="M12 20V6M6 11l6-6 6 6" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')}<span style="flex:1">${t}</span><span style="opacity:.6">${m}</span></div>`).join('')}</div></div>`);
  // fit the route
  const xs = route.map(r => r[0]), ys = route.map(r => r[1]);
  const z = Math.min(1.4, Math.min((W - 440) / (Math.max(...xs) - Math.min(...xs) + 300), (H - 120) / (Math.max(...ys) - Math.min(...ys) + 300)));
  flyTo((Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2, Math.max(.3, z));
}
function navigate() {
  const p = POIS[selected]; view = 'nav';
  panel.classList.remove('min');
  setBody(`<div class="nav-banner">${SV('<path d="M12 20V6M6 11l6-6 6 6" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')}<div><b>300 m</b><span style="opacity:.7">Head east toward ${p.name}</span></div><button class="end" data-end>End</button></div>`);
  flyTo(ME.x, ME.y, 1.6);
  toast('Navigation started', { icon: 'info' });
}

// panel events
body.addEventListener('click', e => {
  const t = e.target;
  const r = t.closest('[data-poi]'); if (r) return place(+r.dataset.poi);
  const c = t.closest('[data-cat]'); if (c) { const k = c.dataset.cat; q.value = CAT[k][1]; $('#searchBox').classList.add('has'); return results(POIS.filter(p => p.cat === k).sort((a, b) => dist(a) - dist(b)), `${CAT[k][1]} nearby`); }
  if (t.closest('[data-go="me"]')) return locate();
  if (t.closest('[data-close]')) { q.value = ''; $('#searchBox').classList.remove('has'); return home(); }
  if (t.closest('[data-dir]')) return directions();
  if (t.closest('[data-back]')) return place(selected);
  if (t.closest('[data-call]')) return toast(`Calling ${POIS[selected].name}…`, { icon: 'info' });
  if (t.closest('[data-web]')) return toast('Websites are not part of this demo', { icon: 'info' });
  if (t.closest('[data-save]')) { saved.has(selected) ? saved.delete(selected) : saved.add(selected); toast(saved.has(selected) ? 'Saved to Favorites' : 'Removed from Favorites', { icon: saved.has(selected) ? 'heart' : 'info' }); return place(selected); }
  const m = t.closest('[data-mode]'); if (m) { mode = m.dataset.mode; return directions(); }
  if (t.closest('[data-go-nav]')) return navigate();
  if (t.closest('[data-end]')) return place(selected);
});
q.addEventListener('input', () => {
  const v = q.value.trim().toLowerCase();
  $('#searchBox').classList.toggle('has', !!v);
  if (!v) return home();
  results(POIS.filter(p => (p.name + ' ' + CAT[p.cat][1]).toLowerCase().includes(v)).sort((a, b) => dist(a) - dist(b)), 'Results');
});
q.addEventListener('keydown', e => { if (e.key === 'Enter') { const f = $('[data-poi]', body); if (f) place(+f.dataset.poi); } if (e.key === 'Escape') { q.value = ''; q.blur(); home(); } });
q.addEventListener('focus', () => panel.classList.remove('min'));
$('#clearQ').onclick = () => { q.value = ''; $('#searchBox').classList.remove('has'); home(); q.focus(); };
$('#collapse').onclick = () => {
  const from = panel.offsetHeight;
  panel.classList.toggle('min');
  panel.style.height = 'auto'; const to = panel.scrollHeight; panel.style.height = `${from}px`;
  requestAnimationFrame(() => (panel.style.height = `${to}px`));
};


// controls
function locate() { flyTo(ME.x, ME.y, 1.2); toast('Showing your location', { icon: 'info', duration: 1200 }); }
$('#locate').onclick = locate;
$('#styleBtn').onclick = e => {
  e.stopPropagation();
  menu($('#styleBtn'), [{ header: 'Map Style' }, ...[['explore', 'Explore'], ['driving', 'Driving'], ['transit', 'Transit'], ['satellite', 'Satellite'], ['night', 'Night']].map(([k, n]) => ({ label: n, checked: style === k, action: () => { style = k; mapEl.classList.toggle('night', k === 'night'); mapEl.classList.toggle('sat', k === 'satellite'); dirty = true; } }))], { align: 'end' });
};
home();
panel.style.height = `${panel.scrollHeight}px`;
window.maps = { cam, layer, place, flyTo };
