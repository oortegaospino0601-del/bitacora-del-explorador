import React from 'react';
import {noise, rnd, rgba} from './kit';

// ---------- diseño de personajes (todos inventados) ----------
export type Look = {
  id: string;
  skin: string;
  skinSh: string;
  hair: string;
  hairHi: string;
  top: string;
  topSh: string;
  inner: string;
  innerSh: string;
  hairStyle: 'curly' | 'carmen' | 'bun' | 'long' | 'kidcurly';
  glasses?: boolean;
  beard?: boolean;
  earring?: string;
  lip?: string;
  headScale?: number;
  bodyScale?: number;
  outfit: 'jacket' | 'cardigan' | 'sweater' | 'coat' | 'kidhoodie';
};

// Él: rizos oscuros, barba corta, chaqueta mostaza sobre sudadera crema.
export const EL: Look = {
  id: 'el', skin: '#b67c58', skinSh: '#8f5a3d', hair: '#1d1512', hairHi: '#3a2a22',
  top: '#d39a3a', topSh: '#a8722a', inner: '#efe3cc', innerSh: '#cdbfa6',
  hairStyle: 'curly', beard: true, outfit: 'jacket', lip: '#8a4a3a',
};
// Él de niño: misma cara y pelo, sudadera mostaza (eco de la chaqueta).
export const NINO: Look = {
  ...EL, id: 'nino', beard: false, hairStyle: 'kidcurly', headScale: 1.22, bodyScale: 0.62,
  top: '#d9a43f', topSh: '#ae7a2c', outfit: 'kidhoodie',
};
// Su mamá: moño bajo, suéter terracota.
export const MAMA: Look = {
  id: 'mama', skin: '#a9714f', skinSh: '#80523a', hair: '#2b1d18', hairHi: '#4a352c',
  top: '#b85a3c', topSh: '#8e4029', inner: '#f0d9b8', innerSh: '#d4b994',
  hairStyle: 'bun', outfit: 'sweater', earring: '#e8c36a', lip: '#9a4a3c',
};
// La mamá de su ex: rizos cortos canosos, gafas redondas, cárdigan salvia.
export const CARMEN: Look = {
  id: 'carmen', skin: '#e0b08c', skinSh: '#b98563', hair: '#77707a', hairHi: '#c9c4cc',
  top: '#7f9a78', topSh: '#5f7a5a', inner: '#8c2f3c', innerSh: '#6c2230',
  hairStyle: 'carmen', glasses: true, outfit: 'cardigan', earring: '#f4eee2', lip: '#b0605a',
};
// Ella (la ex): pelo largo ondulado, abrigo coral.
export const ELLA: Look = {
  id: 'ella', skin: '#c98f6a', skinSh: '#a06a4b', hair: '#3a2219', hairHi: '#6b4030',
  top: '#d9534a', topSh: '#a8393a', inner: '#f3e6d0', innerSh: '#d6c4a8',
  hairStyle: 'long', outfit: 'coat', earring: '#f0c75e', lip: '#a8443e',
};

export type Arm = {e: [number, number]; h: [number, number]};
export type Pose = {
  headRot?: number;
  headY?: number;
  turn?: number; // -1..1 rostro girado (desplaza rasgos)
  lookX?: number;
  lookY?: number;
  brow?: number; // -1 triste .. 1 sorprendido
  browL?: number;
  browR?: number;
  smile?: number;
  open?: number;
  eyeClose?: number;
  blink?: boolean;
  armL?: Arm; // brazo a la izquierda de la pantalla
  armR?: Arm;
  itemR?: React.ReactNode; // objeto en la mano derecha (pantalla)
  itemL?: React.ReactNode;
  itemRFront?: boolean;
  sweat?: number;
  blush?: number;
  tear?: number;
  breath?: number;
  view?: 'front' | 'back';
  lean?: number;
};
export type Light = {
  side?: number; // -1 luz desde la izquierda, 1 desde la derecha
  shadow?: number; // intensidad de la sombra del lado contrario
  shadowColor?: string;
  rim?: string;
  rimAmt?: number;
  glow?: string; // luz desde abajo (pantalla)
  glowAmt?: number;
};

