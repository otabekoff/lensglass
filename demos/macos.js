import { GlassLayer, applyGlass, followPointerLight } from '../src/index.js';
import { menu, closeMenu, dialog, toast, popover, setDefaultTone } from './shared/ui.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const desk = $('#desk');
const state = { dark: false, wall: 'wave', mag: true, dockSize: 54, magSize: 1.7, variant: 'regular', wifi: true, network: 'Home', focus: null, playing: false, track: 0, trash: [] };

// ================================================================== wallpaper (original art)
const WALLS = {
  wave: { light: ['#f4ead2', '#d4e6ef', '#8cc2e8', '#3f8ede'], dark: ['#0c1a33', '#102a55', '#0f3a7a', '#0b2a66'], main: ['#2f7ff0', '#0d49c7', '#0a3a9e'], mainDark: ['#1d55c0', '#0a2f88', '#06205e'] },
  dusk: { light: ['#ffd9b0', '#ffb3a1', '#d98bd0', '#7a5cc8'], dark: ['#1a1030', '#2a1440', '#3b1a52', '#1c0f33'], main: ['#ff7a59', '#c8467e', '#6a2f9e'], mainDark: ['#a3405a', '#6c2560', '#35175c'] },
  sea: { light: ['#e8f7f1', '#b9eadb', '#6fcfc0', '#1f9aa8'], dark: ['#06201f', '#08302e', '#0b4440', '#062a2a'], main: ['#19b3a6', '#0c7f86', '#0a5866'], mainDark: ['#0e7a72', '#085458', '#063a42'] },
};
const wall = document.createElement('canvas');
const wallSmall = document.createElement('canvas'); wallSmall.width = 96; wallSmall.height = 60;
let wallLum = null;
function paintWallpaper() {
  const P = WALLS[state.wall], dk = state.dark;
  const dpr = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight;
  if (!W || !H) return false;          // hidden iframe / zero-size viewport: paint later on resize
  wall.width = Math.round(W * dpr); wall.height = Math.round(H * dpr);
  const c = wall.getContext('2d');
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const bgc = dk ? P.dark : P.light, mc = dk ? P.mainDark : P.main;
  let g = c.createLinearGradient(0, 0, W * .55, H);
  bgc.forEach((col, i) => g.addColorStop([0, .32, .62, 1][i], col));
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const curve = (k = 0) => {
    c.moveTo(-W * .1, H * (.98 + k));
    c.bezierCurveTo(W * .25, H * (.82 + k), W * .42, H * (.55 + k), W * .58, H * (.3 + k));
    c.bezierCurveTo(W * .7, H * (.12 + k), W * .85, H * (.02 + k), W * 1.1, H * (-.02 + k));
  };
  const blob = (fill, blur, k = 0) => { c.save(); c.filter = `blur(${blur}px)`; c.beginPath(); curve(k); c.lineTo(W * 1.2, H * 1.2); c.lineTo(-W * .2, H * 1.2); c.closePath(); c.fillStyle = fill; c.fill(); c.restore(); };
  g = c.createLinearGradient(W * .3, H * .2, W * .9, H);
  mc.forEach((col, i) => g.addColorStop([0, .45, 1][i], col));
  blob(g, 6);
  // fabric-like folds: lighter and deeper bands of the wallpaper's own hue
  const rgba = (hex, a) => `rgb(${parseInt(hex.slice(1, 3), 16)} ${parseInt(hex.slice(3, 5), 16)} ${parseInt(hex.slice(5, 7), 16)} / ${a})`;
  const lift = dk ? .22 : .55;
  for (const [k, col, b] of [[.08, rgba(mc[0], lift), 26], [.16, rgba(mc[1], .8), 30], [.26, `rgb(255 255 255 / ${dk ? .06 : .2})`, 40], [.36, rgba(mc[2], .7), 34]]) blob(col, b, k);
  const spot = (x, y, r, col) => { const rg = c.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, col); rg.addColorStop(1, 'rgb(0 0 0 / 0)'); c.fillStyle = rg; c.fillRect(0, 0, W, H); };
  spot(W * .95, H * .88, H * .45, `rgb(255 255 255 / ${dk ? .12 : .5})`);
  spot(W * .78, H * .18, H * .35, `rgb(255 255 255 / ${dk ? .08 : .3})`);
  for (const [w, al, b] of [[34, .18, 18], [10, .35, 6], [2.5, .95, .8]]) { c.save(); c.filter = `blur(${b}px)`; c.beginPath(); curve(-.004); c.strokeStyle = `rgb(255 255 255 / ${al * (dk ? .55 : 1)})`; c.lineWidth = w; c.stroke(); c.restore(); }
  for (let i = 1; i < 7; i++) { c.save(); c.filter = `blur(${2 + i}px)`; c.beginPath(); curve(i * .035); c.strokeStyle = i % 2 ? `rgb(255 255 255 / ${(.22 - i * .02) * (dk ? .5 : 1)})` : rgba(mc[2], .35 - i * .03); c.lineWidth = 6 + i * 3; c.stroke(); c.restore(); }
  // small copy for luminance lookups (menu bar ink, CSS glass tone)
  const sc = wallSmall.getContext('2d', { willReadFrequently: true });
  sc.drawImage(wall, 0, 0, wallSmall.width, wallSmall.height);
  wallLum = sc.getImageData(0, 0, wallSmall.width, wallSmall.height).data;
  return true;
}
const lumAt = (x, y) => {
  if (!wallLum || !innerWidth) return 0.5;
  const i = Math.max(0, Math.min(wallSmall.width - 1, Math.floor(x / innerWidth * wallSmall.width)));
  const j = Math.max(0, Math.min(wallSmall.height - 1, Math.floor(y / innerHeight * wallSmall.height)));
  const k = (j * wallSmall.width + i) * 4;
  return (0.2126 * wallLum[k] + 0.7152 * wallLum[k + 1] + 0.0722 * wallLum[k + 2]) / 255;
};
function inkMenubar() {
  if (!wallLum) return;
  const side = (x0, x1) => { let L = 0, n = 0; for (let x = x0; x < x1; x += 24) { L += lumAt(x, 12); n++; } return L / n; };
  const left = $('#menus'), right = $('#menubar .right');
  left.classList.toggle('ink', side(10, left.getBoundingClientRect().right) > 0.6);
  right.classList.toggle('ink', side(right.getBoundingClientRect().left, innerWidth - 10) > 0.6);
}
const parseRGB = s => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(/[\s,\/]+/).filter(Boolean).map(Number); return { L: (0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]) / 255, a: v.length > 3 ? v[3] : 1 }; };
// CSS glass on this page sits over the WebGPU canvas, which DOM sampling cannot see (pointer-events: none).
// Read window backgrounds where a window is behind, the wallpaper pixels everywhere else.
function deskLuma(el) {
  const b = el.getBoundingClientRect();
  if (!b.width) return null;
  let sum = 0, n = 0;
  for (const [fx, fy] of [[.5, .5], [.15, .5], [.85, .5], [.5, .12], [.5, .88]]) {
    const x = b.left + b.width * fx, y = b.top + b.height * fy;
    let v = null;
    for (const node of document.elementsFromPoint(x, y)) {
      if (el.contains(node) || node.closest('.lg, .ui-layer, .dimmer, .flash')) continue;
      const w = node.closest('.win');
      if (w) { const c = parseRGB(getComputedStyle(w).backgroundColor); if (c && c.a > .5) v = c.L; }
      break;
    }
    sum += v ?? lumAt(x, y); n++;
  }
  return sum / n;
}
setDefaultTone(deskLuma);

paintWallpaper(); inkMenubar();
const layer = await GlassLayer.create({ container: desk, backdrop: wall, animated: false, params: { merge: 6 }, light: 'pointer' });
followPointerLight();
addEventListener('resize', () => { paintWallpaper(); inkMenubar(); layer.refresh(); measureDock(); });
function refreshWall() { paintWallpaper(); inkMenubar(); layer.refresh(); }

// ================================================================== clock + calendar widget
const clock = $('#clock');
const tick = () => { const d = new Date(); clock.textContent = `${d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).replace(',', '')}  ${d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M/, '')}`; };
tick(); setInterval(tick, 10000);
function calendarHTML(d = new Date()) {
  const y = d.getFullYear(), m = d.getMonth(), first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate(), prev = new Date(y, m, 0).getDate();
  let h = `<div class="month">${d.toLocaleDateString('en-US', { month: 'long' }).toUpperCase()}</div><table><tr>${'SMTWTFS'.split('').map(x => `<th>${x}</th>`).join('')}</tr>`;
  let day = 1 - first;
  for (let r = 0; r < 6 && day <= days; r++) {
    h += '<tr>';
    for (let c = 0; c < 7; c++, day++) { const v = day < 1 ? prev + day : day > days ? day - days : day; h += `<td class="${day < 1 || day > days ? 'dim' : day === d.getDate() ? 'today' : ''}"><span>${v}</span></td>`; }
    h += '</tr>';
  }
  return h + '</table>';
}
$('#cal').innerHTML = calendarHTML();

