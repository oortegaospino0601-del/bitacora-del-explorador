// Escenarios ilustrados en capas: cafetería, cuarto, fachada, calle. Paleta: azules grisáceos
// de lluvia, amarillos de lámpara, pasteles apagados.
'use strict';
const PAL = {
  ink: '#1c2233', navy: '#26314a', slate: '#4a5872', rainBlue: '#8597b3', mist: '#b9c4d4', fog: '#d9dfe8',
  lamp: '#ffcf7a', lampDeep: '#f0a94e', amber: '#e8a55a', cream: '#efe3cc', peach: '#efc3a6', rose: '#d89a95', sage: '#9fb5a0', lilac: '#a79bc0', teal: '#7fb0b5',
};
// Variantes de luz de la cafetería
const CAFE_V = {
  rain: { sky: ['#6e7f9b', '#a9b5c7'], bld: '#55647e', bldL: '#6a7a94', win: '#ffd48a', wall: '#d9c6a6', wallS: '#b39d7f', wood: '#7a553d', woodL: '#9a7052', floor: '#5d4636', lampA: 0.95, rainA: 0.32, street: '#4c586d', tint: '#7f93b5', glowCol: '#ffcf7a' },
  memory: { sky: ['#f3c9a6', '#f7e2c4'], bld: '#c99b8c', bldL: '#d9b09f', win: '#fff0c8', wall: '#efdcbc', wallS: '#cdb28f', wood: '#8a6146', woodL: '#b0815f', floor: '#77583f', lampA: 0.75, rainA: 0.06, street: '#b7988a', tint: '#ffd9a8', glowCol: '#ffd89a' },
  morning: { sky: ['#9fb0c6', '#dde3ea'], bld: '#7c8aa1', bldL: '#909db2', win: '#f3e6c4', wall: '#dccfba', wallS: '#b8aa93', wood: '#73563f', woodL: '#94735a', floor: '#5f4b3c', lampA: 0.45, rainA: 0.2, street: '#6d7a8e', tint: '#aebfd8', glowCol: '#ffe0a8' },
  evening: { sky: ['#2f3b58', '#56688a'], bld: '#2c3650', bldL: '#3a4663', win: '#ffc778', wall: '#b9a283', wallS: '#8c785f', wood: '#5f4130', woodL: '#7d5741', floor: '#40312a', lampA: 1.0, rainA: 0.38, street: '#2b3447', tint: '#5d6f96', glowCol: '#ffc56e' },
};

// ---------- Exterior visto por la ventana de la cafetería ----------
function cafeOutside(g, v, seed) {
  const r = rng(seed);
  const sg = g.createLinearGradient(0, 200, 0, 1200); sg.addColorStop(0, v.sky[0]); sg.addColorStop(1, v.sky[1]);
  g.fillStyle = sg; g.fillRect(-200, 150, 1480, 1100);
  // edificios de enfrente (dos planos)
  for (let pass = 0; pass < 2; pass++) {
    let x = -220;
    while (x < 1300) {
      const w = 170 + r() * 160, top = (pass ? 430 : 300) + r() * 160;
      g.fillStyle = pass ? v.bld : mix(v.bld, v.sky[1], 0.45);
      g.fillRect(x, top, w, 1200 - top);
      g.fillStyle = mix(v.bldL, v.sky[1], pass ? 0 : 0.4); g.fillRect(x, top, w, 10);
      // ventanas encendidas / apagadas
      for (let yy = top + 40; yy < 1080; yy += 70) for (let xx = x + 22; xx < x + w - 40; xx += 52) {
        const on = r() < (pass ? 0.42 : 0.3);
        g.fillStyle = on ? rgba(v.win, pass ? 0.9 : 0.5) : rgba('#2a3248', pass ? 0.35 : 0.2);
        g.fillRect(xx, yy, 26, 36);
        if (on && pass) { g.fillStyle = rgba('#ffffff', 0.25); g.fillRect(xx, yy, 26, 6); }
      }
      x += w + 6 + r() * 20;
    }
  }
  // toldos de tiendas al nivel de la calle
  const aw = [PAL.rose, PAL.sage, PAL.lilac, PAL.peach];
  for (let i = 0; i < 6; i++) { const x = -120 + i * 250; g.fillStyle = mix(aw[i % 4], v.sky[1], 0.25); g.beginPath(); g.moveTo(x, 990); g.lineTo(x + 200, 990); g.lineTo(x + 215, 1040); g.lineTo(x - 15, 1040); g.fill(); g.fillStyle = rgba(v.win, 0.55); g.fillRect(x + 10, 1045, 180, 80); }
  // calle mojada
  const st = g.createLinearGradient(0, 1100, 0, 1250); st.addColorStop(0, v.street); st.addColorStop(1, mix(v.street, '#000000', 0.25));
  g.fillStyle = st; g.fillRect(-200, 1120, 1480, 150);
  // farol
  g.fillStyle = mix(v.bld, '#000000', 0.3); g.fillRect(820, 560, 12, 580); g.beginPath(); g.arc(826, 560, 26, Math.PI, 0); g.fill();
  texture(g, 1080, 1300, seed + 1, 0.04, 2);
}

