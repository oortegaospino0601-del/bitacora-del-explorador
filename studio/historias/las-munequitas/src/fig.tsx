import React from 'react';
import {noise, rnd, clamp, lerp} from './kit';

// ======================================================================
// Personajes de cuerpo entero con esqueleto (todos inventados, genéricos)
// Origen en la cadera. Ángulos en grados: 0 = hacia abajo, + hacia la derecha de la pantalla.
// ======================================================================

export type Look = {
  id: string;
  skin: string;
  skinSh: string;
  hair: string;
  hairHi: string;
  kind: 'ella' | 'el' | 'bueno' | 'otra';
};

// Ella: piel morena profunda, afro puff con pañoleta naranja, vestido amarillo girasol, argollas doradas.
export const ELLA: Look = {id: 'ella', kind: 'ella', skin: '#7a4a2e', skinSh: '#5a331d', hair: '#16100d', hairHi: '#3b2a22'};
// Él: piel morena, corte bajo con línea, camisa abierta azul neón con hojas, cadena de oro.
export const EL: Look = {id: 'el', kind: 'el', skin: '#5e3923', skinSh: '#432616', hair: '#120d0b', hairHi: '#2c211c'};
// El muchacho bueno (aparece de pasada): camiseta verde, gorra, flor en la mano.
// La otra (solo aparece dentro del live): pelo largo liso, top fucsia.
export const OTRA: Look = {id: 'otra', kind: 'otra', skin: '#a8714c', skinSh: '#845436', hair: '#2a1a14', hairHi: '#4a3226'};
export const BUENO: Look = {id: 'bueno', kind: 'bueno', skin: '#8a5a3a', skinSh: '#6a4228', hair: '#1c1410', hairHi: '#3a2a20'};

export type Limb = {a: number; b: number}; // a = ángulo del primer segmento, b = flexión del segundo (relativa)
export type Face = {
  lookX?: number;
  lookY?: number;
  brow?: number; // -1 triste .. 1 sorprendido
  smile?: number; // -1 .. 1
  smirk?: number; // sonrisa ladeada
  open?: number;
  eyeClose?: number;
  blink?: boolean;
  turn?: number; // -1..1 giro de la cara
  tear?: number;
  blush?: number;
};
export type Pose = {
  lean?: number; // inclinación del torso
  bob?: number; // desplazamiento vertical de la cadera
  hipSway?: number; // giro de cadera (baile)
  headTilt?: number;
  legL?: Limb;
  legR?: Limb;
  armL?: Limb;
  armR?: Limb;
  face?: Face;
  back?: boolean; // vista de espaldas
  wind?: number; // viento sobre pelo y falda (+ hacia la derecha)
  breath?: number;
  itemR?: React.ReactNode; // objeto en la mano derecha (de la pantalla)
  itemL?: React.ReactNode;
  bangles?: number; // pulseras doradas en cada muñeca
};
export type Light = {
  side?: number; // -1 luz desde la izquierda, 1 desde la derecha
  shadow?: number;
  shadowColor?: string;
  rim?: string;
  rimAmt?: number;
  glow?: string; // luz desde abajo/frente (pantalla)
  glowAmt?: number;
};

const rad = (d: number) => (d * Math.PI) / 180;
const dir = (a: number, len: number): [number, number] => [Math.sin(rad(a)) * len, Math.cos(rad(a)) * len];

export function blinkAmt(t: number, seed: number) {
  const period = 3.1 + rnd(seed) * 1.6;
  const ph = (t + seed * 1.37) % period;
  const b = ph < 0.16 ? Math.sin((Math.PI * ph) / 0.16) : 0;
  const ph2 = (t + seed * 1.37 + 0.3) % (period * 3);
  const b2 = ph2 < 0.14 ? Math.sin((Math.PI * ph2) / 0.14) : 0;
  return Math.max(b, b2);
}

// ---------------- ciclos de movimiento ----------------
/** ciclo de caminata: fase en ciclos (1 = paso doble). dirección +1 derecha */
export function walkPose(ph: number, amt = 1, dirn = 1): Pose {
  const s = Math.sin(ph * Math.PI * 2);
  const c = Math.cos(ph * Math.PI * 2);
  const sw = 19 * amt * dirn;
  const kneeL = Math.max(0, c) * 34 * amt + 5;
  const kneeR = Math.max(0, -c) * 34 * amt + 5;
  return {
    bob: -Math.abs(Math.sin(ph * Math.PI * 2)) * 9 * amt + 4 * amt,
    lean: 3 * dirn * amt,
    legL: {a: s * sw, b: -kneeL * dirn},
    legR: {a: -s * sw, b: -kneeR * dirn},
    armL: {a: -s * 20 * amt * dirn + 8, b: 14 * dirn},
    armR: {a: s * 20 * amt * dirn - 8, b: 14 * dirn},
  };
}

