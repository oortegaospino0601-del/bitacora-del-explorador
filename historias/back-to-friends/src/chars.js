// Personajes inventados (no se parecen a nadie real). Mismo diseño en todo el video.
'use strict';
const HIM = {
  name: 'el', sw: 100, pants: '#36425c',
  skin: '#d6a07c', skinL: '#e9b994', skinS: '#b27b5c', lip: '#a8655a',
  hair: '#2a2124', hairL: '#4c3b3c', hairS: '#1a1316',
  top: '#6c83a3', topL: '#8ba1bf', topS: '#4b5f7d', inner: '#ece3d3',
  eye: '#231b1d', brow: '#2a2124', blush: 0.12, girl: false,
};
const HER = {
  name: 'ella', sw: 90, pants: '#5f5270',
  skin: '#f0c8ab', skinL: '#fbdcc4', skinS: '#d3a184', lip: '#c47670',
  hair: '#7b4535', hairL: '#a8664d', hairS: '#55291f',
  top: '#d59b8b', topL: '#ecbcab', topS: '#b07465', inner: '#f4ecdc',
  eye: '#2b1e1d', brow: '#5d3328', blush: 0.28, girl: true, clip: '#e7b95b',
};

function autoBlink(t, seed = 0) {
  const per = 3.1 + (seed % 3) * 0.7; const k = (t + seed * 1.37) % per;
  if (k < 0.16) return Math.sin((k / 0.16) * Math.PI);
  // doble parpadeo ocasional
  if (seed % 2 === 0 && k > 0.32 && k < 0.46) return Math.sin(((k - 0.32) / 0.14) * Math.PI) * 0.9;
  return 0;
}

function lgrad(ctx, x0, x1, L, cl, cs, mid) {
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  if (L < 0) { g.addColorStop(0, cl); g.addColorStop(1, cs); } else { g.addColorStop(0, cs); g.addColorStop(1, cl); }
  if (mid) g.addColorStop(0.5, mid);
  return g;
}

// ---------------- Cabeza ----------------
function headPath(ctx, tr) {
  const jx = tr * 9;
  ctx.beginPath();
  ctx.moveTo(0, -66);
  ctx.bezierCurveTo(32, -66, 52, -46, 52, -12);
  ctx.bezierCurveTo(52 + Math.min(0, tr) * 4, 18, 42 + tr * 4, 42, 20 + jx, 56);
  ctx.quadraticCurveTo(2 + jx * 1.3, 66, -20 + jx, 56);
  ctx.bezierCurveTo(-42 + tr * 4, 42, -52 + Math.max(0, tr) * 4, 18, -52, -12);
  ctx.bezierCurveTo(-52, -46, -32, -66, 0, -66);
  ctx.closePath();
}