function drawCafeBack(ctx, t, v, cam) {
  // capa lejana: calle tras la ventana
  layer(ctx, cam, 0.35, (c) => {
    c.drawImage(cached('cafeOut' + v.name, 1080, 1300, (g) => cafeOutside(g, v, 11), 2.5), 0, 0);
    // farol encendido y luces de coches que pasan
    glow(c, 826, 575, 120, v.glowCol, 0.55);
    for (let k = 0; k < 3; k++) {
      const per = 4.2 + k * 1.3, ph = ((t + k * 1.7) % per) / per; const x = -300 + ph * 1700;
      const col = k % 2 ? '#ff7a6a' : '#fff1c9';
      glow(c, x, 1170 + k * 18, 60, col, 0.55); glow(c, x + 70 * (k % 2 ? -1 : 1), 1172 + k * 18, 40, col, 0.4);
      c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = 0.25; c.fillStyle = col; c.fillRect(x - 40, 1200 + k * 18, 160, 6); c.restore();
    }
    rain(c, t, { x0: -200, y0: 150, w: 1500, h: 1100, n: 140, speed: 1300, len: 40, alpha: v.rainA * 1.2, col: '#e3ebf6', width: 1.2, seed: 4 });
  });
  // pared, ventana, lámpara
  layer(ctx, cam, 0.7, (c) => {
    c.drawImage(cached('cafeWall' + v.name, 1600, 2400, (g) => {
      g.translate(260, 240);
      // pared con papel rayado
      g.fillStyle = v.wall; g.fillRect(-260, -240, 1600, 2400);
      g.globalAlpha = 0.07; for (let x = -260; x < 1340; x += 36) { g.fillStyle = '#7a5a3a'; g.fillRect(x, -240, 14, 1700); } g.globalAlpha = 1;
      // zócalo de madera
      const zg = g.createLinearGradient(0, 1240, 0, 1700); zg.addColorStop(0, v.woodL); zg.addColorStop(1, v.wood); g.fillStyle = zg; g.fillRect(-260, 1240, 1600, 600);
      g.fillStyle = mix(v.wood, '#000000', 0.25); for (let x = -260; x < 1340; x += 150) g.fillRect(x, 1270, 6, 500);
      g.fillStyle = v.woodL; g.fillRect(-260, 1232, 1600, 16);
      // hueco de ventana
      g.clearRect(110, 330, 860, 800);
      // marco
      g.strokeStyle = v.wood; g.lineWidth = 34; g.strokeRect(110, 330, 860, 800);
      g.strokeStyle = v.woodL; g.lineWidth = 8; g.strokeRect(96, 316, 888, 828);
      g.fillStyle = v.wood; g.fillRect(528, 330, 24, 800); g.fillRect(110, 540, 860, 18);
      // alféizar con plantas
      g.fillStyle = v.woodL; g.fillRect(70, 1130, 940, 30); g.fillStyle = rgba('#000000', 0.2); g.fillRect(70, 1160, 940, 14);
      // cuadro abstracto (sin texto)
      g.fillStyle = v.wood; g.fillRect(-170, 380, 210, 270); g.fillStyle = PAL.cream; g.fillRect(-156, 394, 182, 242);
      g.fillStyle = PAL.rose; g.beginPath(); g.arc(-66, 490, 56, 0, 7); g.fill(); g.fillStyle = PAL.teal; g.fillRect(-140, 560, 150, 50);
      // estante con frascos a la derecha
      g.fillStyle = v.woodL; g.fillRect(1010, 520, 260, 16);
      [[1030, '#c9d6c3', 70], [1090, '#e8c9a8', 90], [1150, '#d7b9c9', 60], [1200, '#bfcde0', 80]].forEach(([x, c2, h]) => { g.fillStyle = c2; rrect(g, x, 520 - h, 46, h, 10); g.fill(); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(x + 8, 528 - h, 8, h - 18); g.fillStyle = v.wood; g.fillRect(x + 6, 512 - h, 34, 12); });
      texture(g, 1600, 2400, 21, 0.05, 2);
    }), -260, -240);
    // vidrio: reflejo y condensación
    c.save(); c.beginPath(); c.rect(127, 347, 826, 766); c.clip();
    const vg = c.createLinearGradient(0, 347, 0, 1113); vg.addColorStop(0, 'rgba(255,255,255,0)'); vg.addColorStop(0.75, 'rgba(230,236,245,0.05)'); vg.addColorStop(1, 'rgba(230,236,245,0.32)');
    c.fillStyle = vg; c.fillRect(127, 347, 826, 766);
    c.globalCompositeOperation = 'screen'; const rg = c.createLinearGradient(127, 347, 700, 1113); rg.addColorStop(0, 'rgba(255,255,255,0.10)'); rg.addColorStop(0.4, 'rgba(255,255,255,0)'); rg.addColorStop(0.55, 'rgba(255,255,255,0.06)'); rg.addColorStop(0.62, 'rgba(255,255,255,0)'); c.fillStyle = rg; c.fillRect(127, 347, 826, 766);
    c.globalCompositeOperation = 'source-over';
    if (v.rainA > 0.1) glassDrops(c, t, [127, 347, 826, 766], 9, 90, v.tint);
    c.restore();
    // plantas en el alféizar (se mecen)
    plantPot(c, 190, 1130, 1, t, '#c98d6c', 0);
    plantPot(c, 900, 1130, 0.85, t, '#8fa7b8', 2);
  });
}
function plantPot(c, x, y, s, t, pot, seed) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const leaves = 7;
  for (let i = 0; i < leaves; i++) {
    const a = -Math.PI / 2 + (i - (leaves - 1) / 2) * 0.32 + nz(t * 0.8 + i, seed + i) * 0.05;
    const len = 90 + (i % 3) * 30;
    c.save(); c.translate(0, -60); c.rotate(a + Math.PI / 2);
    const lg = c.createLinearGradient(0, 0, 0, -len); lg.addColorStop(0, '#4f7a5c'); lg.addColorStop(1, '#8db592');
    c.fillStyle = lg; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(22, -len * 0.5, 0, -len); c.quadraticCurveTo(-22, -len * 0.5, 0, 0); c.fill();
    c.strokeStyle = 'rgba(30,60,40,0.4)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -len * 0.9); c.stroke();
    c.restore();
  }
  c.fillStyle = pot; c.beginPath(); c.moveTo(-42, -70); c.lineTo(42, -70); c.lineTo(32, 0); c.lineTo(-32, 0); c.fill();
  c.fillStyle = mix(pot, '#ffffff', 0.2); c.fillRect(-46, -76, 92, 14);
  c.restore();
}
function pendantLamp(c, x, y, t, v, on = 1) {
  const sw = Math.sin(t * 0.9) * 0.025;
  c.save(); c.translate(x, -200); c.rotate(sw);
  c.strokeStyle = '#2a2420'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, y + 200 - 60); c.stroke();
  c.translate(0, y + 200);
  if (on > 0) { c.save(); c.globalCompositeOperation = 'screen'; const bg = c.createRadialGradient(0, 40, 10, 0, 300, 700); bg.addColorStop(0, rgba(v.glowCol, 0.38 * on * v.lampA)); bg.addColorStop(1, rgba(v.glowCol, 0)); c.fillStyle = bg; c.beginPath(); c.moveTo(-70, 10); c.lineTo(70, 10); c.lineTo(520, 900); c.lineTo(-520, 900); c.closePath(); c.fill(); c.restore(); }
  const lg = c.createLinearGradient(-90, 0, 90, 0); lg.addColorStop(0, '#2f4a45'); lg.addColorStop(0.4, '#4f7068'); lg.addColorStop(1, '#22352f');
  c.fillStyle = lg; c.beginPath(); c.moveTo(-28, -60); c.lineTo(28, -60); c.quadraticCurveTo(40, -20, 92, 16); c.lineTo(-92, 16); c.quadraticCurveTo(-40, -20, -28, -60); c.fill();
  c.fillStyle = mix('#fff3d0', '#6b5a40', 1 - on); c.beginPath(); c.ellipse(0, 18, 46, 12, 0, 0, Math.PI * 2); c.fill();
  if (on > 0) glow(c, 0, 26, 140, v.glowCol, 0.75 * on * v.lampA);
  c.restore();
}
function cafeChair(c, x, y, s, v, flip) {
  // silla de bistró completa: respaldo curvo, asiento y patas
  c.save(); c.translate(x, y); c.scale(flip ? -s : s, s);
  const wd = mix(v.wood, '#000000', 0.18), wl = v.woodL;
  c.lineCap = 'round';
  c.strokeStyle = wd; c.lineWidth = 15;
  c.beginPath(); c.moveTo(-70, -10); c.lineTo(-84, 220); c.moveTo(60, -10); c.lineTo(74, 220); c.moveTo(-40, 0); c.lineTo(-30, 205); c.moveTo(40, 0); c.lineTo(32, 205); c.stroke();
  c.lineWidth = 7; c.beginPath(); c.ellipse(-5, 130, 72, 12, 0, 0, 7); c.stroke();
  // respaldo
  c.lineWidth = 16; c.beginPath(); c.moveTo(-74, 0); c.lineTo(-84, -300); c.quadraticCurveTo(-86, -360, -30, -362); c.stroke();
  c.lineWidth = 9; c.beginPath(); c.moveTo(-80, -160); c.quadraticCurveTo(-40, -190, -20, -170); c.stroke();
  // asiento
  c.fillStyle = wd; c.beginPath(); c.ellipse(-5, 0, 96, 24, 0, 0, 7); c.fill();
  c.fillStyle = wl; c.beginPath(); c.ellipse(-5, -6, 92, 20, 0, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.12)'; c.beginPath(); c.ellipse(-25, -10, 50, 8, 0, 0, 7); c.fill();
  c.restore();
}
function cafeTable(c, t, v, cx = 540, ty = 1250) {
  // pata
  c.fillStyle = mix(v.wood, '#000000', 0.35); c.fillRect(cx - 18, ty + 20, 36, 520); c.beginPath(); c.ellipse(cx, ty + 540, 130, 22, 0, 0, Math.PI * 2); c.fill();
  softShadow(c, cx, ty + 545, 260, 40, 0.4);
  // canto y tablero
  c.fillStyle = mix(v.wood, '#000000', 0.2); c.beginPath(); c.ellipse(cx, ty + 18, 360, 64, 0, 0, Math.PI * 2); c.fill();
  const tg = c.createLinearGradient(cx - 360, 0, cx + 360, 0); tg.addColorStop(0, v.woodL); tg.addColorStop(0.5, mix(v.woodL, '#ffffff', 0.12)); tg.addColorStop(1, v.wood);
  c.fillStyle = tg; c.beginPath(); c.ellipse(cx, ty, 360, 62, 0, 0, Math.PI * 2); c.fill();
  c.save(); c.beginPath(); c.ellipse(cx, ty, 360, 62, 0, 0, Math.PI * 2); c.clip();
  c.strokeStyle = rgba('#3a2a1e', 0.18); c.lineWidth = 2; for (let i = -4; i <= 4; i++) { c.beginPath(); c.ellipse(cx + i * 20, ty + i * 3, 300 - Math.abs(i) * 18, 44 - Math.abs(i) * 3, 0, 0, Math.PI * 2); c.stroke(); }
  // reflejo de la lámpara en la madera
  glow(c, cx, ty - 10, 220, v.glowCol, 0.35 * v.lampA);
  c.restore();
}
function cafeFloor(c, v) {
  c.drawImage(cached('cafeFloor' + v.name, 1600, 600, (g) => {
    const fg = g.createLinearGradient(0, 0, 0, 600); fg.addColorStop(0, mix(v.floor, '#000000', 0.15)); fg.addColorStop(1, v.floor); g.fillStyle = fg; g.fillRect(0, 0, 1600, 600);
    g.strokeStyle = rgba('#000000', 0.22); g.lineWidth = 3; for (let i = -10; i < 30; i++) { g.beginPath(); g.moveTo(800 + i * 60, 0); g.lineTo(800 + i * 160, 600); g.stroke(); }
    for (let y = 40; y < 600; y += 70 + y * 0.1) { g.beginPath(); g.moveTo(0, y); g.lineTo(1600, y); g.stroke(); }
    texture(g, 1600, 600, 33, 0.06, 2);
  }), -260, 1640);
}
// primer plano desenfocado de la cafetería
function cafeForeground(ctx, t, v, cam, a = 1) {
  if (a <= 0) return;
  layer(ctx, cam, 1.45, (c) => {
    c.globalAlpha = a;
    c.drawImage(cached('cafeFG' + v.name, 1500, 900, (g) => {
      // hojas grandes de planta a la izquierda y jarra a la derecha
      for (let i = 0; i < 6; i++) { g.save(); g.translate(120 + i * 18, 900); g.rotate(-0.9 + i * 0.28); g.fillStyle = i % 2 ? '#3f6650' : '#57806a'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(70, -230, 0, -460); g.quadraticCurveTo(-70, -230, 0, 0); g.fill(); g.restore(); }
      g.fillStyle = mix(v.wood, '#000000', 0.3); rrect(g, 1240, 520, 220, 380, 40); g.fill();
      g.fillStyle = rgba(v.glowCol, 0.25); rrect(g, 1260, 540, 60, 340, 30); g.fill();
    }, 14), -200, 1200);
    c.globalAlpha = 1;
  });
}