/** baile costeño: cadera que se mece, rodillas suaves, brazos que acompañan */
export function dancePose(t: number, bpm: number, style: 'ella' | 'el', energy = 1): Pose {
  const b = (t * bpm) / 60; // pulsos
  const s = Math.sin(b * Math.PI);
  const s2 = Math.sin(b * Math.PI * 2);
  const e = energy;
  if (style === 'ella') {
    return {
      hipSway: s * 9 * e,
      bob: -Math.abs(s2) * 6 * e,
      lean: -s * 4 * e,
      headTilt: s * 5 * e,
      legL: {a: -6 + s * 7 * e, b: 8 + Math.max(0, s) * 18 * e},
      legR: {a: 6 + s * 7 * e, b: -8 - Math.max(0, -s) * 18 * e},
      armL: {a: -60 - s * 25 * e, b: -60 + s2 * 15 * e},
      armR: {a: 150 + s * 18 * e, b: 30 + s2 * 12 * e},
    };
  }
  return {
    hipSway: -s * 6 * e,
    bob: -Math.abs(s2) * 5 * e,
    lean: s * 3 * e,
    headTilt: -s * 4 * e + 2,
    legL: {a: -10 + s * 6 * e, b: 10 + Math.max(0, -s) * 14 * e},
    legR: {a: 10 + s * 6 * e, b: -10 - Math.max(0, s) * 14 * e},
    armL: {a: -38 - s * 12 * e, b: -78},
    armR: {a: 40 - s * 14 * e, b: 70 + s2 * 10 * e},
  };
}

/** sentado (muslos hacia adelante, dir -1 = izquierda de la pantalla) */
export function seatPose(dirn = -1): Pose {
  return {lean: 0, bob: 0, legL: {a: 84 * dirn, b: -84 * dirn}, legR: {a: 76 * dirn, b: -80 * dirn}};
}

/** mezcla dos poses (números) */
export function mixPose(a: Pose, b: Pose, k: number): Pose {
  const m = (x?: number, y?: number) => lerp(x ?? 0, y ?? 0, k);
  const ml = (x?: Limb, y?: Limb, dflt?: Limb): Limb => ({a: m((x || dflt)!.a, (y || dflt)!.a), b: m((x || dflt)!.b, (y || dflt)!.b)});
  return {
    ...a,
    ...b,
    lean: m(a.lean, b.lean),
    bob: m(a.bob, b.bob),
    hipSway: m(a.hipSway, b.hipSway),
    headTilt: m(a.headTilt, b.headTilt),
    legL: ml(a.legL, b.legL, DEF.legL),
    legR: ml(a.legR, b.legR, DEF.legR),
    armL: ml(a.armL, b.armL, DEF.armL),
    armR: ml(a.armR, b.armR, DEF.armR),
  };
}

const DEF = {
  legL: {a: -5, b: 3},
  legR: {a: 5, b: -3},
  armL: {a: -12, b: 10},
  armR: {a: 12, b: -10},
};

// ---------------- dimensiones ----------------
const THIGH = 104;
const SHIN = 100;
const UPPER = 72;
const FORE = 68;
const TORSO = 148;
const SHX = 40;