// ================================================================== icons (original artwork)
const sq = (a, b, glyph) => `<svg viewBox="0 0 100 100"><defs><linearGradient id="g${a.slice(1)}${b.slice(1)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect x="4" y="4" width="92" height="92" rx="21" fill="url(#g${a.slice(1)}${b.slice(1)})"/><rect x="4.5" y="4.5" width="91" height="91" rx="20.5" fill="none" stroke="rgb(255 255 255 / .35)" stroke-width="1"/>${glyph}</svg>`;
const W = 'fill="#fff"';
const ICON = {
  Finder: sq('#5cc0ff', '#1d6fe2', `<path d="M24 32a5 5 0 0 1 5-5h14l6 6h22a5 5 0 0 1 5 5v28a5 5 0 0 1-5 5H29a5 5 0 0 1-5-5z" ${W}/><path d="M24 42h52" stroke="#1d6fe2" stroke-opacity=".25" stroke-width="3"/>`),
  Launchpad: sq('#fbfbfd', '#d6d6dc', [0, 1, 2].flatMap(r => [0, 1, 2].map(c => `<rect x="${23 + c * 19}" y="${23 + r * 19}" width="15" height="15" rx="4.5" fill="${['#ff453a', '#ff9f0a', '#ffd60a', '#32d74b', '#64d2ff', '#0a84ff', '#5e5ce6', '#bf5af2', '#ff375f'][r * 3 + c]}"/>`)).join('')),
  Browser: sq('#ffffff', '#e6e6eb', `<circle cx="50" cy="50" r="30" fill="#1e90ff"/><circle cx="50" cy="50" r="27" fill="none" stroke="#fff" stroke-opacity=".5" stroke-dasharray="1.5 4.7" stroke-width="3"/><path d="m50 50 15-15-6 21z" fill="#ff3b30"/><path d="m50 50-15 15 6-21z" ${W}/>`),
  Messages: sq('#6ee672', '#1fb13b', `<path d="M50 24c-16.6 0-30 10.7-30 24 0 7.6 4.4 14.4 11.3 18.8-.6 4.1-2.8 7.6-5.8 10.2 5.6.2 10.8-1.7 14.5-5 3.2.9 6.6 1.3 10 1.3 16.6 0 30-10.7 30-24S66.6 24 50 24Z" ${W}/>`),
  Mail: sq('#55b8ff', '#1677ee', `<rect x="20" y="30" width="60" height="40" rx="6" ${W}/><path d="m21 32 29 21 29-21" stroke="#1677ee" stroke-width="3" fill="none" stroke-linejoin="round"/>`),
  Maps: sq('#8be08f', '#4cbf5c', `<path d="M4 64 96 40v14L4 78z" fill="#fff" fill-opacity=".85"/><path d="M58 4h14L52 96H38z" fill="#ffd60a" fill-opacity=".9"/><circle cx="62" cy="40" r="12" fill="#0a84ff" stroke="#fff" stroke-width="4"/>`),
  Photos: sq('#ffffff', '#f0f0f3', ['#ff9f0a', '#ffd60a', '#32d74b', '#30d5c8', '#0a84ff', '#5e5ce6', '#bf5af2', '#ff375f'].map((c, i) => `<ellipse cx="50" cy="32" rx="10" ry="17" fill="${c}" fill-opacity=".85" transform="rotate(${i * 45} 50 50)" style="mix-blend-mode:multiply"/>`).join('')),
  Calendar: sq('#ffffff', '#f2f2f5', `<text x="50" y="34" text-anchor="middle" font-size="15" font-weight="600" fill="#ff3b30" font-family="system-ui,sans-serif">${new Date().toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase()}</text><text x="50" y="78" text-anchor="middle" font-size="44" font-weight="300" fill="#1d1d1f" font-family="system-ui,sans-serif">${new Date().getDate()}</text>`),
  Notes: sq('#ffffff', '#f6f6f6', `<rect x="4" y="4" width="92" height="26" rx="21" fill="#ffd60a"/><rect x="4" y="18" width="92" height="12" fill="#ffd60a"/>${[44, 56, 68, 80].map(y => `<path d="M16 ${y}h68" stroke="#d1d1d6" stroke-width="2"/>`).join('')}`),
  Reminders: sq('#ffffff', '#f2f2f5', ['#0a84ff', '#ff9f0a', '#ff3b30'].map((c, i) => `<circle cx="28" cy="${32 + i * 18}" r="6" fill="none" stroke="${c}" stroke-width="3.5"/><rect x="40" y="${30 + i * 18}" width="36" height="4" rx="2" fill="#d1d1d6"/>`).join('')),
  Music: sq('#ff6b7a', '#f9203e', `<path d="M40 30v34a8 8 0 1 1-6-7.7V30l32-7v33a8 8 0 1 1-6-7.7V31.6z" ${W}/>`),
  Calculator: sq('#5a5a5e', '#2c2c2e', `<rect x="24" y="22" width="52" height="16" rx="4" fill="#9a9aa0"/>${[0, 1, 2].flatMap(r => [0, 1, 2].map(c => `<circle cx="${32 + c * 18}" cy="${52 + r * 13}" r="5" fill="${c === 2 ? '#ff9f0a' : '#d1d1d6'}"/>`)).join('')}`),
  Settings: sq('#c2c2c8', '#80808a', `<circle cx="50" cy="50" r="24" fill="none" stroke="#45454d" stroke-width="10" stroke-dasharray="6 5.6"/><circle cx="50" cy="50" r="19" fill="#d8d8dd"/><circle cx="50" cy="50" r="8" fill="#8e8e96"/>`),
  Downloads: sq('#9bd8ff', '#5ab3f2', `<path d="M22 34a5 5 0 0 1 5-5h14l6 6h26a5 5 0 0 1 5 5v26a5 5 0 0 1-5 5H27a5 5 0 0 1-5-5z" fill="#fff" fill-opacity=".9"/><path d="M50 42v18m-8-7 8 8 8-8" stroke="#3d9ce8" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
  Trash: sq('#f2f5f8', '#c8d0d8', `<path d="M32 34h36l-3 42a4 4 0 0 1-4 4H39a4 4 0 0 1-4-4z" fill="#fff" stroke="#9aa3ad" stroke-width="2.5"/><path d="M28 32h44M43 32v-5h14v5" stroke="#9aa3ad" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M44 42v30M56 42v30" stroke="#c4cbd2" stroke-width="2.5"/>`),
  TrashFull: sq('#f2f5f8', '#c8d0d8', `<path d="M32 34h36l-3 42a4 4 0 0 1-4 4H39a4 4 0 0 1-4-4z" fill="#fff" stroke="#9aa3ad" stroke-width="2.5"/><path d="M28 32h44M43 32v-5h14v5" stroke="#9aa3ad" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M38 40h24l-2 14H40z" fill="#c9d3df"/><path d="M40 46h20M39 52h22" stroke="#9aa3ad" stroke-width="1.5"/>`),
};
const FOLDER = '<svg viewBox="0 0 64 64"><path d="M6 16a4 4 0 0 1 4-4h14l5 5h25a4 4 0 0 1 4 4v29a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4z" fill="#3da3f5"/><path d="M6 24h52v26a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4z" fill="#6cc0ff"/></svg>';
const DOC = (c = '#8e8e93', t = '') => `<svg viewBox="0 0 64 64"><path d="M14 6h26l12 12v38a2 2 0 0 1-2 2H14a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z" fill="#fff" stroke="#d1d1d6"/><path d="M40 6v12h12" fill="#ececf0" stroke="#d1d1d6"/><rect x="18" y="40" width="28" height="10" rx="3" fill="${c}"/><text x="32" y="48" text-anchor="middle" font-size="7" font-weight="700" fill="#fff" font-family="system-ui,sans-serif">${t}</text></svg>`;
const IMG = id => `<svg viewBox="0 0 64 64"><rect x="8" y="12" width="48" height="40" rx="3" fill="#fff" stroke="#d1d1d6"/><image href="https://picsum.photos/id/${id}/96/80" x="11" y="15" width="42" height="34" preserveAspectRatio="xMidYMid slice"/></svg>`;

// ================================================================== dock + magnification
const DOCK = ['Finder', 'Launchpad', 'Browser', 'Messages', 'Mail', 'Maps', 'Photos', 'Calendar', 'Notes', 'Reminders', 'Music', 'Calculator', 'Settings', null, 'Downloads', 'Trash'];
const dock = $('#dock');
dock.innerHTML = DOCK.map(n => n ? `<button class="app${n === 'Finder' ? ' run' : ''}" data-app="${n}" aria-label="${n}">${ICON[n]}</button>` : '<span class="sep"></span>').join('');
const icons = $$('.app', dock);
let BASE = 54, rest = [], sizes = icons.map(() => 54), targets = sizes.slice(), mouseX = null;
function measureDock() {
  BASE = Math.max(34, Math.min(state.dockSize, (innerWidth - 150) / 20));
  dock.style.setProperty('--dh', `${BASE + 14}px`);
  icons.forEach((el, i) => { sizes[i] = targets[i] = BASE; el.style.setProperty('--s', `${BASE}px`); });
  requestAnimationFrame(() => { rest = icons.map(el => { const r = el.getBoundingClientRect(); return r.left + r.width / 2; }); });
}
measureDock();
// The dock sits above app windows (maximized / full screen), so it uses the CSS route: GPU glass is drawn behind all DOM.
applyGlass(dock, { interactive: false, tone: () => deskLuma(dock), params: { veil: 0.2, frost: 4 } });
const tipEl = $('#tip');
applyGlass(tipEl, { interactive: false, tone: () => deskLuma(tipEl), params: { veil: 0.45, frost: 10 } });
let hoverIcon = null;
document.addEventListener('pointermove', e => {
  const r = dock.getBoundingClientRect();
  const near = e.clientY > r.top - BASE * (state.mag ? state.magSize - 1 : 0) - 10 && e.clientY < innerHeight && e.clientX > r.left - 40 && e.clientX < r.right + 40;
  mouseX = near ? e.clientX : null;
  const hit = near ? e.target.closest?.('.app') : null;
  if (hit !== hoverIcon) { hoverIcon = hit; tipEl.textContent = hit ? hit.dataset.app : tipEl.textContent; tipEl.classList.toggle('closed', !hit); }
});
const resetDock = () => { mouseX = null; hoverIcon = null; tipEl.classList.add('closed'); };
document.addEventListener('pointerleave', resetDock);
addEventListener('blur', resetDock);
(function animateDock() {
  const sigma = BASE * 1.25, M = state.mag ? state.magSize : 1;
  icons.forEach((el, i) => {
    targets[i] = mouseX == null || !rest.length ? BASE : BASE * (1 + (M - 1) * Math.exp(-((mouseX - rest[i]) ** 2) / (2 * sigma * sigma)));
    sizes[i] += (targets[i] - sizes[i]) * 0.3;
    if (Math.abs(targets[i] - sizes[i]) > 0.05) el.style.setProperty('--s', `${sizes[i].toFixed(2)}px`);
  });
  if (hoverIcon) {
    const r = hoverIcon.getBoundingClientRect();
    tipEl.style.translate = `${Math.round(r.left + r.width / 2 - tipEl.offsetWidth / 2)}px ${Math.round(r.top - 40)}px`;
  }
  requestAnimationFrame(animateDock);
})();
dock.addEventListener('click', e => {
  const a = e.target.closest?.('.app'); if (!a) return;
  e.stopPropagation();
  const n = a.dataset.app;
  if (n === 'Trash') return openApp('Finder', { folder: 'Trash' });
  if (n === 'Downloads') return openApp('Finder', { folder: 'Downloads' });
  if (n === 'Launchpad') return openSpotlight();
  const running = wins.has(n);
  if (!running && !a.classList.contains('bounce')) { a.classList.add('bounce'); a.addEventListener('animationend', () => a.classList.remove('bounce'), { once: true }); }
  setTimeout(() => openApp(n), running ? 0 : 450);
});
dock.addEventListener('contextmenu', e => {
  const a = e.target.closest?.('.app'); if (!a) return;
  e.preventDefault(); e.stopPropagation();
  const n = a.dataset.app, w = wins.get(n);
  if (n === 'Trash') return menu(a, [{ label: 'Open', action: () => openApp('Finder', { folder: 'Trash' }) }, '-', { label: 'Empty Trash', disabled: !state.trash.length, action: emptyTrash }], { align: 'center', at: { x: e.clientX - 90, y: a.getBoundingClientRect().top - 110 } });
  menu(a, [
    ...(w ? [{ header: 'Window' }, { label: n, checked: true, action: () => openApp(n) }, '-'] : []),
    { label: 'Options', disabled: true }, { label: 'Show in Finder', action: () => openApp('Finder', { folder: 'Applications' }) },
    '-', w ? { label: 'Quit', action: () => closeWin(w) } : { label: 'Open', action: () => openApp(n) },
  ], { at: { x: e.clientX - 90, y: a.getBoundingClientRect().top - (w ? 150 : 90) } });
});
function setRunning(n, on) { const a = $(`.app[data-app="${n}"]`, dock); if (a && n !== 'Finder') a.classList.toggle('run', on); }

// ================================================================== window manager
const wins = new Map();
let zTop = 10, cascade = 0;
const winHost = $('#windows');
const dockTop = () => dock.getBoundingClientRect().top - 8;
const LIGHT_GLYPH = { c: '<path d="m2 2 4 4M6 2 2 6" stroke="#4d0000" stroke-width="1.2"/>', m: '<path d="M1.5 4h5" stroke="#995700" stroke-width="1.2"/>', z: '<path d="M2 2h3L2 5zM6 6H3l3-3z" fill="#006500"/>' };
function openApp(name, opts = {}) {
  const spec = APPS[name] || genericApp(name);
  let w = wins.get(spec.id || name);
  if (w) {
    w.el.classList.remove('minimized');
    focusWin(w); spec.reopen?.(w, opts);
    return w;
  }
  const el = document.createElement('section');
  el.className = 'win opening';
  const ww = Math.min(spec.w, innerWidth - 40), wh = Math.min(spec.h, innerHeight - MB_H - dockH() - 30);
  const x = Math.max(10, Math.min(innerWidth - ww - 10, (innerWidth - ww) / 2 + cascade * 26 - 40)), y = Math.max(38, Math.min(dockTop() - wh, 70 + cascade * 26));
  cascade = (cascade + 1) % 6;
  Object.assign(el.style, { left: `${x}px`, top: `${y}px`, width: `${ww}px`, height: `${wh}px` });
  el.innerHTML = `<div class="wbody">${spec.body}</div>${spec.title !== false ? `<div class="wtitle">${spec.title || ''}</div>` : ''}<div class="lights"><button class="lc" aria-label="Close"><svg viewBox="0 0 8 8">${LIGHT_GLYPH.c}</svg></button><button class="lm" aria-label="Minimize"><svg viewBox="0 0 8 8">${LIGHT_GLYPH.m}</svg></button><button class="lz" aria-label="Zoom"><svg viewBox="0 0 8 8">${LIGHT_GLYPH.z}</svg></button></div>`;
  winHost.appendChild(el);
  el.addEventListener('animationend', () => el.classList.remove('opening'), { once: true });
  w = { name: spec.id || name, title: spec.app || name, el, glasses: [], spec, data: {} };
  wins.set(w.name, w);
  setRunning(w.title, true);
  // window chrome
  const L = $('.lights', el);
  $('.lc', L).onclick = e => { e.stopPropagation(); closeWin(w); };
  $('.lm', L).onclick = e => { e.stopPropagation(); minimizeWin(w); };
  const green = $('.lz', L);
  let gT;
  // macOS: hovering the green button offers full screen, zoom and tiling
  green.onpointerenter = () => { gT = setTimeout(() => menu(green, [
    { label: w.mode === 'fs' ? 'Exit Full Screen' : 'Enter Full Screen', shortcut: '⌃⌘F', action: () => toggleFullscreen(w) },
    { label: w.mode === 'zoom' ? 'Restore' : 'Zoom', action: () => toggleZoom(w) }, '-', { header: 'Move & Resize' },
    { label: 'Left Half', action: () => tile(w, 'left') }, { label: 'Right Half', action: () => tile(w, 'right') }, { label: 'Fill', action: () => toggleZoom(w) }], { offset: 8 }), 700); };
  green.onpointerleave = () => clearTimeout(gT);
  green.onclick = e => { e.stopPropagation(); clearTimeout(gT); e.altKey ? toggleZoom(w) : toggleFullscreen(w); };
  // resize from any edge or corner
  const EDGE = 6;
  const edgeAt = e => { const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let k = ''; if (y < EDGE) k += 'n'; else if (y > r.height - EDGE) k += 's'; if (x < EDGE) k += 'w'; else if (x > r.width - EDGE) k += 'e'; return k; };
  const CUR = { n: 'ns', s: 'ns', e: 'ew', w: 'ew', ne: 'nesw', sw: 'nesw', nw: 'nwse', se: 'nwse' };
  el.addEventListener('pointermove', e => { if (e.buttons || w.mode === 'fs') return; const k = edgeAt(e); el.style.cursor = k ? `${CUR[k]}-resize` : ''; });
  el.addEventListener('pointerdown', e => {
    if (w.mode === 'fs' || e.button) return;
    const k = edgeAt(e); if (!k) return;
    e.stopPropagation(); e.preventDefault(); focusWin(w);
    if (w.mode) { w.mode = null; el.classList.remove('zoomed'); }
    const g0 = geom(w), x0 = e.clientX, y0 = e.clientY, minW = spec.minW || 300, minH = spec.minH || 200;
    try { el.setPointerCapture(e.pointerId); } catch {}
    const mv = ev => {
      const dx = ev.clientX - x0, dy = ev.clientY - y0, g = { ...g0 };
      if (k.includes('e')) g.width = Math.max(minW, g0.width + dx);
      if (k.includes('s')) g.height = Math.max(minH, g0.height + dy);
      if (k.includes('w')) { g.width = Math.max(minW, g0.width - dx); g.left = g0.left + g0.width - g.width; }
      if (k.includes('n')) { g.height = Math.max(minH, g0.height - dy); g.top = Math.max(MB_H, g0.top + g0.height - g.height); }
      setGeom(w, g, false);
    };
    el.addEventListener('pointermove', mv);
    el.addEventListener('pointerup', () => el.removeEventListener('pointermove', mv), { once: true });
  }, true);
  el.addEventListener('pointerdown', () => focusWin(w), true);
  el.addEventListener('dblclick', e => { if (e.clientY - el.getBoundingClientRect().top < 52 && !e.target.closest?.('button, input, .cap, .sb-i, .file, .pview')) toggleZoom(w); });
  el.addEventListener('pointerdown', e => {
    if (e.button !== 0 || e.clientY - el.getBoundingClientRect().top > 52 || e.target.closest?.('button, input, [contenteditable], .cap, .sb-i, .file, .keys, .walls, .pview')) return;
    if (w.mode === 'fs') return;
    if (w.mode) {   // dragging a zoomed / tiled window restores its size under the pointer, like macOS
      const fx = (e.clientX - el.offsetLeft) / el.offsetWidth;
      w.mode = null; el.classList.remove('zoomed');
      setGeom(w, { ...w.saved, left: e.clientX - fx * w.saved.width, top: el.offsetTop }, false);
    }
    const sx = e.clientX - el.offsetLeft, sy = e.clientY - el.offsetTop;
    try { el.setPointerCapture(e.pointerId); } catch {}
    const move = ev => {
      const nx = Math.max(-el.offsetWidth + 80, Math.min(innerWidth - 80, ev.clientX - sx));
      const ny = Math.max(MB_H + 2, Math.min(innerHeight - 60, ev.clientY - sy));
      el.style.left = `${nx}px`; el.style.top = `${ny}px`;
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', () => el.removeEventListener('pointermove', move), { once: true });
  });
  spec.init?.(w, opts);
  focusWin(w);
  return w;
}
const glassIn = (w, node, o = {}) => { const g = applyGlass(node, { tone: 'auto', ...o }); w.glasses.push(g); return g; };
function focusWin(w) {
  if (+w.el.style.zIndex !== zTop) w.el.style.zIndex = ++zTop;
  if (zTop > 180) { [...wins.values()].sort((a, b) => a.el.style.zIndex - b.el.style.zIndex).forEach((x, i) => (x.el.style.zIndex = 10 + i)); zTop = 10 + wins.size - 1; }
  for (const x of wins.values()) x.el.classList.toggle('front', x === w);
  $('#appName').textContent = w.title;
}
function frontWin() { return [...wins.values()].filter(w => !w.el.classList.contains('minimized')).sort((a, b) => b.el.style.zIndex - a.el.style.zIndex)[0]; }
function closeWin(w) {
  if (w.mode === 'fs') exitFullscreenChrome();
  w.el.classList.add('closing');
  w.glasses.forEach(g => g.destroy());
  w.spec.close?.(w);
  wins.delete(w.name);
  setTimeout(() => w.el.remove(), 260);
  if (![...wins.values()].some(x => x.title === w.title)) setRunning(w.title, false);
  const f = frontWin(); if (f) focusWin(f); else $('#appName').textContent = 'Finder';
}
function minimizeWin(w) {
  if (w.mode === 'fs') toggleFullscreen(w);
  const icon = $(`.app[data-app="${w.title}"]`, dock) || icons[0];
  const ir = icon.getBoundingClientRect(), r = w.el.getBoundingClientRect();
  w.el.style.setProperty('--mx', `${ir.left + ir.width / 2 - r.left}px`); w.el.style.setProperty('--my', `${ir.top - r.top}px`);
  w.el.classList.add('minimized');
  const f = frontWin(); if (f) focusWin(f);
}
const MB_H = 30;
const dockH = () => dock.offsetHeight + 12;
const geom = w => ({ left: w.el.offsetLeft, top: w.el.offsetTop, width: w.el.offsetWidth, height: w.el.offsetHeight });
function setGeom(w, g, animate = true) {
  const el = w.el;
  if (animate) { el.classList.add('animating'); clearTimeout(w.animT); w.animT = setTimeout(() => el.classList.remove('animating'), 480); }
  Object.assign(el.style, { left: `${Math.round(g.left)}px`, top: `${Math.round(g.top)}px`, width: `${Math.round(g.width)}px`, height: `${Math.round(g.height)}px` });
}
const workArea = () => ({ left: 0, top: MB_H, width: innerWidth, height: innerHeight - MB_H - dockH() });
// Zoom (maximize): fill the desktop between menu bar and dock; again restores
function toggleZoom(w) {
  if (w.mode === 'fs') return toggleFullscreen(w);
  if (w.mode === 'zoom') { w.mode = null; w.el.classList.remove('zoomed'); return setGeom(w, w.saved); }
  if (!w.mode) w.saved = geom(w);
  w.mode = 'zoom'; w.el.classList.add('zoomed'); setGeom(w, workArea());
}
function tile(w, side) {
  if (w.mode === 'fs') toggleFullscreen(w);
  if (!w.mode) w.saved = geom(w);
  w.mode = 'tile'; w.el.classList.remove('zoomed');
  const a = workArea();
  setGeom(w, { left: side === 'left' ? 6 : a.width / 2 + 3, top: a.top + 6, width: a.width / 2 - 9, height: a.height - 12 });
}
// Full screen: window covers the display, menu bar and dock slide away and come back at the screen edges
let fsWin = null;
function exitFullscreenChrome() { fsWin = null; desk.classList.remove('fullscreen', 'reveal-top', 'reveal-bottom'); }
function toggleFullscreen(w) {
  if (w.mode === 'fs') { w.mode = null; w.el.classList.remove('fs'); exitFullscreenChrome(); return setGeom(w, w.saved); }
  if (fsWin && fsWin !== w) toggleFullscreen(fsWin);
  if (!w.mode) w.saved = geom(w);
  w.mode = 'fs'; fsWin = w; w.el.classList.remove('zoomed'); w.el.classList.add('fs');
  desk.classList.add('fullscreen'); closeMenu(); setCC(false);
  setGeom(w, { left: 0, top: 0, width: innerWidth, height: innerHeight });
  focusWin(w);
}
document.addEventListener('pointermove', e => {
  if (!fsWin) return;
  if (e.clientY < 4) desk.classList.add('reveal-top');
  else if (e.clientY > 44 && !mbOpen && !document.querySelector('.ui-menu')) desk.classList.remove('reveal-top');
  if (e.clientY > innerHeight - 4) desk.classList.add('reveal-bottom');
  else if (e.clientY < innerHeight - dockH() - 50) desk.classList.remove('reveal-bottom');
});
addEventListener('resize', () => {
  for (const w of wins.values()) {
    if (w.mode === 'fs') setGeom(w, { left: 0, top: 0, width: innerWidth, height: innerHeight }, false);
    if (w.mode === 'zoom') setGeom(w, workArea(), false);
  }
});

// ================================================================== apps
const FS = {
  Recents: [['Trip Notes.txt', 'doc', 'Today 09:12'], ['Budget 2026.numbers', 'sheet', 'Yesterday'], ['Lake.jpg', 'img:1011', '12 Nov'], ['Glass study.pdf', 'pdf', '10 Nov']],
  Desktop: [['Screenshots', 'folder'], ['Lake.jpg', 'img:1011', '12 Nov'], ['Glass study.pdf', 'pdf', '10 Nov']],
  Documents: [['Projects', 'folder'], ['Invoices', 'folder'], ['Trip Notes.txt', 'doc', 'Today 09:12'], ['Budget 2026.numbers', 'sheet', 'Yesterday'], ['CV.pdf', 'pdf', '3 Oct']],
  Downloads: [['lensglass-0.1.0.zip', 'zip', 'Today'], ['wallpaper.png', 'img:1043', 'Yesterday'], ['Fjord.jpg', 'img:1015', '2 Nov']],
  Applications: Object.keys(ICON).filter(k => !['TrashFull', 'Trash', 'Downloads', 'Launchpad'].includes(k)).map(k => [k, 'app']),
  Projects: [['lensglass', 'folder'], ['Website', 'folder'], ['Roadmap.txt', 'doc', '1 Nov']],
  Invoices: [['INV-1042.pdf', 'pdf', 'Oct'], ['INV-1043.pdf', 'pdf', 'Nov']],
  Screenshots: [],
  lensglass: [['README.md', 'doc', 'Today'], ['src', 'folder'], ['demos', 'folder']],
  Website: [], src: [], demos: [],
  Trash: state.trash,
};
const fileIcon = t => t === 'folder' ? FOLDER : t === 'app' ? null : t.startsWith('img:') ? IMG(t.slice(4)) : t === 'pdf' ? DOC('#ff3b30', 'PDF') : t === 'sheet' ? DOC('#30d158', 'XLS') : t === 'zip' ? DOC('#8e8e93', 'ZIP') : DOC('#0a84ff', 'TXT');
const SB = (items) => items.map(([n, ic]) => `<div class="sb-i" data-go="${n}"><svg viewBox="0 0 24 24">${ic}</svg>${n}</div>`).join('');
const SBI = { clock: '<circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="2" fill="none"/><path d="M12 7v5l3.5 2" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>', apps: '<path d="M12 3 3 8l9 5 9-5zM3 13l9 5 9-5" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/>', desk: '<rect x="3" y="4" width="18" height="12" rx="2" stroke="currentColor" stroke-width="2" fill="none"/><path d="M8 20h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>', doc: '<path d="M7 3h7l4 4v14H7z" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/>', dl: '<circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="2" fill="none"/><path d="M12 7v9m-4-4 4 4 4-4" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>', trash: '<path d="M5 7h14M10 7V4.5h4V7M6.5 7l1 13h9l1-13" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/>', disk: '<rect x="3" y="8" width="18" height="9" rx="2.5" stroke="currentColor" stroke-width="2" fill="none"/><circle cx="17" cy="12.5" r="1.2" fill="currentColor"/>' };

const APPS = {
  Finder: {
    w: 820, h: 500, title: false,
    body: `<div class="files" data-files></div><div class="status" data-status></div>`,
    init(w, opts) {
      const el = w.el;
      el.insertAdjacentHTML('beforeend', `<aside class="sidebar"><div class="sb-h">Favorites</div>${SB([['Recents', SBI.clock], ['Applications', SBI.apps], ['Desktop', SBI.desk], ['Documents', SBI.doc], ['Downloads', SBI.dl]])}<div class="sb-h">Locations</div>${SB([['Macintosh HD', SBI.disk], ['Trash', SBI.trash]])}</aside>
        <div class="tbar"><div class="cap" data-nav><button data-back aria-label="Back"><svg viewBox="0 0 24 24"><path d="M15 4 7 12l8 8" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button data-fwd aria-label="Forward"><svg viewBox="0 0 24 24"><path d="m9 4 8 8-8 8" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
        <div class="cap" data-views><button data-view="grid" class="on" aria-label="Icons"><svg viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="1.5" fill="currentColor"/><rect x="13" y="4" width="7" height="7" rx="1.5" fill="currentColor"/><rect x="4" y="13" width="7" height="7" rx="1.5" fill="currentColor"/><rect x="13" y="13" width="7" height="7" rx="1.5" fill="currentColor"/></svg></button><button data-view="list" aria-label="List"><svg viewBox="0 0 24 24"><path d="M8 6h12M8 12h12M8 18h12M4 6h0M4 12h0M4 18h0" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button></div>
        <div class="cap" data-more><button aria-label="More"><svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.8" fill="currentColor"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/><circle cx="19" cy="12" r="1.8" fill="currentColor"/></svg></button></div>
        <div class="cap srch"><svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" stroke-width="2.4" fill="none"/><path d="m15.5 15.5 5 5" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg><input placeholder="Search" data-q></div></div>`);
      glassIn(w, $('.sidebar', el), { interactive: false, params: { frost: 10, veil: 0.3 } });
      $$('.cap', el).forEach(c => glassIn(w, c));
      Object.assign(w.data, { folder: opts.folder || 'Recents', hist: [], fwd: [], view: 'grid', q: '', sel: null });
      const render = () => {
        const d = w.data, list = (FS[d.folder] || []).filter(f => f[0].toLowerCase().includes(d.q.toLowerCase()));
        const box = $('[data-files]', el);
        box.classList.toggle('list', d.view === 'list');
        box.innerHTML = list.length ? list.map(([n, t, when]) => `<div class="file${d.sel === n ? ' sel' : ''}" data-name="${n}" data-type="${t}">${t === 'app' ? ICON[n] : fileIcon(t)}<span>${n}</span><em>${when || (t === 'folder' ? '--' : t === 'app' ? 'Application' : '')}</em></div>`).join('') : `<div class="empty">${d.q ? 'No results' : d.folder === 'Trash' ? 'Trash is empty' : 'This folder is empty'}</div>`;
        $('[data-status]', el).textContent = `${list.length} item${list.length === 1 ? '' : 's'}${d.folder === 'Macintosh HD' ? '' : ''}`;
        $$('.sb-i', el).forEach(s => s.classList.toggle('sel', s.dataset.go === d.folder));
        $('[data-back]', el).style.opacity = d.hist.length ? 1 : .35; $('[data-fwd]', el).style.opacity = d.fwd.length ? 1 : .35;
        $$('[data-view]', el).forEach(b => b.classList.toggle('on', b.dataset.view === d.view));
        w.el.querySelector('.wtitle')?.remove();
      };
      w.render = render;
      w.go = f => { if (f === 'Macintosh HD') f = 'Applications'; if (f === w.data.folder) return; w.data.hist.push(w.data.folder); w.data.fwd = []; w.data.folder = f; w.data.sel = null; w.data.q = ''; $('[data-q]', el).value = ''; render(); };
      el.addEventListener('click', e => {
        const s = e.target.closest?.('.sb-i'); if (s) return w.go(s.dataset.go);
        const f = e.target.closest?.('.file'); w.data.sel = f ? f.dataset.name : null;
        if (e.target.closest?.('[data-back]') && w.data.hist.length) { w.data.fwd.push(w.data.folder); w.data.folder = w.data.hist.pop(); }
        if (e.target.closest?.('[data-fwd]') && w.data.fwd.length) { w.data.hist.push(w.data.folder); w.data.folder = w.data.fwd.pop(); }
        const v = e.target.closest?.('[data-view]'); if (v) w.data.view = v.dataset.view;
        if (e.target.closest?.('[data-more] button')) return menu(e.target.closest?.('button'), [
          { label: 'New Folder', action: () => newFolder(w) }, { label: 'Sort By Name', checked: true }, '-',
          { label: 'as Icons', checked: w.data.view === 'grid', action: () => { w.data.view = 'grid'; render(); } }, { label: 'as List', checked: w.data.view === 'list', action: () => { w.data.view = 'list'; render(); } },
          '-', { label: 'Empty Trash…', disabled: !state.trash.length, action: emptyTrash }], { align: 'end' });
        render();
      });
      el.addEventListener('dblclick', e => {
        const f = e.target.closest?.('.file'); if (!f) return;
        const { name, type } = f.dataset;
        if (type === 'folder') w.go(name);
        else if (type === 'app') openApp(name);
        else if (type.startsWith('img:')) openApp('Photos', { id: type.slice(4) });
        else if (type === 'doc') openApp('Notes', { title: name.replace(/\.\w+$/, '') });
        else toast(`No app to preview “${name}” in this demo`, { icon: 'info' });
      });
      el.addEventListener('contextmenu', e => {
        e.preventDefault(); e.stopPropagation();
        const f = e.target.closest?.('.file');
        if (f) { w.data.sel = f.dataset.name; render(); }
        const name = f?.dataset.name;
        menu(null, f ? [
          { label: 'Open', action: () => f.dispatchEvent(new MouseEvent('dblclick', { bubbles: true })) },
          { label: 'Get Info', action: () => dialog({ title: name, message: `${f.dataset.type === 'folder' ? 'Folder' : 'File'} · in ${w.data.folder}`, icon: f.querySelector('svg').outerHTML }) },
          { label: 'Rename', action: () => renameFile(w, name) }, '-',
          ...(w.data.folder === 'Trash' ? [{ label: 'Put Back', action: () => { const i = state.trash.findIndex(x => x[0] === name); FS.Desktop.push(state.trash.splice(i, 1)[0]); trashIcon(); render(); } }] : [{ label: 'Move to Trash', danger: true, action: () => trashFile(w, name) }]),
        ] : [{ label: 'New Folder', action: () => newFolder(w) }, '-', { label: 'Get Info', action: () => dialog({ title: w.data.folder, message: `${(FS[w.data.folder] || []).length} items` }) }, { label: 'Show View Options', action: () => toast('View options: switch Icons / List in the toolbar', { icon: 'info' }) }], { at: { x: e.clientX, y: e.clientY } });
      });
      el.addEventListener('keydown', e => { if ((e.key === 'Backspace' || e.key === 'Delete') && w.data.sel && !e.target.closest?.('input')) trashFile(w, w.data.sel); });
      el.tabIndex = -1;
      $('[data-q]', el).addEventListener('input', e => { w.data.q = e.target.value; render(); });
      render();
    },
    reopen(w, opts) { if (opts.folder) w.go(opts.folder); },
  },
  Notes: {
    w: 760, h: 480, title: false,
    body: `<div class="editor" contenteditable="true" spellcheck="false" data-editor></div>`,
    init(w, opts) {
      const el = w.el;
      el.insertAdjacentHTML('beforeend', `<aside class="sidebar notes-list" data-list></aside><div class="tbar"><div class="cap"><button data-new aria-label="New note"><svg viewBox="0 0 24 24"><path d="M14 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/><path d="m11 13 9-9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button><button data-del aria-label="Delete note"><svg viewBox="0 0 24 24"><path d="M5 7h14M10 7V4.5h4V7M6.5 7l1 13h9l1-13" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/></svg></button></div></div>`);
      glassIn(w, $('.sidebar', el), { interactive: false, params: { frost: 10, veil: 0.3 } });
      glassIn(w, $('.cap', el));
      w.data.notes = [{ t: 'Trip Notes', b: 'Pack the light jacket. Lake trail opens at 7.' }, { t: 'Glass ideas', b: 'Lensing at the rim, frost in the middle, specular follows the light.' }, { t: 'Groceries', b: 'Apples, bread, coffee, lemons.' }];
      w.data.i = 0;
      const ed = $('[data-editor]', el), list = $('[data-list]', el);
      const render = () => {
        list.innerHTML = '<div class="sb-h">Notes</div>' + w.data.notes.map((n, i) => `<div class="sb-i${i === w.data.i ? ' sel' : ''}" data-i="${i}"><b>${n.t || 'New Note'}</b><small>${n.b.slice(0, 30) || 'No additional text'}</small></div>`).join('');
      };
      const show = () => { const n = w.data.notes[w.data.i]; ed.innerHTML = n ? `<h1>${n.t}</h1><div>${n.b}</div>` : ''; };
      w.select = i => { w.data.i = i; render(); show(); };
      w.add = (t = '') => { w.data.notes.unshift({ t, b: '' }); w.select(0); ed.focus(); };
      list.onclick = e => { const s = e.target.closest?.('[data-i]'); if (s) w.select(+s.dataset.i); };
      ed.oninput = () => { const n = w.data.notes[w.data.i]; if (!n) return; n.t = ed.querySelector('h1')?.textContent || ed.textContent.split('\n')[0].slice(0, 40); n.b = [...ed.childNodes].filter(x => x.tagName !== 'H1').map(x => x.textContent).join(' '); render(); };
      $('[data-new]', el).onclick = () => w.add('');
      $('[data-del]', el).onclick = async () => {
        if (!w.data.notes.length) return;
        const r = await dialog({ title: 'Delete this note?', message: 'You can’t undo this action.', actions: [{ label: 'Cancel', role: 'cancel' }, { label: 'Delete', role: 'destructive', primary: true }] });
        if (r === 'Delete') { w.data.notes.splice(w.data.i, 1); w.select(Math.max(0, w.data.i - 1)); toast('Note deleted', { icon: 'trash' }); }
      };
      render(); show();
      if (opts.title) w.add(opts.title);
    },
    reopen(w, opts) { if (opts.title !== undefined) w.add(opts.title); },
  },
  Calculator: {
    w: 236, h: 380, title: false,
    body: `<div class="calc"><div class="out" data-out>0</div><div class="keys">${['AC fn', '± fn', '% fn', '÷ op', '7', '8', '9', '× op', '4', '5', '6', '− op', '1', '2', '3', '+ op', '0 zero', '.', '= op'].map(k => { const [v, c] = k.split(' '); return `<button class="${c || ''}" data-k="${v}">${v}</button>`; }).join('')}</div></div>`,
    init(w) {
      const el = w.el, out = $('[data-out]', el), s = { cur: '0', acc: null, op: null, fresh: false };
      const fmt = n => { const t = Number.isFinite(n) ? +n.toPrecision(10) : 'Error'; return String(t).length > 9 ? Number(t).toExponential(4) : String(t); };
      const calc = () => { const a = s.acc, b = +s.cur; return s.op === '+' ? a + b : s.op === '−' ? a - b : s.op === '×' ? a * b : s.op === '÷' ? a / b : b; };
      const press = k => {
        if (/\d/.test(k)) { s.cur = s.fresh || s.cur === '0' ? k : s.cur.length < 9 ? s.cur + k : s.cur; s.fresh = false; }
        else if (k === '.') { if (s.fresh) { s.cur = '0'; s.fresh = false; } if (!s.cur.includes('.')) s.cur += '.'; }
        else if (k === 'AC' || k === 'C') { if (k === 'C') s.cur = '0'; else Object.assign(s, { cur: '0', acc: null, op: null }); }
        else if (k === '±') s.cur = String(-s.cur);
        else if (k === '%') s.cur = String(+s.cur / 100);
        else if (k === '=') { if (s.op) { s.cur = fmt(calc()); s.acc = null; s.op = null; s.fresh = true; } }
        else { if (s.op && !s.fresh) s.cur = fmt(calc()); s.acc = +s.cur; s.op = k; s.fresh = true; }
        out.textContent = s.cur;
        $$('.op', el).forEach(b => b.classList.toggle('on', b.dataset.k === s.op && s.fresh));
        $('[data-k="AC"], [data-k="C"]', el).textContent = s.cur !== '0' ? 'C' : 'AC';
        $('[data-k="AC"], [data-k="C"]', el).dataset.k = s.cur !== '0' ? 'C' : 'AC';
      };
      el.addEventListener('click', e => { const b = e.target.closest?.('[data-k]'); if (b) press(b.dataset.k); });
      w.key = e => { const m = { '/': '÷', '*': '×', '-': '−', '+': '+', Enter: '=', '=': '=', Escape: 'AC', '%': '%', '.': '.', ',': '.', Backspace: 'C' }; const k = /^\d$/.test(e.key) ? e.key : m[e.key]; if (k) { e.preventDefault(); press(k); } };
    },
  },
  Settings: {
    w: 760, h: 520, title: false,
    body: `<div class="pane" data-pane></div>`,
    init(w, opts) {
      const el = w.el;
      el.insertAdjacentHTML('beforeend', `<aside class="sidebar">${SB([['Appearance', '<circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="2" fill="none"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/>'], ['Wallpaper', SBI.desk], ['Desktop & Dock', SBI.apps], ['Glass', '<rect x="4" y="6" width="16" height="12" rx="6" stroke="currentColor" stroke-width="2" fill="none"/>'], ['About', '<circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="2" fill="none"/><path d="M12 11v5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="8" r="1.2" fill="currentColor"/>']])}</aside>`);
      glassIn(w, $('.sidebar', el), { interactive: false, params: { frost: 10, veil: 0.3 } });
      const pane = $('[data-pane]', el);
      const seg = (name, opts2, cur) => `<div class="seg" data-seg="${name}">${opts2.map(o => `<button class="${o === cur ? 'on' : ''}" data-v="${o}">${o}</button>`).join('')}</div>`;
      const sw = (name, on) => `<button class="switch${on ? ' on' : ''}" data-sw="${name}" aria-pressed="${on}"></button>`;
      const PANES = {
        Appearance: () => `<h2>Appearance</h2><div class="group"><div class="rowi">Appearance ${seg('appearance', ['Light', 'Dark', 'Auto'], state.auto ? 'Auto' : state.dark ? 'Dark' : 'Light')}</div><div class="rowi">Show scroll bars ${seg('scroll', ['Automatically', 'Always'], 'Automatically')}</div></div>`,
        Wallpaper: () => `<h2>Wallpaper</h2><div class="group"><div class="walls">${Object.keys(WALLS).map(k => { const P = WALLS[k]; return `<button class="${state.wall === k ? 'on' : ''}" data-wall="${k}" title="${k}" style="background:linear-gradient(155deg,${P.light[0]},${P.light[2]} 45%,${P.main[1]})"></button>`; }).join('')}</div></div>`,
        'Desktop & Dock': () => `<h2>Desktop &amp; Dock</h2><div class="group"><div class="rowi">Size <input type="range" min="36" max="64" value="${state.dockSize}" data-range="dockSize"></div><div class="rowi">Magnification ${sw('mag', state.mag)}</div><div class="rowi">Magnified size <input type="range" min="1.2" max="2.2" step=".05" value="${state.magSize}" data-range="magSize"></div></div>`,
        Glass: () => `<h2>Glass</h2><div class="group"><div class="rowi">Material ${seg('variant', ['Regular', 'Clear'], state.variant === 'clear' ? 'Clear' : 'Regular')}</div><div class="rowi">Highlights follow pointer ${sw('light', state.lightFollow !== false)}</div></div><p style="color:var(--win-sub)">Widgets and the dock use the WebGPU renderer; menus, Control Center and these sidebars use the CSS route.</p>`,
        About: () => `<h2>About</h2><div class="group" style="padding:20px;text-align:center"><div style="width:88px;margin:0 auto 10px">${ICON.Settings}</div><b>lensglass Desktop</b><p style="color:var(--win-sub);margin:6px 0 0">A demo of Apple-style liquid glass on the web.<br>Version 0.1</p></div>`,
      };
      w.show = name => { w.data.pane = name; pane.innerHTML = PANES[name](); $$('.sb-i', el).forEach(s => s.classList.toggle('sel', s.dataset.go === name)); };
      $('.sidebar', el).onclick = e => { const s = e.target.closest?.('.sb-i'); if (s) w.show(s.dataset.go); };
      pane.addEventListener('click', e => {
        const b = e.target.closest?.('[data-seg] button');
        if (b) {
          const k = b.closest('[data-seg]').dataset.seg, v = b.dataset.v;
          if (k === 'appearance') { state.auto = v === 'Auto'; setDark(v === 'Dark' || (v === 'Auto' && matchMedia('(prefers-color-scheme: dark)').matches)); }
          if (k === 'variant') setVariant(v.toLowerCase());
          w.show(w.data.pane);
        }
        const wl = e.target.closest?.('[data-wall]'); if (wl) { state.wall = wl.dataset.wall; refreshWall(); w.show('Wallpaper'); }
        const s = e.target.closest?.('[data-sw]');
        if (s) {
          const on = !s.classList.contains('on'); s.classList.toggle('on', on); s.setAttribute('aria-pressed', on);
          if (s.dataset.sw === 'mag') state.mag = on;
          if (s.dataset.sw === 'light') { state.lightFollow = on; layer.setLight(on ? 'pointer' : -2.3); }
        }
      });
      pane.addEventListener('input', e => { const r = e.target.closest?.('[data-range]'); if (!r) return; state[r.dataset.range] = +r.value; if (r.dataset.range === 'dockSize') measureDock(); });
      w.show(opts.pane || 'Appearance');
    },
    reopen(w, opts) { if (opts.pane) w.show(opts.pane); },
  },
  Photos: {
    w: 780, h: 520, minW: 420, minH: 320, title: false,
    body: `<div class="pgrid" data-grid></div>`,
    init(w, opts) {
      const el = w.el;
      let ids = [1011, 1015, 1016, 1018, 1019, 1020, 1022, 1024, 1025, 1027, 1035, 1036, 1039, 1040, 1041, 1043, 1044, 1047, 1050, 1053, 1056, 1059, 1062, 1069, 1070, 1072, 1074, 1080];
      const favs = new Set([1015, 1043, 1069]);
      const SV = p => `<svg viewBox="0 0 24 24">${p}</svg>`;
      const HEART = '<path d="M12 20s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 7.4 4.5 4.5 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/>';
      el.insertAdjacentHTML('beforeend', `
        <div class="tbar ptools"><div class="cap" data-seg><button data-f="all" class="on" style="padding:0 12px">Library</button><button data-f="fav" style="padding:0 12px">Favorites</button></div>
          <div class="cap"><button data-z="-1" aria-label="Smaller thumbnails">${SV('<path d="M5 12h14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>')}</button><button data-z="1" aria-label="Larger thumbnails">${SV('<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>')}</button></div></div>
        <div class="pview" data-view>
          <img alt="" data-img>
          <div class="pv-top">
            <div class="cap"><button data-back aria-label="Back to Library">${SV('<path d="M15 4 7 12l8 8" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')}</button></div>
            <div class="cap pv-title"><b data-date></b></div>
            <div class="cap"><button data-fav aria-label="Favorite">${SV(HEART)}</button><button data-info aria-label="Info">${SV('<circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="2" fill="none"/><path d="M12 11v5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="7.8" r="1.3" fill="currentColor"/>')}</button><button data-share aria-label="Share">${SV('<path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M6 11v8.5h12V11" stroke="currentColor" stroke-width="2.1" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')}</button><button data-del aria-label="Delete">${SV('<path d="M5 7h14M10 7V4.5h4V7M6.5 7l1 13h9l1-13" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/>')}</button></div>
          </div>
          <button class="pv-nav prev" data-step="-1" aria-label="Previous photo">${SV('<path d="M15 4 7 12l8 8" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')}</button>
          <button class="pv-nav next" data-step="1" aria-label="Next photo">${SV('<path d="m9 4 8 8-8 8" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')}</button>
          <div class="pv-strip" data-strip></div>
        </div>`);
      $$('.ptools .cap', el).forEach(c => glassIn(w, c));
      const view = $('[data-view]', el);
      $$('.pv-top .cap, .pv-nav', view).forEach(c => glassIn(w, c, { tone: 'dark' }));
      glassIn(w, $('[data-strip]', view), { tone: 'dark', interactive: false });
      Object.assign(w.data, { filter: 'all', size: 150, cur: null });
      const list = () => (w.data.filter === 'fav' ? ids.filter(i => favs.has(i)) : ids);
      const render = () => {
        const g = $('[data-grid]', el);
        g.style.gridTemplateColumns = `repeat(auto-fill, minmax(${w.data.size}px, 1fr))`;
        const l = list();
        g.innerHTML = l.length ? l.map(id => `<img src="https://picsum.photos/id/${id}/300/300" data-id="${id}" alt="" class="${favs.has(id) ? 'fav' : ''}" loading="lazy">`).join('') : '<div class="empty">No favorites yet. Open a photo and press ♥.</div>';
        $$('[data-seg] button', el).forEach(b => b.classList.toggle('on', b.dataset.f === w.data.filter));
      };
      w.render = render;
      const setFav = () => { const on = favs.has(w.data.cur); $('[data-fav]', view).classList.toggle('liked', on); $('[data-fav] path', view).setAttribute('fill', on ? 'currentColor' : 'none'); };
      w.open = id => {
        id = +id; w.data.cur = id;
        $('[data-img]', view).src = `https://picsum.photos/id/${id}/1600/1067`;
        const d = new Date(2026, 10, 21 - (ids.indexOf(id) % 30));
        $('[data-date]', view).textContent = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
        const l = list();
        $('[data-strip]', view).innerHTML = l.map(i => `<img src="https://picsum.photos/id/${i}/96/96" data-id="${i}" class="${i === id ? 'cur' : ''}" alt="">`).join('');
        $('[data-strip] .cur', view)?.scrollIntoView({ inline: 'center', block: 'nearest' });
        setFav();
        view.classList.add('on');
      };
      const step = d => { const l = list(); const i = l.indexOf(w.data.cur); if (i >= 0) w.open(l[(i + d + l.length) % l.length]); };
      const close = () => view.classList.remove('on');
      el.addEventListener('click', e => {
        const t = e.target;
        const g = t.closest('[data-grid] img'); if (g) return w.open(g.dataset.id);
        const f = t.closest('[data-seg] button'); if (f) { w.data.filter = f.dataset.f; return render(); }
        const z = t.closest('[data-z]'); if (z) { w.data.size = Math.max(80, Math.min(320, w.data.size + 50 * +z.dataset.z)); return render(); }
        if (t.closest('[data-back]')) return close();
        const st = t.closest('[data-step]'); if (st) return step(+st.dataset.step);
        const s2 = t.closest('[data-strip] img'); if (s2) return w.open(s2.dataset.id);
        if (t.closest('[data-fav]')) { favs.has(w.data.cur) ? favs.delete(w.data.cur) : favs.add(w.data.cur); setFav(); render(); return; }
        if (t.closest('[data-info]')) return popover(t.closest('button'), `<b>${$('[data-date]', view).textContent}</b><div style="font-size:12px;opacity:.7;margin:2px 0 10px">IMG_${4000 + w.data.cur}.HEIC</div><div style="display:grid;gap:5px;font-size:13px"><div>Main Camera — 24 mm ƒ1.78</div><div>12 MP · 4032 × 3024 · 2.4 MB</div><div>ISO 64 · 1/850 s</div></div>`, { align: 'end', width: 240, tone: 'dark', glass: { veil: 0.6 } });
        if (t.closest('[data-share]')) return menu(t.closest('button'), ['AirDrop', 'Messages', 'Mail', 'Notes'].map(n => ({ label: n, action: () => toast(`Shared with ${n}`) })).concat(['-', { label: 'Copy', action: () => toast('Copied') }]), { align: 'end', tone: 'dark' });
        if (t.closest('[data-del]')) return dialog({ title: 'Delete this photo?', message: 'It will be moved to Recently Deleted.', actions: [{ label: 'Cancel', role: 'cancel' }, { label: 'Delete', role: 'destructive', primary: true }], tone: 'dark' }).then(r => { if (r !== 'Delete') return; const l = list(), i = l.indexOf(w.data.cur); ids = ids.filter(x => x !== w.data.cur); favs.delete(w.data.cur); render(); const n = list(); n.length ? w.open(n[Math.min(i, n.length - 1)]) : close(); toast('Photo deleted', { icon: 'trash' }); });
      });
      el.addEventListener('dblclick', e => { if (e.target.closest?.('[data-img]')) toggleFullscreen(w); });
      w.key = e => {
        if (!view.classList.contains('on')) return;
        if (e.key === 'Escape') { e.stopPropagation(); close(); }
        if (e.key === 'ArrowRight') step(1);
        if (e.key === 'ArrowLeft') step(-1);
        if (e.key === ' ') { e.preventDefault(); toggleFullscreen(w); }
      };
      render();
      if (opts.id) w.open(opts.id);
    },
    reopen(w, opts) { if (opts.id) w.open(opts.id); },
  },
  Music: {
    w: 560, h: 300, title: 'Music',
    body: `<div class="music"><div class="art" data-art></div><div><h3 data-t></h3><p data-a></p><div class="ctl"><button data-np="prev" aria-label="Previous"><svg viewBox="0 0 24 24"><path d="M11 6v12L3 12zm9 0v12l-8-6z" fill="currentColor"/></svg></button><button class="pp" data-np="play" aria-label="Play"><svg viewBox="0 0 24 24" data-pp></svg></button><button data-np="next" aria-label="Next"><svg viewBox="0 0 24 24"><path d="M13 6v12l8-6zM4 6v12l8-6z" fill="currentColor"/></svg></button></div></div></div>`,
    init(w) { w.el.addEventListener('click', e => { const b = e.target.closest?.('[data-np]'); if (b) nowPlaying(b.dataset.np); }); syncNP(); },
  },
};
function genericApp(name) {
  return { w: 520, h: 340, title: name, body: `<div class="generic"><div>${ICON[name] || ICON.Finder}<b>${name}</b>This app is a placeholder in the demo.<br>Try Finder, Notes, Calculator, Settings, Photos or Music.</div></div>` };
}
document.addEventListener('keydown', e => { const f = frontWin(); if (f?.spec.init && f.key && !e.target.closest?.('input, [contenteditable]')) f.key(e); });

// ================================================================== Finder helpers, trash
function trashIcon() { const t = $('.app[data-app="Trash"]', dock); t.innerHTML = state.trash.length ? ICON.TrashFull : ICON.Trash; }
function trashFile(w, name) {
  const list = FS[w.data.folder]; const i = list.findIndex(f => f[0] === name); if (i < 0) return;
  state.trash.push(list.splice(i, 1)[0]); trashIcon(); w.data.sel = null; w.render(); toast(`Moved “${name}” to Trash`, { icon: 'trash' });
}
async function emptyTrash() {
  if (!state.trash.length) return toast('Trash is already empty', { icon: 'info' });
  const r = await dialog({ title: `Are you sure you want to permanently erase the ${state.trash.length} item${state.trash.length > 1 ? 's' : ''} in the Trash?`, message: 'You can’t undo this action.', icon: ICON.TrashFull, actions: [{ label: 'Cancel', role: 'cancel' }, { label: 'Empty Trash', role: 'destructive', primary: true }] });
  if (r !== 'Empty Trash') return;
  state.trash.length = 0; trashIcon(); for (const w of wins.values()) w.render?.(); toast('Trash emptied');
}
function newFolder(w) {
  const f = w?.data?.folder || 'Desktop'; const list = FS[f] || (FS[f] = []);
  let n = 'untitled folder', k = 2; while (list.some(x => x[0] === n)) n = `untitled folder ${k++}`;
  list.unshift([n, 'folder']); FS[n] = []; if (w) { w.data.sel = n; w.render(); } else toast(`Created “${n}” on the Desktop`);
}
function renameFile(w, name) {
  const f = $(`.file[data-name="${CSS.escape(name)}"] span`, w.el); if (!f) return;
  f.contentEditable = 'true'; f.style.userSelect = 'text'; f.focus(); document.getSelection().selectAllChildren(f);
  const done = () => { f.contentEditable = 'false'; const v = f.textContent.trim(); const item = FS[w.data.folder].find(x => x[0] === name); if (v && item) item[0] = v; w.data.sel = v; w.render(); };
  f.addEventListener('blur', done, { once: true });
  f.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); f.blur(); } });
}

