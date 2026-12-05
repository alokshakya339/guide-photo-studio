import * as THREE from 'three';

/**
 * Canvas painters for the three.js albums: the printed cover and every designed album page
 * (the same layouts the CSS book uses), drawn once into textures.
 */

export const PAL = {
  wedding: { leather: '#3a1418', paper: '#fbf7ef', paper2: '#efe4d0', ink: '#2e2520', muted: '#7a6a58', accent: '#a5843f', script: '#9a3a3a' },
  prewedding: { leather: '#e2cbc1', paper: '#fffaf6', paper2: '#f1e0d8', ink: '#4a3c38', muted: '#8a7670', accent: '#b76e79', script: '#b76e79' },
  mocktail: { leather: '#1d1626', paper: '#1f1729', paper2: '#17121f', ink: '#f5ecdc', muted: '#b8abc6', accent: '#e2bf74', script: '#ff7fb0' },
};
export const palOf = (theme) => PAL[theme] || PAL.wedding;

const imgCache = new Map();
export function loadImg(src) {
  if (!src) return Promise.resolve(null);
  if (!imgCache.has(src)) {
    imgCache.set(src, new Promise((res) => {
      const im = new Image();
      im.crossOrigin = 'anonymous';
      im.decoding = 'async';
      im.onload = () => res(im);
      im.onerror = () => res(null);
      im.src = src;
    }));
  }
  return imgCache.get(src);
}

export function fit(ctx, im, x, y, w, h) {
  if (!im) { ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(x, y, w, h); return; }
  const r = Math.max(w / im.width, h / im.height);
  const iw = im.width * r; const ih = im.height * r;
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.drawImage(im, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih);
  ctx.restore();
}
export function fitText(ctx, text, font, size, max) {
  let s = size;
  do { ctx.font = font.replace('{s}', s); s -= 3; } while (ctx.measureText(text).width > max && s > 18);
}
function wrap(ctx, text, x, y, max, lh, maxLines = 6) {
  const words = String(text || '').split(/\s+/);
  let line = ''; let n = 0;
  for (const w of words) {
    const t = line ? `${line} ${w}` : w;
    if (ctx.measureText(t).width > max && line) { ctx.fillText(line, x, y + n * lh); n += 1; line = w; if (n >= maxLines) return; } else line = t;
  }
  if (line) ctx.fillText(line, x, y + n * lh);
}
export const initials = (title = '') => String(title).split(/\s*(?:&|\band\b|\+|,)\s*/i).map((w) => w.trim()[0]).filter(Boolean).slice(0, 2).map((c) => c.toUpperCase()).join(' / ');

export function toTexture(canvas) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

export const FONTS = ['400 80px "Cormorant Garamond"', 'italic 400 60px "Cormorant Garamond"', '400 80px Allura', '400 60px Cinzel', '500 24px Jost', '300 24px Jost'];
export const fontsReady = () => Promise.all(FONTS.map((f) => document.fonts?.load(f).catch(() => {})));

/* ---------- cover ---------- */