/** Figura completa. Origen = cadera. */
export const Figure: React.FC<{look: Look; pose?: Pose; light?: Light; t: number; seed?: number; flip?: boolean}> = ({look: L, pose = {}, light = {}, t, seed = 1, flip}) => {
  const p = pose;
  const id = `${L.id}${seed}`;
  const f = p.face || {};
  const br = (p.breath ?? 1) * Math.sin((t * Math.PI * 2) / 3.6 + seed);
  const wind = (p.wind ?? 0.4) + noise(t * 0.7, seed + 40) * 0.35;
  const side = light.side ?? -1;
  const shadowAmt = light.shadow ?? 0.3;
  const shc = light.shadowColor || '#1a0f2a';
  const back = !!p.back;
  const lean = (p.lean || 0) + noise(t * 0.33, seed + 3) * 0.8;
  const hipSway = p.hipSway || 0;
  const bob = p.bob || 0;
  const legL = p.legL || DEF.legL;
  const legR = p.legR || DEF.legR;
  const armL = p.armL || DEF.armL;
  const armR = p.armR || DEF.armR;
  const ella = L.kind === 'ella' || L.kind === 'otra';
  const el = L.kind === 'el';
  const otra = L.kind === 'otra';

  // ---- colores de ropa ----
  const C = otra
    ? {top: '#ff4fa3', topSh: '#c2337a', print: '#ffd1e8', leg: L.skin, legSh: L.skinSh, shoe: '#ff4fa3', sleeve: L.skin}
    : ella
    ? {top: '#f5b82e', topSh: '#d98a1c', print: '#e8642c', leg: L.skin, legSh: L.skinSh, shoe: '#e8642c', sleeve: L.skin}
    : el
      ? {top: '#1d8fe0', topSh: '#14609e', print: '#5fe3ff', leg: '#243a6b', legSh: '#182a50', shoe: '#f4f1ea', sleeve: '#1d8fe0'}
      : {top: '#3f9a5b', topSh: '#2c7243', print: '#9be0a8', leg: '#6b5845', legSh: '#4e4032', shoe: '#e9e2d0', sleeve: '#3f9a5b'};

  const defs = (
    <defs>
      <linearGradient id={`sh${id}`} x1={side < 0 ? '0' : '1'} y1="0" x2={side < 0 ? '1' : '0'} y2="0">
        <stop offset="0.42" stopColor={shc} stopOpacity="0" />
        <stop offset="1" stopColor={shc} stopOpacity={shadowAmt} />
      </linearGradient>
      <linearGradient id={`rim${id}`} x1={side > 0 ? '1' : '0'} y1="0" x2={side > 0 ? '0' : '1'} y2="0">
        <stop offset="0" stopColor={light.rim || '#ffd28a'} stopOpacity={light.rimAmt || 0} />
        <stop offset="0.2" stopColor={light.rim || '#ffd28a'} stopOpacity="0" />
      </linearGradient>
      <radialGradient id={`gl${id}`} cx="0.5" cy="0.9" r="0.8">
        <stop offset="0" stopColor={light.glow || '#bfe0ff'} stopOpacity={light.glowAmt || 0} />
        <stop offset="1" stopColor={light.glow || '#bfe0ff'} stopOpacity="0" />
      </radialGradient>
      <clipPath id={`fc${id}`}>
        <path d={FACE} />
      </clipPath>
      <clipPath id={`tc${id}`}>
        <path d={torsoPath(L)} />
      </clipPath>
    </defs>
  );

  // ---- piernas ----
  const hipL: [number, number] = [-17, -2];
  const hipR: [number, number] = [17, -2];
  const legPts = (h: [number, number], l: Limb) => {
    const k = dir(l.a, THIGH);
    const knee: [number, number] = [h[0] + k[0], h[1] + k[1]];
    const s = dir(l.a + l.b, SHIN);
    const foot: [number, number] = [knee[0] + s[0], knee[1] + s[1]];
    return {knee, foot};
  };
  const LL = legPts(hipL, legL);
  const LR = legPts(hipR, legR);
  const legW = ella ? 25 : 31;
  const drawLeg = (h: [number, number], P: {knee: [number, number]; foot: [number, number]}, l: Limb, key: string) => {
    const fd = (l.a + l.b) * 0.25;
    const footDir = back ? 0 : (h[0] < 0 ? -1 : 1) * 0.35;
    return (
      <g key={key}>
        <path d={`M ${h[0]} ${h[1]} L ${P.knee[0]} ${P.knee[1]} L ${P.foot[0]} ${P.foot[1]}`} stroke={C.legSh} strokeWidth={legW + 5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d={`M ${h[0]} ${h[1]} L ${P.knee[0]} ${P.knee[1]} L ${P.foot[0]} ${P.foot[1]}`} stroke={C.leg} strokeWidth={legW} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        {/* zapato / sandalia */}
        <g transform={`translate(${P.foot[0]} ${P.foot[1] + 6}) rotate(${fd})`}>
          {ella ? (
            <g>
              <ellipse cx={footDir * 10} cy={4} rx={20} ry={9} fill={L.skin} />
              <path d={`M ${footDir * 10 - 16} 6 L ${footDir * 10 + 16} 6`} stroke="#3a2418" strokeWidth={4} strokeLinecap="round" />
              <path d={`M ${footDir * 10 - 10} -2 Q ${footDir * 10} 6 ${footDir * 10 + 10} -2`} stroke={C.shoe} strokeWidth={5} fill="none" strokeLinecap="round" />
            </g>
          ) : (
            <g>
              <ellipse cx={footDir * 12} cy={4} rx={27} ry={13} fill={C.shoe} />
              <path d={`M ${footDir * 12 - 24} 12 L ${footDir * 12 + 26} 12`} stroke="#c9c2b2" strokeWidth={5} strokeLinecap="round" />
              {el && <path d={`M ${footDir * 12 - 8} -2 L ${footDir * 12 + 10} 2`} stroke="#1d8fe0" strokeWidth={4} strokeLinecap="round" />}
            </g>
          )}
        </g>
      </g>
    );
  };

  // ---- torso (con cadera que se mece) ----
  const shY = -TORSO + 10 - br * 1.6;
  const sL: [number, number] = [-SHX, shY];
  const sR: [number, number] = [SHX, shY];
  const armPts = (s: [number, number], l: Limb) => {
    const e = dir(l.a, UPPER);
    const elb: [number, number] = [s[0] + e[0], s[1] + e[1]];
    const h = dir(l.a + l.b, FORE);
    const hand: [number, number] = [elb[0] + h[0], elb[1] + h[1]];
    return {elb, hand};
  };
  const AL = armPts(sL, armL);
  const AR = armPts(sR, armR);
  const drawArm = (s: [number, number], A: {elb: [number, number]; hand: [number, number]}, item: React.ReactNode, key: string) => {
    const mid: [number, number] = [s[0] + (A.elb[0] - s[0]) * 0.45, s[1] + (A.elb[1] - s[1]) * 0.45];
    return (
      <g key={key}>
        <path d={`M ${s[0]} ${s[1]} L ${A.elb[0]} ${A.elb[1]} L ${A.hand[0]} ${A.hand[1]}`} stroke={L.skinSh} strokeWidth={ella ? 21 : 26} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d={`M ${s[0]} ${s[1]} L ${A.elb[0]} ${A.elb[1]} L ${A.hand[0]} ${A.hand[1]}`} stroke={L.skin} strokeWidth={ella ? 17 : 22} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        {/* manga */}
        {!ella && <path d={`M ${s[0]} ${s[1]} L ${mid[0]} ${mid[1]}`} stroke={C.sleeve} strokeWidth={34} strokeLinecap="round" fill="none" />}
        {!ella && <path d={`M ${s[0]} ${s[1]} L ${mid[0]} ${mid[1]}`} stroke={C.topSh} strokeWidth={34} strokeLinecap="round" fill="none" opacity={0.25} />}
        {/* pulseras doradas de ella / reloj de él */}
        {ella && Array.from({length: Math.max(1, Math.round(p.bangles ?? 1))}).map((_, i) => {
          const u = 0.8 - i * 0.07;
          const bx = lerp(A.elb[0], A.hand[0], u);
          const by = lerp(A.elb[1], A.hand[1], u);
          const gl = 0.5 + 0.5 * Math.sin(t * 4 + i * 1.7);
          return (
            <g key={i}>
              <circle cx={bx} cy={by} r={10.5} fill="none" stroke="#c9922b" strokeWidth={4.6} />
              <circle cx={bx} cy={by} r={10.5} fill="none" stroke="#ffe08a" strokeWidth={2} opacity={0.4 + gl * 0.6} strokeDasharray="10 30" strokeDashoffset={t * 20 + i * 7} />
            </g>
          );
        })}
        {item ? <g transform={`translate(${A.hand[0]} ${A.hand[1]})`}>{item}</g> : null}
        <circle cx={A.hand[0]} cy={A.hand[1]} r={ella ? 12 : 14} fill={L.skin} />
      </g>
    );
  };

  const torso = (
    <g>
      <g transform={`translate(0 ${-br * 1.2}) scale(1 ${1 + br * 0.006})`}>
        <path d={torsoPath(L)} fill={C.top} />
        <g clipPath={`url(#tc${id})`}>
          {!back && <Outfit L={L} C={C} t={t} seed={seed} wind={wind} />}
          {back && el && <path d="M -60 -150 L 60 -150 L 66 0 L -66 0 Z" fill={C.top} />}
          {back && <Pattern L={L} C={C} />}
          <rect x={-90} y={-170} width={180} height={190} fill={`url(#sh${id})`} />
          <rect x={-90} y={-170} width={180} height={190} fill={`url(#rim${id})`} />
          <rect x={-90} y={-170} width={180} height={190} fill={`url(#gl${id})`} style={{mixBlendMode: 'screen'}} />
        </g>
      </g>
    </g>
  );

  // falda de ella (cubre muslos): bastilla que sigue a las rodillas y al viento
  const skirt = ella ? <Skirt col={otra ? ['#ff4fa3', '#c2337a', '#ffd1e8'] : undefined} t={t} seed={seed} kL={LL.knee} kR={LR.knee} wind={wind} hip={hipSway} id={id} shc={shc} shadow={shadowAmt} /> : null;
  // pantalón corto de él
  const shorts = null;

  const head = <Head L={L} f={f} t={t} seed={seed} id={id} back={back} light={light} wind={wind} />;
  const headTilt = (p.headTilt || 0) + noise(t * 0.42, seed + 7) * 1.6;
  const neckTop = shY - 6;

  const body = (
    <g transform={`translate(0 ${bob})`}>
      {/* piernas (en vista frontal, la de atrás primero) */}
      <g transform={`rotate(${hipSway * 0.4})`}>
        {drawLeg(hipL, LL, legL, 'll')}
        {drawLeg(hipR, LR, legR, 'lr')}
        {!ella && <path d="M -46 -14 L 46 -14 L 44 22 L -44 22 Z" fill={C.leg} />}
        {skirt}
        {shorts}
      </g>
      <g transform={`rotate(${lean - hipSway * 0.5})`}>
        {back && drawArm(sL, AL, p.itemL, 'al')}
        {back && drawArm(sR, AR, p.itemR, 'ar')}
        {/* cuello */}
        <rect x={-14} y={neckTop - 30} width={28} height={40} rx={10} fill={L.skinSh} />
        {torso}
        {el && !back && <Chain t={t} y={shY} seed={seed} />}
        <g transform={`translate(0 ${neckTop - 22 - br * 0.8}) rotate(${headTilt}) translate(0 -52)`}>{head}</g>
        {!back && drawArm(sL, AL, p.itemL, 'al')}
        {!back && drawArm(sR, AR, p.itemR, 'ar')}
      </g>
    </g>
  );

  return (
    <g transform={flip ? 'scale(-1 1)' : undefined}>
      {defs}
      {body}
    </g>
  );
};

export const FACE = 'M -46 -6 C -48 -50 -26 -70 0 -70 C 26 -70 48 -50 46 -6 C 44 26 24 50 0 52 C -24 50 -44 26 -46 -6 Z';

function torsoPath(L: Look) {
  if (L.kind === 'ella') return 'M -36 -150 C -52 -146 -54 -120 -46 -98 C -38 -76 -32 -56 -34 -36 L -40 8 L 40 8 L 34 -36 C 32 -56 38 -76 46 -98 C 54 -120 52 -146 36 -150 Z';
  return 'M -40 -152 C -62 -148 -66 -126 -62 -100 L -54 -30 L -50 10 L 50 10 L 54 -30 L 62 -100 C 66 -126 62 -148 40 -152 Z';
}

const Pattern: React.FC<{L: Look; C: any}> = ({L, C}) => {
  if (L.kind === 'el') {
    // hojas tropicales sobre la camisa
    return (
      <g opacity={0.55}>
        {[[-40, -120], [10, -100], [-20, -60], [40, -40], [-46, -10], [20, 0], [44, -130]].map(([x, y], i) => (
          <path key={i} d={`M ${x} ${y} q 14 -12 26 0 q -12 12 -26 0 Z`} fill={C.print} transform={`rotate(${i * 47} ${x + 13} ${y})`} />
        ))}
      </g>
    );
  }
  if (L.kind === 'ella') {
    return (
      <g opacity={0.8}>
        {[[-24, -130], [16, -112], [-10, -84], [26, -64], [-28, -46], [8, -30], [-6, -8]].map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            {[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={Math.sin(rad(a)) * 4} cy={-Math.cos(rad(a)) * 4} r={3} fill={C.print} />)}
            <circle r={2.2} fill="#fff3c4" />
          </g>
        ))}
      </g>
    );
  }
  return null;
};