const DEF_L: Arm = {e: [-128, 190], h: [-118, 330]};
const DEF_R: Arm = {e: [128, 190], h: [118, 330]};

function blinkAmt(t: number, seed: number) {
  const period = 3.3 + rnd(seed) * 1.4;
  const ph = (t + seed * 1.7) % period;
  const b = ph < 0.17 ? Math.sin((Math.PI * ph) / 0.17) : 0;
  // doble parpadeo ocasional
  const ph2 = (t + seed * 1.7 + 0.32) % (period * 3);
  const b2 = ph2 < 0.15 ? Math.sin((Math.PI * ph2) / 0.15) : 0;
  return Math.max(b, b2);
}

const curlRing = (t: number, rx: number, ry: number, cy: number, a0: number, a1: number, n: number, r: number, seed: number, color: string, wob = 2.2) =>
  Array.from({length: n}).map((_, i) => {
    const a = ((a0 + ((a1 - a0) * i) / (n - 1)) * Math.PI) / 180;
    const jx = noise(t * 0.9 + i * 1.3, seed) * wob;
    const jy = noise(t * 0.8 + i * 2.1, seed + 4) * wob;
    const rr = r * (0.82 + rnd(seed * 9 + i) * 0.36);
    return <circle key={i} cx={Math.cos(a) * rx + jx} cy={cy + Math.sin(a) * ry + jy} r={rr} fill={color} />;
  });

