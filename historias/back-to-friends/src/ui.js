// Capa de interfaz: reproductor (mismo diseño y posición que los videos anteriores),
// subtítulos de la narración, cierre con flecha al LIVE y pantallas de celular genéricas.
'use strict';

// ---------- Reproductor ----------
function albumArt(g, s) {
  const bg = g.createLinearGradient(0, 0, 0, s); bg.addColorStop(0, '#59698a'); bg.addColorStop(1, '#2b3550'); g.fillStyle = bg; g.fillRect(0, 0, s, s);
  const lg = g.createRadialGradient(s * 0.5, s * 0.15, 0, s * 0.5, s * 0.15, s * 0.8); lg.addColorStop(0, 'rgba(255,207,122,0.75)'); lg.addColorStop(1, 'rgba(255,207,122,0)'); g.fillStyle = lg; g.fillRect(0, 0, s, s);
  g.strokeStyle = 'rgba(220,230,245,0.45)'; g.lineWidth = 1.2; const r = rng(5); for (let i = 0; i < 26; i++) { const x = r() * s, y = r() * s; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3, y - 12); g.stroke(); }
  g.fillStyle = '#7a553d'; g.fillRect(0, s * 0.74, s, s * 0.26);
  const cup = (x, full) => { g.fillStyle = '#f1e7d8'; g.beginPath(); g.moveTo(x - 14, s * 0.6); g.lineTo(x + 14, s * 0.6); g.quadraticCurveTo(x + 13, s * 0.74, x, s * 0.74); g.quadraticCurveTo(x - 13, s * 0.74, x - 14, s * 0.6); g.fill(); g.strokeStyle = '#f1e7d8'; g.lineWidth = 3; g.beginPath(); g.arc(x + 16, s * 0.66, 5, -1.5, 1.5); g.stroke(); g.fillStyle = full ? '#6b4330' : '#c9b8a3'; g.beginPath(); g.ellipse(x, s * 0.6, 12, 3, 0, 0, 7); g.fill(); };
  cup(s * 0.32, true); cup(s * 0.66, false);
}
function drawPlayer(ctx, t, total, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  const x = 150, y = 195, w = 780, h = 135;
  ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 6;
  ctx.fillStyle = 'rgba(21,23,37,0.82)'; rrect(ctx, x, y, w, h, 28); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(255,255,255,0.13)'; ctx.lineWidth = 2; rrect(ctx, x + 1, y + 1, w - 2, h - 2, 27); ctx.stroke();
  // carátula
  ctx.save(); rrect(ctx, x + 16, y + 16, 104, 104, 14); ctx.clip(); ctx.drawImage(cached('art', 104, 104, (g) => albumArt(g, 104)), x + 16, y + 16); ctx.restore();
  ctx.fillStyle = '#ffffff'; ctx.font = '700 38px Poppins'; ctx.textBaseline = 'alphabetic'; ctx.fillText('back to friends', x + 138, y + 63);
  ctx.fillStyle = '#b8bccf'; ctx.font = '400 27px Poppins'; ctx.fillText('sombr', x + 138, y + 101);
  // barra de progreso
  const bx = x + 138, bw = 482, by = y + 115; const p = 0.31 + 0.36 * clamp(t / total);
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; rrect(ctx, bx, by - 3, bw, 6, 3); ctx.fill();
  const pg = ctx.createLinearGradient(bx, 0, bx + bw * p, 0); pg.addColorStop(0, '#ffffff'); pg.addColorStop(1, '#e9ecf6'); ctx.fillStyle = pg; rrect(ctx, bx, by - 3, bw * p, 6, 3); ctx.fill();
  ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 6; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(bx + bw * p, by, 9, 0, Math.PI * 2); ctx.fill(); ctx.shadowColor = 'transparent';
  // ecualizador
  for (let i = 0; i < 5; i++) {
    const hh = 14 + 22 * Math.abs(Math.sin(t * (5.1 + i * 1.3) + i * 1.9)) * (0.6 + 0.4 * Math.abs(Math.sin(t * 1.7 + i)));
    ctx.fillStyle = '#ef4d6d'; rrect(ctx, x + 690 + i * 15, y + 62 - hh / 2, 9, hh, 4.5); ctx.fill();
  }
  ctx.restore();
}