const Outfit: React.FC<{L: Look; C: any; t: number; seed: number; wind: number}> = ({L, C, t, seed, wind}) => {
  if (L.kind === 'el') {
    const flap = noise(t * 1.1, seed + 9) * 4 + wind * 3;
    return (
      <g>
        {/* camiseta blanca */}
        <path d="M -30 -152 C -18 -128 18 -128 30 -152 L 34 12 L -34 12 Z" fill="#f4efe6" />
        <path d="M -30 -152 C -18 -128 18 -128 30 -152" stroke="#d9d0c0" strokeWidth={5} fill="none" />
        {/* camisa abierta que aletea */}
        <path d={`M -40 -152 C -62 -148 -66 -126 -62 -100 L -54 -30 L ${-50 + flap * 0.4} 10 L ${-26 + flap} 12 L -24 -110 L -30 -150 Z`} fill={C.top} />
        <path d={`M 40 -152 C 62 -148 66 -126 62 -100 L 54 -30 L ${50 + flap * 0.4} 10 L ${26 + flap} 12 L 24 -110 L 30 -150 Z`} fill={C.top} />
        <Pattern L={L} C={C} />
        <path d={`M -24 -110 L ${-26 + flap} 12`} stroke={C.topSh} strokeWidth={4} fill="none" />
        <path d={`M 24 -110 L ${26 + flap} 12`} stroke={C.topSh} strokeWidth={4} fill="none" />
        {/* cuello de la camisa */}
        <path d="M -30 -150 L -18 -118 L -40 -128 Z" fill={C.topSh} />
        <path d="M 30 -150 L 18 -118 L 40 -128 Z" fill={C.topSh} />
        {/* correa */}
        <rect x={-40} y={-2} width={80} height={9} fill="#1b1410" />
        <rect x={-7} y={-3} width={14} height={11} rx={2} fill="#d9b04a" />
      </g>
    );
  }
  if (L.kind === 'ella') {
    return (
      <g>
        <Pattern L={L} C={C} />
        {/* escote y tirantes */}
        <path d="M -30 -150 C -20 -128 20 -128 30 -150" stroke={C.topSh} strokeWidth={6} fill="none" />
        <path d="M -40 -28 Q 0 -20 40 -28" stroke={C.topSh} strokeWidth={7} fill="none" />
        <path d="M -40 -28 Q 0 -20 40 -28" stroke="#e8642c" strokeWidth={3} fill="none" />
      </g>
    );
  }
  // camiseta verde del muchacho bueno
  return (
    <g>
      <path d="M -26 -150 C -14 -132 14 -132 26 -150" stroke={C.topSh} strokeWidth={7} fill="none" />
      <circle cx={0} cy={-90} r={16} fill={C.print} opacity={0.6} />
    </g>
  );
};