function drawEar(ctx, P, side, tr, L) {
  const x = side * (49 - Math.abs(tr) * 3) - tr * 5;
  ctx.save(); ctx.translate(x, 4);
  ctx.fillStyle = side * L > 0 ? P.skinL : P.skin;
  ctx.beginPath(); ctx.ellipse(0, 0, 10, 15, side * 0.15, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = P.skinS; ctx.globalAlpha = 0.7; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(side * -1, 0, 6, side > 0 ? -1.3 : 1.8, side > 0 ? 1.3 : 4.4); ctx.stroke();
  ctx.restore();
}

function drawEye(ctx, P, x, y, sx, o, side) {
  const bl = clamp(o.blink || 0);
  const closed = o.closed || 0; // 0..1 ojos cerrados suaves (dormida / pensando)
  const shut = Math.max(bl, closed);
  ctx.save(); ctx.translate(x + (o.lookX || 0) * 3, y + (o.lookY || 0) * 2.5);
  if (shut > 0.85) {
    ctx.strokeStyle = P.eye; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-7 * sx, -1); ctx.quadraticCurveTo(0, 5, 7 * sx, -1); ctx.stroke();
    if (P.girl) { ctx.beginPath(); ctx.moveTo(7 * sx * side, -1); ctx.lineTo(10 * sx * side, -4); ctx.stroke(); }
  } else {
    const ry = 9 * (1 - shut * 0.92);
    ctx.fillStyle = P.eye; ctx.beginPath(); ctx.ellipse(0, 0, 6.8 * sx, ry, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.beginPath(); ctx.arc(-2 * sx, -3 * (ry / 9), 2.3 * (ry / 9 + 0.2), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.arc(2.4 * sx, 3 * (ry / 9), 1.1, 0, Math.PI * 2); ctx.fill();
    // párpado superior
    ctx.strokeStyle = P.eye; ctx.lineWidth = P.girl ? 3.4 : 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-8.5 * sx, -ry * 0.55 + 1); ctx.quadraticCurveTo(0, -ry - 3, 8.5 * sx, -ry * 0.55 + 1); ctx.stroke();
    if (P.girl) { ctx.beginPath(); ctx.moveTo(8 * sx * side, -ry * 0.5); ctx.lineTo(11.5 * sx * side, -ry * 0.5 - 4); ctx.stroke(); }
    // lágrima contenida (brillo inferior)
    if (o.wet) { ctx.globalAlpha = o.wet; ctx.strokeStyle = 'rgba(220,235,255,0.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-5 * sx, ry * 0.95); ctx.quadraticCurveTo(0, ry + 2.5, 5 * sx, ry * 0.95); ctx.stroke(); }
  }
  ctx.restore();
}

function drawBrow(ctx, P, x, y, sx, side, sad, raise) {
  ctx.save(); ctx.translate(x, y - (raise || 0) * 5);
  // tristeza: el extremo interior sube
  ctx.rotate(side * (-0.06 + (sad || 0) * 0.32) * -1);
  ctx.strokeStyle = P.brow; ctx.lineWidth = P.girl ? 3.6 : 4.8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-9 * sx, 1); ctx.quadraticCurveTo(0, -3, 9 * sx, 1); ctx.stroke();
  ctx.restore();
}

function drawMouth(ctx, P, x, y, tr, m) {
  const c = m.c || 0, op = clamp(m.o || 0), as = m.asym || 0;
  const w = 11.5 * (1 - Math.abs(tr) * 0.22) * (1 + Math.max(0, c) * 0.12);
  const lY = -c * 4.2 - as * 2.5, rY = -c * 4.2 + as * 2.5, mid = c * 3.2;
  ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (op > 0.05) {
    ctx.fillStyle = '#5b2a2d';
    ctx.beginPath(); ctx.moveTo(-w, lY); ctx.quadraticCurveTo(0, mid - 1.5, w, rY);
    ctx.quadraticCurveTo(0, mid + 4 + op * 10, -w, lY); ctx.fill();
    if (c > 0.45 && op > 0.25) { ctx.fillStyle = '#fbf4ee'; ctx.beginPath(); ctx.moveTo(-w * 0.8, lY + 0.6); ctx.quadraticCurveTo(0, mid, w * 0.8, rY + 0.6); ctx.quadraticCurveTo(0, mid + 3.2, -w * 0.8, lY + 0.6); ctx.fill(); }
    if (op > 0.4) { ctx.fillStyle = '#c4626a'; ctx.beginPath(); ctx.ellipse(0, mid + 2 + op * 6.5, w * 0.45, op * 3, 0, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.strokeStyle = P.girl ? '#8f4b47' : '#6e3d36'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-w, lY); ctx.quadraticCurveTo(0, mid + (op > 0.05 ? -1.5 : 0), w, rY); ctx.stroke();
  if (P.girl && op < 0.1) { ctx.strokeStyle = rgba(P.lip, 0.55); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(-w * 0.55, mid + 3.2); ctx.quadraticCurveTo(0, mid + 5.2, w * 0.55, mid + 3.2); ctx.stroke(); }
  ctx.restore();
}

function hairCapHim(ctx, P, tr, t, o) {
  const fx = tr * 16; const wind = o.wind || 0;
  ctx.fillStyle = P.hair;
  ctx.beginPath();
  ctx.moveTo(-55, 0);
  ctx.bezierCurveTo(-66, -40, -52, -86, -6 + tr * 4, -88);
  ctx.bezierCurveTo(44, -92, 66, -56, 56, 2);
  ctx.bezierCurveTo(52, -14, 46, -24, 40, -30);
  ctx.lineTo(-40, -30);
  ctx.bezierCurveTo(-46, -24, -50, -14, -55, 0);
  ctx.fill();
  // mechones del flequillo con movimiento propio
  const tufts = [[-44, -6, -0.5], [-30, -10, -0.25], [-15, -12, 0.05], [1, -14, 0.2], [17, -13, 0.38], [32, -9, 0.55], [44, -4, 0.75]];
  tufts.forEach(([bx, ty, lean], i) => {
    const sway = nz(t * 1.4 + i * 0.7, i) * 2.2 + wind * 7;
    const x0 = bx + fx * 0.8 - 11, x1 = bx + fx * 0.8 + 11;
    const tipx = bx + fx + lean * 14 + sway, tipy = ty + 4 + Math.abs(sway) * 0.3;
    ctx.beginPath(); ctx.moveTo(x0, -36); ctx.quadraticCurveTo(x0 - 2, ty - 8, tipx, tipy); ctx.quadraticCurveTo(x1 + 4, ty - 14, x1 + 2, -38); ctx.closePath(); ctx.fill();
  });
  // patillas
  [-1, 1].forEach((sd) => { if (sd * tr > 0.35) return; ctx.beginPath(); ctx.moveTo(sd * 54 - tr * 3, -18); ctx.quadraticCurveTo(sd * 52 - tr * 3, 4, sd * 48 - tr * 3, 10); ctx.lineTo(sd * 46 - tr * 3, -20); ctx.fill(); });
  // brillo
  ctx.strokeStyle = rgba(P.hairL, 0.9); ctx.lineWidth = 6; ctx.lineCap = 'round';
  const lx = (o.L || -1) < 0 ? -1 : 1;
  ctx.beginPath(); ctx.arc(lx * 10 + tr * 6, -40, 40, lx < 0 ? 3.6 : 4.9, lx < 0 ? 4.5 : 5.8); ctx.stroke();
  ctx.strokeStyle = rgba(P.hairL, 0.5); ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(lx * 12 + tr * 6, -38, 30, lx < 0 ? 3.7 : 5.0, lx < 0 ? 4.3 : 5.6); ctx.stroke();
}

function hairBackHer(ctx, P, tr, t, o) {
  const wind = o.wind || 0; const sw = (k) => nz(t * 1.1 + k, k + 3) * 4 + wind * 10;
  const g = ctx.createLinearGradient(0, -80, 0, 230); g.addColorStop(0, P.hair); g.addColorStop(1, P.hairS);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-58, -40);
  ctx.bezierCurveTo(-80, 20, -86 + sw(1), 110, -84 + sw(2), 205);
  ctx.quadraticCurveTo(-66 + sw(3), 228, -44 + sw(4), 214);
  ctx.quadraticCurveTo(-20 + sw(5), 232, 4 + sw(6), 216);
  ctx.quadraticCurveTo(30 + sw(7), 232, 50 + sw(8), 214);
  ctx.quadraticCurveTo(74 + sw(9), 226, 84 + sw(10), 200);
  ctx.bezierCurveTo(88 + sw(11), 110, 80, 20, 58, -40);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = rgba(P.hairS, 0.6); ctx.lineWidth = 2.5;
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 24, 40); ctx.quadraticCurveTo(i * 30 + sw(i + 20) * 0.6, 130, i * 28 + sw(i + 30), 205); ctx.stroke(); }
}
function hairCapHer(ctx, P, tr, t, o) {
  const fx = tr * 16; const wind = o.wind || 0; const s1 = nz(t * 1.2, 4) * 2.5 + wind * 8;
  ctx.fillStyle = P.hair;
  ctx.beginPath();
  ctx.moveTo(-58, 10);
  ctx.bezierCurveTo(-68, -44, -48, -90, 0 + tr * 4, -90);
  ctx.bezierCurveTo(48, -90, 68, -44, 58, 10);
  ctx.bezierCurveTo(54, -16, 50, -30, 40, -38);
  // flequillo de lado que barre la frente
  ctx.bezierCurveTo(24 + fx, -30, 6 + fx + s1, -18, -18 + fx + s1, -8);
  ctx.bezierCurveTo(-30 + fx, -20, -30 + fx, -36, -26 + fx, -44);
  ctx.bezierCurveTo(-40, -36, -50, -16, -58, 10);
  ctx.fill();
  // raya
  ctx.strokeStyle = rgba(P.hairS, 0.8); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-24 + fx, -84); ctx.quadraticCurveTo(-28 + fx, -64, -26 + fx, -46); ctx.stroke();
  // brillos
  ctx.strokeStyle = rgba(P.hairL, 0.85); ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(8 + tr * 6, -36, 44, 3.75, 4.55); ctx.stroke();
  ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(10 + tr * 6, -30, 36, 4.9, 5.5); ctx.stroke();
  // pinza
  ctx.save(); ctx.translate(-40 + fx * 0.5, -54); ctx.rotate(-0.7); ctx.fillStyle = P.clip; rrect(ctx, -12, -4.5, 24, 9, 4.5); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.4)'; rrect(ctx, -9, -3, 12, 3, 1.5); ctx.fill(); ctx.restore();
}
function hairFrontHer(ctx, P, tr, t, o) {
  const wind = o.wind || 0;
  [-1, 1].forEach((sd, i) => {
    if (sd * tr > 0.5) return;
    const s = nz(t * 1.3 + i * 2, i + 8) * 3.5 + wind * 10;
    const x = sd * 46 - tr * 8;
    const g = ctx.createLinearGradient(0, -20, 0, 170); g.addColorStop(0, P.hair); g.addColorStop(1, P.hairS);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(x - sd * 14, -30);
    ctx.bezierCurveTo(x - sd * 2, 20, x + sd * 2 + s * 0.5, 70, x - sd * 4 + s, 120);
    ctx.quadraticCurveTo(x + sd * 4 + s, 168, x + sd * 22 + s, 172);
    ctx.quadraticCurveTo(x + sd * 30 + s * 0.8, 150, x + sd * 30 + s * 0.6, 118);
    ctx.bezierCurveTo(x + sd * 34, 70, x + sd * 30, 10, x + sd * 14, -32);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = rgba(P.hairL, 0.5); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x + sd * 8, 0); ctx.quadraticCurveTo(x + sd * 12 + s * 0.5, 70, x + sd * 10 + s, 140); ctx.stroke();
  });
}
function drawHead(ctx, P, o) {
  const t = o.t || 0, tr = clamp(o.tr || 0, -0.8, 0.8), L = o.L == null ? -1 : o.L;
  const fx = tr * 20;
  // orejas
  if (tr > -0.12) drawEar(ctx, P, -1, tr, L);
  if (tr < 0.12) drawEar(ctx, P, 1, tr, L);
  if (P.girl) { if (tr > -0.12 || tr < 0.12) { /* pelo tapa las orejas en parte */ } }
  // borde de luz (rim)
  if (o.rim) { ctx.save(); ctx.translate(-L * -4, -2); headPath(ctx, tr); ctx.fillStyle = o.rim; ctx.fill(); ctx.restore(); }
  headPath(ctx, tr);
  ctx.fillStyle = lgrad(ctx, -52, 52, L, P.skinL, P.skinS, P.skin); ctx.fill();
  // sombra del pelo en la frente y del mentón
  ctx.save(); headPath(ctx, tr); ctx.clip();
  const sg = ctx.createLinearGradient(0, -60, 0, -8); sg.addColorStop(0, rgba(P.skinS, 0.85)); sg.addColorStop(1, rgba(P.skinS, 0)); ctx.fillStyle = sg; ctx.fillRect(-60, -70, 120, 64);
  // luz de pantalla de celular desde abajo (opcional)
  if (o.phoneGlow) { const pg = ctx.createLinearGradient(0, 70, 0, -30); pg.addColorStop(0, `rgba(150,190,255,${0.5 * o.phoneGlow})`); pg.addColorStop(1, 'rgba(150,190,255,0)'); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = pg; ctx.fillRect(-60, -70, 120, 140); ctx.globalCompositeOperation = 'source-over'; }
  ctx.restore();
  // rubor
  ctx.save(); ctx.globalAlpha = P.blush + (o.blush || 0);
  [-1, 1].forEach((sd) => { const bx = fx + sd * 30 * (1 - sd * tr * 0.25); const g = ctx.createRadialGradient(bx, 26, 0, bx, 26, 15); g.addColorStop(0, '#f08f86'); g.addColorStop(1, 'rgba(240,143,134,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(bx, 26, 15, 10, 0, 0, Math.PI * 2); ctx.fill(); });
  ctx.restore();
  // ojos y cejas
  [-1, 1].forEach((sd) => {
    const ex = fx + sd * 21 * (1 - sd * tr * 0.22), sx = 1 - Math.max(0, sd * tr) * 0.38 + Math.max(0, -sd * tr) * 0.05;
    drawEye(ctx, P, ex, 8, sx, o, sd);
    drawBrow(ctx, P, ex + sd * 1, -15, sx, sd, o.sad, o.raise);
  });
  // nariz
  ctx.save(); ctx.strokeStyle = rgba(P.skinS, 0.95); ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  const nx = fx + tr * 9;
  ctx.beginPath(); ctx.moveTo(nx + 1 + tr * 3, 12); ctx.quadraticCurveTo(nx + 4 + tr * 4, 24, nx - 3, 27); ctx.stroke();
  ctx.fillStyle = rgba('#ffffff', 0.25); ctx.beginPath(); ctx.arc(nx - 1, 21, 2.2, 0, 7); ctx.fill(); ctx.restore();
  drawMouth(ctx, P, fx + tr * 5, 41, tr, o.mouth || {});
  // pelo
  if (P.girl) hairCapHer(ctx, P, tr, t, o); else hairCapHim(ctx, P, tr, t, o);
}

// ---------------- Cuerpo ----------------
function ik(sx, sy, hx, hy, l1, l2, bend) {
  const dx = hx - sx, dy = hy - sy; let d = Math.hypot(dx, dy); d = Math.min(d, l1 + l2 - 0.01);
  const a = Math.atan2(dy, dx); const c = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d); const b = Math.acos(clamp(c, -1, 1));
  const ea = a + bend * b; return [sx + Math.cos(ea) * l1, sy + Math.sin(ea) * l1];
}
function drawHand(ctx, P, x, y, ang, kind = 'rest', L = -1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  const base = lgrad(ctx, -14, 30, L, P.skinL, P.skinS, P.skin);
  const line = rgba(P.skinS, 0.85);
  if (kind === 'fist' || kind === 'hold') {
    ctx.fillStyle = P.skinS; rrect(ctx, -10, -17, 40, 34, 15); ctx.fill();
    ctx.fillStyle = base; rrect(ctx, -9, -16, 37, 31, 14); ctx.fill();
    // nudillos
    ctx.fillStyle = P.skin; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(24, -11 + i * 7.6, 7, 4.6, 0, 0, 7); ctx.fill(); }
    ctx.strokeStyle = line; ctx.lineWidth = 1.6; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(18, -15 + i * 7.6); ctx.lineTo(29, -15 + i * 7.6); ctx.stroke(); }
    ctx.fillStyle = P.skinL; ctx.beginPath(); ctx.ellipse(10, -17, 13, 6, -0.25, 0, 7); ctx.fill();
  } else if (kind === 'wave') {
    // palma abierta de frente, dedos separados
    ctx.fillStyle = base;
    for (let i = 0; i < 4; i++) { ctx.save(); ctx.rotate(-0.3 + i * 0.2); rrect(ctx, 14, -5, 34 - Math.abs(i - 1.5) * 4, 11, 5.5); ctx.fill(); ctx.restore(); }
    ctx.beginPath(); ctx.ellipse(6, 0, 19, 17, 0, 0, 7); ctx.fill();
    ctx.save(); ctx.rotate(1.15); rrect(ctx, 6, -5, 26, 11, 5.5); ctx.fill(); ctx.restore();
    ctx.strokeStyle = line; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(4, 2, 9, 0.6, 2.4); ctx.stroke();
  } else {
    // mano apoyada: palma, cuatro dedos y pulgar
    ctx.fillStyle = P.skinS; ctx.beginPath(); ctx.ellipse(8, 3, 22, 15, 0, 0, 7); ctx.fill();
    ctx.fillStyle = base; ctx.beginPath(); ctx.ellipse(6, 0, 20, 14, 0, 0, 7); ctx.fill();
    for (let i = 0; i < 4; i++) { const fy = -9 + i * 6.3, fl = 22 - Math.abs(i - 1.2) * 3.5; ctx.fillStyle = i % 2 ? P.skin : base; rrect(ctx, 16, fy - 3.3, fl, 7, 3.5); ctx.fill(); }
    ctx.strokeStyle = line; ctx.lineWidth = 1.2; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(18, -9 + i * 6.3 - 3.1); ctx.lineTo(34, -9 + i * 6.3 - 3.1); ctx.stroke(); }
    ctx.fillStyle = P.skin; ctx.save(); ctx.translate(6, -12); ctx.rotate(-0.55); rrect(ctx, 0, -4.5, 22, 9, 4.5); ctx.fill(); ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.ellipse(2, -4, 9, 4, 0, 0, 7); ctx.fill();
  }
  ctx.restore();
}
// Piernas de alguien sentado (vista lateral), en coordenadas del mundo
function seatedLegs(ctx, x, y, s, dir, floorY, col, shoe = '#e9e4da') {
  const hip = [x + dir * 6 * s, y + 6 * s], knee = [x + dir * 165 * s, y + 30 * s], ank = [x + dir * 178 * s, floorY - 30 * s];
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const k of [0, 1]) {
    const o = k ? 26 * s : 0; const c = k ? col : mix(col, '#000000', 0.22);
    ctx.strokeStyle = c; ctx.lineWidth = 70 * s; ctx.beginPath(); ctx.moveTo(hip[0], hip[1] + o * 0.3); ctx.lineTo(knee[0] + o * dir * 0.3, knee[1] + o * 0.2); ctx.stroke();
    ctx.lineWidth = 58 * s; ctx.beginPath(); ctx.moveTo(knee[0] + o * dir * 0.3, knee[1] + o * 0.2); ctx.lineTo(ank[0] + o * dir * 0.6 - dir * k * 30 * s, ank[1]); ctx.stroke();
    ctx.fillStyle = k ? shoe : mix(shoe, '#000000', 0.2); rrect(ctx, ank[0] + o * dir * 0.6 - dir * k * 30 * s - (dir > 0 ? 24 : 70) * s, ank[1] + 8 * s, 94 * s, 40 * s, 18 * s); ctx.fill();
    ctx.fillStyle = mix(shoe, '#000000', 0.35); ctx.fillRect(ank[0] + o * dir * 0.6 - dir * k * 30 * s - (dir > 0 ? 24 : 70) * s, ank[1] + 40 * s, 94 * s, 8 * s);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 8 * s; ctx.beginPath(); ctx.moveTo(hip[0] + dir * 30 * s, hip[1] - 22 * s); ctx.lineTo(knee[0] - dir * 10 * s, knee[1] - 24 * s); ctx.stroke();
  ctx.restore();
}
function drawArm(ctx, P, sx, sy, hx, hy, bend, o, s) {
  const l1 = 118, l2 = 112; const [ex, ey] = o.ex != null ? [o.ex, o.ey] : ik(sx, sy, hx, hy, l1, l2, bend);
  const L = o.L == null ? -1 : o.L;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = P.topS; ctx.lineWidth = 48; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(hx, hy); ctx.stroke();
  ctx.strokeStyle = P.top; ctx.lineWidth = 40; ctx.beginPath(); ctx.moveTo(sx + L * -3, sy - 2); ctx.lineTo(ex + L * -3, ey - 2); ctx.lineTo(hx, hy); ctx.stroke();
  ctx.strokeStyle = rgba(P.topL, 0.7); ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(sx + L * 12, sy - 6); ctx.lineTo(ex + L * 12, ey - 8); ctx.stroke();
  // puño de la manga (tejido)
  const a = Math.atan2(hy - ey, hx - ex);
  const cx = hx - Math.cos(a) * 16, cy = hy - Math.sin(a) * 16;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(a); ctx.fillStyle = P.topS; rrect(ctx, -10, -23, 20, 46, 9); ctx.fill();
  ctx.strokeStyle = rgba(P.topL, 0.35); ctx.lineWidth = 2; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(i * 5, -20); ctx.lineTo(i * 5, 20); ctx.stroke(); } ctx.restore();
  ctx.restore();
  if (o.hand === 'pocket') return;
  drawHand(ctx, P, hx + Math.cos(a) * 8, hy + Math.sin(a) * 8, a + (o.handRot || 0), o.hand || 'rest', L);
}