// ---------- Subtítulos ----------
let CHUNKS = [];
function buildChunks(lines) {
  CHUNKS = [];
  for (const ln of lines) {
    if (ln.id === 'l15') continue; // el cierre tiene su propia tipografía
    let cur = null; const ws = ln.words;
    ws.forEach((w, i) => {
      const len = cur ? cur.words.map((x) => x.w).join(' ').length : 0;
      const prev = cur && cur.words[cur.words.length - 1];
      const brk = prev && /[.:…?]$/.test(prev.w);
      const soft = prev && /,$/.test(prev.w) && len > 12;
      if (!cur || len + w.w.length > 26 || brk || soft) { cur = { words: [], line: ln.id, hl: ln.hl }; CHUNKS.push(cur); }
      cur.words.push(w);
    });
  }
  CHUNKS.forEach((c) => { c.a = c.words[0].start - 0.1; });
  CHUNKS.forEach((c, i) => {
    const nx = CHUNKS[i + 1];
    const end = c.words[c.words.length - 1].end + 0.35;
    c.b = nx && nx.line === c.line ? Math.min(nx.a, end + 0.4) : Math.min(end + 0.1, nx ? nx.a : 1e9);
  });
}
const CAP = { y: 1340, size: 64 };
function drawCaptions(ctx, t, yOverride) {
  for (const c of CHUNKS) {
    if (t < c.a - 0.01 || t > c.b + 0.01) continue;
    const out = E.in(seg(t, c.b - 0.16, c.b));
    ctx.save(); ctx.font = `800 ${CAP.size}px Poppins`; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    // maquetación en 1-2 líneas centradas
    const sp = ctx.measureText(' ').width * 1.55; const maxW = 860; const rows = [[]]; let rw = 0;
    c.words.forEach((w) => { const ww = ctx.measureText(w.w).width; if (rw + ww > maxW && rows[rows.length - 1].length) { rows.push([]); rw = 0; } rows[rows.length - 1].push({ ...w, ww }); rw += ww + sp; });
    const lh = CAP.size * 1.18; const y0 = (yOverride || CAP.y) - ((rows.length - 1) * lh) / 2 - out * 14;
    rows.forEach((row, ri) => {
      const tw = row.reduce((s, w) => s + w.ww, 0) + sp * (row.length - 1); let x = W / 2 - tw / 2;
      row.forEach((w) => {
        const k = seg(t, w.start - 0.07, w.start + 0.18); const ap = E.out(k); const bk = E.outBack(k);
        const hl = (c.hl || []).includes(w.w);
        ctx.save(); ctx.globalAlpha = ap * (1 - out);
        const cx = x + w.ww / 2, cy = y0 + ri * lh + (1 - ap) * 26;
        ctx.translate(cx, cy); const sc = 0.86 + 0.14 * bk; ctx.scale(sc, sc);
        ctx.shadowColor = 'rgba(8,10,22,0.55)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 5;
        ctx.strokeStyle = 'rgba(14,16,30,0.92)'; ctx.lineWidth = 13; ctx.strokeText(w.w, -w.ww / 2, 0);
        ctx.shadowColor = 'transparent';
        ctx.fillStyle = hl ? '#ffd166' : '#ffffff'; ctx.fillText(w.w, -w.ww / 2, 0);
        ctx.restore();
        x += w.ww + sp;
      });
    });
    ctx.restore();
  }
}