export async function paintCover(a, theme, CW, CH, { place = false } = {}) {
  const im = await loadImg(a.cover);
  const c = canvas(CW, CH); const x = c.getContext('2d');
  const k = CW / 900; // sizes are designed for a 900px-wide cover
  const sub = a.subtitle || 'The Wedding';
  const line2 = place ? [a.date, a.place].filter(Boolean).join(' · ') : '';
  x.textAlign = 'left';
  if (theme === 'prewedding') {
    x.fillStyle = '#fbf3ee'; x.fillRect(0, 0, CW, CH);
    if (im) fit(x, im, 0, 0, CW, CH * 0.74);
    const g = x.createLinearGradient(0, CH * 0.5, 0, CH * 0.75);
    g.addColorStop(0, 'rgba(251,243,238,0)'); g.addColorStop(1, '#fbf3ee');
    x.fillStyle = g; x.fillRect(0, 0, CW, CH);
    x.strokeStyle = 'rgba(183,110,121,0.55)'; x.lineWidth = 3 * k; x.strokeRect(40 * k, 40 * k, CW - 80 * k, CH - 80 * k);
    x.textAlign = 'center'; x.fillStyle = '#b76e79';
    x.font = `italic 400 ${46 * k}px "Cormorant Garamond"`; x.fillText(initials(a.title), CW / 2, CH * 0.79);
    fitText(x, a.title, '400 {s}px Allura', Math.round(130 * k), CW - 160 * k); x.fillStyle = '#a85d69'; x.fillText(a.title, CW / 2, CH * 0.87);
    x.font = `500 ${22 * k}px Jost`; x.letterSpacing = `${7 * k}px`; x.fillStyle = '#7f8d6c'; x.fillText(sub.toUpperCase(), CW / 2, CH * 0.92);
    if (line2) { x.letterSpacing = '0px'; x.font = `italic 400 ${30 * k}px "Cormorant Garamond"`; x.fillStyle = '#8a7670'; x.fillText(line2, CW / 2, CH * 0.955); }
  } else if (theme === 'mocktail') {
    x.fillStyle = '#17111f'; x.fillRect(0, 0, CW, CH);
    if (im) fit(x, im, 0, 0, CW, CH);
    const g = x.createLinearGradient(0, CH * 0.3, 0, CH);
    g.addColorStop(0, 'rgba(23,17,31,0.15)'); g.addColorStop(1, 'rgba(23,17,31,0.92)');
    x.fillStyle = g; x.fillRect(0, 0, CW, CH);
    x.strokeStyle = 'rgba(226,191,116,0.85)'; x.lineWidth = 3 * k; x.strokeRect(46 * k, 46 * k, CW - 92 * k, CH - 92 * k);
    x.strokeStyle = 'rgba(226,191,116,0.35)'; x.lineWidth = 2 * k; x.strokeRect(30 * k, 30 * k, CW - 60 * k, CH - 60 * k);
    x.textAlign = place ? 'center' : 'left';
    const lx = place ? CW / 2 : 100 * k;
    x.shadowColor = 'rgba(255,92,154,0.9)'; x.shadowBlur = 24 * k; x.fillStyle = '#ff8cba';
    x.font = `italic 400 ${60 * k}px "Cormorant Garamond"`; x.fillText(initials(a.title), lx, place ? CH * 0.12 : CH * 0.76);
    x.shadowBlur = 0;
    fitText(x, a.title.toUpperCase(), '400 {s}px Cinzel', Math.round(76 * k), CW - 200 * k); x.fillStyle = '#f1d892'; x.fillText(a.title.toUpperCase(), lx, CH * 0.84);
    x.font = `500 ${22 * k}px Jost`; x.letterSpacing = `${7 * k}px`; x.fillStyle = 'rgba(255,255,255,0.8)'; x.fillText(sub.toUpperCase(), lx, CH * 0.885);
    if (line2) { x.letterSpacing = '0px'; x.font = `italic 400 ${30 * k}px "Cormorant Garamond"`; x.fillStyle = 'rgba(255,255,255,0.75)'; x.fillText(line2, lx, CH * 0.925); }
  } else {
    x.fillStyle = '#2b1014'; x.fillRect(0, 0, CW, CH);
    if (im) fit(x, im, 0, 0, CW, CH);
    const g = x.createLinearGradient(0, CH * 0.3, 0, CH);
    g.addColorStop(0, 'rgba(14,10,8,0.04)'); g.addColorStop(1, 'rgba(14,10,8,0.8)');
    x.fillStyle = g; x.fillRect(0, 0, CW, CH);
    x.strokeStyle = 'rgba(226,196,135,0.75)'; x.lineWidth = 3 * k; x.strokeRect(80 * k, 44 * k, CW - 124 * k, CH - 88 * k);
    x.fillStyle = '#e8c48a'; x.font = `italic 400 ${60 * k}px "Cormorant Garamond"`; x.fillText(initials(a.title), 130 * k, CH * 0.76);
    fitText(x, a.title, '400 {s}px "Cormorant Garamond"', Math.round(104 * k), CW - 230 * k); x.fillStyle = '#fff'; x.fillText(a.title, 130 * k, CH * 0.84);
    x.font = `500 ${22 * k}px Jost`; x.letterSpacing = `${7 * k}px`; x.fillStyle = 'rgba(255,255,255,0.82)'; x.fillText(sub.toUpperCase(), 132 * k, CH * 0.885);
    if (line2) { x.letterSpacing = '0px'; x.font = `italic 400 ${30 * k}px "Cormorant Garamond"`; x.fillStyle = 'rgba(255,255,255,0.75)'; x.fillText(line2, 132 * k, CH * 0.925); }
  }
  x.letterSpacing = '0px';
  const s = x.createLinearGradient(0, 0, CW * 0.08, 0);
  s.addColorStop(0, 'rgba(0,0,0,0.45)'); s.addColorStop(0.45, 'rgba(255,255,255,0.12)'); s.addColorStop(0.6, 'rgba(0,0,0,0.18)'); s.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = s; x.fillRect(0, 0, CW * 0.08, CH);
  return toTexture(c);
}

