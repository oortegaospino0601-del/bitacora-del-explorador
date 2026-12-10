// Núcleo: utilidades, easing, ruido, cámara, capas cacheadas y efectos de ambiente.
'use strict';
const W = 1080, H = 1920, FPS = 30;

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const E = {
  inOut: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  out: (x) => 1 - Math.pow(1 - x, 3),
  in: (x) => x * x * x,
  sine: (x) => -(Math.cos(Math.PI * x) - 1) / 2,
  outBack: (x) => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); },
  outQuint: (x) => 1 - Math.pow(1 - x, 5),
  inOutQuint: (x) => (x < 0.5 ? 16 * x ** 5 : 1 - Math.pow(-2 * x + 2, 5) / 2),
  smooth: (x) => x * x * (3 - 2 * x),
};
// valor animado entre claves [[t, v, easing?], ...]
function keys(t, ks) {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) {
    if (t <= ks[i][0]) {
      const [t0, v0] = ks[i - 1], [t1, v1, ez] = ks[i];
      const f = (ez || E.inOut)(seg(t, t0, t1));
      if (typeof v0 === 'number') return lerp(v0, v1, f);
      const o = {}; for (const k in v0) o[k] = lerp(v0[k], v1[k], f); return o;
    }
  }
  return ks[ks.length - 1][1];
}
// ruido suave (suma de senos desfasados) -> [-1, 1]
const nz = (t, s = 0) => (Math.sin(t * 1.13 + s * 12.9) * 0.5 + Math.sin(t * 2.37 + s * 7.1) * 0.3 + Math.sin(t * 0.61 + s * 3.3) * 0.2);
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function rrect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function hex2rgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function mix(a, b, t) { const A = hex2rgb(a), B = hex2rgb(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], t))).join(',')})`; }
function rgba(h, a) { const [r, g, b] = hex2rgb(h); return `rgba(${r},${g},${b},${a})`; }

// Caché de capas: dibuja una vez, reutiliza en cada fotograma.
const CACHE = {};
function cached(key, w, h, draw, blur = 0) {
  if (CACHE[key]) return CACHE[key];
  const c = mkCanvas(w, h); const g = c.getContext('2d');
  draw(g, w, h);
  if (blur > 0) {
    const d = mkCanvas(w, h); const gd = d.getContext('2d');
    gd.filter = `blur(${blur}px)`; gd.drawImage(c, 0, 0); CACHE[key] = d; return d;
  }
  CACHE[key] = c; return c;
}

// Cámara: {x, y, z, r} centro del encuadre en coordenadas del mundo (1080x1920 por defecto).
// Capa con profundidad d: d<1 lejos (se mueve menos), d>1 primer plano (se mueve más).
function layer(ctx, cam, d, fn) {
  ctx.save();
  const z = 1 + (cam.z - 1) * d;
  ctx.translate(W / 2, H / 2);
  ctx.rotate((cam.r || 0) * Math.min(1, d));
  ctx.scale(z, z);
  ctx.translate(-(540 + (cam.x - 540) * d), -(960 + (cam.y - 960) * d));
  fn(ctx);
  ctx.restore();
}

// ---------- Ambiente ----------
// Grano de película animado
let GRAIN = null;
function grain(ctx, t, amt = 0.07) {
  if (!GRAIN) {
    GRAIN = [];
    for (let k = 0; k < 4; k++) {
      const c = mkCanvas(360, 360), g = c.getContext('2d'); const im = g.createImageData(360, 360); const r = rng(77 + k);
      for (let i = 0; i < im.data.length; i += 4) { const v = 128 + (r() - 0.5) * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
      g.putImageData(im, 0, 0); GRAIN.push(c);
    }
  }
  const f = Math.floor(t * 24) % 4;
  ctx.save(); ctx.globalAlpha = amt; ctx.globalCompositeOperation = 'overlay';
  const p = ctx.createPattern(GRAIN[f], 'repeat'); ctx.fillStyle = p;
  ctx.translate((f * 97) % 360, (f * 53) % 360); ctx.fillRect(-360, -360, W + 720, H + 720);
  ctx.restore();
}
function vignette(ctx, amt = 0.55, col = '#0b0f1c') {
  const g = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.25, W / 2, H * 0.5, H * 0.78);
  g.addColorStop(0, rgba(col, 0)); g.addColorStop(1, rgba(col, amt));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
// Gradación de color de escena
function grade(ctx, col, alpha, mode = 'soft-light') {
  if (alpha <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = mode; ctx.globalAlpha = alpha; ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.restore();
}

// Lluvia: vetas diagonales en 3 capas de profundidad (determinista)
const RAIN = {};
function rain(ctx, t, opt = {}) {
  const { x0 = -100, y0 = -200, w = W + 200, h = H + 400, n = 160, speed = 1900, len = 70, alpha = 0.35, ang = 0.12, col = '#cfd9ea', width = 1.6, seed = 1 } = opt;
  const key = seed + ':' + n;
  if (!RAIN[key]) { const r = rng(seed); RAIN[key] = Array.from({ length: n }, () => [r(), r(), 0.6 + r() * 0.8]); }
  ctx.save(); ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineWidth = width;
  for (const [rx, ry, s] of RAIN[key]) {
    const yy = ((ry * h + t * speed * s) % h) + y0;
    const xx = x0 + rx * w + (yy - y0) * ang;
    ctx.globalAlpha = alpha * (0.5 + s * 0.4);
    ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx - len * s * ang, yy - len * s); ctx.stroke();
  }
  ctx.restore();
}
// Salpicaduras en el suelo
function splashes(ctx, t, opt) {
  const { x0, y0, w, h, n = 40, seed = 3, col = '#dfe8f5', alpha = 0.5 } = opt;
  const r = rng(seed); ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 1.5;
  for (let i = 0; i < n; i++) {
    const px = x0 + r() * w, py = y0 + r() * h, per = 0.5 + r() * 0.7, off = r() * per;
    const k = ((t + off) % per) / per; if (k > 0.45) continue; const q = k / 0.45;
    const sc = 0.4 + (py - y0) / h * 0.9;
    ctx.globalAlpha = alpha * (1 - q);
    ctx.beginPath(); ctx.ellipse(px, py, (4 + q * 18) * sc, (1.2 + q * 4) * sc, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}
// Bokeh: círculos de luz desenfocada que respiran
function bokeh(ctx, t, list, comp = 'screen') {
  ctx.save(); ctx.globalCompositeOperation = comp;
  for (const b of list) {
    const tw = 0.75 + 0.25 * Math.sin(t * (b.sp || 0.8) + (b.ph || 0));
    const x = b.x + Math.sin(t * 0.3 + (b.ph || 0)) * (b.drift || 0), y = b.y + Math.cos(t * 0.23 + (b.ph || 0)) * (b.drift || 0) * 0.6;
    const g = ctx.createRadialGradient(x, y, 0, x, y, b.r);
    g.addColorStop(0, rgba(b.c, (b.a || 0.5) * tw)); g.addColorStop(0.62, rgba(b.c, (b.a || 0.5) * 0.7 * tw)); g.addColorStop(1, rgba(b.c, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, b.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
function mkBokeh(seed, n, box, cols, rmin, rmax, a = 0.45, drift = 10) {
  const r = rng(seed);
  return Array.from({ length: n }, () => ({ x: box[0] + r() * box[2], y: box[1] + r() * box[3], r: rmin + r() * (rmax - rmin), c: cols[Math.floor(r() * cols.length)], a: a * (0.5 + r() * 0.5), sp: 0.4 + r() * 1.2, ph: r() * 6.28, drift }));
}
// Gotas sobre el vidrio (estáticas + algunas que resbalan dejando estela)
function glassDrops(ctx, t, box, seed = 9, n = 70, tint = '#c9d6ea') {
  const [bx, by, bw, bh] = box; const r = rng(seed);
  ctx.save();
  for (let i = 0; i < n; i++) {
    const x = bx + r() * bw, y0 = by + r() * bh, rad = 2 + r() * 6, rolls = r() < 0.18, sp = 25 + r() * 60, off = r() * 10;
    let y = y0;
    if (rolls) {
      const per = bh / sp + 2; const k = ((t + off) % per);
      y = by + (y0 - by + k * sp) % bh;
      ctx.globalAlpha = 0.18; ctx.strokeStyle = tint; ctx.lineWidth = rad * 0.7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, Math.max(by, y - 90)); ctx.lineTo(x + Math.sin(y * 0.05) * 2, y); ctx.stroke();
    }
    ctx.globalAlpha = 0.55;
    const g = ctx.createRadialGradient(x - rad * 0.3, y - rad * 0.4, 0, x, y, rad);
    g.addColorStop(0, 'rgba(255,255,255,0.85)'); g.addColorStop(0.35, rgba(tint, 0.25)); g.addColorStop(0.85, 'rgba(20,30,50,0.35)'); g.addColorStop(1, 'rgba(20,30,50,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, rad, rad * 1.15, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
// Vapor de una taza
function steam(ctx, t, x, y, s = 1, alpha = 0.5, seed = 0) {
  ctx.save(); ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) {
    const ph = seed + k * 2.1;
    const life = ((t * 0.45 + k / 3) % 1);
    const yy = y - life * 40 * s;
    ctx.globalAlpha = alpha * Math.sin(life * Math.PI) * 0.9;
    const g = ctx.createLinearGradient(0, yy, 0, yy - 120 * s); g.addColorStop(0, 'rgba(255,250,240,0.9)'); g.addColorStop(1, 'rgba(255,250,240,0)');
    ctx.strokeStyle = g; ctx.lineWidth = (7 - k) * s;
    ctx.beginPath(); ctx.moveTo(x + (k - 1) * 9 * s, yy);
    for (let j = 1; j <= 6; j++) { const q = j / 6; ctx.lineTo(x + (k - 1) * 9 * s + Math.sin(t * 1.6 + ph + q * 4) * 12 * s * q, yy - q * 120 * s); }
    ctx.stroke();
  }
  ctx.restore();
}
// Partículas de polvo en un haz de luz
function dust(ctx, t, box, n = 40, seed = 5, col = '#ffe9b8', a = 0.5) {
  const [bx, by, bw, bh] = box; const r = rng(seed);
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < n; i++) {
    const x = bx + ((r() * bw + Math.sin(t * 0.4 + i) * 20 + t * 6) % bw), y = by + ((r() * bh - t * (4 + r() * 8)) % bh + bh) % bh;
    const rr = 1 + r() * 2.4; ctx.globalAlpha = a * (0.4 + 0.6 * Math.abs(Math.sin(t * 0.9 + i)));
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
// Haz de luz volumétrico
function beam(ctx, pts, col, a) {
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  const g = ctx.createLinearGradient(pts[0][0], pts[0][1], pts[2][0], pts[2][1]);
  g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(...pts[0]); for (const p of pts.slice(1)) ctx.lineTo(...p); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function glow(ctx, x, y, r, col, a, comp = 'screen') {
  ctx.save(); ctx.globalCompositeOperation = comp;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}
function softShadow(ctx, x, y, rx, ry, a = 0.35, col = '#1a1420') {
  ctx.save(); const g = ctx.createRadialGradient(x, y, 0, x, y, rx);
  g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = g; ctx.translate(x, y); ctx.scale(1, ry / rx); ctx.translate(-x, -y);
  ctx.beginPath(); ctx.arc(x, y, rx, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}
// Textura sutil (papel / pared) para que nada sea plano
function texture(g, w, h, seed, a = 0.05, size = 2) {
  const r = rng(seed);
  for (let i = 0; i < (w * h) / 220; i++) {
    g.fillStyle = r() < 0.5 ? `rgba(255,255,255,${a * r()})` : `rgba(0,0,0,${a * r()})`;
    g.fillRect(r() * w, r() * h, size + r() * size, size + r() * size);
  }
}