const Skirt: React.FC<{col?: string[]; t: number; seed: number; kL: [number, number]; kR: [number, number]; wind: number; hip: number; id: string; shc: string; shadow: number}> = ({col, t, seed, kL, kR, wind, hip, id, shc, shadow}) => {
  const [c0, c1, c2] = col || ['#f5b82e', '#d98a1c', '#e8642c'];
  const w1 = noise(t * 1.3, seed + 31) * 8 + wind * 14;
  const w2 = noise(t * 1.6 + 3, seed + 32) * 7 + wind * 18;
  const hemY = Math.max(kL[1], kR[1]) + 12;
  const lx = Math.min(kL[0] - 34, -58) + w1 * 0.5 - hip;
  const rx = Math.max(kR[0] + 34, 58) + w2 * 0.9 - hip;
  const n = 7;
  // bastilla ondulada
  const pts = Array.from({length: n + 1}).map((_, i) => {
    const k = i / n;
    const x = lerp(lx, rx, k);
    const y = hemY + Math.sin(k * Math.PI * 3 + t * 5 + seed) * 5 + noise(t * 2 + i, seed) * 3;
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  });
  const d = `M -34 -36 C -46 -10 ${lx + 4} ${hemY - 50} ${lx} ${hemY} L ${pts.join(' L ')} C ${rx + 4} ${hemY - 50} 46 -10 34 -36 Z`;
  return (
    <g>
      <path d={d} fill={c0} />
      <path d={d} fill={c1} opacity={0.25} />
      {/* pliegues */}
      {[-0.55, -0.15, 0.25, 0.6].map((k, i) => (
        <path key={i} d={`M ${k * 30} -30 Q ${k * 50 + w1 * 0.2} ${hemY * 0.5} ${lerp(lx, rx, 0.5 + k * 0.5)} ${hemY - 4}`} stroke={c1} strokeWidth={3} fill="none" opacity={0.45} />
      ))}
      {/* flores del estampado */}
      {[[-30, 20], [10, 40], [36, 10], [-10, 70], [30, 80], [-40, 90]].map(([x, y], i) => (
        y < hemY - 8 ? (
          <g key={i} transform={`translate(${x + w1 * 0.25 * (y / hemY)} ${y})`}>
            {[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={Math.sin(rad(a)) * 5} cy={-Math.cos(rad(a)) * 5} r={3.6} fill={c2} />)}
            <circle r={2.6} fill="#fff3c4" />
          </g>
        ) : null
      ))}
      <path d={`M ${lx} ${hemY} L ${pts.join(' L ')}`} stroke={c2} strokeWidth={5} fill="none" strokeLinejoin="round" />
      <path d={d} fill={shc} opacity={shadow * 0.35} />
    </g>
  );
};

