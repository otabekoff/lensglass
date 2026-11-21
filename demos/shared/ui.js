// Small glass UI kit shared by the demos: menus, popovers, dialogs, action sheets, toasts.
// Everything is built on the library's CSS route (applyGlass), so it works over any DOM.
import { applyGlass } from '../../src/index.js';

const CSS = /* css */`
.ui-layer { position: fixed; inset: 0; pointer-events: none; z-index: 1000; }
.ui-layer.in-container { position: absolute; }
.ui-menu { position: absolute; min-width: 200px; max-width: 320px; padding: 5px; border-radius: 14px; pointer-events: auto;
  font: 13px/1.2 -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", system-ui, sans-serif; outline: none;
  transform-origin: var(--ox, 0) var(--oy, 0); animation: ui-pop .26s cubic-bezier(.3, 1.35, .45, 1); }
.ui-menu.ios { border-radius: 22px; padding: 6px; min-width: 230px; font-size: 16px; }
.ui-menu.closing { animation: ui-unpop .14s ease-in forwards; }
@keyframes ui-pop { from { opacity: 0; transform: scale(.82); } }
@keyframes ui-unpop { to { opacity: 0; transform: scale(.92); } }
.ui-mi { height: 26px; padding: 0 10px 0 24px; border-radius: 8px; display: flex; align-items: center; gap: 8px; cursor: default; position: relative; white-space: nowrap; }
.ui-menu.ios .ui-mi { height: 44px; padding: 0 14px; border-radius: 14px; justify-content: space-between; }
.ui-mi .ic { width: 16px; height: 16px; flex: none; display: grid; place-items: center; opacity: .85; }
.ui-mi .ic svg { width: 16px; height: 16px; }
.ui-menu.ios .ui-mi .ic { order: 2; width: 20px; height: 20px; }
.ui-menu.ios .ui-mi .ic svg { width: 20px; height: 20px; }
.ui-mi .lbl { flex: 1; }
.ui-mi kbd { font: inherit; opacity: .5; letter-spacing: .05em; margin-left: 18px; }
.ui-mi .chk { position: absolute; left: 8px; font-size: 12px; font-weight: 700; }
.ui-menu.ios .ui-mi .chk { position: static; order: 3; color: #0a84ff; }
.ui-mi.danger { color: #ff3b30; }
.ui-mi.disabled { opacity: .35; pointer-events: none; }
.ui-mi.active { background: #0a84ff; color: #fff; }
.ui-mi.active kbd, .ui-mi.active .ic { opacity: 1; }
.ui-menu.ios .ui-mi.active { background: rgb(var(--lg-fg) / .1); color: inherit; }
.ui-menu.ios .ui-mi.danger.active { color: #ff3b30; }
.ui-sep { height: 1px; margin: 5px 10px; background: rgb(var(--lg-fg) / .13); }
.ui-hdr { padding: 6px 10px 4px 24px; font-size: 11px; font-weight: 600; opacity: .5; }
.ui-menu.ios .ui-hdr { padding: 8px 14px 6px; font-size: 13px; }

.ui-scrim { position: absolute; inset: 0; background: rgb(0 0 0 / .18); pointer-events: auto; animation: ui-fade .2s ease; }
.ui-scrim.closing { animation: ui-fadeout .18s ease forwards; }
@keyframes ui-fade { from { opacity: 0; } }
@keyframes ui-fadeout { to { opacity: 0; } }
.ui-dialog { position: absolute; left: 50%; top: 50%; width: 280px; translate: -50% -50%; border-radius: 28px; padding: 22px 18px 16px; text-align: center; pointer-events: auto;
  font: 13px/1.35 -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", system-ui, sans-serif; animation: ui-pop .32s cubic-bezier(.3, 1.4, .45, 1); }
.ui-dialog.closing { animation: ui-unpop .15s ease-in forwards; }
.ui-dialog .icon { width: 56px; height: 56px; margin: 0 auto 10px; display: grid; place-items: center; }
.ui-dialog .icon svg { width: 56px; height: 56px; }
.ui-dialog h3 { margin: 0 0 6px; font-size: 14px; font-weight: 700; }
.ui-dialog p { margin: 0 0 16px; opacity: .8; }
.ui-dialog .actions { display: flex; gap: 8px; }
.ui-dialog .actions.stack { flex-direction: column; }
.ui-btn { flex: 1; height: 32px; border-radius: 16px; border: 0; font: 600 13px/1 inherit; font-family: inherit; color: inherit; background: rgb(var(--lg-fg) / .1); cursor: pointer; transition: background .15s, scale .3s cubic-bezier(.3,1.6,.5,1); }
.ui-btn:hover { background: rgb(var(--lg-fg) / .16); }
.ui-btn:active { scale: .96; }
.ui-btn.default { background: #0a84ff; color: #fff; }
.ui-btn.default:hover { background: #2490ff; }
.ui-btn.destructive { color: #ff3b30; }
.ui-btn.destructive.default { background: #ff3b30; color: #fff; }
.ui-btn:focus-visible { outline: 3px solid rgb(10 132 255 / .5); outline-offset: 2px; }

.ui-sheet { position: absolute; left: 8px; right: 8px; bottom: 8px; display: grid; gap: 8px; pointer-events: auto; font: 17px/1.2 -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", system-ui, sans-serif;
  animation: ui-up .38s cubic-bezier(.25, 1.2, .4, 1); }
.ui-sheet.closing { animation: ui-down .22s ease-in forwards; }
@keyframes ui-up { from { translate: 0 110%; } }
@keyframes ui-down { to { translate: 0 110%; } }
.ui-sheet .group { border-radius: 26px; overflow: hidden; }
.ui-sheet .title { padding: 14px 16px 10px; text-align: center; font-size: 13px; opacity: .6; }
.ui-sheet button { display: block; width: 100%; height: 56px; border: 0; background: none; font: inherit; color: #0a84ff; cursor: pointer; border-top: 1px solid rgb(var(--lg-fg) / .1); }
.ui-sheet .group > button:first-child { border-top: 0; }
.ui-sheet button:hover { background: rgb(var(--lg-fg) / .06); }
.ui-sheet button.destructive { color: #ff3b30; }
.ui-sheet button.cancel { font-weight: 600; }
.ui-sheet .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; padding: 16px 10px 12px; }
.ui-sheet .grid button { height: auto; border: 0; color: inherit; font-size: 11px; display: grid; justify-items: center; gap: 6px; padding: 4px 0; border-radius: 14px; }
.ui-sheet .grid .ico { width: 54px; height: 54px; border-radius: 15px; display: grid; place-items: center; color: #fff; }
.ui-sheet .grid .ico svg { width: 26px; height: 26px; }

.ui-toast { position: absolute; left: 50%; top: 18px; translate: -50% 0; height: 44px; padding: 0 18px 0 14px; border-radius: 22px; display: flex; align-items: center; gap: 10px; pointer-events: auto;
  font: 600 14px/1 -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", system-ui, sans-serif; white-space: nowrap; animation: ui-drop .45s cubic-bezier(.3, 1.4, .45, 1); }
.ui-toast.bottom { top: auto; bottom: 100px; }
.ui-toast.closing { animation: ui-lift .25s ease-in forwards; }
.ui-toast svg { width: 20px; height: 20px; }
@keyframes ui-drop { from { opacity: 0; translate: -50% -24px; scale: .9; } }
@keyframes ui-lift { to { opacity: 0; translate: -50% -16px; } }
.ui-pop { position: absolute; border-radius: 22px; padding: 14px; pointer-events: auto; animation: ui-pop .28s cubic-bezier(.3, 1.35, .45, 1); transform-origin: var(--ox, 50%) var(--oy, 0); }
.ui-pop.closing { animation: ui-unpop .14s ease-in forwards; }
@media (prefers-reduced-motion: reduce) { .ui-menu, .ui-dialog, .ui-sheet, .ui-toast, .ui-pop, .ui-scrim { animation-duration: .01s !important; } }
`;