function torsoPath(ctx, sw, lean) {
  ctx.beginPath();
  ctx.moveTo(-28, -266);
  ctx.bezierCurveTo(-60, -262, -sw + 6, -252, -sw, -220);
  ctx.bezierCurveTo(-sw - 8, -160, -sw + 6, -60, -sw + 14, 30);
  ctx.lineTo(sw - 14, 30);
  ctx.bezierCurveTo(sw - 6, -60, sw + 8, -160, sw, -220);
  ctx.bezierCurveTo(sw - 6, -252, 60, -262, 28, -266);
  ctx.closePath();
}

// Dibuja a un personaje sentado o de pie (medio cuerpo). Origen: cintura.
function drawPerson(ctx, P, o) {
  const t = o.t || 0, s = o.s || 1, L = o.L == null ? -1 : o.L;
  const br = (o.breath == null ? 1 : o.breath) * Math.sin(t * 2 * Math.PI / 3.6 + (P.girl ? 1 : 0));
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(s, s); ctx.rotate(o.lean || 0);
  const sw = P.sw;
  const shoulderLift = br * 2.2 + (o.hold ? 3 : 0);
  const headPos = { x: (o.headX || 0), y: -350 - br * 2.6 - shoulderLift * 0.4 };
  const shL = [-sw + 16, -222 - shoulderLift], shR = [sw - 16, -222 - shoulderLift];
  const arms = o.arms || {};
  if (o.part === 'arms') {
    for (const k of ['L', 'R']) { const a = arms[k]; if (a && a.front) drawArm(ctx, P, ...(k === 'L' ? shL : shR), a.x, a.y, a.bend ?? (k === 'L' ? 1 : -1), { ...o, ...a }, s); }
    ctx.restore(); return;
  }
  // pelo largo detrás
  if (P.girl) { ctx.save(); ctx.translate(headPos.x, headPos.y); ctx.rotate(o.tilt || 0); hairBackHer(ctx, P, o.tr || 0, t, o); ctx.restore(); }
  // brazos detrás del torso
  for (const k of ['L', 'R']) { const a = arms[k]; if (a && !a.front) drawArm(ctx, P, ...(k === 'L' ? shL : shR), a.x, a.y, a.bend ?? (k === 'L' ? 1 : -1), { ...o, ...a }, s); }
  // torso con respiración
  ctx.save(); ctx.translate(0, 30); ctx.scale(1 + br * 0.006, 1 + br * 0.012); ctx.translate(0, -30 - shoulderLift * 0.6);
  if (o.rim) { ctx.save(); ctx.translate(L * -4, -2); torsoPath(ctx, sw); ctx.fillStyle = o.rim; ctx.fill(); ctx.restore(); }
  torsoPath(ctx, sw); ctx.fillStyle = lgrad(ctx, -sw, sw, L, P.topL, P.topS, P.top); ctx.fill();
  // pliegues
  ctx.save(); torsoPath(ctx, sw); ctx.clip();
  ctx.strokeStyle = rgba(P.topS, 0.35); ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-sw * 0.45, -150); ctx.quadraticCurveTo(-sw * 0.3, -80, -sw * 0.42, -10); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(sw * 0.5, -170); ctx.quadraticCurveTo(sw * 0.36, -90, sw * 0.46, -20); ctx.stroke();
  // costuras de hombro
  ctx.strokeStyle = rgba(P.topS, 0.45); ctx.beginPath(); ctx.moveTo(-sw + 10, -205); ctx.quadraticCurveTo(-sw + 30, -150, -sw + 22, -100); ctx.stroke(); ctx.beginPath(); ctx.moveTo(sw - 10, -205); ctx.quadraticCurveTo(sw - 30, -150, sw - 22, -100); ctx.stroke();
  // sombra que proyecta la cabeza
  const sg = ctx.createRadialGradient(headPos.x, -258, 0, headPos.x, -258, 70); sg.addColorStop(0, rgba(P.topS, 0.6)); sg.addColorStop(1, rgba(P.topS, 0)); ctx.fillStyle = sg; ctx.fillRect(-100, -330, 200, 140);
  ctx.restore();
  // cuello
  ctx.fillStyle = P.skinS; rrect(ctx, headPos.x - 17, -300, 34, 52, 14); ctx.fill();
  if (P.girl) {
    // cárdigan en V con blusa clara
    ctx.fillStyle = P.inner; ctx.beginPath(); ctx.moveTo(-40, -262); ctx.quadraticCurveTo(0, -238, 40, -262); ctx.lineTo(16, -150); ctx.lineTo(-16, -150); ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.skinS; ctx.beginPath(); ctx.moveTo(-24, -262); ctx.quadraticCurveTo(0, -236, 24, -262); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = P.topS; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-42, -264); ctx.lineTo(-6, -150); ctx.moveTo(42, -264); ctx.lineTo(6, -150); ctx.stroke();
    ctx.fillStyle = '#f6efe3'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, -128 + i * 50, 5, 0, 7); ctx.fill(); }
  } else {
    ctx.fillStyle = P.inner; ctx.beginPath(); ctx.ellipse(headPos.x * 0.5, -262, 36, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = P.topS; ctx.lineWidth = 11; ctx.beginPath(); ctx.ellipse(headPos.x * 0.5, -260, 44, 17, 0, 0.05, Math.PI - 0.05); ctx.stroke();
    ctx.strokeStyle = rgba(P.topL, 0.5); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(headPos.x * 0.5, -258, 44, 15, 0, 0.3, Math.PI - 0.3); ctx.stroke();
  }
  ctx.restore();
  // cabeza
  ctx.save(); ctx.translate(headPos.x, headPos.y + 50); ctx.rotate(o.tilt || 0); ctx.scale(1.13, 1.13); ctx.translate(0, -58);
  drawHead(ctx, P, { ...o, L });
  if (P.girl) hairFrontHer(ctx, P, o.tr || 0, t, o);
  ctx.restore();
  // brazos delante
  if (o.part !== 'body') for (const k of ['L', 'R']) { const a = arms[k]; if (a && a.front) drawArm(ctx, P, ...(k === 'L' ? shL : shR), a.x, a.y, a.bend ?? (k === 'L' ? 1 : -1), { ...o, ...a }, s); }
  if (o.after) o.after(ctx);
  ctx.restore();
}