/** cadena de oro con destello que la recorre */
export const Chain: React.FC<{t: number; y: number; seed: number; glint?: number}> = ({t, y, seed, glint}) => {
  const n = 15;
  const g = glint ?? ((t * 0.6 + seed * 0.3) % 2.2) / 2.2;
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const k = i / (n - 1);
        const x = lerp(-26, 26, k);
        const cy = y + 4 + Math.sin(k * Math.PI) * 54 + noise(t * 1.4, seed + 50) * 1.5;
        const hi = Math.max(0, 1 - Math.abs(k - g * 1.4 + 0.2) * 6);
        return (
          <g key={i}>
            <ellipse cx={x} cy={cy} rx={5.6} ry={4.2} fill="none" stroke="#c9922b" strokeWidth={3.6} transform={`rotate(${(k - 0.5) * -80 + (i % 2) * 70} ${x} ${cy})`} />
            <ellipse cx={x} cy={cy} rx={5.6} ry={4.2} fill="none" stroke="#ffe08a" strokeWidth={1.8} opacity={0.5 + hi * 0.5} transform={`rotate(${(k - 0.5) * -80 + (i % 2) * 70} ${x} ${cy})`} />
            {hi > 0.6 && <Sparkle x={x} y={cy} s={hi * 14} />}
          </g>
        );
      })}
      <circle cx={0} cy={y + 64} r={8} fill="#e8b43a" stroke="#ffe08a" strokeWidth={2} />
    </g>
  );
};

export const Sparkle: React.FC<{x: number; y: number; s: number; color?: string; op?: number}> = ({x, y, s, color = '#fff6d6', op = 1}) => (
  <path d={`M ${x} ${y - s} Q ${x + s * 0.16} ${y - s * 0.16} ${x + s} ${y} Q ${x + s * 0.16} ${y + s * 0.16} ${x} ${y + s} Q ${x - s * 0.16} ${y + s * 0.16} ${x - s} ${y} Q ${x - s * 0.16} ${y - s * 0.16} ${x} ${y - s} Z`} fill={color} opacity={op} />
);

