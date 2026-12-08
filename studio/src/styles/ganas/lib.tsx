import React from 'react';
import {Easing, interpolate} from 'remotion';

export const W = 1080;
export const H = 1920;
export const FPS = 30;

// Paleta propia de "Ganas": madrugada azul/morada, neón rojo apagado, luz fría de pantalla
export const C = {
  night0: '#05070f',
  night1: '#0a0f24',
  night2: '#131a3d',
  indigo: '#1f2556',
  violet: '#3a2b6e',
  purple: '#5f3a98',
  orchid: '#8a5bc4',
  screen: '#cfe6ff',
  screenMid: '#8fc3ff',
  screenDeep: '#3d7fe0',
  neonRed: '#d2445f',
  neonRedDim: '#8f2a43',
  rose: '#ff7d9c',
  warm: '#ffb38a',
  // personajes
  skin: '#8d5b45',
  skinShade: '#6a3f30',
  skinLight: '#a87560',
  hair: '#17121d',
  hoodie: '#3d4670',
  hoodieShade: '#282e50',
  hoodieLight: '#56608f',
  string: '#d8dcec',
  pants: '#1b1d30',
  jacket: '#5a3f86', // chaqueta morada (la que compartían)
  jacketShade: '#3e2a61',
  herSkin: '#c48d6c',
  herSkinShade: '#9c6a50',
  herHair: '#2b1820',
  herTop: '#e4d3c6',
  herTopShade: '#b9a497',
};

// colores del símbolo recurrente: la llamada entrante cambia de color en cada escena
export const CALL = {
  hook: '#9fd2ff', // frío de pantalla
  antes: '#ff8fb3', // rosado cálido del recuerdo
  ruptura: '#e2485f', // rojo neón
  piense: '#b48cff', // violeta del deseo
  final: '#ffffff',
};

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = Easing.bezier(0.45, 0, 0.2, 1);
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeIn = Easing.bezier(0.55, 0, 0.9, 0.4);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);

/** interpolación con easing natural y sin extrapolar */
export const ev = (
  t: number,
  t0: number,
  t1: number,
  a: number,
  b: number,
  easing: (x: number) => number = smooth,
) => interpolate(t, [t0, t1], [a, b], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing});

/** varios tramos: keys [[t, v], ...] con easing por tramo */
export const kf = (t: number, keys: [number, number][], easing: (x: number) => number = smooth) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) return ev(t, keys[i - 1][0], keys[i][0], keys[i - 1][1], keys[i][1], easing);
  }
  return keys[keys.length - 1][1];
};

/** ruido orgánico suave (suma de senos con frecuencias irracionales), rango ~[-1,1] */
export const nz = (t: number, seed = 0) =>
  (Math.sin(t * 1.13 + seed * 12.9898) * 0.5 +
    Math.sin(t * 2.31 + seed * 78.233) * 0.3 +
    Math.sin(t * 4.07 + seed * 37.719) * 0.2);

export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const mix = (a: string, b: string, k: number) => {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (p: number, s: number) => (p >> s) & 255;
  const m = (s: number) => Math.round(ch(pa, s) + (ch(pb, s) - ch(pa, s)) * clamp(k));
  return `#${((m(16) << 16) | (m(8) << 8) | m(0)).toString(16).padStart(6, '0')}`;
};

export type Cam = {x: number; y: number; z: number; r?: number};

/** Capa con parallax: depth 0 = infinito (no se mueve), 1 = plano de referencia, >1 primer plano */
export const Layer: React.FC<{cam: Cam; depth: number; children: React.ReactNode; style?: React.CSSProperties}> = ({
  cam,
  depth,
  children,
  style,
}) => {
  const s = 1 + (cam.z - 1) * depth;
  const tx = -cam.x * depth;
  const ty = -cam.y * depth;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        transformOrigin: '540px 960px',
        transform: `translate(${tx}px, ${ty}px) scale(${s}) rotate(${(cam.r ?? 0) * Math.min(1, depth)}deg)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const Svg: React.FC<{children: React.ReactNode; style?: React.CSSProperties; vb?: string}> = ({children, style, vb}) => (
  <svg width={W} height={H} viewBox={vb ?? `0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, overflow: 'visible', ...style}}>
    {children}
  </svg>
);

/** brillo suave sin filtros caros: gradiente radial */
export const Glow: React.FC<{id: string; cx: number; cy: number; r: number; color: string; o?: number; rx?: number; ry?: number}> = ({
  id,
  cx,
  cy,
  r,
  color,
  o = 1,
  rx,
  ry,
}) => (
  <>
    <defs>
      <radialGradient id={id}>
        <stop offset="0%" stopColor={color} stopOpacity={o} />
        <stop offset="35%" stopColor={color} stopOpacity={o * 0.45} />
        <stop offset="70%" stopColor={color} stopOpacity={o * 0.12} />
        <stop offset="100%" stopColor={color} stopOpacity={0} />
      </radialGradient>
    </defs>
    <ellipse cx={cx} cy={cy} rx={rx ?? r} ry={ry ?? r} fill={`url(#${id})`} />
  </>
);