/** Persona con rig: origen en la base del cuello. */
export const Person: React.FC<{look: Look; pose?: Pose; light?: Light; t: number; seed?: number}> = ({look: L, pose = {}, light = {}, t, seed = 1}) => {
  const p = pose;
  const id = `${L.id}${seed}`;
  const hs = L.headScale || 1;
  const bs = L.bodyScale || 1;
  const br = (p.breath ?? 1) * Math.sin((t * Math.PI * 2) / 3.8 + seed);
  const turn = p.turn || 0;
  const fx = turn * 15;
  const back = p.view === 'back';
  const blink = p.blink === false ? 0 : blinkAmt(t, seed);
  const close = Math.min(1, (p.eyeClose || 0) + blink * (1 - (p.eyeClose || 0)));
  const lx = (p.lookX || 0) * 4.5 + fx * 0.25;
  const ly = (p.lookY || 0) * 3.5;
  const side = light.side ?? -1;
  const shadow = light.shadow ?? 0.28;
  const shc = light.shadowColor || '#1a1030';
  const headRot = (p.headRot || 0) + noise(t * 0.4, seed + 7) * 1.4;
  const armL = p.armL || DEF_L;
  const armR = p.armR || DEF_R;
  const shY = 46 - br * 2.2;

  // -------- gradientes por instancia --------
  const defs = (
    <defs>
      <linearGradient id={`sh${id}`} x1={side < 0 ? '0' : '1'} y1="0" x2={side < 0 ? '1' : '0'} y2="0">
        <stop offset="0.45" stopColor={shc} stopOpacity="0" />
        <stop offset="1" stopColor={shc} stopOpacity={shadow} />
      </linearGradient>
      <linearGradient id={`rim${id}`} x1={(light.side ?? -1) > 0 ? '1' : '0'} y1="0" x2={(light.side ?? -1) > 0 ? '0' : '1'} y2="0">
        <stop offset="0" stopColor={light.rim || '#fff'} stopOpacity={light.rimAmt || 0} />
        <stop offset="0.22" stopColor={light.rim || '#fff'} stopOpacity="0" />
      </linearGradient>
      <radialGradient id={`gl${id}`} cx="0.5" cy="1.05" r="0.75">
        <stop offset="0" stopColor={light.glow || '#cfe6ff'} stopOpacity={light.glowAmt || 0} />
        <stop offset="1" stopColor={light.glow || '#cfe6ff'} stopOpacity="0" />
      </radialGradient>
      <clipPath id={`face${id}`}>
        <path d={FACE} />
      </clipPath>
      <clipPath id={`torso${id}`}>
        <path d={torsoPath(L)} />
      </clipPath>
    </defs>
  );

  // -------- brazos --------
  const sL: [number, number] = [-100, shY];
  const sR: [number, number] = [100, shY];
  const sleeve = L.outfit === 'cardigan' ? L.top : L.top;
  const armPath = (s: [number, number], a: Arm) => `M ${s[0]} ${s[1]} L ${a.e[0]} ${a.e[1]} L ${a.h[0]} ${a.h[1]}`;
  const drawArm = (s: [number, number], a: Arm, item: React.ReactNode, key: string) => (
    <g key={key}>
      <path d={armPath(s, a)} stroke={L.topSh} strokeWidth={52} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={armPath(s, a)} stroke={sleeve} strokeWidth={44} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {/* pliegue del codo */}
      <circle cx={a.e[0]} cy={a.e[1]} r={9} fill={L.topSh} opacity={0.35} />
      {item ? <g transform={`translate(${a.h[0]} ${a.h[1]})`}>{item}</g> : null}
      <circle cx={a.h[0]} cy={a.h[1]} r={23} fill={L.skin} />
      <ellipse cx={a.h[0] + (a.h[0] > 0 ? -10 : 10)} cy={a.h[1] - 8} rx={9} ry={13} fill={L.skin} stroke={L.skinSh} strokeWidth={2} transform={`rotate(${a.h[0] > 0 ? 25 : -25} ${a.h[0]} ${a.h[1]})`} />
      <circle cx={a.h[0]} cy={a.h[1]} r={23} fill={`url(#sh${id})`} />
    </g>
  );

  // -------- torso --------
  const torso = (
    <g transform={`translate(0 ${-br * 1.6}) scale(1 ${1 + br * 0.006})`}>
      <path d={torsoPath(L)} fill={L.top} />
      {!back && <Outfit L={L} t={t} seed={seed} />}
      {back && L.outfit === 'jacket' && <path d="M -78 12 C -70 90 70 90 78 12 C 40 30 -40 30 -78 12 Z" fill={L.inner} />}
      {back && L.outfit === 'kidhoodie' && <path d="M -70 10 C -64 80 64 80 70 10 C 36 26 -36 26 -70 10 Z" fill={L.topSh} />}
      <path d={torsoPath(L)} fill={`url(#sh${id})`} />
      <path d={torsoPath(L)} fill={`url(#rim${id})`} />
    </g>
  );

  // -------- cabeza --------
  const eyeY = -4 + ly;
  const eye = (x: number, k: string) => {
    const ry = 10 * (1 - close) + 0.8;
    return (
      <g key={k}>
        <ellipse cx={x + lx} cy={eyeY} rx={7.6} ry={ry} fill="#22140f" />
        {close < 0.6 && <circle cx={x + lx + 2.6} cy={eyeY - 3.2 * (1 - close)} r={2.6} fill="#fff" opacity={0.9} />}
        {close > 0.15 && <path d={`M ${x - 11} ${eyeY - ry + 1} Q ${x} ${eyeY - ry - 4} ${x + 11} ${eyeY - ry + 1}`} stroke={L.skinSh} strokeWidth={3} fill="none" strokeLinecap="round" />}
        {close > 0.85 && <path d={`M ${x - 10} ${eyeY + 1} Q ${x} ${eyeY + 7} ${x + 10} ${eyeY + 1}`} stroke="#22140f" strokeWidth={3.4} fill="none" strokeLinecap="round" />}
      </g>
    );
  };
  const brow = (x: number, extra: number, k: string, dir: number) => {
    const b = (p.brow || 0) + extra;
    const by = -30 - b * 7 + ly * 0.5;
    const inner = by + (b < 0 ? b * 6 : 0); // ceja triste: extremo interior sube
    const x1 = x - 13 * dir;
    const x2 = x + 13 * dir;
    return <path key={k} d={`M ${x1} ${inner} Q ${x} ${by - 5} ${x2} ${by + 2}`} stroke={L.hair} strokeWidth={5.5} strokeLinecap="round" fill="none" />;
  };
  const smile = p.smile || 0;
  const open = p.open || 0;
  const my = 36;
  const mouth = open > 0.05
    ? <path d={`M ${fx - 15} ${my} Q ${fx} ${my - 3 + smile * 6} ${fx + 15} ${my} Q ${fx} ${my + 6 + open * 15 + smile * 6} ${fx - 15} ${my} Z`} fill="#4a1f1c" stroke={L.lip || L.skinSh} strokeWidth={2.4} strokeLinejoin="round" />
    : <path d={`M ${fx - 15} ${my - smile * 2} Q ${fx} ${my + smile * 11} ${fx + 15} ${my - smile * 2}`} stroke={L.lip || '#5a2a22'} strokeWidth={4} fill="none" strokeLinecap="round" />;

  const hairBack = <HairBack L={L} t={t} seed={seed} back={back} />;
  const hairFront = <HairFront L={L} t={t} seed={seed} back={back} fx={fx} />;

  const headTr = `translate(0 ${-34 + (p.headY || 0) - br * 1.2}) rotate(${headRot}) translate(0 -74) scale(${hs})`;
  const longBack = L.hairStyle === 'long';
  const headBack = longBack ? <g transform={`scale(${1 / bs * (bs < 1 ? 0.92 : 1)})`}><g transform={headTr}>{hairBack}</g></g> : null;
  const head = (
    <g transform={headTr}>
      {!longBack && hairBack}
      {/* orejas */}
      <ellipse cx={-64 + fx * 0.3} cy={6} rx={11} ry={17} fill={L.skin} />
      <ellipse cx={64 + fx * 0.3} cy={6} rx={11} ry={17} fill={L.skin} />
      {L.earring && <circle cx={-64 + fx * 0.3} cy={26} r={4.5} fill={L.earring} />}
      {L.earring && <circle cx={64 + fx * 0.3} cy={26} r={4.5} fill={L.earring} />}
      <path d={FACE} fill={L.skin} />
      <g clipPath={`url(#face${id})`}>
        {!back && L.beard && <path d="M -62 6 C -58 58 -28 70 0 72 C 28 70 58 58 62 6 C 50 40 30 50 0 50 C -30 50 -50 40 -62 6 Z" fill={L.hair} opacity={0.2} />}
        {!back && L.beard && <path d={`M ${fx - 20} 26 Q ${fx} 20 ${fx + 20} 26 Q ${fx} 30 ${fx - 20} 26 Z`} fill={L.hair} opacity={0.22} />}
        <rect x={-80} y={-100} width={160} height={200} fill={`url(#sh${id})`} />
        <rect x={-80} y={-100} width={160} height={200} fill={`url(#rim${id})`} />
        <rect x={-80} y={-100} width={160} height={200} fill={`url(#gl${id})`} style={{mixBlendMode: 'screen'}} />
      </g>
      {!back && (
        <g>
          <ellipse cx={fx - 36} cy={22} rx={12} ry={7} fill="#e2735f" opacity={0.18 + (p.blush || 0) * 0.35} />
          <ellipse cx={fx + 36} cy={22} rx={12} ry={7} fill="#e2735f" opacity={0.18 + (p.blush || 0) * 0.35} />
          {eye(fx - 24, 'el')}
          {eye(fx + 24, 'er')}
          {brow(fx - 24, p.browL || 0, 'bl', -1)}
          {brow(fx + 24, p.browR || 0, 'brr', 1)}
          <path d={`M ${fx + 1} 6 Q ${fx + 7 + turn * 3} 20 ${fx + 1} 22`} stroke={L.skinSh} strokeWidth={3.4} fill="none" strokeLinecap="round" />
          {mouth}
          {L.glasses && (
            <g stroke="#3a2a2a" strokeWidth={3.4} fill="rgba(255,255,255,0.08)">
              <rect x={fx - 41} y={-17} width={33} height={27} rx={11} />
              <rect x={fx + 8} y={-17} width={33} height={27} rx={11} />
              <path d={`M ${fx - 8} -6 Q ${fx} -10 ${fx + 8} -6`} fill="none" />
              <path d={`M ${fx - 41} -8 L -62 -4 M ${fx + 41} -8 L 62 -4`} fill="none" />
            </g>
          )}
          {(p.sweat || 0) > 0.01 && (
            <path d="M 58 -40 C 52 -28 50 -20 56 -16 C 62 -12 68 -20 64 -30 Z" fill="#bfe3ff" stroke="#7fb4e0" strokeWidth={2} opacity={p.sweat} transform={`translate(0 ${(1 - (p.sweat || 0)) * -10})`} />
          )}
          {(p.tear || 0) > 0.01 && <path d={`M ${fx - 27} ${4 + (p.tear || 0) * 26} q -4 7 0 9 q 4 -2 0 -9 Z`} fill="#dff1ff" stroke="#9ccbf0" strokeWidth={1.2} opacity={0.9 * Math.min(1, (p.tear || 0) * 3)} />}
        </g>
      )}
      {hairFront}
    </g>
  );

  const neck = <rect x={-22} y={-44} width={44} height={56} rx={14} fill={L.skinSh} />;
  const lean = p.lean || 0;

  return (
    <g transform={`rotate(${lean}) scale(${bs})`}>
      {defs}
      {back ? (
        <g>
          {drawArm(sL, armL, p.itemL, 'al')}
          {drawArm(sR, armR, p.itemR, 'ar')}
          {neck}
          {torso}
          <g transform={`scale(${1 / bs * (bs < 1 ? 0.92 : 1)})`}>{head}</g>
        </g>
      ) : (
        <g>
          {headBack}
          {neck}
          {torso}
          <g transform={`scale(${1 / bs * (bs < 1 ? 0.92 : 1)})`}>{head}</g>
          {drawArm(sL, armL, p.itemL, 'al')}
          {drawArm(sR, armR, p.itemR, 'ar')}
        </g>
      )}
    </g>
  );
};

