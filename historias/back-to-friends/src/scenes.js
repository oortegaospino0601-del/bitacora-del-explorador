// Planos, cámara y transiciones. Cada frase de la narración cae sobre su cambio de imagen.
'use strict';
let TM = null, SHOTS = [], TRANS = [], TOTAL = 58.6;
const cv = document.getElementById('c'); const CTX = cv.getContext('2d');
const BUF = [mkCanvas(W, H), mkCanvas(W, H), mkCanvas(W, H)];
const lineT = (id) => TM.lines.find((l) => l.id === id);
const wordT = (id, w) => { const l = lineT(id); const x = l.words.find((q) => q.w.toLowerCase().startsWith(w.toLowerCase())); return x ? x.start : l.start; };
const loc = (P, s, ox, oy, x, y) => [(x - ox) / s, (y - oy) / s];

// ---------------- Cafetería: composición común ----------------
const CF = { him: { x: 235, y: 1335, s: 1.42 }, her: { x: 845, y: 1335, s: 1.36 }, tableY: 1250 };
function cafeScene(ctx, t, v, cam, cast) {
  drawCafeBack(ctx, t, v, cam);
  layer(ctx, cam, 0.9, (c) => pendantLamp(c, 540, 300, t, v, cast.lamp ?? 1));
  layer(ctx, cam, 1, (c) => {
    cafeFloor(c, v);
    softShadow(c, 200, 1712, 200, 26, 0.35); softShadow(c, 880, 1712, 200, 26, 0.35);
    cafeChair(c, 205, 1395, 1.3, v, false); cafeChair(c, 875, 1395, 1.3, v, true);
    if (cast.her && cast.her.standing) { c.save(); c.translate(cast.her.x, cast.her.y); c.scale(cast.her.s, cast.her.s); walkLegs(c, HER, cast.her.walkPh || 0, 1, HER.pants, '#d9c7b8', cast.her.walkAmp ?? 0.15); c.restore(); }
    if (cast.her && !cast.her.standing) seatedLegs(c, cast.her.x, cast.her.y + 40, cast.her.s, -1, 1712, HER.pants, '#d9c7b8');
    if (cast.him) seatedLegs(c, cast.him.x, cast.him.y + 40, cast.him.s, 1, 1712, HIM.pants);
    if (cast.her) drawPerson(c, HER, { ...cast.her, part: 'body' });
    if (cast.him) drawPerson(c, HIM, { ...cast.him, part: 'body' });
    if (cast.behindTable) cast.behindTable(c);
    cafeTable(c, t, v, 540, CF.tableY);
    if (cast.onTable) cast.onTable(c);
    if (cast.her) drawPerson(c, HER, { ...cast.her, part: 'arms' });
    if (cast.him) drawPerson(c, HIM, { ...cast.him, part: 'arms' });
    if (cast.front) cast.front(c);
  });
  cafeForeground(ctx, t, v, cam, cast.fg ?? 1);
  // luz cálida de la lámpara y fría de la ventana
  ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = 0.35; ctx.fillStyle = v.tint; ctx.fillRect(0, 0, W, H); ctx.restore();
}
function poseHim(c) { return { x: CF.him.x, y: CF.him.y, s: CF.him.s, L: 1, rim: '#b9cdee', ...c }; }
function poseHer(c) { return { x: CF.her.x, y: CF.her.y, s: CF.her.s, L: -1, rim: '#cfdcf2', ...c }; }
const armW = (who, x, y, ex, ey, extra = {}) => { const b = who === 'him' ? CF.him : CF.her; const [lx, ly] = loc(null, b.s, b.x, b.y, x, y); const [elx, ely] = loc(null, b.s, b.x, b.y, ex, ey); return { x: lx, y: ly, ex: elx, ey: ely, front: true, ...extra }; };
function phoneFlat(c, x, y, lit) {
  c.save(); c.translate(x, y); c.scale(1, 0.32); c.fillStyle = '#1d2230'; rrect(c, -46, -90, 92, 180, 18); c.fill();
  c.fillStyle = lit > 0 ? `rgba(160,195,255,${0.35 + 0.5 * lit})` : '#0f1320'; rrect(c, -40, -82, 80, 164, 14); c.fill(); c.restore();
  if (lit > 0) glow(c, x, y, 120, '#a9c6ff', 0.35 * lit);
}
function phoneHeld(c, x, y, ang, lit, s = 1) {
  if (lit > 0) glow(c, x, y - 20, 180, '#9fc0ff', 0.4 * lit);
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
  c.fillStyle = '#1d2230'; rrect(c, -37, -72, 74, 144, 15); c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.25)'; c.lineWidth = 2; rrect(c, -36, -71, 72, 142, 14); c.stroke();
  const sg = c.createLinearGradient(0, -64, 0, 64); sg.addColorStop(0, `rgba(205,222,255,${0.3 + 0.7 * lit})`); sg.addColorStop(1, `rgba(150,180,240,${0.3 + 0.7 * lit})`);
  c.fillStyle = sg; rrect(c, -31, -64, 62, 128, 11); c.fill();
  if (lit > 0.2) { c.globalAlpha = lit; c.fillStyle = '#ffffff'; rrect(c, -27, -52, 40, 14, 7); c.fill(); c.fillStyle = '#8ea3c4'; rrect(c, -8, -32, 35, 14, 7); c.fill(); c.fillStyle = '#ffffff'; rrect(c, -27, -12, 30, 14, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,0.8)'; rrect(c, -27, 40, 54, 12, 6); c.fill(); }
  c.fillStyle = '#0d1018'; rrect(c, -10, -68, 20, 5, 2.5); c.fill();
  c.restore();
}

// ---------------- Planos ----------------
function defineShots() {
  const T = (id) => lineT(id).start;
  const s2 = T('l02') - 0.12, s3 = T('l03') - 0.1, s4 = T('l04') - 0.12, s5 = T('l05') - 0.1, s6 = T('l06') - 0.1, s9 = T('l09') - 0.1, s10 = T('l10') - 0.12, s11 = T('l11') - 0.1, s12 = T('l12') - 0.1, s13 = wordT('l12', 'salió') + 0.55, s15 = T('l15') - 0.12;
  TOTAL = Math.ceil((lineT('l15').end + 1.45) * FPS) / FPS;
  SHOTS = [
    { id: 'hook', a: 0, b: s2, draw: shotHook },
    { id: 'friends', a: s2, b: s3, draw: shotFriends },
    { id: 'shoulder', a: s3, b: s4, draw: shotShoulder },
    { id: 'building', a: s4, b: s5, draw: shotBuilding },
    { id: 'greet', a: s5, b: s6, draw: shotGreet },
    { id: 'phone', a: s6, b: s9, draw: shotPhone },
    { id: 'pretend', a: s9, b: s10, draw: shotPretend },
    { id: 'live', a: s10, b: s11, draw: shotLive },
    { id: 'realize', a: s11, b: s12, draw: shotRealize },
    { id: 'cups', a: s12, b: s13, draw: shotCups },
    { id: 'street', a: s13, b: s15, draw: shotStreet },
    { id: 'cta', a: s15, b: TOTAL + 1, draw: shotCTA },
  ];
  TRANS = [
    { at: s2, d: 0.7, type: 'bloom', c: [520, 1150] },
    { at: s3, d: 0.6, type: 'rainWipe' },
    { at: s4, d: 0.01, type: 'window' },
    { at: s5, d: 0.42, type: 'whip' },
    { at: s6, d: 0.6, type: 'focus' },
    { at: s9, d: 0.7, type: 'tile' },
    { at: s10, d: 0.5, type: 'flicker' },
    { at: s11, d: 0.75, type: 'hearts' },
    { at: s12, d: 0.7, type: 'iris', c: [520, 760] },
    { at: s13, d: 0.8, type: 'glass' },
    { at: s15, d: 0.8, type: 'leak' },
  ];
}
const shotOf = (id) => SHOTS.find((s) => s.id === id);