// ---------- Cierre: invitación al LIVE con flecha ----------
function drawCTA(ctx, lt, t) {
  // título
  const k1 = seg(lt, 0.0, 0.6), k2 = seg(lt, 1.5, 2.1);
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const lines = [['¿Qué canción', '#ffffff'], ['cuento ', '#ffffff', 'después?', '#ffd166']];
  ctx.font = '800 92px Poppins';
  lines.forEach((ln, i) => {
    const kk = E.outBack(seg(lt, 0.05 + i * 0.22, 0.6 + i * 0.22)); const a = E.out(seg(lt, 0.05 + i * 0.22, 0.45 + i * 0.22));
    ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, 560 + i * 108 + (1 - kk) * 40); ctx.scale(0.85 + kk * 0.15, 0.85 + kk * 0.15);
    const full = ln.length > 2 ? ln[0] + ln[2] : ln[0]; const fw = ctx.measureText(full).width; let x = -fw / 2;
    for (let j = 0; j < ln.length; j += 2) { const s = ln[j], col = ln[j + 1]; const sw = ctx.measureText(s).width; ctx.textAlign = 'left';
      ctx.shadowColor = 'rgba(8,10,22,0.6)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 6; ctx.strokeStyle = 'rgba(14,16,30,0.92)'; ctx.lineWidth = 16; ctx.strokeText(s, x, 0); ctx.shadowColor = 'transparent'; ctx.fillStyle = col; ctx.fillText(s, x, 0); x += sw; }
    ctx.restore();
  });
  // subtítulo
  const sa = E.out(k2);
  if (sa > 0) {
    ctx.save(); ctx.globalAlpha = sa; ctx.translate(W / 2, 830 + (1 - sa) * 24);
    ctx.font = '700 50px Poppins'; ctx.textAlign = 'left';
    const parts = [['Entra a mi ', '#ffffff'], ['LIVE', '#ff4766'], [' y pídela', '#ffffff']];
    const tw = parts.reduce((s, p) => s + ctx.measureText(p[0]).width, 0); let x = -tw / 2;
    for (const [s, col] of parts) { ctx.shadowColor = 'rgba(8,10,22,0.6)'; ctx.shadowBlur = 18; ctx.strokeStyle = 'rgba(14,16,30,0.92)'; ctx.lineWidth = 12; ctx.strokeText(s, x, 0); ctx.shadowColor = 'transparent'; ctx.fillStyle = col; ctx.fillText(s, x, 0); x += ctx.measureText(s).width; }
    ctx.font = '700 44px Poppins'; const s2 = 'en los comentarios'; const w2 = ctx.measureText(s2).width;
    ctx.shadowColor = 'rgba(8,10,22,0.6)'; ctx.shadowBlur = 18; ctx.strokeStyle = 'rgba(14,16,30,0.92)'; ctx.lineWidth = 12; ctx.strokeText(s2, -w2 / 2, 62); ctx.shadowColor = 'transparent'; ctx.fillStyle = '#ffffff'; ctx.fillText(s2, -w2 / 2, 62);
    ctx.restore();
  }
  ctx.restore();
  drawArrow(ctx, lt, t);
}
function drawArrow(ctx, lt, t) {
  // flecha curva hacia el botón LIVE (abajo a la izquierda); visible todo el cierre
  const draw = E.inOut(seg(lt, 0.2, 1.1));
  const bob = Math.sin(t * 4.2) * 10 * seg(lt, 1.1, 1.5);
  const P0 = [470, 1000], P1 = [330, 1430], P2 = [180 - bob * 0.6, 1712 + bob];
  const N = 40; const pts = [];
  for (let i = 0; i <= N; i++) { const q = (i / N) * draw; pts.push([(1 - q) ** 2 * P0[0] + 2 * (1 - q) * q * P1[0] + q * q * P2[0], (1 - q) ** 2 * P0[1] + 2 * (1 - q) * q * P1[1] + q * q * P2[1]]); }
  if (draw <= 0.01) return;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const pulse = 0.6 + 0.4 * Math.sin(t * 6);
  glowPath(ctx, pts, 'rgba(255,209,102,' + (0.35 * pulse) + ')', 44);
  glowPath(ctx, pts, 'rgba(14,16,30,0.85)', 26);
  glowPath(ctx, pts, '#ffd166', 15);
  const [ex, ey] = pts[pts.length - 1], [px, py] = pts[pts.length - 3];
  const a = Math.atan2(ey - py, ex - px);
  ctx.translate(ex, ey); ctx.rotate(a);
  ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(-30, -30); ctx.lineTo(-18, 0); ctx.lineTo(-30, 30); ctx.closePath();
  ctx.strokeStyle = 'rgba(14,16,30,0.85)'; ctx.lineWidth = 11; ctx.stroke(); ctx.fillStyle = '#ffd166'; ctx.fill();
  ctx.restore();
}
function glowPath(ctx, pts, col, w) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.stroke(); }