// ---------------- cabeza ----------------
const Head: React.FC<{L: Look; f: Face; t: number; seed: number; id: string; back: boolean; light: Light; wind: number}> = ({L, f, t, seed, id, back, light, wind}) => {
  const turn = f.turn || 0;
  const fx = turn * 12;
  const blink = f.blink === false ? 0 : blinkAmt(t, seed);
  const close = Math.min(1, (f.eyeClose || 0) + blink * (1 - (f.eyeClose || 0)));
  const lx = (f.lookX || 0) * 3.6 + fx * 0.2;
  const ly = (f.lookY || 0) * 2.8;
  const ella = L.kind === 'ella' || L.kind === 'otra';
  const otra = L.kind === 'otra';
  const eyeY = -6 + ly;
  const eye = (x: number, k: string, s: number) => {
    const ry = 7.6 * (1 - close) + 0.7;
    return (
      <g key={k}>
        <ellipse cx={x + lx} cy={eyeY} rx={5.8} ry={ry} fill="#1a0f0b" />
        {close < 0.6 && <circle cx={x + lx + 2} cy={eyeY - 2.6 * (1 - close)} r={2} fill="#fff" opacity={0.95} />}
        {close > 0.15 && <path d={`M ${x - 9} ${eyeY - ry + 1} Q ${x} ${eyeY - ry - 3} ${x + 9} ${eyeY - ry + 1}`} stroke={L.skinSh} strokeWidth={3} fill="none" strokeLinecap="round" />}
        {close > 0.85 && <path d={`M ${x - 8} ${eyeY + 1} Q ${x} ${eyeY + 5} ${x + 8} ${eyeY + 1}`} stroke="#1a0f0b" strokeWidth={3} fill="none" strokeLinecap="round" />}
        {/* delineado de ella */}
        {ella && close < 0.85 && <path d={`M ${x - 7 * s} ${eyeY - ry + 1} Q ${x + 2 * s} ${eyeY - ry - 2} ${x + 10 * s} ${eyeY - ry - 4}`} stroke="#1a0f0b" strokeWidth={2} fill="none" strokeLinecap="round" />}
      </g>
    );
  };
  const brow = (x: number, k: string, d: number) => {
    const b = f.brow || 0;
    const by = -26 - b * 5 + ly * 0.4;
    const inner = by + (b < 0 ? b * 5 : 0);
    const sm = (f.smirk || 0) * (d > 0 ? -3 : 1);
    return <path key={k} d={`M ${x - 10 * d} ${inner + sm} Q ${x} ${by - 4 + sm} ${x + 10 * d} ${by + 2}`} stroke={L.hair} strokeWidth={ella ? 3.2 : 4.6} strokeLinecap="round" fill="none" />;
  };
  const smile = f.smile || 0;
  const smirk = f.smirk || 0;
  const open = f.open || 0;
  const my = 26;
  const mx = fx + smirk * 3;
  const mouth = open > 0.05
    ? <path d={`M ${mx - 12} ${my - smirk * 3} Q ${mx} ${my - 2 + smile * 5} ${mx + 12} ${my - smirk * 6} Q ${mx} ${my + 5 + open * 12 + smile * 5} ${mx - 12} ${my - smirk * 3} Z`} fill="#4a1a18" stroke={ella ? '#9c3b34' : L.skinSh} strokeWidth={2.4} strokeLinejoin="round" />
    : <path d={`M ${mx - 12} ${my - smile * 2 - smirk * 1} Q ${mx + smirk * 2} ${my + smile * 9 + smirk * 3} ${mx + 12} ${my - smile * 2 - smirk * 8}`} stroke={ella ? '#9c3b34' : '#3a1a12'} strokeWidth={ella ? 4.4 : 3.6} fill="none" strokeLinecap="round" />;

  const hoopSw = noise(t * 1.8, seed + 60) * 10 + wind * 6;
  return (
    <g>
      {/* pelo de atrás */}
      {L.kind === 'ella' && <HairPuff L={L} t={t} seed={seed} back={back} wind={wind} />}
      {/* orejas */}
      <ellipse cx={-46 + fx * 0.3} cy={2} rx={8} ry={13} fill={L.skin} />
      <ellipse cx={46 + fx * 0.3} cy={2} rx={8} ry={13} fill={L.skin} />
      {ella && (
        <g>
          <circle cx={-48 + fx * 0.3 + Math.sin(rad(hoopSw)) * 16} cy={14 + 16 * Math.cos(rad(hoopSw))} r={15} fill="none" stroke="#f2c54b" strokeWidth={3.6} />
          <circle cx={48 + fx * 0.3 + Math.sin(rad(hoopSw)) * 16} cy={14 + 16 * Math.cos(rad(hoopSw))} r={15} fill="none" stroke="#f2c54b" strokeWidth={3.6} />
        </g>
      )}
      <path d={FACE} fill={L.skin} />
      <g clipPath={`url(#fc${id})`}>
        {!back && L.kind === 'el' && <path d="M -46 0 C -44 40 -22 54 0 54 C 22 54 44 40 46 0 C 36 28 20 38 0 38 C -20 38 -36 28 -46 0 Z" fill={L.hair} opacity={0.28} />}
        <rect x={-60} y={-80} width={120} height={140} fill={`url(#sh${id})`} />
        <rect x={-60} y={-80} width={120} height={140} fill={`url(#rim${id})`} />
        <rect x={-60} y={-80} width={120} height={140} fill={`url(#gl${id})`} style={{mixBlendMode: 'screen'}} />
      </g>
      {!back && (
        <g>
          <ellipse cx={fx - 26} cy={14} rx={9} ry={5} fill="#e0604a" opacity={0.16 + (f.blush || 0) * 0.4} />
          <ellipse cx={fx + 26} cy={14} rx={9} ry={5} fill="#e0604a" opacity={0.16 + (f.blush || 0) * 0.4} />
          {eye(fx - 17, 'el', -1)}
          {eye(fx + 17, 'er', 1)}
          {brow(fx - 17, 'bl', -1)}
          {brow(fx + 17, 'br', 1)}
          <path d={`M ${fx + 1} 0 Q ${fx + 6 + turn * 3} 12 ${fx} 14`} stroke={L.skinSh} strokeWidth={3} fill="none" strokeLinecap="round" />
          {mouth}
          {(f.tear || 0) > 0.01 && (
            <path d={`M ${fx - 20} ${2 + (f.tear || 0) * 26} q -4 7 0 9 q 4 -2 0 -9 Z`} fill="#dff3ff" stroke="#8cc4ee" strokeWidth={1.2} opacity={Math.min(1, (f.tear || 0) * 3)} />
          )}
        </g>
      )}
      {/* pelo de adelante */}
      {otra ? <HairLong L={L} t={t} seed={seed} back={back} wind={wind} /> : ella ? <HairFrontElla L={L} t={t} seed={seed} back={back} fx={fx} wind={wind} /> : <HairShort L={L} t={t} back={back} fx={fx} cap={L.kind === 'bueno'} />}
    </g>
  );
};

const curl = (t: number, cx: number, cy: number, r: number, i: number, seed: number, color: string, wob: number) => (
  <circle key={i} cx={cx + noise(t * 0.9 + i * 1.3, seed) * wob} cy={cy + noise(t * 0.8 + i * 2.1, seed + 4) * wob} r={r} fill={color} />
);

const HairPuff: React.FC<{L: Look; t: number; seed: number; back: boolean; wind: number}> = ({L, t, seed, back, wind}) => {
  // afro puff alto: masa de rizos que rebota un poco
  const bx = wind * 3 + noise(t * 0.7, seed + 2) * 2;
  const by = -78 + noise(t * 1.1, seed + 8) * 2;
  return (
    <g>
      <ellipse cx={bx} cy={by} rx={58} ry={46} fill={L.hair} />
      {Array.from({length: 16}).map((_, i) => {
        const a = (i / 16) * Math.PI * 2;
        return curl(t, bx + Math.cos(a) * 54, by + Math.sin(a) * 42, 14 + rnd(i + seed) * 6, i, seed, L.hair, 2.2 + wind);
      })}
      {Array.from({length: 7}).map((_, i) => {
        const a = Math.PI * (1.1 + i * 0.12);
        return curl(t, bx + Math.cos(a) * 34, by + Math.sin(a) * 26, 6, i + 30, seed + 3, L.hairHi, 1.6);
      })}
      {back && <ellipse cx={0} cy={-16} rx={48} ry={50} fill={L.hair} />}
    </g>
  );
};