// 1. Gancho: dos tazas, la mano que se acerca y se retira; la cámara gira hasta su rostro.
function shotHook(ctx, t) {
  const lt = t; const v = CAFE_V.evening;
  const cam = keys(lt, [[0, { x: 548, y: 1120, z: 2.4, r: -0.11 }], [1.25, { x: 532, y: 1110, z: 2.28, r: -0.05 }, E.sine], [2.9, { x: 300, y: 905, z: 1.95, r: 0.015 }, E.inOut], [4, { x: 290, y: 890, z: 1.85, r: 0.02 }, E.sine]]);
  // mano de él: se acerca, duda, se retira y toma el celular
  const hand = keys(lt, [[0, { x: 455, y: 1238 }], [0.95, { x: 553, y: 1234 }, E.inOut], [1.2, { x: 549, y: 1235 }], [1.75, { x: 340, y: 1236 }, E.inOut], [2.35, { x: 372, y: 1105 }, E.inOut]]);
  const elbow = keys(lt, [[0, { x: 372, y: 1190 }], [0.95, { x: 420, y: 1196 }], [1.75, { x: 330, y: 1182 }], [2.35, { x: 330, y: 1180 }]]);
  const tremble = lt > 0.95 && lt < 1.2 ? Math.sin(lt * 60) * 1.5 : 0;
  const hold = lt > 2.05; const lit = E.out(seg(lt, 1.45, 1.9));
  const herHand = keys(lt, [[0, { x: 622, y: 1238 }], [1.05, { x: 622, y: 1238 }], [1.5, { x: 650, y: 1240 }, E.inOut]]);
  cafeScene(ctx, t, v, cam, {
    him: poseHim({ t, tr: 0.42, lookX: lt < 1.4 ? 0.9 : 0.5, lookY: keys(lt, [[1.3, 0], [2.2, 0.85]]), tilt: keys(lt, [[1.4, 0], [2.4, 0.09]]), mouth: { c: keys(lt, [[0, 0.2], [1.4, -0.15]]) }, sad: keys(lt, [[1.2, 0], [2.4, 0.7]]), blink: autoBlink(lt + 1, 1), phoneGlow: lit * (hold ? 1 : 0.4),
      arms: { R: { ...armW('him', hand.x + tremble, hand.y, elbow.x, elbow.y), hand: hold ? 'hold' : 'rest', handRot: hold ? -1.4 : 0 }, L: armW('him', 230, 1240, 180, 1180) } }),
    her: poseHer({ t, tr: -0.42, mouth: { c: 0.2 }, blink: autoBlink(lt, 2), arms: { L: armW('her', herHand.x, herHand.y, 720, 1190), R: armW('her', 860, 1240, 900, 1180) } }),
    onTable: (c) => {
      drawCup(c, 410, 1268, 0.82, { t, steamA: 0.55, seed: 1 });
      drawCup(c, 700, 1268, 0.82, { t, steamA: 0.4, seed: 2, col: '#ecd5c6', shade: '#c7a796' });
      if (!hold) phoneFlat(c, 300 + (lt > 1.75 ? 0 : 0), 1250, lit);
    },
    front: (c) => { if (hold) phoneHeld(c, hand.x + 8, hand.y - 34, -0.25, lit, 1.05); },
  });
  grade(ctx, '#3a5a9a', 0.18, 'soft-light');
}
// 2. Recuerdo cálido: mejores amigos, risas en la misma mesa.
function shotFriends(ctx, t) {
  const lt = t - shotOf('friends').a; const v = CAFE_V.memory;
  const cam = keys(lt, [[0, { x: 540, y: 1060, z: 1.32, r: 0.02 }], [4.2, { x: 560, y: 990, z: 1.06, r: 0 }, E.sine]]);
  const laugh = Math.max(0, Math.sin(lt * 1.6 + 0.4)); const shake = Math.sin(lt * 15) * 3 * laugh;
  cafeScene(ctx, t, v, cam, {
    him: poseHim({ t, tr: 0.45, headX: shake * 0.3, tilt: -0.05 + laugh * 0.06, mouth: { c: 0.95, o: 0.25 + laugh * 0.5 }, blink: laugh > 0.8 ? 1 : autoBlink(lt, 1), lookX: 0.9,
      arms: { R: armW('him', 470 + Math.sin(lt * 2.2) * 30, 1180 - laugh * 60, 380, 1185, { hand: 'rest', handRot: -0.5 }), L: armW('him', 240, 1240, 180, 1180) } }),
    her: poseHer({ t, tr: -0.4, tilt: 0.1 - laugh * 0.14, headX: -shake * 0.4, mouth: { c: 1, o: 0.35 + laugh * 0.45 }, closed: laugh > 0.55 ? 1 : 0, blink: autoBlink(lt, 2), lookX: -0.9,
      arms: { L: armW('her', 660, 1150 - laugh * 40, 740, 1200, { handRot: 0.6 }), R: armW('her', 870, 1240, 905, 1180) } }),
    onTable: (c) => { drawCup(c, 410, 1268, 0.82, { t, steamA: 0.6, seed: 1 }); drawCup(c, 700, 1268, 0.82, { t, steamA: 0.6, seed: 2, col: '#ecd5c6', shade: '#c7a796' }); },
  });
  // haz de sol con polvo y destello de recuerdo
  layer(ctx, cam, 0.85, (c) => { beam(c, [[150, 360], [520, 360], [980, 1500], [380, 1500]], '#fff1c8', 0.22); dust(c, t, [150, 400, 800, 1000], 60, 5, '#fff2cf', 0.55); });
  glow(ctx, 900, 300, 700, '#ffe2b0', 0.25);
  grade(ctx, '#ffcf9a', 0.35, 'soft-light');
}
// 3. Noche de invierno: ella se recuesta en su hombro; él no se atreve ni a respirar.
const RM = { him: { x: 300, y: 1330, s: 1.32 }, her: { x: 655, y: 1350, s: 1.27 } };
function windowSeat(c, t) {
  // cojín del banco y una manta tejida sobre las rodillas (con pliegues)
  c.fillStyle = '#5c5068'; rrect(c, 40, 1300, 900, 160, 34); c.fill(); c.fillStyle = '#6d6079'; rrect(c, 40, 1300, 900, 30, 15); c.fill();
  c.drawImage(cached('blanket2', 760, 520, (g) => {
    const shape = () => { g.beginPath(); g.moveTo(10, 120); g.bezierCurveTo(90, 40, 200, 30, 260, 70); g.bezierCurveTo(330, 25, 470, 20, 540, 60); g.bezierCurveTo(620, 30, 720, 60, 750, 120); g.lineTo(760, 520); g.lineTo(0, 520); g.closePath(); };
    shape(); const bg = g.createLinearGradient(0, 30, 0, 520); bg.addColorStop(0, '#f1e1cb'); bg.addColorStop(0.5, '#ddc8ad'); bg.addColorStop(1, '#b9a189'); g.fillStyle = bg; g.fill();
    g.save(); shape(); g.clip();
    g.strokeStyle = 'rgba(150,120,95,0.22)'; g.lineWidth = 2.5; for (let y = 60; y < 520; y += 20) for (let x = 0; x < 760; x += 24) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 7, y + 9); g.lineTo(x + 14, y); g.stroke(); }
    g.fillStyle = 'rgba(214,132,120,0.42)'; g.beginPath(); g.moveTo(0, 230); g.bezierCurveTo(250, 200, 500, 200, 760, 240); g.lineTo(760, 262); g.bezierCurveTo(500, 222, 250, 222, 0, 252); g.fill();
    // pliegues y sombra entre rodillas
    g.strokeStyle = 'rgba(120,90,70,0.35)'; g.lineWidth = 5; [[180, 90], [400, 80], [600, 95]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x, y + 30); g.quadraticCurveTo(x + 20, y + 200, x - 10, 520); g.stroke(); });
    const sh = g.createLinearGradient(0, 380, 0, 520); sh.addColorStop(0, 'rgba(40,30,50,0)'); sh.addColorStop(1, 'rgba(40,30,50,0.45)'); g.fillStyle = sh; g.fillRect(0, 380, 760, 140);
    g.restore();
    g.strokeStyle = 'rgba(255,240,220,0.6)'; g.lineWidth = 4; g.beginPath(); g.moveTo(14, 118); g.bezierCurveTo(90, 42, 200, 32, 258, 72); g.stroke();
  }), 110, 1240);
  glow(c, 480, 1300, 300, '#ffcf7a', 0.12);
}
function shotShoulder(ctx, t) {
  const lt = t - shotOf('shoulder').a;
  const cam = keys(lt, [[0, { x: 480, y: 930, z: 1.3, r: -0.015 }], [2.6, { x: 455, y: 905, z: 1.42, r: 0 }, E.sine], [5.4, { x: 405, y: 880, z: 1.72, r: 0.012 }, E.inOut]]);
  drawRoomBack(ctx, t, cam);
  const lean = keys(lt, [[0, -0.12], [1.6, -0.12], [2.6, -0.42, E.inOut]]);
  const rest = seg(lt, 2.2, 2.7);
  const holdB = seg(lt, 2.4, 3.0);
  layer(ctx, cam, 1, (c) => {
    softShadow(c, 470, 1300, 420, 50, 0.35);
    drawPerson(c, HIM, { x: RM.him.x, y: RM.him.y, s: RM.him.s, t, L: 1, rim: '#9fb8e8', tr: keys(lt, [[0, 0.35], [2.6, 0.18]]), lookX: keys(lt, [[2.4, 0.4], [3.4, 0.95]]), lookY: keys(lt, [[2.4, 0], [3.4, 0.75]]), breath: 1 - holdB, hold: holdB > 0.5, blush: 0.12 * holdB, mouth: { c: keys(lt, [[0, 0.5], [2.6, 0.05]]), o: 0 }, raise: holdB * 0.7, blink: holdB > 0.3 ? 0 : autoBlink(lt, 1), arms: {} });
    drawPerson(c, HER, { x: RM.her.x, y: RM.her.y, s: RM.her.s, t, L: -1, rim: '#ffd9a0', lean, tilt: 0.1 * rest, tr: keys(lt, [[0, -0.35], [2.4, -0.15]]), closed: E.inOut(seg(lt, 2.2, 2.9)), mouth: { c: 0.55 }, blink: autoBlink(lt, 2), breath: 0.8, arms: {} });
    windowSeat(c, t);
    // dos tazas en el alféizar, también aquí
    drawCup(c, 820, 1252, 0.6, { t, steamA: 0.45, seed: 3, saucer: false });
    drawCup(c, 890, 1256, 0.6, { t, steamA: 0.45, seed: 4, saucer: false, col: '#ecd5c6', shade: '#c7a796' });
  });
  // latido sutil cuando contiene la respiración
  const beat = holdB * Math.pow(Math.max(0, Math.sin(lt * 7.5)), 8);
  vignette(ctx, 0.25 + beat * 0.25, '#1a1030');
  glow(ctx, 260, 300, 600, '#ffcf7a', 0.12);
  grade(ctx, '#4b5f99', 0.25, 'soft-light');
}
// 4. Fachada: la cámara sale por la ventana; la cortina se cierra. Cruzaron una línea.
function shotBuilding(ctx, t, inner) {
  const lt = t - shotOf('building').a;
  const z = keys(lt, [[0, 8], [1.35, 1.55, E.inOutQuint], [2.4, 1.32, E.sine]]);
  const cam = { x: 540, y: keys(lt, [[0, 960], [1.35, 1010, E.inOutQuint], [2.4, 1030]]), z, r: keys(lt, [[0, 0], [1.35, -0.03], [2.4, -0.035]]) };
  const fx = inner ? E.smooth(seg(lt, 0.04, 0.55)) : 1; // los detalles del exterior aparecen al salir por la ventana
  layer(ctx, cam, 1, (c) => {
    c.drawImage(cached('facade', 2000, 3200, buildingFacade), -447.5, -270);
    // ventana de ellos (472.5..607.5 x 840..1080)
    c.save(); c.beginPath(); c.rect(472.5, 840, 135, 240); c.clip();
    if (inner) c.drawImage(inner, 472.5, 840, 135, 240);
    else { const g = c.createLinearGradient(0, 840, 0, 1080); g.addColorStop(0, '#f6c77f'); g.addColorStop(1, '#d99a5a'); c.fillStyle = g; c.fillRect(472.5, 840, 135, 240); }
    // cortinas que se cierran, iluminadas desde dentro
    const close = E.inOut(seg(lt, 1.1, 2.1));
    if (close > 0) for (const d of [-1, 1]) { const w = 67.5 * close; const x = d < 0 ? 472.5 : 607.5 - w; const cg = c.createLinearGradient(x, 0, x + w, 0); cg.addColorStop(0, '#e9a76a'); cg.addColorStop(0.5, '#f7c88a'); cg.addColorStop(1, '#d68f58'); c.fillStyle = cg; c.fillRect(x, 840, w, 240); c.strokeStyle = 'rgba(140,80,40,0.35)'; c.lineWidth = 1.5; for (let k = 4; k < w; k += 9) { c.beginPath(); c.moveTo(x + k, 840); c.lineTo(x + k + Math.sin(k) * 2, 1080); c.stroke(); } }
    c.globalAlpha = fx; c.fillStyle = 'rgba(255,255,255,0.06)'; c.fillRect(472.5, 840, 135, 240);
    glassDrops(c, t, [472.5, 840, 135, 240], 23, 14, '#c8d4ea');
    c.restore();
    c.save(); c.globalAlpha = fx; c.fillStyle = '#3a3c52'; c.fillRect(536.5, 840, 7, 240); c.restore(); c.fillStyle = '#3a3c52'; c.fillRect(452.5, 1080, 175, 16);
    glow(c, 540, 960, 260, '#ffc070', 0.35 * fx * (1 - 0.5 * seg(lt, 1.1, 2.1)));
  });
  // lluvia, farol y ramas en primer plano
  layer(ctx, cam, 1.0, (c) => rain(c, t, { x0: -200, y0: -300, w: 1500, h: 2600, n: 180, speed: 1500, len: 60, alpha: 0.3 * fx, seed: 12 }));
  ctx.save(); ctx.globalAlpha = fx;
  layer(ctx, cam, 1.5, (c) => {
    c.strokeStyle = '#141a28'; c.lineCap = 'round';
    const sw = Math.sin(t * 0.8) * 0.02;
    c.save(); c.translate(1150, 200); c.rotate(sw); [[0, 0, -260, 160, 26], [-120, 75, -200, 20, 12], [-180, 120, -330, 240, 10], [-60, 40, -110, 220, 9]].forEach(([x0, y0, x1, y1, w]) => { c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, y0 + 30, x1, y1); c.stroke(); });
    c.fillStyle = '#1d2535'; for (let i = 0; i < 18; i++) { c.beginPath(); c.ellipse(-80 - i * 16, 60 + (i % 5) * 40, 22, 9, i, 0, 7); c.fill(); } c.restore();
  });
  rain(ctx, t, { n: 70, speed: 2600, len: 120, alpha: 0.22, width: 2.4, seed: 13 });
  ctx.restore();
  vignette(ctx, 0.5 * fx, '#0c1222');
  grade(ctx, '#3d5288', 0.3 * fx, 'soft-light');
}
// 5. Al día siguiente: ella lo saluda como si nada… como a un desconocido.
function shotGreet(ctx, t) {
  const lt = t - shotOf('greet').a; const v = CAFE_V.morning;
  const tSal = wordT('l05', 'saludó') - shotOf('greet').a, tNada = wordT('l05', 'nada') - shotOf('greet').a, tDes = wordT('l05', 'desconocido') - shotOf('greet').a;
  const cam = keys(lt, [[0, { x: 760, y: 930, z: 1.42, r: 0.01 }], [tNada - 0.3, { x: 720, y: 930, z: 1.38, r: 0 }, E.sine], [tDes + 0.2, { x: 360, y: 900, z: 1.55, r: -0.01 }, E.inOut], [5, { x: 340, y: 895, z: 1.62, r: -0.012 }]]);
  // ella entra caminando, saluda, y se da vuelta hacia su celular
  const walk = E.out(seg(lt, 0, 1.1));
  const herX = lerp(1180, 870, walk) - E.inOut(seg(lt, tNada + 0.1, tDes + 0.8)) * 90;
  const bob = (1 - walk) * Math.abs(Math.sin(lt * 9)) * 10;
  const wave = seg(lt, tSal - 0.25, tSal + 0.1) * (1 - seg(lt, tNada - 0.05, tNada + 0.3));
  const turned = E.inOut(seg(lt, tNada + 0.05, tNada + 0.6));
  cafeScene(ctx, t, v, cam, {
    her: { standing: true, walkPh: lt * 9, walkAmp: 0.32 * (1 - walk) + 0.04, x: herX, y: 1235 + bob, s: 1.32, t, L: -1, rim: '#e8eef8', tr: lerp(-0.45, 0.55, turned), lookX: lerp(-1, 0.6, turned), lookY: turned * 0.7, mouth: { c: lerp(0.95, 0.35, turned), o: wave * 0.35 }, blink: autoBlink(lt, 2), tilt: wave * -0.06,
      arms: { L: wave > 0.01 ? { x: -165 + Math.sin(lt * 12) * 18 * wave, y: -300 - wave * 40, ex: -190, ey: -150, front: true, hand: 'wave', handRot: 0.2 } : { x: -40, y: -60, ex: -95, ey: -150, front: true, hand: 'hold', handRot: -1.2 }, R: { x: 70, y: -60, ex: 100, ey: -150, front: true, hand: 'hold', handRot: -1.9 } },
      after: (c) => { if (turned > 0.2 || wave < 0.01) { c.save(); c.globalAlpha = 1; phoneHeld(c, 20, -120, 0.1, 0.8 * (1 - wave), 1.3); c.restore(); } } },
    him: poseHim({ t, tr: 0.5, lookX: 1, mouth: { c: lerp(0.75, -0.25, E.inOut(seg(lt, tNada + 0.2, tDes + 0.6))), o: 0.15 * (1 - turned) }, sad: E.inOut(seg(lt, tNada + 0.2, tDes + 0.6)), blink: autoBlink(lt, 1), raise: wave * 0.6,
      arms: { R: armW('him', lerp(430, 400, turned), lerp(1080, 1235, E.inOut(seg(lt, tDes - 0.1, tDes + 0.9))), 395, 1170, { handRot: -1.2 }), L: armW('him', 230, 1240, 180, 1180) } }),
    onTable: (c) => { drawCup(c, 470, 1268, 0.82, { t, steamA: 0.5, seed: 1 }); drawCup(c, 640, 1268, 0.82, { t, steamA: 0, full: 0, seed: 2, col: '#ecd5c6', shade: '#c7a796' }); },
  });
  layer(ctx, cam, 0.85, (c) => beam(c, [[120, 360], [560, 360], [900, 1500], [300, 1500]], '#eef3ff', 0.14));
  grade(ctx, '#9fb3d6', 0.25, 'soft-light');
}
// 6-8. Celular: escribe y borra, ve historias, videollamada incómoda.
const roomBlurImg = () => cached('roomBlur', W, H, (g) => drawRoomBack(g, 1.3, { x: 540, y: 960, z: 1.2, r: 0 }), 22);
const phBok = () => CACHE.phBok || (CACHE.phBok = mkBokeh(88, 18, [0, 0, 1080, 1300], ['#ffc978', '#ffb08a', '#9fd0d6'], 40, 110, 0.35, 20));
function phoneHands(ctx, t, px, py, ang, w, h) {
  // antebrazos desde abajo y manos que sujetan el teléfono
  ctx.save(); ctx.translate(px, py); ctx.rotate(ang);
  for (const d of [-1, 1]) {
    ctx.strokeStyle = HIM.topS; ctx.lineWidth = 150; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(d * (w / 2 + 120), h / 2 + 520); ctx.lineTo(d * (w / 2 + 40), h / 2 + 40); ctx.stroke();
    ctx.strokeStyle = HIM.top; ctx.lineWidth = 128; ctx.beginPath(); ctx.moveTo(d * (w / 2 + 116), h / 2 + 520); ctx.lineTo(d * (w / 2 + 36), h / 2 + 50); ctx.stroke();
    ctx.fillStyle = HIM.skin; rrect(ctx, d < 0 ? -w / 2 - 70 : w / 2 - 22, h / 2 - 210, 92, 250, 44); ctx.fill();
    ctx.fillStyle = HIM.skinL; rrect(ctx, d < 0 ? -w / 2 - 60 : w / 2 - 14, h / 2 - 200, 40, 220, 20); ctx.fill();
  }
  ctx.restore();
}
function phoneThumb(ctx, x, y, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(-0.6);
  ctx.fillStyle = HIM.skinS; rrect(ctx, -34, -20, 68, 230, 34); ctx.fill(); ctx.fillStyle = HIM.skin; rrect(ctx, -30, -18, 60, 220, 30); ctx.fill();
  ctx.fillStyle = 'rgba(255,240,230,0.5)'; rrect(ctx, -16, -10, 32, 26, 10); ctx.fill();
  ctx.restore();
}
function shotPhone(ctx, t) {
  const sh = shotOf('phone'); const lt = t - sh.a;
  const tS = lineT('l07').start - sh.a - 0.1, tC = lineT('l08').start - sh.a - 0.1;
  // fondo: cuarto desenfocado
  const camBg = { x: 540 + Math.sin(lt * 0.3) * 30, y: 960, z: 1.25, r: 0 };
  ctx.drawImage(roomBlurImg(), 0, 0);
  bokeh(ctx, t, phBok());
  const pw = 640, ph = 1320;
  const enter = E.outQuint(seg(lt, -0.3, 0.45));
  const px = 540 + Math.sin(lt * 0.7) * 8, py = 1040 + (1 - enter) * 700 + Math.sin(lt * 1.1) * 6;
  const ang = keys(lt, [[0, -0.06], [tS, 0.025], [tC, -0.02], [7.7, 0.03]]) + Math.sin(lt * 0.9) * 0.006;
  const zz = keys(lt, [[0, 0.98], [tS, 1.04], [tC, 1.0], [tC + 1.2, 1.06], [7.7, 1.18]]);
  ctx.save(); ctx.translate(px, py); ctx.scale(zz, zz); ctx.translate(-px, -py);
  // ¿qué pantalla?
  const sw1 = E.inOut(seg(lt, tS - 0.05, tS + 0.4)), sw2 = E.inOut(seg(lt, tC - 0.05, tC + 0.45));
  const typing = (x) => { // escribió, borró, volvió a escribir
    const a = wordT('l06', 'escribía') - sh.a, b = wordT('l06', 'borraba') - sh.a, c2 = wordT('l06', 'volvía') - sh.a;
    if (x < a) return 0; if (x < b) return 4.4 * seg(x, a, b - 0.05); if (x < c2) return 4.4 * (1 - E.in(seg(x, b, c2 - 0.1))); return 2.7 * seg(x, c2, c2 + 0.9);
  };
  const herTyping = (lt > 0.4 && lt < 1.1) || (lt > 1.75 && lt < 2.2) ? 1 : 0;
  drawPhone(ctx, px, py, pw, ph, ang, (g, w, h) => {
    if (sw1 < 1) { g.save(); g.translate(-sw1 * w * 0.35, 0); chatScreen(g, w, h, lt, { blocks: typing(lt), typingA: herTyping * (1 - sw1), online: lt < 1.9, key: Math.floor(lt * 9) % 28 }); g.fillStyle = `rgba(0,0,0,${sw1 * 0.4})`; g.fillRect(0, 0, w, h); g.restore(); }
    if (sw1 > 0 && sw2 < 1) { g.save(); g.translate((1 - sw1) * w, 0); g.translate(w / 2, h / 2); const sc = 1 - sw2 * 0.12; g.scale(sc, sc); g.translate(-w / 2, -h / 2 - sw2 * h * 0.9); storyScreen(g, w, h, lt, { seg: 0, prog: seg(lt, tS, tC + 0.3) }); g.restore(); }
    if (sw2 > 0) { g.save(); g.translate(0, (1 - sw2) * h); const tl = lt - tC; callScreen(g, w, h, lt, { talk: tl < 1.15 ? 1 : 0, herSmile: tl < 1.2 ? 0.75 : lerp(0.75, 0.1, seg(tl, 1.2, 1.8)), herLook: tl < 1.4 ? 0 : -0.9, herTr: tl < 1.4 ? -0.05 : -0.3, raise: tl < 1.1 ? 0.6 * Math.abs(Math.sin(tl * 3)) : 0, himLook: tl < 1.3 ? 0 : 0.2, himLookY: tl < 1.3 ? 0 : 0.8, himSmile: tl < 1.2 ? 0.35 : -0.1, himSad: tl < 1.2 ? 0.2 : 0.8 }); g.restore(); }
  }, {});
  // pulgares: escriben / dudan sobre la respuesta
  const thumbY = keys(lt, [[tS + 0.4, 1700], [tS + 1.0, 1640, E.out], [tS + 1.6, 1720, E.inOut], [tS + 2.0, 1900]]);
  const thA = lt < tS ? 1 : lt < tC ? 1 - seg(lt, tS + 1.7, tS + 2.1) : 0;
  phoneHands(ctx, t, px, py, ang, pw, ph);
  if (lt < tS) phoneThumb(ctx, px + 90 + Math.sin(lt * 18) * 40 * (typing(lt) > 0 ? 1 : 0), py + 380 + Math.abs(Math.sin(lt * 18)) * 14, thA);
  else phoneThumb(ctx, px + 70, thumbY - (1040 - py) - 40, thA);
  ctx.restore();
  // luz azul de pantalla y viñeta
  glow(ctx, 540, 900, 900, '#9fbfff', 0.12);
  vignette(ctx, 0.45, '#0b1020');
  grade(ctx, '#3f5aa0', 0.22, 'soft-light');
}
// 9. Él finge que siguen siendo amigos; ella le pide que lo suelte: era algo casual.
function shotPretend(ctx, t) {
  const sh = shotOf('pretend'); const lt = t - sh.a; const v = CAFE_V.rain;
  const tPero = wordT('l09', 'Pero') - sh.a, tSol = wordT('l09', 'soltara') - sh.a, tCas = wordT('l09', 'casual') - sh.a;
  const cam = keys(lt, [[0, { x: 540, y: 990, z: 1.18, r: 0 }], [tPero, { x: 560, y: 975, z: 1.24, r: 0.006 }, E.sine], [tCas + 0.6, { x: 360, y: 880, z: 1.78, r: -0.01 }, E.inOut]]);
  const pat = E.inOut(seg(lt, tPero + 0.2, tSol - 0.1)) * (1 - E.inOut(seg(lt, tSol + 0.5, tCas)));
  const pull = E.inOut(seg(lt, tSol + 0.35, tCas + 0.2));
  const herHand = { x: lerp(650, 520, pat), y: lerp(1238, 1226, pat) };
  const talkHim = lt > 0.1 && lt < tPero - 0.4 ? 1 : 0, talkHer = lt > tPero && lt < tCas + 0.5 ? 1 : 0;
  cafeScene(ctx, t, v, cam, {
    him: poseHim({ t, tr: 0.45, lookX: 0.9, lookY: pull * 0.6, mouth: { c: lerp(0.55, -0.2, pull), asym: 0.6 * (1 - pull), o: talkHim * (0.2 + 0.3 * Math.abs(Math.sin(lt * 11))) }, sad: 0.55 + pull * 0.35, blink: autoBlink(lt, 1), wet: pull * 0.8,
      arms: { R: armW('him', lerp(495, 410, pull), lerp(1236, 1238, pull), lerp(395, 372, pull), 1190, {}), L: armW('him', 240, 1240, 180, 1180) } }),
    her: poseHer({ t, tr: -0.45, lookX: -0.9, tilt: 0.06, mouth: { c: 0.65, o: talkHer * (0.2 + 0.3 * Math.abs(Math.sin(lt * 12))) }, blink: autoBlink(lt, 2), raise: talkHer * 0.3,
      arms: { L: armW('her', herHand.x, herHand.y, 720, 1195), R: armW('her', 860, 1240, 905, 1180) } }),
    onTable: (c) => { drawCup(c, 400, 1268, 0.82, { t, steamA: 0.35 * (1 - seg(lt, 0, 5)), seed: 1 }); drawCup(c, 710, 1268, 0.82, { t, steamA: 0.3, seed: 2, col: '#ecd5c6', shade: '#c7a796' }); },
  });
  grade(ctx, '#5d7099', 0.22, 'soft-light');
}
// 10. El live: comentarios y corazones; todos le dicen lo mismo.
function shotLive(ctx, t) {
  const sh = shotOf('live'); const lt = t - sh.a; const tDate = wordT('l10', 'date') - sh.a;
  ctx.drawImage(roomBlurImg(), 0, 0);
  bokeh(ctx, t, phBok());
  const z = keys(lt, [[0, 1.02], [4.6, 1.16, E.sine]]), r = keys(lt, [[0, -0.07], [4.6, 0.035, E.sine]]);
  const px = 540, py = 1000;
  ctx.save(); ctx.translate(px, py); ctx.scale(z, z); ctx.translate(-px, -py);
  // soporte del teléfono
  ctx.fillStyle = '#2a2f3e'; ctx.fillRect(px - 14, py + 640, 28, 400); ctx.beginPath(); ctx.ellipse(px, py + 1040, 160, 30, 0, 0, 7); ctx.fill();
  const comments = seg(lt, 0.9, 4.3) * 9;
  drawPhone(ctx, px, py, 600, 1240, r, (g, w, h) => liveScreen(g, w, h, lt, { comments, heartRate: 1 + seg(lt, 1, 3), lookY: lt < tDate ? 0.5 : -0.1, smile: lt < tDate ? 0.05 : 0.3, sad: lt < tDate ? 0.6 : 0.4, talk: lt < 0.8 ? 1 : 0 }));
  ctx.restore();
  // brillo rojo del "en vivo"
  glow(ctx, 260, 330, 380, '#ff3b5c', 0.08 + 0.05 * Math.sin(lt * 5));
  vignette(ctx, 0.5, '#0b1020');
  grade(ctx, '#46508f', 0.2, 'soft-light');
}
// 11. Lo entiende: cierra los ojos, por fin respira. Vaho en el vidrio, gotas de lluvia en su rostro.
function shotRealize(ctx, t) {
  const sh = shotOf('realize'); const lt = t - sh.a;
  const tEnt = wordT('l11', 'entendió') - sh.a, tVer = wordT('l11', 'verdad') - sh.a;
  const cam = keys(lt, [[0, { x: 560, y: 830, z: 2.0, r: 0.02 }], [4.8, { x: 530, y: 820, z: 2.45, r: -0.01 }, E.sine]]);
  drawRoomBack(ctx, t, cam, { lightsA: 0.9, lampOn: 0.4 });
  const close = E.inOut(seg(lt, tEnt, tEnt + 0.45)) * (1 - E.inOut(seg(lt, tEnt + 1.6, tEnt + 2.1)));
  const exhale = seg(lt, tEnt + 0.4, tEnt + 1.6);
  layer(ctx, cam, 1, (c) => {
    drawPerson(c, HIM, { x: 640, y: 1720, s: 2.05, t, L: -1, rim: '#a9c4f2', tr: -0.32, lookX: -0.7, lookY: 0.15, closed: close, sad: 0.75, wet: seg(lt, tEnt + 2, tEnt + 2.4) * 0.9, mouth: { c: lt > tVer - 0.3 ? lerp(-0.1, 0.35, seg(lt, tVer - 0.3, tVer + 0.4)) : -0.1, asym: lt > tVer - 0.3 ? 0.5 : 0, o: exhale > 0 && exhale < 1 ? 0.25 * Math.sin(exhale * Math.PI) : 0 }, breath: 1 + Math.sin(exhale * Math.PI) * 2.5, blink: close > 0.05 ? 0 : autoBlink(lt, 1), arms: {} });
    // vaho en el vidrio frente a su boca
    const fog = Math.sin(clamp(exhale) * Math.PI) * 0.9 + seg(lt, tEnt + 1.6, tEnt + 3.4) * 0 ;
    if (exhale > 0) { const fa = (1 - seg(lt, tEnt + 1.6, tEnt + 3.6)) * clamp(exhale * 3); c.save(); c.globalAlpha = fa * 0.55; const g = c.createRadialGradient(470, 900, 0, 470, 900, 110); g.addColorStop(0, 'rgba(230,238,250,0.9)'); g.addColorStop(1, 'rgba(230,238,250,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(470, 900, 110, 80, 0, 0, 7); c.fill(); c.restore(); }
  });
  // luz de la ventana mojada: reflejos de gotas que resbalan sobre él
  ctx.save(); ctx.globalCompositeOperation = 'screen'; const r = rng(91);
  for (let i = 0; i < 26; i++) { const x = 150 + r() * 760, sp = 30 + r() * 70, y = ((r() * 1500 + lt * sp) % 1500) + 250, rr = 6 + r() * 9; const gg = ctx.createRadialGradient(x, y, 0, x, y, rr * 2.2); gg.addColorStop(0, 'rgba(170,200,255,0.22)'); gg.addColorStop(1, 'rgba(170,200,255,0)'); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(x, y, rr * 2.2, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(170,200,255,0.06)'; ctx.fillRect(x - 2, y - 140, 4, 140); }
  ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(130,160,220,0.28)'); g.addColorStop(0.6, 'rgba(130,160,220,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  vignette(ctx, 0.55, '#0b1020');
  grade(ctx, '#3c548f', 0.3, 'soft-light');
}
// 12. Su café frío junto a la taza vacía de ella. Sale a caminar bajo la lluvia.
function shotCups(ctx, t) {
  const sh = shotOf('cups'); const lt = t - sh.a; const v = CAFE_V.evening;
  const tSal = wordT('l12', 'salió') - sh.a;
  const cam = keys(lt, [[0, { x: 590, y: 1135, z: 2.3, r: 0.03 }], [1.8, { x: 585, y: 1125, z: 2.15, r: 0.01 }, E.sine], [tSal + 0.1, { x: 560, y: 900, z: 1.65, r: -0.01 }, E.inOut], [tSal + 1.4, { x: 600, y: 930, z: 3.6, r: -0.02 }, E.in]]);
  const place = E.inOut(seg(lt, 0.15, 1.1)), away = E.inOut(seg(lt, 1.3, 2.1));
  const cupX = lerp(470, 575, place);
  cafeScene(ctx, t, v, cam, {
    lamp: 1,
    onTable: (c) => {
      drawCup(c, 712, 1268, 0.82, { t, full: 0, col: '#ecd5c6', shade: '#c7a796' });
      drawCup(c, cupX, 1268, 0.82, { t, cold: 1, steamA: 0 });
    },
    front: (c) => {
      // su mano empuja la taza junto a la de ella y se retira
      if (away < 1) { const hx = cupX - 72 - away * 300, hy = 1250 + away * 120; c.save(); c.globalAlpha = 1 - E.in(away);
        c.lineCap = 'round'; c.strokeStyle = HIM.topS; c.lineWidth = 74; c.beginPath(); c.moveTo(hx - 330, hy + 170); c.lineTo(hx - 34, hy + 4); c.stroke();
        c.strokeStyle = HIM.top; c.lineWidth = 62; c.beginPath(); c.moveTo(hx - 330, hy + 162); c.lineTo(hx - 38, hy - 2); c.stroke();
        c.strokeStyle = rgba(HIM.topL, 0.6); c.lineWidth = 12; c.beginPath(); c.moveTo(hx - 300, hy + 130); c.lineTo(hx - 60, hy - 14); c.stroke();
        c.save(); c.translate(hx - 40, hy + 2); c.rotate(-0.5); c.fillStyle = HIM.topS; rrect(c, -14, -34, 28, 68, 12); c.fill(); c.restore();
        drawHand(c, HIM, hx - 6, hy - 4, -0.5, 'hold', 1); c.restore(); }
    },
  });
  // él, pequeño, cruzando la calle bajo la lluvia (visto por la ventana)
  layer(ctx, cam, 0.35, (c) => { const k = seg(lt, tSal - 0.3, tSal + 2.2); if (k > 0) { const x = lerp(560, 760, k); c.save(); c.globalAlpha = 0.85; drawPerson(c, HIM, { x, y: 1135 + Math.abs(Math.sin(lt * 6)) * 3, s: 0.2, t, tr: 0.5, L: -1, mouth: {}, arms: {} }); c.restore(); } });
  grade(ctx, '#34508f', 0.25, 'soft-light');
}
// 13-14. La calle: camina bajo la lluvia suave, con una sonrisa triste; mira al cielo.
function walkLegs(c, P, ph, s, col = HIM.pants, shoe = '#e9e4da', amp = 0.42) {
  for (const k of [-1, 1]) {
    const a = Math.sin(ph + (k > 0 ? 0 : Math.PI)) * amp; const kn = Math.max(0, -Math.cos(ph + (k > 0 ? 0 : Math.PI))) * amp * 1.2;
    c.save(); c.translate(k * 24, 20); c.rotate(a);
    const cc = k > 0 ? col : mix(col, '#000000', 0.2);
    c.strokeStyle = cc; c.lineWidth = 60; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 200); c.stroke();
    c.translate(0, 200); c.rotate(kn); c.lineWidth = 52; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 205); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.10)'; c.lineWidth = 8; c.beginPath(); c.moveTo(-14, -190); c.lineTo(-12, -10); c.stroke();
    c.fillStyle = k > 0 ? shoe : mix(shoe, '#000000', 0.2); rrect(c, -30, 196, 86, 40, 18); c.fill(); c.fillStyle = mix(shoe, '#000000', 0.3); c.fillRect(-30, 226, 86, 10);
    c.restore();
  }
}
function shotStreet(ctx, t) {
  const sh = shotOf('street'); const lt = t - sh.a;
  const tSom = lineT('l14').start - sh.a, tSal = wordT('l14', 'salvó') - sh.a, tDos = wordT('l13', 'dos') - sh.a;
  const travel = lt * 150 + 200;
  const up = E.inOut(seg(lt, tSom - 0.2, tSom + 3.2));
  const cam = { x: 540 + travel, y: lerp(1090, 640, up), z: lerp(1.28, 1.0, up), r: Math.sin(lt * 0.5) * 0.008 };
  // cielo y ciudad lejana
  layer(ctx, cam, 0.12, (c) => {
    c.drawImage(cached('stFar', 3000, 1500, streetFar, 1.5), -400, -40);
    // las nubes se abren: claridad cálida tras las nubes
    const open = seg(lt, tSom + 1.2, tSal + 0.4);
    if (open > 0) { glow(c, 540 + travel * 0.12 + 80, 260, 520, '#ffe2b0', 0.5 * open); beam(c, [[540 + travel * 0.12 - 40, 200], [540 + travel * 0.12 + 160, 200], [540 + travel * 0.12 + 420, 1300], [540 + travel * 0.12 - 300, 1300]], '#ffe7c0', 0.18 * open); }
  });
  layer(ctx, cam, 0.45, (c) => { c.drawImage(cached('stMid', 3600, 1400, streetMid, 1.2), -300, 40); rain(c, t, { x0: -300 + travel * 0.45, y0: -200, w: 1600, h: 1700, n: 110, speed: 1100, len: 40, alpha: 0.25, seed: 31, width: 1.2 }); });
  // acera mojada con reflejos
  layer(ctx, cam, 1, (c) => {
    const x0 = travel - 1400;
    const gg = c.createLinearGradient(0, 1360, 0, 2300); gg.addColorStop(0, '#3a4562'); gg.addColorStop(1, '#1e2538'); c.fillStyle = gg; c.fillRect(x0, 1360, 4000, 1000);
    c.fillStyle = '#4f5b78'; c.fillRect(x0, 1350, 4000, 18);
    c.strokeStyle = 'rgba(20,26,40,0.5)'; c.lineWidth = 3; for (let x = Math.floor(x0 / 220) * 220; x < x0 + 4000; x += 220) { c.beginPath(); c.moveTo(x, 1368); c.lineTo(x - 160, 2300); c.stroke(); }
    // reflejos de faroles y vitrinas
    for (let x = Math.floor(x0 / 520) * 520 + 260; x < x0 + 4000; x += 520) { c.save(); c.globalCompositeOperation = 'screen'; const rg = c.createLinearGradient(0, 1370, 0, 2000); rg.addColorStop(0, 'rgba(255,200,120,0.42)'); rg.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = rg; c.fillRect(x - 26 + Math.sin(t * 3 + x) * 3, 1370, 52, 640); c.restore(); }
    // charcos
    const pr = rng(5); for (let i = 0; i < 18; i++) { const px = x0 + pr() * 4000, py = 1460 + pr() * 400, rw = 90 + pr() * 160; c.fillStyle = 'rgba(120,140,180,0.22)'; c.beginPath(); c.ellipse(px, py, rw, rw * 0.16, 0, 0, 7); c.fill(); }
    splashes(c, t, { x0: travel - 600, y0: 1380, w: 2200, h: 520, n: 60, seed: 8 });
  });
  // faroles
  layer(ctx, cam, 0.8, (c) => {
    for (let x = Math.floor((travel * 0.8 - 800) / 620) * 620; x < travel * 0.8 + 1600; x += 620) {
      c.fillStyle = '#1e2536'; c.fillRect(x - 9, 480, 18, 900); c.beginPath(); c.moveTo(x - 30, 480); c.lineTo(x + 30, 480); c.lineTo(x + 18, 440); c.lineTo(x - 18, 440); c.fill();
      beam(c, [[x - 22, 490], [x + 22, 490], [x + 190, 1380], [x - 190, 1380]], '#ffd590', 0.14);
      glow(c, x, 490, 200, '#ffcf80', 0.65);
      rain(c, t, { x0: x - 170, y0: 500, w: 340, h: 860, n: 26, speed: 1200, len: 30, alpha: 0.6, col: '#ffe9c2', width: 1.4, seed: 40 + (x % 7) });
    }
  });
  // él caminando (la cámara lo acompaña)
  layer(ctx, cam, 1, (c) => {
    const ph = lt * 6.2; const bob = Math.abs(Math.sin(ph)) * 9;
    const hx = cam.x - 20, hy = 1310 - bob;
    const lookUp = E.inOut(seg(lt, tSom + 0.6, tSom + 2.0));
    const smile = lt > tDos - 0.5 ? lerp(0, 0.45, seg(lt, tDos - 0.5, tDos + 0.3)) : 0;
    const pose = { x: hx, y: hy, s: 1.3, t, L: -1, rim: '#ffd59a', tr: 0.34 - lookUp * 0.1, tilt: -lookUp * 0.18 + Math.sin(ph) * 0.012, lean: Math.sin(ph) * 0.015, lookY: lerp(0.35, -1, lookUp), lookX: 0.3, sad: 0.6 - lookUp * 0.2, closed: lt > tSal - 0.1 && lt < tSal + 0.7 ? E.inOut(seg(lt, tSal - 0.1, tSal + 0.2)) : 0, mouth: { c: smile + lookUp * 0.15, asym: 0.4 }, wet: 0.5, blink: autoBlink(lt, 3), wind: Math.sin(lt * 1.3) * 0.3, arms: { L: { x: -78, y: 12, ex: -112, ey: -100, front: true, hand: 'pocket' }, R: { x: 78, y: 12, ex: 112, ey: -100, front: true, hand: 'pocket' } } };
    // reflejo en el suelo mojado
    const feet = hy + 460 * 1.3; c.save(); c.translate(0, feet); c.scale(1, -0.6); c.translate(0, -feet); c.globalAlpha = 0.16; walkLegsAt(c, hx, hy, ph); drawPerson(c, HIM, pose); c.restore();
    walkLegsAt(c, hx, hy, ph);
    drawPerson(c, HIM, pose);
    // gotas sobre su pelo
    c.save(); c.globalAlpha = 0.35; const rr = rng(3); for (let i = 0; i < 5; i++) { c.fillStyle = 'rgba(230,240,255,0.8)'; c.beginPath(); c.arc(hx - 50 + rr() * 100, hy - 555 + rr() * 40, 1.6, 0, 7); c.fill(); } c.restore();
  });
  // lluvia y bokeh en primer plano
  rain(ctx, t, { n: 90, speed: 1700, len: 90, alpha: 0.3, width: 2, seed: 21 });
  bokeh(ctx, t, CACHE.stBok || (CACHE.stBok = mkBokeh(66, 10, [0, 1450, 1080, 470], ['#ffcf80', '#ff9f80', '#a9c6ff'], 60, 140, 0.25, 30)));
  vignette(ctx, 0.45, '#0b1020');
  grade(ctx, '#41598f', 0.22, 'soft-light');
  glow(ctx, 540, 200, 700, '#ffd9a0', 0.12 * up);
}
function walkLegsAt(c, hx, hy, ph) { c.save(); c.translate(hx, hy); c.scale(1.3, 1.3); walkLegs(c, HIM, ph, 1, '#4b5b7e'); c.restore(); }
// 15. Cierre: la ventana de la cafetería desde fuera; las dos tazas. Invitación al LIVE.
function shotCTA(ctx, t) {
  const sh = shotOf('cta'); const lt = t - sh.a; const v = CAFE_V.evening;
  // interior visto a través de la vitrina
  const cam = keys(lt, [[0, { x: 600, y: 1010, z: 1.38, r: 0 }], [6, { x: 610, y: 1020, z: 1.5, r: 0 }, E.sine]]);
  ctx.save(); ctx.beginPath(); ctx.rect(SF.x, SF.y, SF.w, SF.h); ctx.clip();
  cafeScene(ctx, t, v, cam, { fg: 0, onTable: (c) => { drawCup(c, 575, 1268, 0.82, { t, cold: 1 }); drawCup(c, 712, 1268, 0.82, { t, full: 0, col: '#ecd5c6', shade: '#c7a796' }); } });
  // vidrio: reflejos de la calle y gotas
  ctx.globalCompositeOperation = 'screen';
  bokeh(ctx, t, CACHE.ctaBok || (CACHE.ctaBok = mkBokeh(77, 12, [SF.x, SF.y, SF.w, SF.h], ['#ffcf80', '#9fbfff', '#ff9f80'], 40, 110, 0.16, 30)));
  const rg = ctx.createLinearGradient(SF.x, SF.y, SF.x + SF.w, SF.y + SF.h); rg.addColorStop(0, 'rgba(160,190,240,0.16)'); rg.addColorStop(0.45, 'rgba(160,190,240,0)'); rg.addColorStop(0.62, 'rgba(160,190,240,0.10)'); rg.addColorStop(0.7, 'rgba(160,190,240,0)'); ctx.fillStyle = rg; ctx.fillRect(SF.x, SF.y, SF.w, SF.h);
  ctx.globalCompositeOperation = 'source-over';
  glassDrops(ctx, t, [SF.x, SF.y, SF.w, SF.h], 55, 110, '#c8d6ee');
  ctx.restore();
  drawStorefront(ctx, t);
  rain(ctx, t, { n: 90, speed: 1800, len: 90, alpha: 0.28, width: 1.8, seed: 61 });
  splashes(ctx, t, { x0: 0, y0: SF.y + SF.h + 46, w: W, h: 20, n: 30, seed: 14, alpha: 0.6 });
  // zona oscura para el texto y para la flecha
  const dg = ctx.createLinearGradient(0, 480, 0, 1000); dg.addColorStop(0, 'rgba(10,14,28,0.55)'); dg.addColorStop(1, 'rgba(10,14,28,0)'); ctx.fillStyle = dg; ctx.fillRect(0, 480, W, 520);
  const bg2 = ctx.createLinearGradient(0, 1500, 0, 1920); bg2.addColorStop(0, 'rgba(10,14,28,0)'); bg2.addColorStop(1, 'rgba(10,14,28,0.55)'); ctx.fillStyle = bg2; ctx.fillRect(0, 1500, W, 420);
  vignette(ctx, 0.4, '#0b1020');
  grade(ctx, '#34508f', 0.18, 'soft-light');
}

// ---------------- Transiciones ----------------
function compose(type, A, B, k, tr, t) {
  const g = CTX;
  switch (type) {
    case 'bloom': { // el recuerdo se abre desde la taza, con un destello cálido
      g.drawImage(A, 0, 0);
      const r = E.inOut(k) * 2300; g.save(); g.beginPath(); g.arc(tr.c[0], tr.c[1], r, 0, 7); g.clip(); g.drawImage(B, 0, 0); g.restore();
      g.save(); g.globalCompositeOperation = 'screen'; g.lineWidth = 120; const gl = g.createRadialGradient(tr.c[0], tr.c[1], Math.max(0, r - 160), tr.c[0], tr.c[1], r + 60); gl.addColorStop(0, 'rgba(255,220,160,0)'); gl.addColorStop(0.7, `rgba(255,220,160,${0.7 * Math.sin(k * Math.PI)})`); gl.addColorStop(1, 'rgba(255,220,160,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H); g.restore();
      break; }
    case 'rainWipe': { // barrido diagonal con vetas de lluvia
      g.drawImage(A, 0, 0); const p = E.inOut(k); const off = lerp(-900, 2700, p);
      g.save(); g.beginPath(); g.moveTo(-400, off - 900); g.lineTo(1500, off - 900 - 500); g.lineTo(1500, -2000); g.lineTo(-400, -2000); g.closePath();
      g.restore();
      g.save(); g.beginPath(); g.moveTo(-200, off); g.lineTo(1300, off - 600); g.lineTo(1300, -1000); g.lineTo(-200, -1000); g.closePath(); g.clip(); g.drawImage(B, 0, 0); g.restore();
      g.save(); g.globalCompositeOperation = 'screen'; g.strokeStyle = 'rgba(220,232,250,0.55)'; g.lineWidth = 2; const r = rng(4);
      for (let i = 0; i < 90; i++) { const x = r() * 1500 - 200; const y = off - (x + 200) * 0.4 + (r() - 0.5) * 160; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 12, y - 70); g.stroke(); }
      const bg = g.createLinearGradient(0, off - 80, 0, off + 80); g.restore();
      break; }
    case 'whip': { // paneo rápido con desenfoque de movimiento
      const p = E.inOutQuint(k); const dx = p * W;
      g.fillStyle = '#20283a'; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 6; i++) { const o = (i - 2.5) * 40 * Math.sin(k * Math.PI); g.globalAlpha = 1 / (i + 1) + 0.1; g.drawImage(A, -dx + o, 0); g.drawImage(B, W - dx + o, 0); }
      g.globalAlpha = 1; break; }
    case 'focus': { // se desenfoca la escena y entra el teléfono
      const p = E.inOut(k);
      g.save(); g.filter = `blur(${Math.round(p * 18)}px)`; g.translate(W / 2, H / 2); g.scale(1 + p * 0.08, 1 + p * 0.08); g.translate(-W / 2, -H / 2); g.drawImage(A, 0, 0); g.restore();
      g.save(); g.globalAlpha = E.smooth(seg(k, 0.25, 1)); g.filter = `blur(${Math.round((1 - p) * 14)}px)`; g.drawImage(B, 0, 0); g.restore();
      break; }
    case 'tile': { // la ventanita de la videollamada crece y se vuelve la escena
      g.drawImage(A, 0, 0); const p = E.inOutQuint(k);
      const x = lerp(tr.r[0], 0, p), y = lerp(tr.r[1], 0, p), w = lerp(tr.r[2], W, p), h = lerp(tr.r[3], H, p);
      g.save(); rrect(g, x, y, w, h, lerp(24, 0, p)); g.clip(); g.drawImage(B, x, y, w, h); g.restore();
      g.save(); g.strokeStyle = `rgba(255,255,255,${0.6 * (1 - p)})`; g.lineWidth = 4; rrect(g, x, y, w, h, lerp(24, 0, p)); g.stroke(); g.restore();
      break; }
    case 'flicker': { // la lámpara parpadea y la luz del teléfono toma la escena
      const f = k < 0.5 ? A : B; const dip = 1 - 0.55 * Math.max(Math.sin(k * Math.PI), (k > 0.2 && k < 0.3) || (k > 0.62 && k < 0.7) ? 0.8 : 0);
      g.drawImage(f, 0, 0); g.fillStyle = `rgba(12,14,30,${1 - dip})`; g.fillRect(0, 0, W, H);
      break; }
    case 'hearts': { // los corazones del live llenan la pantalla y revelan el siguiente plano
      g.drawImage(A, 0, 0); const p = E.in(k); const r = rng(9);
      g.save(); g.beginPath();
      for (let i = 0; i < 26; i++) { const x = r() * W, y = H - r() * H * 1.2 - p * 500, s = (0.2 + r() * 0.8) * p * 26 + p * p * 30; heartPathAdd(g, x, y, s); }
      g.clip(); g.drawImage(B, 0, 0); g.restore();
      break; }
    case 'iris': { // el ojo que se cierra se convierte en las tazas
      g.drawImage(B, 0, 0); const r = lerp(1500, 0, E.inOut(k));
      g.save(); g.beginPath(); g.arc(tr.c[0], tr.c[1], Math.max(0.1, r), 0, 7); g.clip(); g.drawImage(A, 0, 0); g.restore();
      g.save(); g.strokeStyle = `rgba(255,230,180,${0.5 * Math.sin(k * Math.PI)})`; g.lineWidth = 6; g.beginPath(); g.arc(tr.c[0], tr.c[1], Math.max(0.1, r), 0, 7); g.stroke(); g.restore();
      break; }
    case 'glass': { // atravesar el vidrio mojado hacia la calle
      const p = E.inOut(k);
      g.save(); g.filter = `blur(${Math.round(Math.sin(k * Math.PI) * 16)}px)`; g.globalAlpha = 1; g.drawImage(A, 0, 0); g.globalAlpha = p; g.drawImage(B, 0, 0); g.restore();
      g.save(); g.globalAlpha = Math.sin(k * Math.PI); glassDrops(g, t, [0, 0, W, H], 99, 140, '#cbd7ee'); g.restore();
      break; }
    case 'leak': { // destello cálido de farol que barre la imagen
      const p = E.inOut(k); g.drawImage(A, 0, 0); g.save(); g.globalAlpha = E.smooth(seg(k, 0.35, 0.75)); g.drawImage(B, 0, 0); g.restore();
      const x = lerp(-500, W + 500, p); g.save(); g.globalCompositeOperation = 'screen';
      const lg = g.createLinearGradient(x - 600, 0, x + 600, 0); lg.addColorStop(0, 'rgba(255,190,110,0)'); lg.addColorStop(0.5, `rgba(255,205,140,${0.85 * Math.sin(k * Math.PI)})`); lg.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = lg; g.fillRect(0, 0, W, H); g.restore();
      break; }
    default: g.drawImage(k < 0.5 ? A : B, 0, 0);
  }
}
function heartPathAdd(g, x, y, s) { g.moveTo(x, y + 14 * s); g.bezierCurveTo(x - 26 * s, y - 4 * s, x - 14 * s, y - 24 * s, x, y - 10 * s); g.bezierCurveTo(x + 14 * s, y - 24 * s, x + 26 * s, y - 4 * s, x, y + 14 * s); }

function drawShotTo(canvas, shot, t, extra) {
  const g = canvas.getContext('2d'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none';
  g.fillStyle = '#1a2030'; g.fillRect(0, 0, W, H); shot.draw(g, t, extra); g.restore();
}
function shotAt(t) { for (const s of SHOTS) if (t >= s.a && t < s.b) return s; return SHOTS[SHOTS.length - 1]; }

window.setup = (tm) => { TM = tm; buildChunks(tm.lines); defineShots(); window.TOTAL = TOTAL; return TOTAL; };
window.renderFrame = (t) => {
  const g = CTX; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none';
  let done = false;
  for (const tr of TRANS) {
    if (tr.type === 'window') continue;
    const a0 = tr.at - tr.d / 2, a1 = tr.at + tr.d / 2;
    if (t >= a0 && t < a1) {
      const i = SHOTS.findIndex((s) => Math.abs(s.a - tr.at) < 1e-6); const A = SHOTS[i - 1], B = SHOTS[i];
      if (tr.type === 'tile') tr.r = [540 + (640 / 2 - 250) * 1.18 * 1, 0, 0, 0]; // se recalcula abajo
      if (tr.type === 'tile') { const z = 1.18, px = 540, py = 1040; const sx = px - 320 + (640 - 250), sy = py - 660 + 110; tr.r = [px + (sx - px) * z, py + (sy - py) * z, 210 * z, 300 * z]; }
      drawShotTo(BUF[0], A, t); drawShotTo(BUF[1], B, t);
      compose(tr.type, BUF[0], BUF[1], seg(t, a0, a1), tr, t);
      done = true; break;
    }
  }
  if (!done) {
    const s = shotAt(t);
    if (s.id === 'building' && t - s.a < 1.6) { drawShotTo(BUF[2], shotOf('shoulder'), t); s.draw(g, t, BUF[2]); }
    else { g.fillStyle = '#1a2030'; g.fillRect(0, 0, W, H); s.draw(g, t); }
  }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none'; g.globalCompositeOperation = 'source-over';
  grain(g, t, 0.06);
  drawPlayer(g, t, TOTAL, 1);
  const cta = shotOf('cta');
  if (t >= cta.a) drawCTA(g, t - cta.a, t); else drawCaptions(g, t);
};