/* ---------- album pages ---------- */

// photo boxes per layout, as fractions of the page's content area [x, y, w, h]
const RECTS = {
  hero: [[0, 0, 1, 1]],
  duo: [[0, 0, 1, 0.492], [0, 0.508, 1, 0.492]],
  pair: [[0, 0, 0.492, 1], [0.508, 0, 0.492, 1]],
  trio: [[0, 0, 1, 0.58], [0, 0.6, 0.49, 0.4], [0.51, 0.6, 0.49, 0.4]],
  quad: [[0, 0, 0.49, 0.49], [0.51, 0, 0.49, 0.49], [0, 0.51, 0.49, 0.49], [0.51, 0.51, 0.49, 0.49]],
  wide3: [[0, 0, 1, 0.44], [0, 0.46, 0.32, 0.54], [0.34, 0.46, 0.32, 0.54], [0.68, 0.46, 0.32, 0.54]],
  mosaic9: [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => [c * 0.34, r * 0.265, 0.32, 0.25])),
  torn4: [[0, 0, 0.6, 0.46], [0.62, 0, 0.38, 0.22], [0.62, 0.24, 0.38, 0.22], [0, 0.49, 1, 0.33]],
  open7: [[0.6, 0, 0.4, 0.24], [0, 0.26, 0.32, 0.36], [0.34, 0.26, 0.32, 0.36], [0.68, 0.26, 0.32, 0.36], [0, 0.64, 0.32, 0.36], [0.34, 0.64, 0.32, 0.36], [0.68, 0.64, 0.32, 0.36]],
  open3: [[0, 0.32, 1, 0.4], [0, 0.74, 0.49, 0.26], [0.51, 0.74, 0.49, 0.26]],
};
// scattered prints [centre x, centre y, width, rotation°]
const PRINTS = {
  prints3: [[0.34, 0.27, 0.56, -6], [0.68, 0.5, 0.52, 5], [0.36, 0.75, 0.52, -3]],
  prints5: [[0.2, 0.17, 0.36, -8], [0.52, 0.14, 0.34, 4], [0.82, 0.2, 0.32, 9], [0.3, 0.43, 0.36, 5], [0.7, 0.44, 0.34, -5]],
};

