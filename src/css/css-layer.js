// Fallback used by GlassLayer.create() when WebGPU is unavailable: same API, CSS/SVG route.
// The backdrop becomes a real element inside the container and bound elements become CssGlass.

import { applyGlass } from './glass-css.js';
import { resolveParams } from '../core/params.js';
import { luma255 } from '../core/math.js';

const LUM_W = 96, LUM_H = 64;

export class CssGlassLayer {
  constructor(o) {
    this.mode = 'css';
    this.container = o.container;
    this.fit = o.fit || 'cover';
    this._preset = o.preset || 'regular';
    this._overrides = { ...o.params };
    this.params = resolveParams(this._preset, this._overrides);
    this.bound = new Map();
    const cs = getComputedStyle(this.container);
    if (cs.position === 'static') this.container.style.position = 'relative';
    this.container.style.isolation = 'isolate';
    this.setBackdrop(o.backdrop);
  }

  setBackdrop(src) {
    cancelAnimationFrame(this._raf);
    this._bgEl?.remove();
    if (!src) return;
    let el;
    if (typeof src === 'string') { el = new Image(); el.crossOrigin = 'anonymous'; el.src = src; el.alt = ''; }
    else if (typeof src === 'function') {
      el = document.createElement('canvas');
      const ctx = el.getContext('2d'), t0 = performance.now();
      const draw = () => {
        const r = this.container.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
        const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
        if (el.width !== w || el.height !== h) { el.width = w; el.height = h; }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        src(ctx, r.width, r.height, (performance.now() - t0) / 1000);
        this._raf = requestAnimationFrame(draw);
      };
      draw();
    } else if (src.isConnected) { this._bgEl = null; return; } // already on the page: glass sees it live
    else el = src;
    el.setAttribute('aria-hidden', 'true');
    // no pointer-events:none here: DOM hit-testing must see the backdrop for tone sampling
    Object.assign(el.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', objectFit: this.fit, zIndex: '-1', display: 'block' });
    this.container.prepend(el);
    this._bgEl = el;
    this._lum = null;
    if (el instanceof HTMLImageElement && !el.complete) el.addEventListener('load', () => { this._lumDirty = true; for (const g of this.bound.values()) g.update({}); }, { once: true });
  }

  /** Mean luminance of the backdrop under `el`, read from the backdrop pixels (null if unreadable). */
  _lumAt(el) {
    const src = this._bgEl;
    if (!src) return null;
    const now = performance.now();
    const live = src instanceof HTMLVideoElement || src instanceof HTMLCanvasElement;
    if (!this._lum || (live && now - this._lumT > 200) || this._lumDirty) {
      const sw = src.videoWidth || src.naturalWidth || src.width, sh = src.videoHeight || src.naturalHeight || src.height;
      if (!sw || !sh) return null;
      const c = this._lumCanvas ||= Object.assign(document.createElement('canvas'), { width: LUM_W, height: LUM_H });
      const ctx = c.getContext('2d', { willReadFrequently: true });
      const r = this.container.getBoundingClientRect();
      const k = this.fit === 'contain' ? Math.min(r.width / sw, r.height / sh) : this.fit === 'fill' ? 0 : Math.max(r.width / sw, r.height / sh);
      const dw = k ? sw * k : r.width, dh = k ? sh * k : r.height;
      ctx.setTransform(LUM_W / r.width, 0, 0, LUM_H / r.height, 0, 0);
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, r.width, r.height);
      try {
        ctx.drawImage(src, (r.width - dw) / 2, (r.height - dh) / 2, dw, dh);
        this._lum = ctx.getImageData(0, 0, LUM_W, LUM_H).data;
      } catch { return null; } // cross-origin without CORS
      this._lumT = now; this._lumDirty = false;
    }
    const c = this.container.getBoundingClientRect(), b = el.getBoundingClientRect();
    const sx = LUM_W / c.width, sy = LUM_H / c.height;
    const x0 = Math.max(0, Math.floor((b.left - c.left) * sx)), x1 = Math.min(LUM_W - 1, Math.ceil((b.right - c.left) * sx));
    const y0 = Math.max(0, Math.floor((b.top - c.top) * sy)), y1 = Math.min(LUM_H - 1, Math.ceil((b.bottom - c.top) * sy));
    let sum = 0, n = 0;
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const q = (j * LUM_W + i) * 4; sum += luma255(this._lum[q], this._lum[q + 1], this._lum[q + 2]); n++; }
    return n ? sum / n : null;
  }

  bind(el, o = {}) {
    const g = applyGlass(el, { preset: this._preset, params: this._overrides, interactive: o.interactive ?? true, radius: o.radius,
      tone: () => this._lumAt(el) ?? undefined });
    this.bound.set(el, g);
    if (o.hidden) el.style.opacity = '0';
    return {
      element: el,
      update: u => g.update(u),
      show: () => { el.style.opacity = ''; },
      hide: () => { el.style.opacity = '0'; },
      unbind: () => { g.destroy(); this.bound.delete(el); },
    };
  }

  add() {
    console.warn('[lensglass] free-standing shapes need WebGPU; ignored in CSS fallback');
    const noop = () => {};
    return { set: noop, morphTo: noop, press: noop, show: noop, hide: noop, tone: 0, remove: noop };
  }

  setParams(overrides) { Object.assign(this._overrides, overrides); this._sync(); }
  setPreset(preset, overrides) { this._preset = preset; if (overrides) this._overrides = { ...overrides }; this._sync(); }
  setLight(mode) { if (typeof mode === 'number') for (const g of this.bound.values()) g.setLight(mode); }
  refresh() {}

  _sync() {
    this.params = resolveParams(this._preset, this._overrides);
    for (const g of this.bound.values()) g.update({ preset: this._preset, params: this._overrides });
  }

  destroy() {
    cancelAnimationFrame(this._raf);
    for (const g of this.bound.values()) g.destroy();
    this.bound.clear();
    this._bgEl?.remove();
  }
}