// ================================================================== appearance
function setDark(on) {
  state.dark = on; desk.classList.toggle('dark', on);
  $('#ccDark').classList.toggle('on', on);
  refreshWall();
}
const ccGlasses = [];
function setVariant(v) {
  state.variant = v;
  layer.setPreset(v, { merge: 6 });
  for (const g of ccGlasses) g.update({ preset: v });
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => { if (state.auto) setDark(e.matches); });

// ================================================================== control center (CSS glass)
const cc = $('#cc');
$$('.m', cc).forEach((el, i) => { el.style.transitionDelay = `${i * 12}ms`; ccGlasses.push(applyGlass(el, { interactive: true, tone: () => deskLuma(el), params: { veil: 0.2, frost: 6 } })); });
applyGlass($('#hud'), { interactive: false, tone: () => deskLuma($('#hud')), params: { veil: 0.3 } });
const setCC = open => { cc.classList.toggle('closed', !open); $('#ccBtn').classList.toggle('open', open); if (!open) cc.classList.remove('editing'); };
$('#ccBtn').onclick = e => { e.stopPropagation(); closeMenu(); setCC(cc.classList.contains('closed')); };
cc.addEventListener('click', e => e.stopPropagation());
cc.addEventListener('click', e => {
  const t = e.target.closest?.('[data-toggle]');
  if (t) { t.classList.toggle('on'); return; }
  const np = e.target.closest?.('[data-np]'); if (np) return nowPlaying(np.dataset.np);
});
// Wi-Fi: icon toggles, label opens the network list
$('#ccWifi .ic').onclick = e => { e.stopPropagation(); setWifi(!state.wifi); };
$('#ccWifi').onclick = e => { if (!e.target.closest?.('.ic')) wifiMenu($('#ccWifi')); };
function setWifi(on) { state.wifi = on; $('#ccWifi').classList.toggle('on', on); $('#wifiName').textContent = on ? state.network : 'Off'; $('#wifiIcon').style.opacity = on ? 1 : .35; }
function wifiMenu(anchor, o = {}) {
  menu(anchor, [{ label: 'Wi‑Fi', checked: state.wifi, action: () => setWifi(!state.wifi) }, '-', { header: 'Known Network' },
    ...['Home', 'Office 5G', 'Café Glass'].map(n => ({ label: n, checked: state.wifi && state.network === n, disabled: !state.wifi, action: () => { state.network = n; setWifi(true); toast(`Connected to ${n}`); } })),
    '-', { label: 'Other Networks', disabled: true }, { label: 'Wi‑Fi Settings…', action: () => openApp('Settings', { pane: 'Appearance' }) }], o);
}
$('#ccFocus').onclick = () => menu($('#ccFocus'), ['Do Not Disturb', 'Sleep', 'Work', 'Personal'].map(f => ({ label: f, checked: state.focus === f, action: () => { state.focus = state.focus === f ? null : f; $('#ccFocus').classList.toggle('on', !!state.focus); $('#focusState').textContent = state.focus || 'Off'; } })));
$('#ccDark').onclick = () => { state.auto = false; setDark(!state.dark); };
$('#ccCalc').onclick = () => { setCC(false); openApp('Calculator'); };
let timer = null;
$('#ccTimer').onclick = () => {
  const b = $('#ccTimer');
  if (timer) { clearInterval(timer); timer = null; b.classList.remove('on'); $('#timerItem').classList.remove('on'); return toast('Timer cancelled', { icon: 'info' }); }
  let left = 300; b.classList.add('on'); $('#timerItem').classList.add('on');
  const show = () => ($('#timerText').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`);
  show(); toast('Timer started · 5 minutes');
  timer = setInterval(() => { left--; show(); if (left <= 0) { clearInterval(timer); timer = null; b.classList.remove('on'); $('#timerItem').classList.remove('on'); dialog({ title: 'Timer', message: 'Your 5-minute timer is done.' }); } }, 1000);
};
$('#timerItem').onclick = e => { e.stopPropagation(); $('#ccTimer').click(); };
$('#ccShot').onclick = () => {
  setCC(false);
  setTimeout(() => {
    $('#flash').animate([{ opacity: .9 }, { opacity: 0 }], { duration: 450, easing: 'ease-out' });
    const n = `Screenshot ${new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}.png`;
    FS.Screenshots.unshift([n, 'img:1011', 'Now']);
    toast('Screenshot saved to Screenshots');
  }, 250);
};
$('#ccEdit').onclick = () => { const on = cc.classList.toggle('editing'); $('#ccEdit').textContent = on ? 'Done' : 'Edit Controls'; };
const wiggle = document.createElement('style');
wiggle.textContent = '.cc.editing .m:not(.edit){animation:wig .32s ease-in-out infinite alternate}.cc.editing .m:nth-child(even):not(.edit){animation-delay:-.16s}@keyframes wig{from{rotate:-1.2deg}to{rotate:1.2deg}}';
document.head.appendChild(wiggle);
$('#airplay').onclick = e => { e.stopPropagation(); menu($('#airplay'), [{ header: 'Output' }, ...['MacBook Speakers', 'Living Room', 'Headphones'].map(n => ({ label: n, checked: (state.out || 'MacBook Speakers') === n, action: () => { state.out = n; toast(`Playing on ${n}`, { icon: 'info' }); } }))], { align: 'end' }); };
function slider(track, onChange) {
  const set = e => { const r = track.getBoundingClientRect(); const v = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); track.firstElementChild.style.width = `${v * 100}%`; onChange(v); };
  track.addEventListener('pointerdown', e => { e.stopPropagation(); try { track.setPointerCapture(e.pointerId); } catch {} set(e); track.onpointermove = set; });
  track.addEventListener('pointerup', () => (track.onpointermove = null));
}
slider($('#displayTrack'), v => ($('#dim').style.opacity = ((1 - v) * 0.6).toFixed(3)));
let hudT;
slider($('#soundTrack'), v => {
  $('#hudBar').style.width = `${v * 100}%`;
  if (cc.classList.contains('closed')) { $('#hud').classList.remove('closed'); clearTimeout(hudT); hudT = setTimeout(() => $('#hud').classList.add('closed'), 1400); }
});

// now playing (shared by Control Center and the Music window)
const TRACKS = [['Midnight Drive', 'Neon Harbor · Afterglow', 0], ['Paper Tigers', 'The Lowlands · North', 60], ['Saltwater', 'Ivy Moreno · Tides', 140], ['Slow Bloom', 'Hana & the Tide · Fern', 260]];
function nowPlaying(cmd) {
  if (cmd === 'play') state.playing = !state.playing;
  if (cmd === 'next') state.track = (state.track + 1) % TRACKS.length;
  if (cmd === 'prev') state.track = (state.track + TRACKS.length - 1) % TRACKS.length;
  syncNP();
}
function syncNP() {
  const [t, a, hue] = TRACKS[state.track];
  const pp = state.playing ? '<path d="M6.5 4h4v16h-4zM13.5 4h4v16h-4z" fill="currentColor"/>' : '<path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/>';
  $('#npTitle').textContent = t; $('#npArtist').textContent = a; $('#npPP').innerHTML = pp; $('#npArt').style.filter = `hue-rotate(${hue}deg)`;
  const w = wins.get('Music'); if (w) { $('[data-t]', w.el).textContent = t; $('[data-a]', w.el).textContent = a; $('[data-pp]', w.el).innerHTML = pp; $('[data-art]', w.el).style.filter = `hue-rotate(${hue}deg)`; }
  setRunning('Music', state.playing || wins.has('Music'));
}
syncNP();

// ================================================================== spotlight with results
const spot = $('#spot'), input = $('#spotInput'), results = $('#results');
applyGlass(spot, { interactive: false, tone: () => deskLuma(spot), params: { veil: 0.42, frost: 14, shadow: 0.22, shadowBlur: 40 } });
let hits = [], hi = 0;
function openSpotlight() { closeMenu(); setCC(false); spot.classList.remove('closed'); input.value = ''; renderHits(); input.focus(); }
function closeSpotlight() { spot.classList.add('closed'); input.blur(); }
function renderHits() {
  const q = input.value.trim().toLowerCase();
  const apps = Object.keys(ICON).filter(k => !['TrashFull'].includes(k)).map(k => ({ kind: 'Application', name: k, icon: ICON[k], go: () => k === 'Trash' ? openApp('Finder', { folder: 'Trash' }) : k === 'Downloads' ? openApp('Finder', { folder: 'Downloads' }) : openApp(k) }));
  const files = Object.entries(FS).flatMap(([folder, list]) => list.filter(f => f[1] !== 'app').map(f => ({ kind: folder, name: f[0], icon: f[1] === 'folder' ? FOLDER : fileIcon(f[1]), go: () => f[1] === 'folder' ? openApp('Finder', { folder: f[0] }) : openApp('Finder', { folder }) })));
  hits = q ? [...apps, ...files].filter(h => h.name.toLowerCase().includes(q)).slice(0, 7) : [];
  if (q) hits.push({ kind: 'Search', name: `Search the web for “${input.value}”`, icon: ICON.Browser, go: () => toast('Web search is not part of this demo', { icon: 'info' }) });
  hi = 0;
  results.innerHTML = hits.map((h, i) => `<div class="res${i === hi ? ' active' : ''}" data-i="${i}">${h.icon}<span>${h.name}</span><small>${h.kind}</small></div>`).join('');
  spot.classList.toggle('has', hits.length > 0);
}
input.addEventListener('input', renderHits);
input.addEventListener('keydown', e => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); hi = (hi + (e.key === 'ArrowDown' ? 1 : hits.length - 1)) % Math.max(1, hits.length); $$('.res', results).forEach((r, i) => r.classList.toggle('active', i === hi)); }
  if (e.key === 'Enter' && hits[hi]) { closeSpotlight(); hits[hi].go(); }
});
results.addEventListener('pointermove', e => { const r = e.target.closest?.('.res'); if (r && +r.dataset.i !== hi) { hi = +r.dataset.i; $$('.res', results).forEach((x, i) => x.classList.toggle('active', i === hi)); } });
results.addEventListener('click', e => { const r = e.target.closest?.('.res'); if (r) { closeSpotlight(); hits[+r.dataset.i].go(); } });
spot.addEventListener('click', e => e.stopPropagation());
$('#spotBtn').onclick = e => { e.stopPropagation(); spot.classList.contains('closed') ? openSpotlight() : closeSpotlight(); };

// ================================================================== menu bar
const front = () => frontWin()?.title || 'Finder';
const fw = () => frontWin();
const MENUS = {
  System: () => [{ label: 'About This Mac', action: () => dialog({ title: 'lensglass Desktop', message: 'Liquid glass for the web · Version 0.1<br>WebGPU renderer + CSS route', icon: ICON.Settings }) }, '-',
    { label: 'System Settings…', action: () => openApp('Settings') }, '-',
    { label: 'Sleep', action: sleep }, { label: 'Restart…', action: async () => { if (await dialog({ title: 'Are you sure you want to restart your computer now?', actions: [{ label: 'Cancel', role: 'cancel' }, { label: 'Restart', role: 'default' }] }) === 'Restart') location.reload(); } },
    '-', { label: 'Lock Screen', shortcut: '⌃⌘Q', action: sleep }],
  App: () => [{ label: `About ${front()}`, action: () => dialog({ title: front(), message: 'A part of the lensglass desktop demo.', icon: ICON[front()] || ICON.Finder }) }, '-',
    { label: 'Settings…', shortcut: '⌘,', action: () => openApp('Settings') },
    ...(front() === 'Finder' ? ['-', { label: 'Empty Trash…', shortcut: '⇧⌘⌫', disabled: !state.trash.length, action: emptyTrash }] : []),
    '-', { label: `Hide ${front()}`, shortcut: '⌘H', disabled: !fw(), action: () => fw() && minimizeWin(fw()) }, { label: `Quit ${front()}`, shortcut: '⌘Q', disabled: !fw(), action: () => fw() && closeWin(fw()) }],
  File: () => [{ label: 'New Finder Window', shortcut: '⌘N', action: () => openApp('Finder') }, { label: 'New Folder', shortcut: '⇧⌘N', action: () => newFolder(wins.get('Finder')) }, { label: 'New Note', action: () => openApp('Notes', { title: '' }) }, '-',
    { label: 'Close Window', shortcut: '⌘W', disabled: !fw(), action: () => closeWin(fw()) }],
  Edit: () => [{ label: 'Undo', shortcut: '⌘Z', disabled: true }, { label: 'Redo', shortcut: '⇧⌘Z', disabled: true }, '-',
    ...['Cut', 'Copy', 'Paste'].map((l, i) => ({ label: l, shortcut: ['⌘X', '⌘C', '⌘V'][i], action: () => toast(`${l}`, { icon: 'info', duration: 900 }) })),
    { label: 'Select All', shortcut: '⌘A', action: () => { const f = wins.get('Finder'); if (f) $$('.file', f.el).forEach(x => x.classList.add('sel')); } }],
  View: () => { const f = wins.get('Finder'); return [{ label: 'as Icons', shortcut: '⌘1', checked: f?.data.view === 'grid', disabled: !f, action: () => { f.data.view = 'grid'; f.render(); } }, { label: 'as List', shortcut: '⌘2', checked: f?.data.view === 'list', disabled: !f, action: () => { f.data.view = 'list'; f.render(); } }, '-', { label: state.dark ? 'Use Light Appearance' : 'Use Dark Appearance', action: () => setDark(!state.dark) }, { label: fw()?.mode === 'fs' ? 'Exit Full Screen' : 'Enter Full Screen', shortcut: '⌃⌘F', disabled: !fw(), action: () => toggleFullscreen(fw()) }]; },
  Go: () => ['Recents', 'Documents', 'Desktop', 'Downloads', 'Applications'].map((n, i) => ({ label: n, shortcut: ['⇧⌘F', '⇧⌘O', '⇧⌘D', '⌥⌘L', '⇧⌘A'][i], action: () => openApp('Finder', { folder: n }) })).concat(['-', { label: 'Trash', action: () => openApp('Finder', { folder: 'Trash' }) }]),
  Window: () => [{ label: 'Minimize', shortcut: '⌘M', disabled: !fw(), action: () => minimizeWin(fw()) }, { label: 'Zoom', disabled: !fw(), action: () => toggleZoom(fw()) }, { label: fw()?.mode === 'fs' ? 'Exit Full Screen' : 'Enter Full Screen', shortcut: '⌃⌘F', disabled: !fw(), action: () => toggleFullscreen(fw()) }, '-', { label: 'Move Window to Left Half', disabled: !fw(), action: () => tile(fw(), 'left') }, { label: 'Move Window to Right Half', disabled: !fw(), action: () => tile(fw(), 'right') }, '-',
    ...([...wins.values()].map(w => ({ label: w.title, checked: w === fw(), action: () => openApp(w.name) }))), ...(wins.size ? ['-'] : []), { label: 'Bring All to Front', disabled: !wins.size, action: () => wins.forEach(w => w.el.classList.remove('minimized')) }],
  Help: () => [{ label: 'Search', action: openSpotlight }, '-', { label: 'Liquid Glass Help', action: () => dialog({ title: 'Liquid Glass Help', message: 'Hover the dock, open Control Center, right-click the desktop, drag windows by their top edge and use Spotlight (⌃Space).' }) }],
};
let mbOpen = null;
const menubar = $('#menubar');
function openMB(btn) {
  if (mbOpen) $(`[data-menu="${mbOpen}"]`)?.classList.remove('open');
  mbOpen = btn.dataset.menu; btn.classList.add('open'); menubar.classList.add('tracking');
  menu(btn, MENUS[mbOpen](), { offset: 4, onClose: () => { btn.classList.remove('open'); if (mbOpen === btn.dataset.menu) { mbOpen = null; menubar.classList.remove('tracking'); } } });
}
$$('[data-menu]').forEach(b => {
  b.addEventListener('pointerdown', e => { e.stopPropagation(); setCC(false); if (mbOpen === b.dataset.menu) { closeMenu(); } else openMB(b); });
  b.addEventListener('pointerenter', () => { if (mbOpen && mbOpen !== b.dataset.menu) openMB(b); });   // macOS: slide between menus
});
const STATUS = {
  battery: b => popover(b, '<b style="font-size:13px">Battery</b><div style="display:flex;justify-content:space-between;margin-top:8px;font-size:13px"><span>Power Source: Battery</span><span>82%</span></div><div style="margin-top:10px;height:6px;border-radius:3px;background:rgb(var(--lg-fg)/.15)"><div style="width:82%;height:100%;border-radius:3px;background:#30d158"></div></div>', { align: 'end', width: 240 }),
  wifi: b => wifiMenu(b, { align: 'end' }),
  user: b => menu(b, [{ header: 'Signed in' }, { label: 'Guest User' }, '-', { label: 'Users & Groups Settings…', action: () => openApp('Settings') }, { label: 'Lock Screen', action: sleep }], { align: 'end' }),
  clock: b => popover(b, `<div class="cal" style="position:static;padding:0;width:auto;height:auto">${calendarHTML()}</div>`, { align: 'end', width: 220 }),
};
$$('[data-status]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); setCC(false); STATUS[b.dataset.status](b); }));
function sleep() {
  const d = $('#dim'); const prev = d.style.opacity; d.style.transition = 'opacity .6s'; d.style.opacity = 1; d.style.pointerEvents = 'auto';
  d.onclick = () => { d.style.opacity = prev || 0; d.style.pointerEvents = 'none'; d.onclick = null; };
  setTimeout(() => toast('Click anywhere to wake', { icon: 'info' }), 650);
}

// ================================================================== desktop: context menu, widgets
desk.addEventListener('contextmenu', e => {
  if (e.target.closest?.('.win, .dock, .cc, .menubar, .spot')) return;
  e.preventDefault();
  menu(null, [{ label: 'New Folder', action: () => newFolder(null) }, '-', { label: 'Get Info', action: () => dialog({ title: 'Desktop', message: `${FS.Desktop.length} items · ${state.dark ? 'Dark' : 'Light'} appearance` }) },
    { label: 'Change Wallpaper…', action: () => openApp('Settings', { pane: 'Wallpaper' }) }, { label: state.dark ? 'Use Light Appearance' : 'Use Dark Appearance', action: () => setDark(!state.dark) }, '-',
    { label: 'Edit Widgets…', action: () => toast('Widgets: click Calendar, Weather or Photos to open them', { icon: 'info' }) }, { label: 'Use Stacks', checked: !!state.stacks, action: () => (state.stacks = !state.stacks) }], { at: { x: e.clientX, y: e.clientY } });
});
$('#cal').onclick = () => openApp('Calendar');
$('#weather').onclick = () => popover($('#weather'), '<b>Tashkent</b><div style="font-size:12px;opacity:.7;margin:2px 0 10px">Partly Cloudy · Feels like 10°</div>' + ['Now 12°', '14:00 14°', '15:00 15°', '16:00 13°', '17:00 11°'].map(x => `<div style="display:flex;justify-content:space-between;font-size:13px;padding:3px 0"><span>${x.split(' ')[0]}</span><b>${x.split(' ')[1]}</b></div>`).join(''), { align: 'start', width: 220 });
$('#photoWidget').onclick = () => openApp('Photos', { id: 1011 });
layer.bind($('#cal'), { interactive: true, pressScale: 1.03, hoverGlow: 0.18 });
layer.bind($('#weather'), { interactive: true, pressScale: 1.03, hoverGlow: 0.18, tint: [0.1, 0.34, 0.84, 0.82] });

// ================================================================== global dismissal + shortcuts
document.addEventListener('click', e => { if (!e.target.closest?.('.cc, .spot, .ui-layer')) { setCC(false); closeSpotlight(); } });
addEventListener('keydown', e => {
  if (e.key === 'Escape') { setCC(false); closeSpotlight(); if (fsWin && !fsWin.el.querySelector('.pview.on')) toggleFullscreen(fsWin); }
  if (e.key.toLowerCase() === 'f' && e.ctrlKey && e.shiftKey) { e.preventDefault(); const f = frontWin(); if (f) toggleFullscreen(f); }
  if (e.key === ' ' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); spot.classList.contains('closed') ? openSpotlight() : closeSpotlight(); }
});
window.desktop = { openApp, state, layer };