let styled = false;
// tone: 'auto' (sample the DOM), 'light' | 'dark', or a function (el) => luminance 0..1
let defaultTone = 'auto';
export function setDefaultTone(t) { defaultTone = t; }
function toneOpt(opts, el) { const t = opts.tone ?? defaultTone; return typeof t === 'function' ? () => t(el) : t; }
function style() {
  if (styled) return; styled = true;
  const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s);
}

const layers = new WeakMap();
function layerFor(container) {
  style();
  const host = container || document.body;
  let l = layers.get(host);
  if (!l || !l.isConnected) {
    l = document.createElement('div');
    l.className = 'ui-layer' + (container ? ' in-container' : '');
    host.appendChild(l);
    layers.set(host, l);
  }
  return l;
}
function rel(container, r) {
  if (!container) return r;
  const c = container.getBoundingClientRect();
  // containers inside a CSS-zoomed/scaled ancestor: convert viewport px to the container's own px
  const k = c.width / (container.offsetWidth || c.width) || 1;
  return { left: (r.left - c.left) / k, top: (r.top - c.top) / k, right: (r.right - c.left) / k, bottom: (r.bottom - c.top) / k, width: r.width / k, height: r.height / k };
}
function size(container) {
  if (!container) return { w: innerWidth, h: innerHeight };
  return { w: container.clientWidth, h: container.clientHeight };
}
function closeAnim(el, then) {
  el.classList.add('closing');
  let done = false;
  const fin = () => { if (done) return; done = true; el.remove(); then?.(); };
  el.addEventListener('animationend', fin, { once: true });
  setTimeout(fin, 300);
}