export const FACE = 'M -64 -8 C -66 -66 -38 -96 0 -96 C 38 -96 66 -66 64 -8 C 62 34 34 66 0 68 C -34 66 -62 34 -64 -8 Z';

function torsoPath(L: Look) {
  if (L.outfit === 'coat') return 'M -44 -6 C -102 0 -126 30 -130 92 L -146 380 L 146 380 L 130 92 C 126 30 102 0 44 -6 Z';
  return 'M -46 -6 C -100 0 -124 28 -128 90 L -136 380 L 136 380 L 128 90 C 124 28 100 0 46 -6 Z';
}

const Outfit: React.FC<{L: Look; t: number; seed: number}> = ({L, t, seed}) => {
  const sw = noise(t * 0.9, seed + 11) * 3;
  if (L.outfit === 'jacket') {
    return (
      <g>
        {/* sudadera interior y capucha */}
        <path d="M -44 -2 L -40 380 L 40 380 L 44 -2 Z" fill={L.inner} />
        <path d="M -76 -6 C -76 30 76 30 76 -6 C 56 22 -56 22 -76 -6 Z" fill={L.innerSh} />
        <path d="M -44 -2 C -40 26 40 26 44 -2" fill="none" stroke={L.innerSh} strokeWidth={5} />
        {/* cordones que se mecen */}
        <path d={`M -16 18 Q ${-16 + sw} 52 ${-15 + sw * 1.6} 84`} stroke="#fff8ea" strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d={`M 16 18 Q ${16 + sw} 52 ${17 + sw * 1.6} 80`} stroke="#fff8ea" strokeWidth={5} fill="none" strokeLinecap="round" />
        {/* solapas de la chaqueta */}
        <path d="M -46 -4 C -40 60 -44 200 -42 380" stroke={L.topSh} strokeWidth={8} fill="none" />
        <path d="M 46 -4 C 40 60 44 200 42 380" stroke={L.topSh} strokeWidth={8} fill="none" />
        <rect x={-108} y={200} width={50} height={8} rx={4} fill={L.topSh} opacity={0.6} />
        <rect x={58} y={200} width={50} height={8} rx={4} fill={L.topSh} opacity={0.6} />
      </g>
    );
  }
  if (L.outfit === 'kidhoodie') {
    return (
      <g>
        <path d="M -70 -6 C -70 34 70 34 70 -6 C 52 22 -52 22 -70 -6 Z" fill={L.topSh} />
        <path d={`M -14 16 Q ${-14 + sw} 44 ${-13 + sw * 1.5} 70`} stroke="#fff8ea" strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d={`M 14 16 Q ${14 + sw} 44 ${15 + sw * 1.5} 66`} stroke="#fff8ea" strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d="M -60 230 L 60 230 L 54 300 L -54 300 Z" fill={L.topSh} opacity={0.5} />
      </g>
    );
  }
  if (L.outfit === 'cardigan') {
    return (
      <g>
        <path d="M -40 -4 L -20 380 L 20 380 L 40 -4 C 20 18 -20 18 -40 -4 Z" fill={L.inner} />
        <path d="M -40 -4 L -22 380" stroke={L.topSh} strokeWidth={7} fill="none" />
        <path d="M 40 -4 L 22 380" stroke={L.topSh} strokeWidth={7} fill="none" />
        {[90, 160, 230, 300].map((y) => <circle key={y} cx={-28 + y * 0.02} cy={y} r={5} fill="#f1e4c8" />)}
        {/* collar de perlas */}
        <path d="M -30 6 Q 0 34 30 6" stroke="#f6efe2" strokeWidth={6} strokeDasharray="1 9" strokeLinecap="round" fill="none" />
      </g>
    );
  }
  if (L.outfit === 'sweater') {
    return (
      <g>
        <path d="M -44 -4 C -36 26 36 26 44 -4" stroke={L.topSh} strokeWidth={12} fill="none" />
        {[70, 120, 170, 220, 270].map((y) => (
          <path key={y} d={`M -120 ${y} Q 0 ${y + 10} 120 ${y}`} stroke={L.topSh} strokeWidth={3} opacity={0.35} fill="none" />
        ))}
      </g>
    );
  }
  // abrigo
  return (
    <g>
      <path d="M -40 -4 L -10 160 L 10 160 L 40 -4 C 20 16 -20 16 -40 -4 Z" fill={L.inner} />
      <path d="M -44 -4 L -70 60 L -12 168" stroke={L.topSh} strokeWidth={7} fill="none" />
      <path d="M 44 -4 L 70 60 L 12 168" stroke={L.topSh} strokeWidth={7} fill="none" />
      <circle cx={-26} cy={220} r={7} fill={L.topSh} />
      <circle cx={-26} cy={290} r={7} fill={L.topSh} />
    </g>
  );
};