// ---------- Pantallas de celular (genéricas, sin texto legible ni logos) ----------
function textBars(g, x, y, widths, col, h = 13, gap = 22) { g.fillStyle = col; widths.forEach((w, i) => { rrect(g, x, y + i * gap, w, h, h / 2); g.fill(); }); }
function avatarHer(g, x, y, r) {
  g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip();
  g.fillStyle = '#e9c4ae'; g.fillRect(x - r, y - r, r * 2, r * 2);
  g.translate(x, y + r * 0.25); g.scale(r / 95, r / 95);
  drawPerson(g, HER, { x: 0, y: 420, s: 1, t: 0, tr: 0, L: -1, mouth: { c: 0.7 }, arms: {} });
  g.restore();
}
function chatScreen(g, w, h, lt, st) {
  const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#f4efe8'); bg.addColorStop(1, '#e9e3ef'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  // cabecera
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, 170); g.fillStyle = 'rgba(0,0,0,0.06)'; g.fillRect(0, 170, w, 3);
  g.strokeStyle = '#7c8aa5'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(52, 104); g.lineTo(36, 120); g.lineTo(52, 136); g.stroke();
  avatarHer(g, 120, 120, 34);
  textBars(g, 172, 100, [150], '#3b4257', 16); textBars(g, 172, 128, [90], st.online ? '#79b98c' : '#b6bccb', 10);
  // mensajes previos
  const msgs = [[0, [260, 180]], [1, [220]], [0, [300, 240, 120]], [1, [180, 250]], [0, [140]]];
  let y = 220;
  msgs.forEach(([me, ws]) => {
    const bw = Math.max(...ws) + 48, bh = ws.length * 26 + 30; const x = me ? w - bw - 30 : 30;
    g.fillStyle = me ? '#8ea3c4' : '#ffffff'; rrect(g, x, y, bw, bh, 26); g.fill();
    textBars(g, x + 24, y + 18, ws, me ? 'rgba(255,255,255,0.75)' : 'rgba(60,66,85,0.35)', 12, 26);
    y += bh + 18;
  });
  // "escribiendo" de ella: tres puntos que aparecen y desaparecen
  if (st.typingA > 0) {
    g.save(); g.globalAlpha = st.typingA; g.fillStyle = '#ffffff'; rrect(g, 30, y, 130, 70, 30); g.fill();
    for (let i = 0; i < 3; i++) { const b = Math.sin(lt * 7 - i * 0.8); g.fillStyle = '#9aa3b8'; g.beginPath(); g.arc(68 + i * 28, y + 36 - Math.max(0, b) * 9, 9, 0, 7); g.fill(); }
    g.restore();
  }
  // campo de texto: palabras como bloques que se escriben y se borran
  const iy = h - 560;
  g.fillStyle = '#ffffff'; rrect(g, 24, iy, w - 150, 86, 43); g.fill(); g.strokeStyle = 'rgba(0,0,0,0.07)'; g.lineWidth = 2; g.stroke();
  let cx = 58; const blocks = st.blocks || 0;
  const bwList = [70, 110, 54, 92, 130, 66, 88];
  for (let i = 0; i < Math.floor(blocks); i++) { const bw = bwList[i % bwList.length]; if (cx + bw > w - 150) break; g.fillStyle = 'rgba(55,62,85,0.55)'; rrect(g, cx, iy + 34, bw, 18, 9); g.fill(); cx += bw + 14; }
  const frac = blocks % 1; if (frac > 0) { const bw = bwList[Math.floor(blocks) % bwList.length] * frac; g.fillStyle = 'rgba(55,62,85,0.55)'; rrect(g, cx, iy + 34, bw, 18, 9); g.fill(); cx += bw + 4; }
  if (Math.sin(lt * 9) > 0) { g.fillStyle = '#5b7bd6'; g.fillRect(cx + 2, iy + 22, 4, 42); }
  g.fillStyle = blocks > 0.3 ? '#5b7bd6' : '#c7cdda'; g.beginPath(); g.arc(w - 72, iy + 43, 40, 0, 7); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(w - 88, iy + 26); g.lineTo(w - 52, iy + 43); g.lineTo(w - 88, iy + 60); g.lineTo(w - 82, iy + 43); g.fill();
  // teclado sin letras
  g.fillStyle = '#d8dbe3'; g.fillRect(0, h - 450, w, 450);
  const rows = [10, 9, 7];
  rows.forEach((n, ri) => { const kw = (w - 40) / 10 - 8; const ox = (w - n * (kw + 8)) / 2; for (let i = 0; i < n; i++) { const pressed = st.key === ri * 10 + i; g.fillStyle = pressed ? '#aeb6c8' : '#ffffff'; rrect(g, ox + i * (kw + 8), h - 425 + ri * 96, kw, 80, 12); g.fill(); } });
  g.fillStyle = '#ffffff'; rrect(g, 150, h - 137, w - 300, 80, 12); g.fill();
}
function storyScreen(g, w, h, lt, st) {
  // foto de la historia: una mesa soleada con su café y un dibujo de corazón en la espuma
  const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#f6d7b8'); bg.addColorStop(0.55, '#f0c4a4'); bg.addColorStop(1, '#c99a83'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  glow(g, w * 0.75, h * 0.18, 380, '#fff3d6', 0.9, 'source-over');
  g.fillStyle = '#b98a6c'; g.beginPath(); g.ellipse(w / 2, h * 0.72, w * 0.9, 220, 0, 0, 7); g.fill();
  g.save(); g.translate(w / 2, h * 0.62); g.scale(1.7, 1.7);
  drawCup(g, 0, 60, 1, { t: lt, steamA: 0.5, col: '#f6efe6', shade: '#d8c6b0', L: 1 });
  g.fillStyle = '#fff4e4'; g.beginPath(); const hx = 0, hy = -26; g.moveTo(hx, hy + 6); g.bezierCurveTo(hx - 14, hy - 4, hx - 8, hy - 12, hx, hy - 5); g.bezierCurveTo(hx + 8, hy - 12, hx + 14, hy - 4, hx, hy + 6); g.fill();
  g.restore();
  // pegatinas genéricas (formas)
  g.save(); g.translate(w * 0.24, h * 0.34); g.rotate(-0.2); g.fillStyle = '#ffffff'; rrect(g, -80, -40, 160, 80, 24); g.fill(); g.fillStyle = '#f08f86'; g.beginPath(); g.arc(-36, 0, 18, 0, 7); g.fill(); textBars(g, -6, -8, [60], '#c9a99a', 14); g.restore();
  // barras de progreso
  for (let i = 0; i < 3; i++) { const x = 24 + i * ((w - 48) / 3); const bw = (w - 48) / 3 - 10; g.fillStyle = 'rgba(255,255,255,0.4)'; rrect(g, x, 70, bw, 7, 3.5); g.fill(); const p = i < st.seg ? 1 : i === st.seg ? st.prog : 0; g.fillStyle = '#ffffff'; rrect(g, x, 70, bw * p, 7, 3.5); g.fill(); }
  avatarHer(g, 70, 140, 34); textBars(g, 120, 128, [130], 'rgba(255,255,255,0.9)', 16);
  // barra de respuesta
  const ry = h - 150; g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 3; rrect(g, 30, ry, w - 190, 84, 42); g.stroke(); textBars(g, 70, ry + 34, [150], 'rgba(255,255,255,0.6)', 14);
  // corazón vacío y flecha
  g.save(); g.translate(w - 120, ry + 42); g.strokeStyle = '#ffffff'; g.lineWidth = 4; heartPath(g, 0, 4, 1.15); g.stroke(); g.restore();
  g.save(); g.translate(w - 52, ry + 42); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-18, -16); g.lineTo(20, 0); g.lineTo(-18, 16); g.lineTo(-10, 0); g.fill(); g.restore();
}
function heartPath(g, x, y, s) { g.beginPath(); g.moveTo(x, y + 14 * s); g.bezierCurveTo(x - 26 * s, y - 4 * s, x - 14 * s, y - 24 * s, x, y - 10 * s); g.bezierCurveTo(x + 14 * s, y - 24 * s, x + 26 * s, y - 4 * s, x, y + 14 * s); }
function callScreen(g, w, h, lt, st) {
  // ella en su cuarto (luz cálida), video principal
  const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#d9c3b5'); bg.addColorStop(1, '#a78f8c'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.fillStyle = '#c9b0a3'; g.fillRect(0, h * 0.62, w, h); g.fillStyle = '#b7d0c2'; rrect(g, 40, 160, 170, 220, 10); g.fill(); g.fillStyle = '#e8d3a8'; g.beginPath(); g.arc(125, 270, 50, 0, 7); g.fill();
  glow(g, w - 80, 200, 300, '#ffe3b0', 0.8, 'source-over');
  const talk = st.talk || 0;
  drawPerson(g, HER, { x: w / 2 + 10, y: h * 0.98, s: 1.9, t: lt, tr: st.herTr ?? -0.08, L: 1, tilt: st.herTilt || 0, lookX: st.herLook ?? 0, mouth: { c: st.herSmile ?? 0.5, o: talk * (0.35 + 0.35 * Math.abs(Math.sin(lt * 13))) }, blink: autoBlink(lt, 4), raise: st.raise || 0, arms: { R: { x: 60, y: -200, ex: 120, ey: -40, front: true, hand: 'rest', handRot: -1.6 } } });
  // ventanita de él (cámara frontal)
  const tx = w - 250, ty = 110, tw = 210, th = 300;
  g.save(); g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 20; rrect(g, tx, ty, tw, th, 22); g.fillStyle = '#2c3550'; g.fill(); g.restore();
  g.save(); rrect(g, tx, ty, tw, th, 22); g.clip();
  const rb = g.createLinearGradient(0, ty, 0, ty + th); rb.addColorStop(0, '#3b4762'); rb.addColorStop(1, '#262f45'); g.fillStyle = rb; g.fillRect(tx, ty, tw, th);
  glow(g, tx + 40, ty + 40, 120, '#ffc978', 0.35, 'source-over');
  drawPerson(g, HIM, { x: tx + tw / 2, y: ty + th + 200, s: 0.62, t: lt, tr: st.himTr ?? 0.05, L: -1, lookX: st.himLook ?? 0, lookY: st.himLookY ?? 0, mouth: { c: st.himSmile ?? 0.15 }, blink: autoBlink(lt, 3), sad: st.himSad || 0, phoneGlow: 0.8, arms: {} });
  g.restore();
  g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 3; rrect(g, tx, ty, tw, th, 22); g.stroke();
  // controles
  const cy = h - 130; [[w / 2 - 170, '#ffffff33'], [w / 2, '#ff4d5e'], [w / 2 + 170, '#ffffff33']].forEach(([x, c], i) => { g.fillStyle = c; g.beginPath(); g.arc(x, cy, 52, 0, 7); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.lineCap = 'round'; if (i === 1) { g.save(); g.translate(x, cy); g.rotate(2.36); g.beginPath(); g.arc(0, 0, 20, -0.9, 0.9); g.stroke(); g.restore(); } else if (i === 0) { rrect(g, x - 10, cy - 24, 20, 34, 10); g.stroke(); g.beginPath(); g.moveTo(x, cy + 18); g.lineTo(x, cy + 26); g.stroke(); } else { rrect(g, x - 26, cy - 16, 36, 32, 6); g.stroke(); g.beginPath(); g.moveTo(x + 12, cy - 4); g.lineTo(x + 26, cy - 12); g.lineTo(x + 26, cy + 12); g.lineTo(x + 12, cy + 4); g.stroke(); } });
  // indicador de señal / duración sin números: un punto verde que late
  g.fillStyle = '#7fd19a'; g.globalAlpha = 0.6 + 0.4 * Math.sin(lt * 4); g.beginPath(); g.arc(60, 70, 9, 0, 7); g.fill(); g.globalAlpha = 1; textBars(g, 80, 62, [110], 'rgba(255,255,255,0.75)', 14);
}
function liveScreen(g, w, h, lt, st) {
  // vista de su propia cámara: él en su cuarto
  const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#323d58'); bg.addColorStop(1, '#1f2638'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.fillStyle = '#7d6f95'; g.fillRect(w - 120, 0, 120, h * 0.7); fairyLights(g, lt, -20, 120, w + 20, 140, 60, 0.9);
  glow(g, 90, h * 0.3, 260, '#ffc978', 0.35, 'source-over');
  drawPerson(g, HIM, { x: w / 2, y: h * 0.86, s: 1.55, t: lt, tr: 0.0, L: -1, rim: '#9bb7e6', lookY: st.lookY ?? 0.3, lookX: st.lookX ?? 0, mouth: { c: st.smile ?? 0.1, o: (st.talk || 0) * (0.3 + 0.3 * Math.abs(Math.sin(lt * 12))) }, blink: autoBlink(lt, 5), sad: st.sad ?? 0.5, phoneGlow: 1, arms: {} });
  // círculo rojo de "en vivo" (sin texto) + espectadores como ojo
  const pul = 0.5 + 0.5 * Math.sin(lt * 5);
  g.fillStyle = '#ff2d55'; rrect(g, 30, 64, 120, 54, 27); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(62, 91, 11, 0, 7); g.fill();
  g.strokeStyle = `rgba(255,255,255,${0.7 * (1 - pul)})`; g.lineWidth = 3; g.beginPath(); g.arc(62, 91, 11 + pul * 12, 0, 7); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.9)'; rrect(g, 84, 84, 48, 14, 7); g.fill();
  g.fillStyle = 'rgba(0,0,0,0.35)'; rrect(g, 164, 64, 110, 54, 27); g.fill();
  g.strokeStyle = '#ffffff'; g.lineWidth = 3.5; g.beginPath(); g.ellipse(196, 91, 16, 10, 0, 0, 7); g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(196, 91, 5, 0, 7); g.fill(); textBars(g, 222, 84, [36], 'rgba(255,255,255,0.85)', 14);
  // comentarios que suben (avatar + barras + iconos)
  const cols = ['#f0a08a', '#9fc4b0', '#b8a6d9', '#f3cf7a', '#8fb3e0', '#e79fb8'];
  const n = st.comments || 0;
  for (let i = 0; i < Math.ceil(n); i++) {
    const age = n - i; const y = h - 150 - age * 100; if (y < h * 0.6) continue;
    const a = clamp(Math.min(1, (n - i) * 3)) * clamp((y - h * 0.6) / 110);
    g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(15,18,30,0.38)'; rrect(g, 24, y - 40, 430, 86, 43); g.fill();
    g.fillStyle = cols[i % cols.length]; g.beginPath(); g.arc(66, y + 3, 28, 0, 7); g.fill();
    textBars(g, 108, y - 14, [100 + (i * 37) % 80], 'rgba(255,255,255,0.55)', 11, 0); textBars(g, 108, y + 10, [170 + (i * 53) % 120], 'rgba(255,255,255,0.9)', 14, 0);
    // icono: corazón / abrazo / mano
    g.save(); g.translate(400, y + 4); if (i % 3 === 0) { g.fillStyle = '#ff5c7c'; heartPath(g, 0, 2, 0.75); g.fill(); } else if (i % 3 === 1) { g.fillStyle = '#ffd166'; g.beginPath(); g.arc(0, 0, 17, 0, 7); g.fill(); g.strokeStyle = '#7a5a20'; g.lineWidth = 3; g.beginPath(); g.arc(0, 2, 8, 0.2, 2.9); g.stroke(); g.beginPath(); g.arc(-6, -5, 2, 0, 7); g.arc(6, -5, 2, 0, 7); g.fillStyle = '#7a5a20'; g.fill(); } else { g.fillStyle = '#9fd0ff'; g.beginPath(); g.ellipse(0, 0, 12, 16, 0.3, 0, 7); g.fill(); } g.restore();
    g.restore();
  }
  // corazones flotando a la derecha
  const hc = ['#ff5c7c', '#ff8fa3', '#ffd166', '#ffffff'];
  for (let i = 0; i < 14; i++) {
    const per = 2.4, k = ((lt * (st.heartRate || 1) + i * 0.37) % per) / per; if (lt * (st.heartRate || 1) < i * 0.37 * 0.4) continue;
    const x = w - 90 + Math.sin(k * 6 + i) * 34, y = h - 200 - k * 620;
    g.save(); g.globalAlpha = Math.sin(k * Math.PI) * 0.95; g.fillStyle = hc[i % 4]; heartPath(g, x, y, 1.1 + (i % 3) * 0.25); g.fill(); g.restore();
  }
}