// ------------------------------------------------------------------ menus
let openMenu = null;
const CHECK = '✓';

/**
 * Glass context/drop-down menu.
 * items: '-' | { header } | { label, icon?, shortcut?, checked?, danger?, disabled?, action?() }
 * opts: { container, align: 'start'|'end'|'center', style: 'mac'|'ios', at: {x,y} (context menus), offset, glass }
 */
export function menu(anchor, items, opts = {}) {
  closeMenu();
  const layer = layerFor(opts.container);
  const el = document.createElement('div');
  el.className = 'ui-menu' + (opts.style === 'ios' ? ' ios' : '');
  el.tabIndex = -1;
  el.setAttribute('role', 'menu');
  const rows = [];
  for (const it of items) {
    if (it === '-') { el.insertAdjacentHTML('beforeend', '<div class="ui-sep"></div>'); continue; }
    if (it.header) { el.insertAdjacentHTML('beforeend', `<div class="ui-hdr">${it.header}</div>`); continue; }
    const row = document.createElement('div');
    row.className = 'ui-mi' + (it.danger ? ' danger' : '') + (it.disabled ? ' disabled' : '');
    row.setAttribute('role', 'menuitem');
    row.innerHTML = `${it.checked ? `<span class="chk">${CHECK}</span>` : ''}${it.icon ? `<span class="ic">${it.icon}</span>` : ''}<span class="lbl">${it.label}</span>${it.shortcut ? `<kbd>${it.shortcut}</kbd>` : ''}`;
    row.onpointerenter = () => setActive(rows.indexOf(row));
    row.onpointerleave = () => setActive(-1);
    row.onclick = e => { e.stopPropagation(); choose(it); };
    rows.push(row); el.appendChild(row);
    row.item = it;
  }
  layer.appendChild(el);
  const { w: W, h: H } = size(opts.container);
  let x, y, ox = '0', oy = '0';
  if (opts.at) { x = opts.at.x; y = opts.at.y; }
  else {
    const r = rel(opts.container, anchor.getBoundingClientRect());
    const off = opts.offset ?? 6;
    y = r.bottom + off;
    x = opts.align === 'end' ? r.right - el.offsetWidth : opts.align === 'center' ? r.left + r.width / 2 - el.offsetWidth / 2 : r.left;
    if (y + el.offsetHeight > H - 8) { y = r.top - off - el.offsetHeight; oy = '100%'; }
    ox = opts.align === 'end' ? '100%' : opts.align === 'center' ? '50%' : '0';
  }
  if (x + el.offsetWidth > W - 8) { x = W - 8 - el.offsetWidth; ox = '100%'; }
  if (y + el.offsetHeight > H - 8) { y = Math.max(8, H - 8 - el.offsetHeight); oy = '100%'; }
  el.style.left = `${Math.max(8, x)}px`; el.style.top = `${Math.max(8, y)}px`;
  el.style.setProperty('--ox', ox); el.style.setProperty('--oy', oy);
  const glass = applyGlass(el, { interactive: false, tone: toneOpt(opts, el), params: { veil: 0.55, frost: 16, shadow: 0.22, shadowBlur: 34, rimWidth: 1, refraction: 0.8, ...opts.glass } });

  let active = -1;
  function setActive(i) { active = i; rows.forEach((r, k) => r.classList.toggle('active', k === i)); }
  function choose(it) { close(); it.action?.(); opts.onSelect?.(it); }
  function key(e) {
    if (e.key === 'Escape') { e.preventDefault(); close(); anchor?.focus?.(); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const n = rows.length; let i = active;
      for (let k = 0; k < n; k++) { i = (i + (e.key === 'ArrowDown' ? 1 : n - 1)) % n; if (!rows[i].classList.contains('disabled')) break; }
      setActive(i);
    } else if (e.key === 'Enter' && active >= 0) { e.preventDefault(); choose(rows[active].item); }
  }
  const outside = e => { if (!el.contains(e.target) && !(anchor && anchor.contains?.(e.target))) close(); };
  setTimeout(() => { document.addEventListener('pointerdown', outside, true); }, 0);
  document.addEventListener('keydown', key, true);
  addEventListener('blur', close);
  el.focus({ preventScroll: true });
  anchor?.setAttribute?.('aria-expanded', 'true');

  let closed = false;
  function close() {
    if (closed) return; closed = true;
    document.removeEventListener('pointerdown', outside, true);
    document.removeEventListener('keydown', key, true);
    removeEventListener('blur', close);
    anchor?.setAttribute?.('aria-expanded', 'false');
    if (openMenu?.el === el) openMenu = null;
    closeAnim(el, () => glass.destroy());
    opts.onClose?.();
  }
  openMenu = { el, close, anchor };
  return { close, el };
}
export function closeMenu() { openMenu?.close(); }
export function menuOpenFor(anchor) { return openMenu && openMenu.anchor === anchor; }

