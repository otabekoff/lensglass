// Procedural backdrops for testing the glass. Each scene: draw(ctx, W, H, t, scroll).
// W/H are CSS px (ctx is pre-scaled by dpr). `scroll` is a vertical offset in px.

const LOREM = `Liquid Glass is a translucent material that reflects and refracts its surroundings,
while dynamically transforming to help bring greater focus to content. It bends and
concentrates light in real time, and every layer adapts to what is behind it. Shadows grow
as text scrolls underneath, tint and dynamic range shift to keep controls legible, and the
material flips between light and dark to stay readable on any background.`.replace(/\n/g, ' ');

function wrap(ctx, text, maxW) {
  const words = text.split(' '); const lines = []; let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

const PALETTE = ['#ff3b30', '#ff9500', '#ffcc00', '#34c759', '#00c7be', '#30b0c7', '#007aff', '#5856d6', '#af52de', '#ff2d55'];

function article(dark) {
  return (ctx, W, H, t, scroll) => {
    const bg = dark ? '#000' : '#fff', fg = dark ? '#f2f2f7' : '#111', sub = dark ? '#8e8e93' : '#6e6e73';
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    const colW = Math.min(720, W - 48), x0 = (W - colW) / 2;
    const blockH = 1100;
    const start = Math.floor(scroll / blockH) - 1;
    for (let b = start; b <= start + Math.ceil(H / blockH) + 2; b++) {
      let y = b * blockH - scroll + 40;
      ctx.fillStyle = fg; ctx.font = '700 40px -apple-system, "SF Pro Display", "Segoe UI", system-ui, sans-serif';
      ctx.fillText(`Chapter ${((b % 99) + 99) % 99 + 1}: Light and Lens`, x0, y + 40);
      ctx.fillStyle = sub; ctx.font = '500 15px -apple-system, "Segoe UI", system-ui, sans-serif';
      ctx.fillText('NOVEMBER 2026 · 6 MIN READ', x0, y + 72);
      y += 100;
      // image block
      const g = ctx.createLinearGradient(x0, y, x0 + colW, y + 260);
      const c = ((b % PALETTE.length) + PALETTE.length) % PALETTE.length;
      g.addColorStop(0, PALETTE[c]); g.addColorStop(1, PALETTE[(c + 3) % PALETTE.length]);
      ctx.fillStyle = g; roundRect(ctx, x0, y, colW, 260, 18); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.font = '800 64px -apple-system, "Segoe UI", system-ui, sans-serif';
      ctx.fillText('Aa', x0 + 28, y + 220);
      y += 300;
      ctx.fillStyle = fg; ctx.font = '400 19px -apple-system, "SF Pro Text", "Segoe UI", system-ui, sans-serif';
      for (let k = 0; k < 3; k++) {
        for (const line of wrap(ctx, LOREM, colW)) { ctx.fillText(line, x0, y); y += 30; }
        y += 18;
      }
      ctx.fillStyle = dark ? '#1c1c1e' : '#f2f2f7'; roundRect(ctx, x0, y, colW, 90, 14); ctx.fill();
      ctx.fillStyle = PALETTE[(c + 6) % PALETTE.length]; ctx.font = '600 22px -apple-system, "Segoe UI", system-ui, sans-serif';
      ctx.fillText('“Bends, shapes and concentrates light.”', x0 + 22, y + 54);
    }
  };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
}

function wallpaper(ctx, W, H, t) {
  ctx.fillStyle = '#0b1530'; ctx.fillRect(0, 0, W, H);
  const blobs = [
    ['#ff6b9a', .25, .3, .45], ['#7a5cff', .75, .25, .5], ['#00d1ff', .6, .8, .5],
    ['#ffb84d', .15, .85, .4], ['#3dffb0', .9, .65, .35],
  ];
  ctx.globalCompositeOperation = 'lighter';
  blobs.forEach(([c, x, y, r], i) => {
    const px = (x + .08 * Math.sin(t * .25 + i * 1.7)) * W;
    const py = (y + .08 * Math.cos(t * .21 + i * 2.3)) * H;
    const rr = r * Math.max(W, H);
    const g = ctx.createRadialGradient(px, py, 0, px, py, rr);
    g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  });
  ctx.globalCompositeOperation = 'source-over';
}

function zebra(ctx, W, H, t, scroll) {
  // alternating light / dark / colour bands → tests adaptive light↔dark flipping
  const bands = [['#ffffff', '#111'], ['#000000', '#eee'], ['#f2f2f7', '#222'], ['#1c1c1e', '#ddd'], ['#ff9500', '#fff'], ['#007aff', '#fff'], ['#ffffff', '#111'], ['#34c759', '#fff']];
  const bh = 420;
  const first = Math.floor(scroll / bh);
  for (let i = first; i <= first + Math.ceil(H / bh) + 1; i++) {
    const [bg, fg] = bands[((i % bands.length) + bands.length) % bands.length];
    const y = i * bh - scroll;
    ctx.fillStyle = bg; ctx.fillRect(0, y, W, bh);
    ctx.fillStyle = fg; ctx.font = '800 72px -apple-system, "Segoe UI", system-ui, sans-serif';
    ctx.fillText(bg.toUpperCase(), 40, y + 120);
    ctx.font = '400 20px -apple-system, "Segoe UI", system-ui, sans-serif';
    wrap(ctx, LOREM, Math.min(W - 80, 900)).slice(0, 5).forEach((l, k) => ctx.fillText(l, 40, y + 180 + k * 32));
  }
}

function gradientRamp(ctx, W, H, t, scroll) {
  // smooth light→dark→colour→light ramp, scrolling
  const total = 3200, off = ((scroll % total) + total) % total;
  for (let k = -1; k <= Math.ceil(H / total) + 1; k++) {
    const y0 = k * total - off;
    const g = ctx.createLinearGradient(0, y0, 0, y0 + total);
    g.addColorStop(0, '#ffffff'); g.addColorStop(.25, '#000000'); g.addColorStop(.45, '#ff2d55');
    g.addColorStop(.6, '#5856d6'); g.addColorStop(.75, '#ffcc00'); g.addColorStop(1, '#ffffff');
    ctx.fillStyle = g; ctx.fillRect(0, y0, W, total);
  }
}

function colorful(ctx, W, H, t) {
  const s = 70, n = PALETTE.length, D = Math.hypot(W, H);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(-.5);
  const shift = (t * 40) % (s * n);
  for (let i = -Math.ceil(D / s) - n; i <= Math.ceil(D / s); i++) {
    ctx.fillStyle = PALETTE[((i % n) + n) % n];
    ctx.fillRect(i * s + shift, -D, s + 1, D * 2);
  }
  ctx.restore();
}

function grid(ctx, W, H, t, scroll) {
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
  const s = 40, oy = -(scroll % (s * 2));
  for (let y = oy - s * 2; y < H + s; y += s) for (let x = 0; x < W + s; x += s) {
    if (((x / s) + Math.round((y - oy) / s)) % 2 === 0) { ctx.fillStyle = '#e5e5ea'; ctx.fillRect(x, y, s, s); }
  }
  ctx.strokeStyle = '#ff3b30'; ctx.lineWidth = 1.5;
  for (let x = 0; x < W; x += s * 2) { ctx.beginPath(); ctx.moveTo(x + .5, 0); ctx.lineTo(x + .5, H); ctx.stroke(); }
  ctx.strokeStyle = '#007aff';
  for (let y = oy; y < H; y += s * 2) { ctx.beginPath(); ctx.moveTo(0, y + .5); ctx.lineTo(W, y + .5); ctx.stroke(); }
  ctx.fillStyle = '#000'; ctx.font = '700 14px ui-monospace, Consolas, monospace';
  for (let y = oy; y < H; y += s * 2) for (let x = 0; x < W; x += s * 4) ctx.fillText(`${x},${Math.round(y + scroll)}`, x + 4, y + 16);
}

function typo(ctx, W, H, t, scroll) {
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#000'; ctx.font = '900 120px -apple-system, "SF Pro Display", "Segoe UI", system-ui, sans-serif';
  const words = ['LIQUID', 'GLASS', 'LENSING', 'LIGHT', 'REFRACT'];
  const lh = 130, first = Math.floor(scroll / lh);
  for (let i = first; i < first + Math.ceil(H / lh) + 2; i++) {
    ctx.fillStyle = i % 3 === 0 ? '#ff3b30' : '#000';
    ctx.fillText(words[((i % 5) + 5) % 5] + ' ' + words[((i + 2) % 5 + 5) % 5], 20 - (i % 2) * 60, i * lh - scroll + 110);
  }
}

const solid = c => (ctx, W, H) => { ctx.fillStyle = c; ctx.fillRect(0, 0, W, H); };

function marble(ctx, W, H, t) {
  // cheap animated value-noise-like pattern
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#2b1055'); g.addColorStop(1, '#7597de'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.lineWidth = 3;
  for (let i = 0; i < 60; i++) {
    ctx.strokeStyle = `hsla(${(i * 23 + t * 20) % 360},90%,${40 + (i % 5) * 10}%,.55)`;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 20) {
      const y = (i / 60) * H * 1.2 - H * .1 + Math.sin(x * .006 + i * .7 + t * .6) * 60 + Math.sin(x * .017 + i) * 18;
      x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke();
  }
}

// photo scene: images loaded at runtime (CORS-enabled source), or a user-provided image
const photoCache = new Map();
export const PHOTO_IDS = [1015, 1018, 1043, 1050, 1069, 110, 1036, 164];
export function loadPhoto(src) {
  if (photoCache.has(src)) return photoCache.get(src);
  const img = new Image(); img.crossOrigin = 'anonymous'; img.src = src; img.decoding = 'async';
  photoCache.set(src, img);
  return img;
}
export const photoState = { src: `https://picsum.photos/id/${PHOTO_IDS[0]}/2400/1600`, user: null };

function photo(ctx, W, H, t, scroll) {
  const img = photoState.user || loadPhoto(photoState.src);
  if (!img.complete || !img.naturalWidth) { wallpaper(ctx, W, H, t); return; }
  const s = Math.max(W / img.naturalWidth, (H + 600) / img.naturalHeight) * 1.05;
  const iw = img.naturalWidth * s, ih = img.naturalHeight * s;
  const maxScroll = ih - H;
  const y = -(((scroll % (maxScroll * 2)) + maxScroll * 2) % (maxScroll * 2));
  const yy = y < -maxScroll ? -2 * maxScroll - y : y;   // ping-pong
  ctx.drawImage(img, (W - iw) / 2, yy, iw, ih);
}

export const SCENES = {
  photo: { name: 'Photo', draw: photo, animated: true },
  wallpaper: { name: 'Wallpaper', draw: wallpaper, animated: true },
  articleLight: { name: 'Article · light', draw: article(false), animated: true },
  articleDark: { name: 'Article · dark', draw: article(true), animated: true },
  zebra: { name: 'Light ↔ dark bands', draw: zebra, animated: true },
  ramp: { name: 'Gradient ramp', draw: gradientRamp, animated: true },
  colorful: { name: 'Colour stripes', draw: colorful, animated: true },
  marble: { name: 'Marble lines', draw: marble, animated: true },
  grid: { name: 'Grid (geometry)', draw: grid, animated: true },
  typo: { name: 'Big type', draw: typo, animated: true },
  white: { name: 'Solid white', draw: solid('#ffffff'), animated: false },
  gray: { name: 'Solid gray', draw: solid('#8e8e93'), animated: false },
  black: { name: 'Solid black', draw: solid('#000000'), animated: false },
};