// ---------- Cuarto de él (noche) ----------
function roomBack(g, seed) {
  const r = rng(seed);
  // pared
  const wg = g.createLinearGradient(0, 0, 0, 2000); wg.addColorStop(0, '#34405a'); wg.addColorStop(1, '#2a3349'); g.fillStyle = wg; g.fillRect(0, 0, 1600, 2400);
  g.globalAlpha = 0.05; for (let y = 0; y < 2400; y += 6) { g.fillStyle = r() < 0.5 ? '#ffffff' : '#000000'; g.fillRect(0, y, 1600, 3); } g.globalAlpha = 1;
  // ventana (hueco transparente)
  g.clearRect(300, 520, 700, 820);
  g.strokeStyle = '#d8d3c8'; g.lineWidth = 28; g.strokeRect(300, 520, 700, 820); g.fillStyle = '#d8d3c8'; g.fillRect(638, 520, 24, 820);
  g.fillStyle = '#c2bcb0'; g.fillRect(270, 1340, 760, 30);
  // cortinas
  for (const [x, d] of [[230, 1], [1070, -1]]) { const cg = g.createLinearGradient(x - 70, 0, x + 70, 0); cg.addColorStop(0, '#7d6f95'); cg.addColorStop(0.5, '#a497b8'); cg.addColorStop(1, '#6c5f84'); g.fillStyle = cg; g.beginPath(); g.moveTo(x - 70, 460); g.lineTo(x + 70, 460); g.quadraticCurveTo(x + 40 * d, 900, x + 80 * d, 1420); g.lineTo(x - 60 * d, 1420); g.quadraticCurveTo(x - 30 * d, 900, x - 70, 460); g.fill(); g.strokeStyle = 'rgba(40,30,60,0.35)'; g.lineWidth = 3; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(x + k * 22, 470); g.quadraticCurveTo(x + k * 18 + 20 * d, 900, x + k * 26 + 40 * d, 1410); g.stroke(); } }
  g.fillStyle = '#5a5048'; g.fillRect(140, 450, 1020, 14);
  // estantería con libros (lomos sin texto)
  g.fillStyle = '#6b5240'; g.fillRect(1150, 300, 330, 20); g.fillRect(1150, 520, 330, 20);
  const bc = ['#c98f7a', '#8fa6a0', '#d8bf8a', '#9a8fb7', '#7f97b8', '#c7a3a8', '#a9b58f'];
  for (const sy of [300, 520]) { let x = 1160; while (x < 1460) { const w = 18 + r() * 20, h = 120 + r() * 70; g.fillStyle = bc[Math.floor(r() * bc.length)]; g.fillRect(x, sy - h, w, h); g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(x + 3, sy - h + 10, 3, h - 20); x += w + 3; } }
  // póster abstracto de luna
  g.fillStyle = '#20283b'; g.fillRect(40, 260, 210, 290); g.fillStyle = '#e8d3a8'; g.beginPath(); g.arc(145, 380, 60, 0, 7); g.fill(); g.fillStyle = '#20283b'; g.beginPath(); g.arc(170, 360, 52, 0, 7); g.fill(); g.fillStyle = '#7f97b8'; g.fillRect(60, 480, 170, 6);
  // banco bajo la ventana con cojines
  g.fillStyle = '#4b4155'; g.fillRect(250, 1370, 800, 300); g.fillStyle = '#5c5068'; g.fillRect(250, 1370, 800, 40);
  texture(g, 1600, 2400, seed + 5, 0.05, 2);
}
function roomCity(g, seed) {
  const r = rng(seed);
  const sg = g.createLinearGradient(0, 500, 0, 1350); sg.addColorStop(0, '#1d2740'); sg.addColorStop(1, '#3d4d6d'); g.fillStyle = sg; g.fillRect(0, 400, 1600, 1100);
  for (let pass = 0; pass < 3; pass++) {
    let x = 100; while (x < 1300) { const w = 60 + r() * 120, top = 760 + pass * 120 + r() * 200; g.fillStyle = ['#2a3653', '#222c45', '#1a2238'][pass]; g.fillRect(x, top, w, 900); for (let yy = top + 20; yy < 1400; yy += 34) for (let xx = x + 10; xx < x + w - 14; xx += 24) if (r() < 0.25) { g.fillStyle = r() < 0.7 ? rgba('#ffc978', 0.5 + pass * 0.2) : rgba('#9fd0d6', 0.5); g.fillRect(xx, yy, 10, 14); } x += w + r() * 10; }
  }
}
function drawRoomBack(ctx, t, cam, opt = {}) {
  layer(ctx, cam, 0.3, (c) => {
    c.drawImage(cached('roomCity', 1600, 1500, (g) => roomCity(g, 41), 3), -260, 0);
    bokeh(c, t, CACHE.roomBok || (CACHE.roomBok = mkBokeh(42, 26, [40, 640, 1000, 700], ['#ffc978', '#ff9f80', '#9fd0d6', '#ffe0a0'], 16, 44, 0.5, 6)));
    rain(c, t, { x0: 0, y0: 400, w: 1300, h: 1100, n: 120, speed: 1100, len: 36, alpha: 0.22, col: '#c9d6ee', width: 1.1, seed: 7 });
  });
  layer(ctx, cam, 0.75, (c) => {
    c.drawImage(cached('roomBack', 1600, 2400, (g) => roomBack(g, 40)), -260, -240);
    // vidrio con gotas
    c.save(); c.beginPath(); c.rect(54, 294, 672, 792); c.clip();
    glassDrops(c, t, [54, 294, 672, 792], 17, 80, '#aebbe0');
    c.restore();
    // guirnalda de luces sobre la ventana
    fairyLights(c, t, 20, 300, 760, 300, 120, opt.lightsA ?? 1);
    // lámpara de escritorio a la derecha
    deskLamp(c, 900, 1130, t, opt.lampOn ?? 1);
  });
}
function fairyLights(c, t, x0, y0, x1, y1, sag, a = 1) {
  c.save(); c.strokeStyle = 'rgba(30,30,40,0.7)'; c.lineWidth = 2; c.beginPath();
  const n = 16; const pts = [];
  for (let i = 0; i <= n; i++) { const q = i / n; const x = lerp(x0, x1, q), y = lerp(y0, y1, q) + Math.sin(q * Math.PI) * sag; pts.push([x, y]); i ? c.lineTo(x, y) : c.moveTo(x, y); }
  c.stroke();
  pts.forEach(([x, y], i) => { const tw = 0.7 + 0.3 * Math.sin(t * 2.2 + i * 1.7); const col = ['#ffd27a', '#ffb38a', '#fff0b0'][i % 3]; glow(c, x, y + 10, 46, col, 0.6 * tw * a); c.fillStyle = mix('#5a4a30', col, a); c.beginPath(); c.ellipse(x, y + 10, 6, 9, 0, 0, Math.PI * 2); c.fill(); });
  c.restore();
}
function deskLamp(c, x, y, t, on) {
  c.save(); c.translate(x, y);
  if (on > 0) { c.save(); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(-40, -170, 10, -40, 100, 520); g.addColorStop(0, `rgba(255,205,120,${0.5 * on})`); g.addColorStop(1, 'rgba(255,205,120,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(-90, -170); c.lineTo(10, -190); c.lineTo(280, 400); c.lineTo(-520, 400); c.closePath(); c.fill(); c.restore(); }
  c.fillStyle = '#d8c7a0'; c.fillRect(-30, -10, 120, 16); c.strokeStyle = '#3c3530'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(30, -6); c.lineTo(-10, -120); c.lineTo(-40, -170); c.stroke();
  c.fillStyle = '#e6b45f'; c.save(); c.translate(-40, -175); c.rotate(-0.5); c.beginPath(); c.moveTo(-40, 0); c.lineTo(40, 0); c.lineTo(22, -50); c.lineTo(-22, -50); c.fill(); c.restore();
  if (on > 0) glow(c, -30, -160, 120, '#ffd38a', 0.8 * on);
  c.restore();
}

// ---------- Fachada del edificio (noche) ----------
function buildingFacade(g) {
  const r = rng(61);
  const sg = g.createLinearGradient(0, 0, 0, 2400); sg.addColorStop(0, '#1a2238'); sg.addColorStop(1, '#3a4866'); g.fillStyle = sg; g.fillRect(0, 0, 2000, 3200);
  // fachada
  g.fillStyle = '#4c4f67'; g.fillRect(300, 200, 1400, 2700);
  g.globalAlpha = 0.12; for (let y = 200; y < 2900; y += 28) for (let x = 300 + ((y / 28) % 2) * 30; x < 1700; x += 60) { g.fillStyle = r() < 0.5 ? '#000000' : '#ffffff'; g.fillRect(x, y, 56, 24); } g.globalAlpha = 1;
  // cornisas
  g.fillStyle = '#5d6079'; for (let y = 520; y < 2900; y += 420) g.fillRect(280, y, 1440, 22);
  // ventanas
  for (let row = 0; row < 6; row++) for (let col = 0; col < 5; col++) {
    const x = 380 + col * 270, y = 270 + row * 420; if (row === 2 && col === 2) continue;
    const on = r() < 0.4; g.fillStyle = '#3a3c52'; g.fillRect(x - 12, y - 12, 159, 264);
    g.fillStyle = on ? (r() < 0.5 ? '#f3c27a' : '#e7d3a6') : '#22283b'; g.fillRect(x, y, 135, 240);
    if (on) { g.fillStyle = 'rgba(80,60,60,0.35)'; g.fillRect(x, y, 135, 60); }
    g.fillStyle = '#3a3c52'; g.fillRect(x + 64, y, 7, 240); g.fillRect(x - 20, y + 240, 175, 16);
  }
}
// ---------- Calle (atardecer azul, lluvia suave) ----------
function streetFar(g) {
  const r = rng(71);
  const sg = g.createLinearGradient(0, 0, 0, 1500); sg.addColorStop(0, '#26314d'); sg.addColorStop(0.6, '#5a6a8c'); sg.addColorStop(1, '#9aa6bf'); g.fillStyle = sg; g.fillRect(0, 0, 3000, 1500);
  // nubes suaves
  for (let i = 0; i < 46; i++) { const cx = r() * 3000, cy = 120 + r() * 520, rw = 220 + r() * 360, rh = 50 + r() * 70; g.fillStyle = rgba('#3a4766', 0.35 + r() * 0.25); g.beginPath(); g.ellipse(cx, cy + rh * 0.3, rw, rh, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = rgba('#aebad3', 0.12 + r() * 0.12); g.beginPath(); g.ellipse(cx, cy - rh * 0.2, rw * 0.8, rh * 0.5, 0, 0, Math.PI * 2); g.fill(); }
  let x = 0; while (x < 3000) { const w = 80 + r() * 160, top = 650 + r() * 350; g.fillStyle = '#3b4766'; g.fillRect(x, top, w, 900); for (let yy = top + 20; yy < 1500; yy += 40) for (let xx = x + 12; xx < x + w - 16; xx += 30) if (r() < 0.22) { g.fillStyle = rgba('#ffcf8a', 0.55); g.fillRect(xx, yy, 12, 18); } x += w + 4; }
}
function streetMid(g) {
  const r = rng(72);
  let x = 0; const cols = ['#5f6f8e', '#6d6a8a', '#58708a', '#7a6c84'];
  while (x < 3600) {
    const w = 380 + r() * 260, top = 360 + r() * 260, c0 = cols[Math.floor(r() * 4)];
    g.fillStyle = c0; g.fillRect(x, top, w, 1400);
    g.fillStyle = mix(c0, '#ffffff', 0.12); g.fillRect(x, top, w, 14);
    for (let yy = top + 60; yy < 1000; yy += 130) for (let xx = x + 40; xx < x + w - 80; xx += 110) { const on = r() < 0.45; g.fillStyle = '#3c4560'; g.fillRect(xx - 6, yy - 6, 72, 98); g.fillStyle = on ? rgba('#ffcf86', 0.9) : '#2d3550'; g.fillRect(xx, yy, 60, 86); if (on) { g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(xx, yy, 60, 10); } }
    // local comercial con toldo pastel
    const aw = [PAL.rose, PAL.sage, PAL.lilac, PAL.peach][Math.floor(r() * 4)];
    g.fillStyle = rgba('#ffd590', 0.85); g.fillRect(x + 30, 1090, w - 60, 230);
    g.fillStyle = 'rgba(60,50,60,0.35)'; for (let k = 0; k < 4; k++) g.fillRect(x + 60 + k * (w - 120) / 4, 1180, 40, 140);
    g.fillStyle = aw; g.beginPath(); g.moveTo(x + 20, 1060); g.lineTo(x + w - 20, 1060); g.lineTo(x + w, 1120); g.lineTo(x, 1120); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.35)'; for (let k = 0; k < w; k += 40) g.fillRect(x + k, 1060, 18, 60);
    x += w + 10;
  }
}
for (const k in CAFE_V) CAFE_V[k].name = k;

// ---------- Fachada de la cafetería vista desde la calle (cierre) ----------
const SF = { x: 70, y: 600, w: 940, h: 900 };
function storefrontStatic(g) {
  const r = rng(81);
  // ladrillo mojado
  g.fillStyle = '#4a3a3e'; g.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y += 44) for (let x = ((y / 44) % 2) * -60; x < W; x += 120) { const c = mix('#6b4c48', '#54403f', r()); g.fillStyle = c; rrect(g, x + 4, y + 4, 112, 36, 4); g.fill(); g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(x + 6, y + 6, 108, 5); }
  // hueco de la vitrina
  g.clearRect(SF.x, SF.y, SF.w, SF.h);
  // marco de madera verde azulado
  const fr = 46; const fc = '#2f5a58', fl = '#43777a', fs = '#1f3d3c';
  g.fillStyle = fc; g.fillRect(SF.x - fr, SF.y - fr, SF.w + fr * 2, fr); g.fillRect(SF.x - fr, SF.y + SF.h, SF.w + fr * 2, fr); g.fillRect(SF.x - fr, SF.y, fr, SF.h); g.fillRect(SF.x + SF.w, SF.y, fr, SF.h);
  g.fillStyle = fl; g.fillRect(SF.x - fr, SF.y - fr, SF.w + fr * 2, 8); g.fillRect(SF.x - fr, SF.y - fr, 8, SF.h + fr * 2);
  g.fillStyle = fs; g.fillRect(SF.x - 6, SF.y - 6, SF.w + 12, 6); g.fillRect(SF.x - 6, SF.y, 6, SF.h);
  // parteluz
  g.fillStyle = fc; g.fillRect(SF.x, SF.y + 250, SF.w, 22); g.fillStyle = fl; g.fillRect(SF.x, SF.y + 250, SF.w, 5);
  // letrero en blanco (sin texto) bajo el toldo
  g.fillStyle = '#233f3e'; rrect(g, 230, 450, 620, 90, 16); g.fill(); g.strokeStyle = '#c9a86a'; g.lineWidth = 4; rrect(g, 240, 460, 600, 70, 12); g.stroke();
  g.fillStyle = '#c9a86a'; g.beginPath(); g.arc(540, 495, 18, 0, 7); g.fill(); g.fillStyle = '#233f3e'; g.beginPath(); g.arc(540, 495, 10, 0, 7); g.fill();
  // jardinera bajo la ventana
  g.fillStyle = '#5a4030'; rrect(g, 30, SF.y + SF.h + 46, 1020, 120, 10); g.fill(); g.fillStyle = '#6e4e3a'; g.fillRect(30, SF.y + SF.h + 46, 1020, 18);
  for (let i = 0; i < 26; i++) { const x = 50 + i * 38 + r() * 10; g.fillStyle = i % 2 ? '#4f7a5c' : '#3f6650'; g.beginPath(); g.ellipse(x, SF.y + SF.h + 40 - r() * 20, 26, 44, (r() - 0.5) * 0.8, 0, 7); g.fill(); }
  for (let i = 0; i < 14; i++) { g.fillStyle = ['#f0b6a8', '#f3dca0', '#d8c3e8'][i % 3]; g.beginPath(); g.arc(70 + r() * 940, SF.y + SF.h + 10 + r() * 30, 8, 0, 7); g.fill(); }
  texture(g, W, H, 82, 0.05, 2);
}
function drawStorefront(ctx, t) {
  ctx.drawImage(cached('storefront', W, H, storefrontStatic), 0, 0);
  // toldo a rayas con borde ondulado
  ctx.save();
  const sway = Math.sin(t * 1.1) * 3;
  for (let i = 0; i < 12; i++) { ctx.fillStyle = i % 2 ? '#e7d8c4' : '#c98a86'; ctx.beginPath(); ctx.moveTo(i * 92 - 10, 300); ctx.lineTo(i * 92 + 82, 300); ctx.lineTo(i * 92 + 92, 410 + sway); ctx.lineTo(i * 92, 410 + sway); ctx.fill(); }
  for (let i = 0; i < 24; i++) { ctx.fillStyle = Math.floor(i / 2) % 2 ? '#e7d8c4' : '#c98a86'; ctx.beginPath(); ctx.arc(i * 46 + 23, 410 + sway, 23, 0, Math.PI); ctx.fill(); }
  const sh = ctx.createLinearGradient(0, 300, 0, 440); sh.addColorStop(0, 'rgba(20,20,40,0.35)'); sh.addColorStop(1, 'rgba(20,20,40,0)'); ctx.fillStyle = sh; ctx.fillRect(0, 300, W, 140);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, 433 + sway, W, 12);
  // gotas que caen del borde del toldo
  const r = rng(12);
  for (let i = 0; i < 20; i++) { const x = r() * W, per = 0.9 + r() * 0.8, off = r() * per; const k = ((t + off) % per) / per; const y = 430 + k * k * 1400; ctx.globalAlpha = 0.7 * (1 - k); ctx.fillStyle = '#dfe9f8'; ctx.beginPath(); ctx.ellipse(x, y, 3, 7, 0, 0, 7); ctx.fill(); }
  ctx.restore();
  // luz cálida del interior sobre la jardinera y el marco
  glow(ctx, 540, SF.y + SF.h + 60, 520, '#ffc778', 0.22);
}