/** Toggle a menu from a button: second click closes it. */
export function menuButton(btn, itemsFn, opts = {}) {
  btn.setAttribute('aria-haspopup', 'menu');
  btn.addEventListener('click', e => {
    e.stopPropagation();
    if (menuOpenFor(btn)) { closeMenu(); return; }
    menu(btn, typeof itemsFn === 'function' ? itemsFn() : itemsFn, opts);
  });
}

// ------------------------------------------------------------------ dialog
/**
 * Glass alert. actions: [{ label, role: 'cancel'|'destructive'|'default' }]. Resolves with the label.
 */
export function dialog({ title, message = '', icon = '', actions = [{ label: 'OK', role: 'default' }], container, stack = false, glass, tone } = {}) {
  closeMenu();
  return new Promise(resolve => {
    const layer = layerFor(container);
    const scrim = document.createElement('div'); scrim.className = 'ui-scrim';
    const el = document.createElement('div'); el.className = 'ui-dialog'; el.setAttribute('role', 'alertdialog'); el.setAttribute('aria-modal', 'true');
    el.innerHTML = `${icon ? `<div class="icon">${icon}</div>` : ''}<h3>${title}</h3>${message ? `<p>${message}</p>` : ''}<div class="actions${stack || actions.length > 2 ? ' stack' : ''}"></div>`;
    const box = el.querySelector('.actions');
    const btns = actions.map(a => {
      const b = document.createElement('button');
      b.className = 'ui-btn' + (a.role === 'default' ? ' default' : '') + (a.role === 'destructive' ? ' destructive' + (a.primary ? ' default' : '') : '');
      b.textContent = a.label;
      b.onclick = () => done(a.label);
      box.appendChild(b);
      return b;
    });
    layer.append(scrim, el);
    const g = applyGlass(el, { interactive: false, tone: toneOpt({ tone }, el), params: { veil: 0.5, frost: 18, shadow: 0.3, shadowBlur: 50, shadowOffset: 14, ...glass } });
    const key = e => {
      if (e.key === 'Escape') { e.preventDefault(); const c = actions.find(a => a.role === 'cancel'); done(c ? c.label : null); }
      if (e.key === 'Tab') { // keep focus inside
        const i = btns.indexOf(document.activeElement);
        e.preventDefault(); btns[(i + (e.shiftKey ? btns.length - 1 : 1)) % btns.length].focus();
      }
    };
    document.addEventListener('keydown', key, true);
    scrim.onclick = () => { el.animate([{ scale: 1 }, { scale: 1.04 }, { scale: 1 }], { duration: 260, easing: 'cubic-bezier(.3,1.6,.5,1)' }); };
    (btns.find((b, i) => actions[i].role === 'default' || actions[i].primary) || btns[btns.length - 1]).focus();
    function done(v) {
      document.removeEventListener('keydown', key, true);
      closeAnim(scrim); closeAnim(el, () => g.destroy());
      resolve(v);
    }
  });
}