// Taza de café ilustrada
function drawCup(ctx, x, y, s, o = {}) {
  const { col = '#f1e7d8', shade = '#cdbca6', full = 1, coffee = '#6b4330', t = 0, steamA = 0, saucer = true, L = -1, seed = 0, cold = 0 } = o;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  softShadow(ctx, 6, 4, 90, 22, 0.4);
  if (saucer) { ctx.fillStyle = shade; ctx.beginPath(); ctx.ellipse(0, 0, 78, 20, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, -4, 74, 17, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = rgba(shade, 0.7); ctx.beginPath(); ctx.ellipse(0, -5, 44, 9, 0, 0, Math.PI * 2); ctx.fill(); }
  // asa
  ctx.strokeStyle = shade; ctx.lineWidth = 11; ctx.beginPath(); ctx.ellipse(48, -48, 20, 22, 0, -1.3, 1.4); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(48, -48, 20, 22, 0, -1.2, 1.3); ctx.stroke();
  // cuerpo
  const g = ctx.createLinearGradient(-46, 0, 46, 0);
  if (L < 0) { g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, col); g.addColorStop(1, shade); } else { g.addColorStop(0, shade); g.addColorStop(0.55, col); g.addColorStop(1, '#ffffff'); }
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-46, -86); ctx.lineTo(46, -86); ctx.bezierCurveTo(44, -30, 34, -8, 0, -8); ctx.bezierCurveTo(-34, -8, -44, -30, -46, -86); ctx.fill();
  // boca y café
  ctx.fillStyle = shade; ctx.beginPath(); ctx.ellipse(0, -86, 46, 11, 0, 0, Math.PI * 2); ctx.fill();
  if (full > 0) {
    const cg = ctx.createRadialGradient(-10, -88, 2, 0, -86, 42); cg.addColorStop(0, mix(coffee, '#c79a72', 0.5 - cold * 0.4)); cg.addColorStop(1, coffee);
    ctx.fillStyle = cg; ctx.beginPath(); ctx.ellipse(0, -86 + (1 - full) * 3, 41 * (0.9 + full * 0.1), 8.5, 0, 0, Math.PI * 2); ctx.fill();
    if (!cold) { ctx.strokeStyle = 'rgba(245,225,200,0.55)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(0, -86, 18, 3.6, 0, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-6, -86); ctx.quadraticCurveTo(0, -80, 6, -86); ctx.stroke(); }
    else { ctx.strokeStyle = 'rgba(200,180,160,0.35)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(8, -86, 24, 4, 0, 0, Math.PI * 2); ctx.stroke(); }
  } else {
    // taza vacía: mancha seca en el fondo
    ctx.fillStyle = 'rgba(120,80,55,0.35)'; ctx.beginPath(); ctx.ellipse(0, -84, 30, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(110,70,48,0.45)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, -86, 40, 8.5, 0, 0.2, 2.8); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, -86, 46, 11, 0, 3.4, 5.9); ctx.stroke();
  ctx.restore();
  if (steamA > 0) steam(ctx, t, x, y - 96 * s, s * 0.9, steamA, seed);
}

// Celular genérico (sin logos)
function drawPhone(ctx, x, y, w, h, ang, screenFn, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  softShadow(ctx, 10, 20, w * 0.7, h * 0.55, 0.35);
  ctx.fillStyle = o.body || '#1d2230'; rrect(ctx, -w / 2 - 10, -h / 2 - 10, w + 20, h + 20, 48); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 3; rrect(ctx, -w / 2 - 9, -h / 2 - 9, w + 18, h + 18, 47); ctx.stroke();
  ctx.save(); rrect(ctx, -w / 2, -h / 2, w, h, 40); ctx.clip(); ctx.translate(-w / 2, -h / 2); screenFn(ctx, w, h); ctx.restore();
  ctx.fillStyle = '#0d1018'; rrect(ctx, -46, -h / 2 + 16, 92, 24, 12); ctx.fill();
  // reflejo
  ctx.save(); rrect(ctx, -w / 2, -h / 2, w, h, 40); ctx.clip(); ctx.globalCompositeOperation = 'screen';
  const rg = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); rg.addColorStop(0, 'rgba(255,255,255,0.10)'); rg.addColorStop(0.35, 'rgba(255,255,255,0)'); rg.addColorStop(1, 'rgba(255,255,255,0.03)');
  ctx.fillStyle = rg; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.restore();
  ctx.restore();
}