function paperBg(x, P, W, H, theme) {
  if (theme === 'mocktail') {
    const g = x.createRadialGradient(W / 2, 0, 0, W / 2, 0, H * 1.1);
    g.addColorStop(0, '#2c1f3e'); g.addColorStop(0.62, '#17121f'); g.addColorStop(1, '#130f1b');
    x.fillStyle = g;
  } else {
    const g = x.createRadialGradient(W * 0.3, H * 0.15, 0, W * 0.3, H * 0.15, H * 1.1);
    g.addColorStop(0, P.paper); g.addColorStop(1, P.paper2);
    x.fillStyle = g;
  }
  x.fillRect(0, 0, W, H);
}
function gutter(x, W, H, side) {
  // shade toward the spine: left edge for a right-hand page, right edge for a left-hand page
  const w = W * 0.07;
  const g = side === 'back' ? x.createLinearGradient(W, 0, W - w, 0) : x.createLinearGradient(0, 0, w, 0);
  g.addColorStop(0, 'rgba(0,0,0,0.16)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g;
  if (side === 'back') x.fillRect(W - w, 0, w, H); else x.fillRect(0, 0, w, H);
}
function print(x, im, cx, cy, w, rot, light) {
  const h = w * 1.18; const b = w * 0.05;
  x.save(); x.translate(cx, cy); x.rotate((rot * Math.PI) / 180);
  x.shadowColor = 'rgba(0,0,0,0.28)'; x.shadowBlur = w * 0.06; x.shadowOffsetY = w * 0.02;
  x.fillStyle = light ? '#fffdf8' : '#f4ede0'; x.fillRect(-w / 2, -h / 2, w, h);
  x.shadowColor = 'transparent';
  fit(x, im, -w / 2 + b, -h / 2 + b, w - 2 * b, h - b * 4.2);
  x.restore();
}

/** One face of a sheet. side: 'front' (right-hand page) or 'back' (left-hand page). */
export async function paintFace(face, album, T, theme, W, H, side = 'front') {
  const P = palOf(theme);
  if (face.kind === 'cover') return paintCover(album, theme, W, H, { place: true });
  const c = canvas(W, H); const x = c.getContext('2d');
  const u = W / 100; // 1% of the page width
  x.textBaseline = 'alphabetic';
  if (face.kind === 'back') {
    x.fillStyle = P.leather; x.fillRect(0, 0, W, H);
    const logo = await loadImg(theme === 'prewedding' ? '/images/brand/logo-dark.png' : '/images/brand/logo.png');
    if (logo) { const lw = W * 0.28; const lh = (logo.height / logo.width) * lw; x.globalAlpha = 0.85; x.drawImage(logo, (W - lw) / 2, H * 0.46 - lh / 2, lw, lh); x.globalAlpha = 1; }
    x.textAlign = 'center'; x.font = `500 ${2.4 * u}px Jost`; x.letterSpacing = `${0.9 * u}px`; x.fillStyle = theme === 'prewedding' ? '#7a6058' : 'rgba(255,255,255,0.7)';
    x.fillText('GUIDEPHOTOSTUDIO.COM', W / 2, H * 0.58);
    return toTexture(c);
  }
  paperBg(x, P, W, H, theme);
  if (face.kind === 'paper' || face.kind === 'blank') { gutter(x, W, H, side); return toTexture(c); }

  if (face.kind === 'intro' || face.kind === 'end') {
    x.strokeStyle = theme === 'mocktail' ? 'rgba(226,191,116,0.4)' : 'rgba(165,132,63,0.35)'; x.lineWidth = 0.3 * u;
    x.strokeRect(8 * u, 8 * u, W - 16 * u, H - 16 * u);
    x.textAlign = 'center'; const cx = W / 2;
    if (face.kind === 'intro') {
      x.fillStyle = P.accent; x.font = `italic 400 ${7 * u}px "Cormorant Garamond"`; x.fillText(initials(album.title), cx, H * 0.3);
      x.font = `500 ${2.2 * u}px Jost`; x.letterSpacing = `${0.8 * u}px`; x.fillStyle = P.muted; x.fillText(T.intro.toUpperCase(), cx, H * 0.39);
      x.letterSpacing = '0px';
      fitText(x, album.title, '400 {s}px "Cormorant Garamond"', Math.round(9 * u), W - 24 * u); x.fillStyle = P.ink; x.fillText(album.title, cx, H * 0.47);
      const line = [album.date, album.place].filter(Boolean).join(' · ');
      if (line) { x.font = `400 ${2.8 * u}px Jost`; x.fillStyle = P.muted; x.fillText(line, cx, H * 0.53); }
      if (album.note) { x.font = `italic 400 ${3.6 * u}px "Cormorant Garamond"`; x.fillStyle = P.ink; wrap(x, album.note, cx, H * 0.62, W - 30 * u, 5 * u, 5); }
      x.font = `400 ${2.2 * u}px Jost`; x.fillStyle = P.muted; x.fillText('Photographed by Guide Photo Studio', cx, H * 0.86);
    } else {
      x.font = `500 ${2.2 * u}px Jost`; x.letterSpacing = `${0.8 * u}px`; x.fillStyle = P.muted; x.fillText('FIN', cx, H * 0.36);
      x.letterSpacing = '0px';
      fitText(x, T.end[0], '400 {s}px "Cormorant Garamond"', Math.round(10 * u), W - 24 * u); x.fillStyle = P.ink; x.fillText(T.end[0], cx, H * 0.47);
      x.font = `italic 400 ${4 * u}px "Cormorant Garamond"`; x.fillStyle = P.muted; x.fillText(T.end[1], cx, H * 0.54);
      const logo = await loadImg(theme === 'mocktail' ? '/images/brand/logo.png' : '/images/brand/logo-dark.png');
      if (logo) { const lw = W * 0.24; const lh = (logo.height / logo.width) * lw; x.drawImage(logo, (W - lw) / 2, H * 0.66, lw, lh); }
    }
    gutter(x, W, H, side);
    return toTexture(c);
  }

  // designed photo page
  const ims = await Promise.all(face.photos.map(loadImg));
  const m = 7 * u; const top = 7 * u; const foot = 9 * u;
  const bx = m; const by = top; const bw = W - 2 * m; const bh = H - top - foot;
  const L = face.layout;
  if (PRINTS[L]) {
    PRINTS[L].forEach(([cx, cy, w, r], k) => { if (k < ims.length || k < face.photos.length) print(x, ims[k], bx + cx * bw, by + cy * bh, w * bw, r, theme !== 'mocktail'); });
    x.textAlign = 'center';
    if (L === 'prints3') { x.font = `400 ${8 * u}px Allura`; x.fillStyle = P.script; x.fillText(T.scripts[face.n % 4], bx + bw * 0.74, by + bh * 0.95); }
    if (L === 'prints5') {
      x.font = `400 ${10 * u}px Allura`; x.fillStyle = P.script; x.fillText(`${T.close[0]} ${T.close[1]}`, W / 2, by + bh * 0.74);
      x.font = `400 ${2.8 * u}px Jost`; x.fillStyle = P.muted; wrap(x, T.closeText, W / 2, by + bh * 0.82, bw * 0.8, 4.2 * u, 3);
      x.font = `italic 400 ${4 * u}px "Cormorant Garamond"`; x.fillStyle = P.accent; x.fillText(album.title, W / 2, by + bh * 0.98);
    }
  } else {
    const rects = RECTS[L] || RECTS.quad;
    rects.forEach(([rx, ry, rw, rh], k) => {
      if (k >= face.photos.length) return;
      fit(x, ims[k], bx + rx * bw, by + ry * bh, rw * bw, rh * bh);
    });
    if (L === 'open7' || L === 'open3') {
      const tw = L === 'open7' ? bw * 0.56 : bw; const th = L === 'open7' ? bh * 0.24 : bh * 0.3;
      x.textAlign = 'left';
      x.font = `500 ${2 * u}px Jost`; x.letterSpacing = `${0.7 * u}px`; x.fillStyle = P.accent; x.fillText(T.opener.toUpperCase(), bx, by + th * 0.22);
      x.letterSpacing = '0px';
      const names = album.title.split(/\s*&\s*/);
      fitText(x, names.join(' & '), '400 {s}px "Cormorant Garamond"', Math.round(7.4 * u), tw);
      const size = parseFloat(x.font.match(/(\d+(\.\d+)?)px/)[1]);
      x.fillStyle = P.ink;
      if (names.length === 2 && L === 'open7') { x.fillText(names[0], bx, by + th * 0.52); x.fillText(`& ${names[1]}`, bx, by + th * 0.52 + size * 1.05); } else x.fillText(album.title, bx, by + th * 0.6);
      if (album.date) { x.font = `italic 400 ${3.2 * u}px "Cormorant Garamond"`; x.fillStyle = P.muted; x.fillText(album.date, bx, by + th * 0.96); }
    }
    if (L === 'mosaic9') {
      const wish = T.wish[face.n % 2 ? 0 : 1];
      x.textAlign = 'center';
      x.font = `400 ${7 * u}px Allura`; x.fillStyle = P.script; x.fillText(wish[0], W / 2, by + bh * 0.9);
      x.font = `400 ${2.6 * u}px Jost`; x.fillStyle = P.muted; x.fillText(wish[1], W / 2, by + bh * 0.97);
    }
    if (L === 'torn4') {
      x.textAlign = 'left';
      x.font = `400 ${8 * u}px Allura`; x.fillStyle = P.script; x.fillText(T.love, bx, by + bh * 0.92);
      x.font = `400 ${2.5 * u}px Jost`; x.fillStyle = P.muted; wrap(x, T.loveText, bx + bw * 0.26, by + bh * 0.87, bw * 0.74, 3.8 * u, 3);
    }
  }
  // footer: couple's names and the page number
  x.textAlign = 'left'; x.font = `italic 400 ${2.8 * u}px "Cormorant Garamond"`; x.fillStyle = P.muted;
  x.fillText(album.title, m, H - 3.6 * u);
  x.textAlign = 'right'; x.font = `400 ${2.4 * u}px Jost`; x.fillText(String(face.n).padStart(2, '0'), W - m, H - 3.6 * u);
  gutter(x, W, H, side);
  return toTexture(c);
}