const HairBack: React.FC<{L: Look; t: number; seed: number; back: boolean}> = ({L, t, seed, back}) => {
  const sway = noise(t * 0.6, seed + 21) * 6;
  if (L.hairStyle === 'long') {
    return (
      <g>
        <path d={`M -78 -40 C -96 40 ${-104 + sway} 150 ${-92 + sway} 238 C -40 262 40 262 ${92 + sway} 238 C ${104 + sway} 150 96 40 78 -40 C 60 -110 -60 -110 -78 -40 Z`} fill={L.hair} />
        <path d={`M -60 60 C -70 130 ${-66 + sway} 190 ${-56 + sway} 236`} stroke={L.hairHi} strokeWidth={4} fill="none" opacity={0.6} />
        <path d={`M 64 70 C 74 130 ${70 + sway} 190 ${60 + sway} 232`} stroke={L.hairHi} strokeWidth={4} fill="none" opacity={0.6} />
      </g>
    );
  }
  if (L.hairStyle === 'bun') {
    const by = back ? -58 : -96;
    return (
      <g>
        <circle cx={noise(t * 0.4, seed) * 1.5} cy={by} r={34} fill={L.hair} />
        <path d={`M -20 ${by - 10} Q 0 ${by - 30} 22 ${by - 6}`} stroke={L.hairHi} strokeWidth={4} fill="none" />
      </g>
    );
  }
  return null;
};