// ------------------------------------------------------------------ iOS action sheet / share sheet
export function actionSheet({ title, actions = [], share, container } = {}) {
  closeMenu();
  return new Promise(resolve => {
    const layer = layerFor(container);
    const scrim = document.createElement('div'); scrim.className = 'ui-scrim';
    const el = document.createElement('div'); el.className = 'ui-sheet';
    const main = document.createElement('div'); main.className = 'group';
    if (title) main.insertAdjacentHTML('beforeend', `<div class="title">${title}</div>`);
    if (share) {
      const grid = document.createElement('div'); grid.className = 'grid';
      for (const s of share) {
        const b = document.createElement('button');
        b.innerHTML = `<span class="ico" style="background:${s.color}">${s.icon}</span>${s.label}`;
        b.onclick = () => done(s.label);
        grid.appendChild(b);
      }
      main.appendChild(grid);
    }
    const cancel = actions.find(a => a.role === 'cancel');
    for (const a of actions.filter(a => a.role !== 'cancel')) {
      const b = document.createElement('button'); b.textContent = a.label; if (a.role === 'destructive') b.className = 'destructive';
      b.onclick = () => done(a.label); main.appendChild(b);
    }
    el.appendChild(main);
    const groups = [main];
    if (cancel) {
      const g2 = document.createElement('div'); g2.className = 'group';
      const b = document.createElement('button'); b.className = 'cancel'; b.textContent = cancel.label; b.onclick = () => done(null);
      g2.appendChild(b); el.appendChild(g2); groups.push(g2);
    }
    layer.append(scrim, el);
    const glasses = groups.map(g => applyGlass(g, { interactive: false, params: { veil: 0.55, frost: 20, shadow: 0.18 } }));
    scrim.onclick = () => done(null);
    const key = e => { if (e.key === 'Escape') done(null); };
    document.addEventListener('keydown', key, true);
    function done(v) {
      document.removeEventListener('keydown', key, true);
      closeAnim(scrim); closeAnim(el, () => glasses.forEach(g => g.destroy()));
      resolve(v);
    }
  });
}

// ------------------------------------------------------------------ popover with custom content
export function popover(anchor, html, { container, align = 'center', width = 280, onOpen, glass, tone } = {}) {
  closeMenu();
  const layer = layerFor(container);
  const el = document.createElement('div'); el.className = 'ui-pop'; el.style.width = `${width}px`;
  el.innerHTML = html;
  layer.appendChild(el);
  const r = rel(container, anchor.getBoundingClientRect());
  const { w: W, h: H } = size(container);
  let x = align === 'end' ? r.right - width : align === 'start' ? r.left : r.left + r.width / 2 - width / 2;
  x = Math.max(8, Math.min(W - 8 - width, x));
  let y = r.bottom + 8, oy = '0';
  if (y + el.offsetHeight > H - 8) { y = r.top - 8 - el.offsetHeight; oy = '100%'; }
  el.style.left = `${x}px`; el.style.top = `${y}px`;
  el.style.setProperty('--ox', `${r.left + r.width / 2 - x}px`); el.style.setProperty('--oy', oy);
  const g = applyGlass(el, { interactive: false, tone: toneOpt({ tone }, el), params: { veil: 0.5, frost: 16, shadow: 0.22, shadowBlur: 34, ...glass } });
  const outside = e => { if (!el.contains(e.target) && !anchor.contains(e.target)) close(); };
  const key = e => { if (e.key === 'Escape') close(); };
  setTimeout(() => document.addEventListener('pointerdown', outside, true), 0);
  document.addEventListener('keydown', key, true);
  let closed = false;
  function close() {
    if (closed) return; closed = true;
    document.removeEventListener('pointerdown', outside, true);
    document.removeEventListener('keydown', key, true);
    if (openMenu?.el === el) openMenu = null;
    closeAnim(el, () => g.destroy());
  }
  openMenu = { el, close, anchor };
  onOpen?.(el, close);
  return { el, close };
}

// ------------------------------------------------------------------ toast
const ICONS = {
  check: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#30d158"/><path d="m7.5 12.3 3 3 6-6.3" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#0a84ff"/><path d="M12 11v6" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="7.5" r="1.5" fill="#fff"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 7.4 4.5 4.5 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" fill="#ff375f"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#ff3b30"/><path d="M8 9h8M10.5 9V7.5h3V9M9 9l.6 8h4.8l.6-8" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};
let lastToast = null;
export function toast(text, { icon = 'check', container, position = 'top', duration = 1800, tone } = {}) {
  if (lastToast) { lastToast.dismiss(); }
  const layer = layerFor(container);
  const el = document.createElement('div'); el.className = 'ui-toast' + (position === 'bottom' ? ' bottom' : '');
  el.setAttribute('role', 'status');
  el.innerHTML = `${ICONS[icon] || icon || ''}<span>${text}</span>`;
  layer.appendChild(el);
  const g = applyGlass(el, { interactive: false, tone: toneOpt({ tone }, el), params: { veil: 0.5, frost: 14, shadow: 0.2 } });
  let gone = false;
  const dismiss = () => { if (gone) return; gone = true; closeAnim(el, () => g.destroy()); if (lastToast?.el === el) lastToast = null; };
  setTimeout(dismiss, duration);
  lastToast = { el, dismiss };
  return dismiss;
}

export const icons = ICONS;