const HairFrontElla: React.FC<{L: Look; t: number; seed: number; back: boolean; fx: number; wind: number}> = ({L, t, seed, back, fx, wind}) => {
  const tail = noise(t * 1.4, seed + 5) * 8 + wind * 12;
  return (
    <g>
      <path d="M -48 -4 C -52 -52 -28 -74 0 -74 C 28 -74 52 -52 48 -4 C 44 -32 30 -46 0 -48 C -30 -46 -44 -32 -48 -4 Z" fill={L.hair} />
      {/* pañoleta naranja con lazo que ondea */}
      <path d="M -48 -40 C -30 -64 30 -64 48 -40 L 46 -30 C 28 -52 -28 -52 -46 -30 Z" fill="#e8642c" />
      <path d="M -40 -46 C -20 -58 20 -58 40 -46" stroke="#ffb36b" strokeWidth={3} fill="none" opacity={0.8} />
      <g transform={`translate(${back ? 0 : 42} -44)`}>
        <path d={`M 0 0 C 14 -8 22 ${-4 + tail * 0.3} ${30 + tail * 0.5} ${8 + tail * 0.4} C 18 ${10 + tail * 0.2} 10 6 0 0 Z`} fill="#e8642c" />
        <path d={`M 0 0 C 10 6 ${14 + tail * 0.2} 18 ${18 + tail * 0.6} ${30 + tail * 0.3} C 8 24 4 12 0 0 Z`} fill="#c94e1f" />
      </g>
      {/* mechones rizados junto a las sienes, se mecen con el viento */}
      {!back && [[-44, -30, -1], [44, -30, 1]].map(([x, y, d], i) => (
        <path key={i} d={`M ${x} ${y} q ${d * 6 + wind * 3} 10 ${d * 2 + noise(t * 2, seed + i) * 3} 18 q ${-d * 6} 4 ${-d * 2} 10`} stroke={L.hair} strokeWidth={5} fill="none" strokeLinecap="round" />
      ))}
      {back && <ellipse cx={0} cy={-12} rx={50} ry={54} fill={L.hair} />}
      {back && Array.from({length: 10}).map((_, i) => curl(t, Math.cos((i / 10) * Math.PI * 2) * 42, -14 + Math.sin((i / 10) * Math.PI * 2) * 46, 10, i + 70, seed + 7, L.hair, 1.4))}
    </g>
  );
};

const HairLong: React.FC<{L: Look; t: number; seed: number; back: boolean; wind: number}> = ({L, t, seed, back, wind}) => {
  const sw = noise(t * 0.8, seed + 21) * 5 + wind * 6;
  return (
    <g>
      <path d={`M -50 -30 C -62 40 ${-60 + sw} 120 ${-48 + sw} 160 C -20 170 20 170 ${48 + sw} 160 C ${60 + sw} 120 62 40 50 -30 C 40 -84 -40 -84 -50 -30 Z`} fill={L.hair} opacity={back ? 1 : 0.0} />
      <path d="M -50 0 C -54 -56 -26 -76 4 -76 C 34 -76 56 -54 50 0 C 44 -30 30 -50 10 -54 C -10 -40 -30 -40 -50 0 Z" fill={L.hair} />
      {!back && <path d={`M -48 -10 C -56 50 ${-54 + sw} 110 ${-46 + sw} 150`} stroke={L.hair} strokeWidth={18} fill="none" strokeLinecap="round" />}
      {!back && <path d={`M 48 -10 C 56 50 ${54 + sw} 110 ${46 + sw} 150`} stroke={L.hair} strokeWidth={18} fill="none" strokeLinecap="round" />}
      <path d="M -24 -66 C 0 -74 24 -70 38 -56" stroke={L.hairHi} strokeWidth={4} fill="none" opacity={0.6} strokeLinecap="round" />
    </g>
  );
};

const HairShort: React.FC<{L: Look; t: number; back: boolean; fx: number; cap?: boolean}> = ({L, back, fx, cap}) => (
  <g>
    <path d="M -48 -10 C -52 -58 -26 -78 0 -78 C 26 -78 52 -58 48 -10 C 46 -36 40 -44 30 -48 C 10 -52 -10 -52 -30 -48 C -40 -44 -46 -36 -48 -10 Z" fill={L.hair} />
    {!back && !cap && <path d={`M ${-30 + fx * 0.3} -60 L ${-8 + fx * 0.3} -70`} stroke={L.skinSh} strokeWidth={3} strokeLinecap="round" opacity={0.9} />}
    {back && <path d="M -48 -10 C -50 30 -20 44 0 44 C 20 44 50 30 48 -10 C 40 -50 -40 -50 -48 -10 Z" fill={L.hair} />}
    {cap && (
      <g>
        <path d="M -50 -34 C -50 -78 50 -78 50 -34 Z" fill="#e9e2d0" />
        <path d={`M ${back ? -40 : 10 + fx} -36 L ${back ? -82 : 70 + fx} -30 L ${back ? -40 : 10 + fx} -26 Z`} fill="#3f9a5b" />
        <path d="M -50 -34 L 50 -34" stroke="#3f9a5b" strokeWidth={6} />
      </g>
    )}
  </g>
);

export const clampN = clamp;

/** posición aproximada de la mano (sin respiración) en coordenadas de la figura, antes de escalar */
export function handPos(pose: Pose, side: 'L' | 'R'): [number, number] {
  const arm = (side === 'L' ? pose.armL : pose.armR) || (side === 'L' ? {a: -12, b: 10} : {a: 12, b: -10});
  const s: [number, number] = [side === 'L' ? -40 : 40, -138];
  const e = dir(arm.a, 72);
  const h = dir(arm.a + arm.b, 68);
  const x = s[0] + e[0] + h[0];
  const y = s[1] + e[1] + h[1];
  const r = rad((pose.lean || 0) - (pose.hipSway || 0) * 0.5);
  return [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r) + (pose.bob || 0)];
}