const HairFront: React.FC<{L: Look; t: number; seed: number; back: boolean; fx: number}> = ({L, t, seed, back, fx}) => {
  if (L.hairStyle === 'curly' || L.hairStyle === 'kidcurly') {
    const kid = L.hairStyle === 'kidcurly';
    return (
      <g>
        {back && <ellipse cx={0} cy={-10} rx={70} ry={80} fill={L.hair} />}
        <path d="M -68 -6 C -74 -70 -40 -104 0 -104 C 40 -104 74 -70 68 -6 C 60 -40 40 -58 0 -60 C -40 -58 -60 -40 -68 -6 Z" fill={L.hair} />
        {curlRing(t, 66, 62, -40, 175, 365, kid ? 11 : 13, kid ? 21 : 19, seed, L.hair)}
        {curlRing(t, 46, 40, -58, 200, 340, 7, 17, seed + 3, L.hair)}
        {/* brillos de los rizos */}
        {curlRing(t, 50, 46, -56, 215, 320, 5, 5, seed + 5, L.hairHi, 1.5)}
        {!back && (
          <g>
            <circle cx={fx - 22 + noise(t, seed) * 2} cy={-64} r={kid ? 15 : 13} fill={L.hair} />
            <circle cx={fx + 4 + noise(t * 1.1, seed + 1) * 2} cy={-70} r={kid ? 16 : 14} fill={L.hair} />
            <circle cx={fx + 28} cy={-62} r={12} fill={L.hair} />
          </g>
        )}
        {back && curlRing(t, 52, 60, -2, 0, 360, 16, 20, seed + 8, L.hair)}
      </g>
    );
  }
  if (L.hairStyle === 'carmen') {
    return (
      <g>
        {back && <ellipse cx={0} cy={-14} rx={72} ry={76} fill={L.hair} />}
        <path d="M -70 0 C -78 -70 -40 -106 0 -106 C 40 -106 78 -70 70 0 C 62 -40 40 -56 0 -58 C -40 -56 -62 -40 -70 0 Z" fill={L.hair} />
        {curlRing(t, 72, 66, -30, 160, 380, 17, 16, seed, L.hair, 1.6)}
        {curlRing(t, 56, 52, -50, 200, 340, 9, 10, seed + 2, L.hairHi, 1.2)}
        {/* mechón plateado */}
        <path d="M 10 -92 C 30 -88 44 -76 52 -60" stroke="#e9e6ee" strokeWidth={7} strokeLinecap="round" fill="none" />
      </g>
    );
  }
  if (L.hairStyle === 'bun') {
    const wisp = noise(t * 0.7, seed + 3) * 5;
    return (
      <g>
        {back && <ellipse cx={0} cy={-10} rx={68} ry={78} fill={L.hair} />}
        <path d="M -68 4 C -76 -70 -40 -102 0 -102 C 40 -102 76 -70 68 4 C 64 -30 46 -54 8 -60 C 0 -50 -10 -44 -26 -40 C -46 -34 -62 -20 -68 4 Z" fill={L.hair} />
        <path d="M 8 -98 C 2 -80 4 -66 8 -60" stroke={L.hairHi} strokeWidth={3} fill="none" opacity={0.7} />
        {!back && <path d={`M 56 -30 C 64 -6 ${60 + wisp} 14 ${54 + wisp} 30`} stroke={L.hair} strokeWidth={4} fill="none" strokeLinecap="round" />}
      </g>
    );
  }
  // largo
  const sway = noise(t * 0.6, seed + 21) * 4;
  return (
    <g>
      {back && <path d={`M -80 -30 C -98 60 ${-96 + sway} 170 ${-80 + sway} 240 C -30 262 30 262 ${80 + sway} 240 C ${96 + sway} 170 98 60 80 -30 C 60 -112 -60 -112 -80 -30 Z`} fill={L.hair} />}
      <path d="M -72 10 C -80 -74 -36 -106 4 -106 C 44 -106 80 -72 72 10 C 66 -24 50 -48 30 -56 C 4 -36 -30 -40 -52 -50 C -64 -34 -70 -14 -72 10 Z" fill={L.hair} />
      <path d="M -40 -90 C -10 -100 30 -96 50 -76" stroke={L.hairHi} strokeWidth={5} fill="none" opacity={0.55} strokeLinecap="round" />
      {!back && <path d={`M -70 0 C -80 50 ${-76 + sway} 100 ${-66 + sway} 150`} stroke={L.hair} strokeWidth={22} fill="none" strokeLinecap="round" />}
      {!back && <path d={`M 70 0 C 80 50 ${76 + sway} 100 ${66 + sway} 150`} stroke={L.hair} strokeWidth={22} fill="none" strokeLinecap="round" />}
    </g>
  );
};

export const shadeOf = (c: string, a: number) => rgba(c, a);
