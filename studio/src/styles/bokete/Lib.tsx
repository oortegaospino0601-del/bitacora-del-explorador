// Piezas de "Historia: BOKeTE" (ilustración plana, personajes inventados y sin rostro).
// Paleta propia: verdes y azules de río, atardecer y luz suave.
import React from 'react';
import {clamp, lerp, rnd} from '../luciernagas/Lib';

export {clamp, lerp, rnd};
export {ease, easeOut, easeIn, seg, Boy, Heart} from '../luciernagas/Lib';

export const K = {
  deep: '#0E2233',
  teal0: '#123345',
  teal1: '#1C4A57',
  teal2: '#2D6B6E',
  teal3: '#4E8F86',
  moss: '#3F6E52',
  leaf: '#5C9A6A',
  leafL: '#8CC07F',
  pine: '#22443A',
  pine2: '#183329',
  bank: '#2C4A3A',
  bank2: '#203A2E',
  rock: '#4B5A63',
  rockL: '#64747C',
  peach: '#F6C08A',
  coral: '#EE8D6B',
  rose: '#D9737D',
  gold: '#F4B942',
  cream: '#FFF6E6',
  wall: '#2E4A57',
  wall2: '#26404C',
  floor: '#1D323C',
  void: '#040A12',
  dress: '#C8697C',
  dressD: '#A8525F',
  hairG: '#2A1B1E',
  skin: '#C98B66',
  skin2: '#B87A58',
  screen: '#10202C',
  bubbleMe: '#EE8D6B',
};

export const BkDefs: React.FC = () => (
  <svg width={0} height={0} style={{position: 'absolute'}}>
    <defs>
      <linearGradient id="bk-sunset" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#173A52" />
        <stop offset="0.35" stopColor="#3C6C7C" />
        <stop offset="0.62" stopColor="#B98A86" />
        <stop offset="0.82" stopColor="#EE9F6E" />
        <stop offset="1" stopColor="#F8CB8C" />
      </linearGradient>
      <linearGradient id="bk-dusk" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0E2233" />
        <stop offset="0.45" stopColor="#1F4658" />
        <stop offset="0.78" stopColor="#6F6E82" />
        <stop offset="1" stopColor="#E39A74" />
      </linearGradient>
      <linearGradient id="bk-golden" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2A5868" />
        <stop offset="0.4" stopColor="#7FA39A" />
        <stop offset="0.7" stopColor="#F2C48C" />
        <stop offset="1" stopColor="#FBE2A8" />
      </linearGradient>
      <linearGradient id="bk-night" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#08141F" />
        <stop offset="0.6" stopColor="#10283A" />
        <stop offset="1" stopColor="#1C3D52" />
      </linearGradient>
      <linearGradient id="bk-river" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#5E8C93" />
        <stop offset="0.25" stopColor="#2F6672" />
        <stop offset="1" stopColor="#163C4C" />
      </linearGradient>
      <linearGradient id="bk-riverDusk" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#8A7E86" />
        <stop offset="0.2" stopColor="#3B5F6C" />
        <stop offset="1" stopColor="#102C3A" />
      </linearGradient>
      <linearGradient id="bk-riverTop" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#1B4C58" />
        <stop offset="0.5" stopColor="#2C6C73" />
        <stop offset="1" stopColor="#1B4C58" />
      </linearGradient>
      <radialGradient id="bk-sunGlow">
        <stop offset="0" stopColor="#FFE7B0" stopOpacity={0.95} />
        <stop offset="0.35" stopColor="#F7B877" stopOpacity={0.45} />
        <stop offset="1" stopColor="#EE8D6B" stopOpacity={0} />
      </radialGradient>
      <radialGradient id="bk-screenGlow">
        <stop offset="0" stopColor="#D8F0FF" stopOpacity={0.75} />
        <stop offset="0.45" stopColor="#8FC6E6" stopOpacity={0.22} />
        <stop offset="1" stopColor="#6FA8D0" stopOpacity={0} />
      </radialGradient>
      <radialGradient id="bk-warm">
        <stop offset="0" stopColor="#FFE9B8" stopOpacity={1} />
        <stop offset="0.5" stopColor="#F7C98A" stopOpacity={0.55} />
        <stop offset="1" stopColor="#F2A36E" stopOpacity={0} />
      </radialGradient>
      <radialGradient id="bk-void">
        <stop offset="0" stopColor="#000000" />
        <stop offset="0.7" stopColor="#06101A" />
        <stop offset="1" stopColor="#11222E" />
      </radialGradient>
      <radialGradient id="bk-light">
        <stop offset="0" stopColor="#FFF4D6" />
        <stop offset="0.6" stopColor="#FAD594" />
        <stop offset="1" stopColor="#EFA66F" />
      </radialGradient>
      <radialGradient id="bk-vig" cx="0.5" cy="0.5" r="0.75">
        <stop offset="0.55" stopColor="#000" stopOpacity={0} />
        <stop offset="1" stopColor="#000" stopOpacity={0.5} />
      </radialGradient>
      <linearGradient id="bk-ray" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFE6A8" stopOpacity={0.55} />
        <stop offset="1" stopColor="#FFE6A8" stopOpacity={0} />
      </linearGradient>
      <linearGradient id="bk-liveRoom" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#F3B891" />
        <stop offset="1" stopColor="#E28E7E" />
      </linearGradient>
    </defs>
  </svg>
);

// Transformación de cámara: escala y rotación alrededor de un punto de mira (cx, cy) que queda centrado en (540, 960)
export const cam = (cx: number, cy: number, s = 1, rot = 0) =>
  `translate(540 960) rotate(${rot}) scale(${s}) translate(${-cx} ${-cy})`;

export const Sun: React.FC<{x: number; y: number; r?: number; o?: number}> = ({x, y, r = 70, o = 1}) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={r * 6} fill="url(#bk-sunGlow)" />
    <circle cx={x} cy={y} r={r} fill="#FFE2A6" />
  </g>
);

// Colinas lejanas
export const FarHills: React.FC<{y: number; x0?: number; x1?: number; c1?: string; c2?: string}> = ({y, x0 = -1200, x1 = 2400, c1 = '#4F7D7A', c2 = '#3A6662'}) => (
  <g>
    <path d={`M${x0},${y} C${x0 + 300},${y - 120} ${x0 + 700},${y - 160} ${x0 + 1000},${y - 70} C${x0 + 1300},${y + 10} ${x0 + 1600},${y - 190} ${x0 + 2000},${y - 110} C${x0 + 2400},${y - 40} ${x0 + 2800},${y - 150} ${x1},${y - 60} L${x1},${y + 40} L${x0},${y + 40} Z`} fill={c1} opacity={0.75} />
    <path d={`M${x0},${y + 10} C${x0 + 450},${y - 60} ${x0 + 900},${y - 30} ${x0 + 1300},${y - 50} C${x0 + 1800},${y - 80} ${x0 + 2300},${y - 10} ${x1},${y - 30} L${x1},${y + 40} L${x0},${y + 40} Z`} fill={c2} />
  </g>
);

// Árbol frondoso (verde) en silueta suave
export const TreeG: React.FC<{x: number; y: number; s?: number; c?: string; c2?: string}> = ({x, y, s = 1, c = K.pine, c2 = K.pine2}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-14} y={-220} width={28} height={220} fill={c2} />
    <circle cx={0} cy={-300} r={110} fill={c} />
    <circle cx={-90} cy={-240} r={80} fill={c} />
    <circle cx={92} cy={-245} r={84} fill={c} />
    <circle cx={-30} cy={-390} r={80} fill={c} />
    <circle cx={55} cy={-380} r={74} fill={c} />
    <circle cx={30} cy={-260} r={70} fill={c2} opacity={0.35} />
  </g>
);

// Juncos
export const Reeds: React.FC<{t: number; n: number; x0: number; x1: number; y: number; h: number; c: string; seed?: number}> = ({t, n, x0, x1, y, h, c, seed = 2}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const x = lerp(x0, x1, (i + rnd(i, seed) * 0.9) / n);
      const hh = h * (0.45 + rnd(i, seed + 1) * 0.8);
      const sw = Math.sin(t * 1.1 + i * 0.9) * 9 + (rnd(i, seed + 2) - 0.5) * 26;
      return (
        <g key={i}>
          <path d={`M${x - 5},${y} Q${x + sw * 0.3},${y - hh * 0.5} ${x + sw},${y - hh} Q${x + sw * 0.25 + 3},${y - hh * 0.5} ${x + 5},${y} Z`} fill={c} />
          {rnd(i, seed + 5) > 0.7 ? <ellipse cx={x + sw} cy={y - hh} rx={5} ry={16} fill={c} transform={`rotate(${sw * 0.8} ${x + sw} ${y - hh})`} /> : null}
        </g>
      );
    })}
  </g>
);

// Río visto de lado: banda de agua con destellos que se mueven y columna de reflejo del sol
export const River: React.FC<{t: number; y: number; x0?: number; x1?: number; h?: number; sunX?: number; fill?: string; flow?: number; glint?: string}> = ({
  t, y, x0 = -1200, x1 = 2400, h = 2000, sunX, fill = 'url(#bk-river)', flow = 24, glint = '#F7DDB0',
}) => {
  const span = x1 - x0;
  return (
    <g>
      <rect x={x0} y={y} width={span} height={h} fill={fill} />
      {Array.from({length: 70}).map((_, i) => {
        const depth = Math.pow(rnd(i, 7), 1.7);
        const yy = y + 8 + depth * Math.min(h, 900);
        const w = 26 + depth * 120 * rnd(i, 8);
        const xx = x0 + ((rnd(i, 9) * span + t * flow * (0.4 + depth)) % span);
        const a = 0.18 + 0.4 * Math.abs(Math.sin(t * (0.8 + rnd(i, 10)) + i));
        return <rect key={i} x={xx} y={yy} width={w} height={2 + depth * 4} rx={3} fill={i % 3 ? '#CFE7E4' : glint} opacity={a} />;
      })}
      {sunX !== undefined
        ? Array.from({length: 16}).map((_, i) => {
            const yy = y + 10 + i * 24 + i * i * 1.2;
            const w = 150 - i * 6 + Math.sin(t * 3 + i) * 30;
            return <rect key={'s' + i} x={sunX - w / 2 + Math.sin(t * 2 + i * 1.7) * 16} y={yy} width={w} height={5 + i * 0.5} rx={3} fill="#FFE2A6" opacity={0.75 - i * 0.04} />;
          })
        : null}
    </g>
  );
};

// Orilla con hierba
export const Bank: React.FC<{y: number; x0?: number; x1?: number; c?: string; c2?: string; wave?: number}> = ({y, x0 = -1200, x1 = 2400, c = K.bank, c2 = K.bank2, wave = 22}) => {
  const pts: string[] = [];
  const n = 24;
  for (let i = 0; i <= n; i++) {
    const x = lerp(x0, x1, i / n);
    pts.push(`${x},${y + Math.sin(i * 1.3) * wave + Math.cos(i * 0.7) * wave * 0.6}`);
  }
  return (
    <g>
      <path d={`M${x0},${y + 1200} L${pts.join(' L')} L${x1},${y + 1200} Z`} fill={c} />
      <path d={`M${x0},${y + 1200} L${pts.map((p) => {
        const [a, b] = p.split(',').map(Number);
        return `${a},${b + 40}`;
      }).join(' L')} L${x1},${y + 1200} Z`} fill={c2} />
    </g>
  );
};

export const Rock: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = K.rock}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-130,0 C-140,-50 -90,-92 -20,-96 C50,-100 120,-70 132,-20 C138,0 130,6 120,6 L-120,6 Z" fill={c} />
    <path d="M-80,-60 C-40,-84 30,-86 70,-66" fill="none" stroke={K.rockL} strokeWidth={10} strokeLinecap="round" opacity={0.6} />
  </g>
);

// Hoja flotante
export const Leaf: React.FC<{x: number; y: number; r?: number; s?: number; c?: string; o?: number}> = ({x, y, r = 0, s = 1, c = K.leaf, o = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} opacity={o}>
    <path d="M-30,0 C-18,-18 18,-18 30,0 C18,18 -18,18 -30,0 Z" fill={c} />
    <line x1={-26} y1={0} x2={26} y2={0} stroke="rgba(0,0,0,0.22)" strokeWidth={2.5} />
  </g>
);

// Boquete: abertura irregular. open 0..1; inner: 'void' (oscuro) o 'light' (luz cálida)
export const holePath = (cx: number, cy: number, r: number, open: number, seed = 1, n = 28) => {
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + (rnd(i, seed) - 0.5) * 0.18;
    const jag = i % 2 ? 0.74 + rnd(i, seed + 1) * 0.16 : 0.92 + rnd(i, seed + 2) * 0.2;
    const rr = r * open * jag;
    pts.push(`${(cx + Math.cos(a) * rr * 1.04).toFixed(1)},${(cy + Math.sin(a) * rr * 0.92).toFixed(1)}`);
  }
  return `M${pts.join(' L')} Z`;
};

export const Cracks: React.FC<{cx: number; cy: number; r: number; p: number; seed?: number; c?: string; w?: number}> = ({cx, cy, r, p, seed = 3, c = '#0B1A24', w = 6}) => (
  <g>
    {Array.from({length: 9}).map((_, i) => {
      const a = (i / 9) * Math.PI * 2 + rnd(i, seed) * 0.5;
      const L = r * (0.9 + rnd(i, seed + 1) * 0.9) * p;
      const pts: string[] = [];
      for (let k = 0; k <= 5; k++) {
        const d = (k / 5) * L + r * 0.55;
        const off = (rnd(i * 7 + k, seed + 2) - 0.5) * 50;
        pts.push(`${cx + Math.cos(a) * d - Math.sin(a) * off},${cy + Math.sin(a) * d + Math.cos(a) * off}`);
      }
      return p > 0.01 ? <polyline key={i} points={pts.join(' ')} fill="none" stroke={c} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" /> : null;
    })}
  </g>
);

// Siluetas mínimas de la pareja para fotos pequeñas
export const MiniCouple: React.FC<{x: number; y: number; s?: number; her?: number; sit?: boolean}> = ({x, y, s = 1, her = 1, sit}) => {
  const bodyH = sit ? 60 : 90;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g>
        <rect x={-46} y={-bodyH} width={36} height={bodyH} rx={14} fill="#D2603A" />
        {!sit ? <rect x={-42} y={-6} width={28} height={40} rx={8} fill="#272231" /> : null}
        <circle cx={-28} cy={-bodyH - 22} r={20} fill={K.skin} />
        <path d={`M-49,${-bodyH - 18} C-50,${-bodyH - 48} -6,${-bodyH - 50} -8,${-bodyH - 18} C-18,${-bodyH - 30} -38,${-bodyH - 30} -49,${-bodyH - 18} Z`} fill="#22181C" />
      </g>
      <g opacity={her}>
        <path d={`M8,0 L14,${-bodyH} Q28,${-bodyH - 8} 42,${-bodyH} L50,0 Z`} fill={K.dress} />
        {!sit ? <rect x={18} y={-2} width={22} height={34} rx={8} fill={K.skin2} /> : null}
        <circle cx={28} cy={-bodyH - 22} r={19} fill={K.skin} />
        <path d={`M6,${-bodyH + 14} C2,${-bodyH - 40} 54,${-bodyH - 50} 50,${-bodyH + 14} L44,${-bodyH + 14} C44,${-bodyH - 20} 12,${-bodyH - 20} 12,${-bodyH + 14} Z`} fill={K.hairG} />
        <line x1={-12} y1={-bodyH * 0.45} x2={12} y2={-bodyH * 0.45} stroke={K.skin} strokeWidth={8} strokeLinecap="round" />
      </g>
    </g>
  );
};

// Foto en miniatura (escena de la pareja junto al río). variant cambia luz y fondo.
export const MiniPhoto: React.FC<{x: number; y: number; w: number; h: number; v?: number; her?: number; id: string}> = ({x, y, w, h, v = 0, her = 1, id}) => {
  const skies = [
    ['#3C6C7C', '#EE9F6E', '#F8CB8C'],
    ['#2A5868', '#9FB5A0', '#F2C48C'],
    ['#173A52', '#B98A86', '#EE9F6E'],
    ['#4E8F86', '#CFE0C8', '#F6E2B0'],
  ][v % 4];
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        <clipPath id={`clip-${id}`}>
          <rect x={0} y={0} width={w} height={h} rx={10} />
        </clipPath>
        <linearGradient id={`sky-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={skies[0]} />
          <stop offset="0.7" stopColor={skies[1]} />
          <stop offset="1" stopColor={skies[2]} />
        </linearGradient>
      </defs>
      <g clipPath={`url(#clip-${id})`}>
        <rect x={0} y={0} width={w} height={h} fill={`url(#sky-${id})`} />
        <circle cx={w * (0.3 + 0.4 * ((v * 0.37) % 1))} cy={h * 0.55} r={w * 0.09} fill="#FFE2A6" />
        <rect x={0} y={h * 0.62} width={w} height={h * 0.38} fill="#2F6672" />
        <rect x={0} y={h * 0.62} width={w} height={4} fill="#CFE7E4" opacity={0.5} />
        <path d={`M0,${h * 0.86} Q${w * 0.5},${h * 0.8} ${w},${h * 0.88} L${w},${h} L0,${h} Z`} fill={K.bank} />
        <MiniCouple x={w * 0.5} y={h * 0.86} s={(h / 260) * 1.05} her={her} sit={v % 2 === 1} />
      </g>
    </g>
  );
};

// Teléfono genérico (sin marca). Contenido en coordenadas de pantalla (0..sw, 0..sh)
export const Phone: React.FC<{x: number; y: number; w: number; h: number; rot?: number; glow?: number; children?: React.ReactNode; id: string}> = ({x, y, w, h, rot = 0, glow = 0.6, children, id}) => {
  const pad = w * 0.045;
  const sw = w - pad * 2;
  const sh = h - pad * 2;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      {glow > 0 ? <ellipse cx={0} cy={0} rx={w * 1.1} ry={h * 0.85} fill="url(#bk-screenGlow)" opacity={glow} /> : null}
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w * 0.12} fill="#0A1218" stroke="#35505C" strokeWidth={4} />
      <defs>
        <clipPath id={`ph-${id}`}>
          <rect x={0} y={0} width={sw} height={sh} rx={w * 0.09} />
        </clipPath>
      </defs>
      <g transform={`translate(${-w / 2 + pad} ${-h / 2 + pad})`}>
        <g clipPath={`url(#ph-${id})`}>
          <rect x={0} y={0} width={sw} height={sh} fill={K.screen} />
          {children}
        </g>
      </g>
      <rect x={-w * 0.14} y={-h / 2 + pad + 10} width={w * 0.28} height={w * 0.05} rx={w * 0.025} fill="#05090C" />
    </g>
  );
};

// Personaje inventado: chica sin rostro (cabello largo oscuro, vestido rosa). Mismo trazo que el chico.
type Arm = [number, number];
const armP = (sx: number, sy: number, side: number, a: number, e: number, L1 = 66, L2 = 60) => {
  const r = (a * Math.PI) / 180;
  const ex = sx + side * Math.sin(r) * L1;
  const ey = sy + Math.cos(r) * L1;
  const r2 = ((a + e) * Math.PI) / 180;
  return {ex, ey, hx: ex + side * Math.sin(r2) * L2, hy: ey + Math.cos(r2) * L2};
};

export const Girl: React.FC<{
  x: number;
  y: number;
  s?: number;
  view?: 'front' | 'back' | 'side';
  armL?: Arm;
  armR?: Arm;
  legL?: number;
  legR?: number;
  sit?: boolean;
  flip?: boolean;
  hold?: React.ReactNode;
  crossed?: number; // dedos cruzados a la espalda (vista de espalda)
  glow?: number;
  hairSway?: number;
}> = ({x, y, s = 1, view = 'front', armL = [10, 0], armR = [10, 0], legL = 0, legR = 0, sit, flip, hold, crossed = 0, glow = 0, hairSway = 0}) => {
  const hipY = sit ? -92 : -140;
  const shY = hipY - 100;
  const headY = shY - 44;
  const side = view === 'side';
  const W = side ? 58 : 92;
  const legs = () => {
    if (sit) {
      return side ? (
        <g>
          <line x1={0} y1={hipY} x2={72} y2={hipY + 4} stroke={K.skin2} strokeWidth={22} strokeLinecap="round" />
          <line x1={72} y1={hipY + 4} x2={74} y2={-6} stroke={K.skin2} strokeWidth={20} strokeLinecap="round" />
          <ellipse cx={84} cy={-4} rx={20} ry={8} fill="#3A2A2E" />
        </g>
      ) : (
        <g>
          {[-16, 16].map((lx) => (
            <g key={lx}>
              <line x1={lx * 1.2} y1={hipY + 20} x2={lx * 1.2} y2={-6} stroke={K.skin2} strokeWidth={20} strokeLinecap="round" />
              <ellipse cx={lx * 1.2} cy={-4} rx={17} ry={8} fill="#3A2A2E" />
            </g>
          ))}
        </g>
      );
    }
    const leg = (lx: number, ang: number, k: string) => {
      const r = (ang * Math.PI) / 180;
      const fx = lx + Math.sin(r) * 140;
      const fy = hipY + Math.cos(r) * 140;
      return (
        <g key={k}>
          <line x1={lx} y1={hipY} x2={fx} y2={fy - 4} stroke={K.skin2} strokeWidth={21} strokeLinecap="round" />
          <ellipse cx={fx + (side ? 8 : 0)} cy={fy - 4} rx={side ? 20 : 17} ry={8} fill="#3A2A2E" />
        </g>
      );
    };
    return side ? (
      <g>
        {leg(-3, legL, 'l')}
        {leg(3, legR, 'r')}
      </g>
    ) : (
      <g>
        {leg(-16, legL, 'l')}
        {leg(16, legR, 'r')}
      </g>
    );
  };
  const arm = (sg: number, ang: Arm, k: string) => {
    const sx = side ? 0 : sg * (W / 2 - 6);
    const p = armP(sx, shY + 14, sg, ang[0], ang[1]);
    return (
      <g key={k}>
        <line x1={sx} y1={shY + 14} x2={p.ex} y2={p.ey} stroke={K.dress} strokeWidth={19} strokeLinecap="round" />
        <line x1={p.ex} y1={p.ey} x2={p.hx} y2={p.hy} stroke={K.skin} strokeWidth={15} strokeLinecap="round" />
        <circle cx={p.hx} cy={p.hy} r={11} fill={K.skin} />
      </g>
    );
  };
  const pR = armP(side ? 0 : W / 2 - 6, shY + 14, 1, armR[0], armR[1]);
  const dressBottom = sit ? hipY + 26 : hipY + 46;
  const dress = `M${-W / 2 + 8},${shY + 6} Q${-W / 2 + 8},${shY} ${-W / 2 + 22},${shY} L${W / 2 - 22},${shY} Q${W / 2 - 8},${shY} ${W / 2 - 8},${shY + 6} L${W * 0.62},${dressBottom} Q0,${dressBottom + 12} ${-W * 0.62},${dressBottom} Z`;
  const hairBack = (
    <path
      d={`M${-40},${headY - 6} C${-48},${headY - 50} ${44},${headY - 54} ${40},${headY - 6} C${44 + hairSway},${headY + 50} ${40 + hairSway},${headY + 92} ${30 + hairSway},${headY + 108} L${-30 + hairSway},${headY + 108} C${-40 + hairSway},${headY + 92} ${-46 + hairSway},${headY + 50} ${-40},${headY - 6} Z`}
      fill={K.hairG}
    />
  );
  const head = () => {
    if (view === 'back')
      return (
        <g>
          <rect x={-10} y={headY + 22} width={20} height={24} fill={K.skin} />
          {hairBack}
        </g>
      );
    if (side)
      return (
        <g>
          <path d={`M-36,${headY - 4} C-40,${headY + 50} -34,${headY + 90} ${-26 + hairSway},${headY + 104} L${2 + hairSway},${headY + 104} C-2,${headY + 70} 0,${headY + 30} 0,${headY} Z`} fill={K.hairG} />
          <rect x={-8} y={headY + 20} width={18} height={26} fill={K.skin} />
          <circle cx={5} cy={headY} r={32} fill={K.skin} />
          <path d={`M-34,${headY + 10} C-44,${headY - 30} -14,${headY - 44} 10,${headY - 36} C30,${headY - 32} 40,${headY - 18} 38,${headY - 6} C22,${headY - 16} 4,${headY - 12} -4,${headY + 4} C-14,${headY + 2} -24,${headY + 8} -34,${headY + 10} Z`} fill={K.hairG} />
        </g>
      );
    return (
      <g>
        {hairBack}
        <rect x={-10} y={headY + 20} width={20} height={24} fill={K.skin} />
        <circle cx={0} cy={headY} r={32} fill={K.skin} />
        <path d={`M-36,${headY + 4} C-40,${headY - 34} -10,${headY - 44} 4,${headY - 40} C28,${headY - 38} 40,${headY - 18} 36,${headY + 4} C26,${headY - 12} 10,${headY - 16} 0,${headY - 8} C-12,${headY - 16} -28,${headY - 8} -36,${headY + 4} Z`} fill={K.hairG} />
      </g>
    );
  };
  // brazos a la espalda con dedos cruzados
  const behind = crossed > 0 && view === 'back';
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {glow > 0 ? <circle cx={0} cy={headY + 20} r={170} fill="url(#bk-screenGlow)" opacity={glow} /> : null}
      {legs()}
      {(view === 'back' || side) && !behind ? arm(-1, armL, 'al') : null}
      <path d={dress} fill={K.dress} />
      {view === 'front' ? <path d={`M${-W / 2 + 14},${hipY - 6} Q0,${hipY + 4} ${W / 2 - 14},${hipY - 6}`} stroke={K.dressD} strokeWidth={6} fill="none" /> : null}
      {head()}
      {view === 'front' ? arm(-1, armL, 'al') : null}
      {behind ? (
        <g>
          <path d={`M${-W / 2 + 4},${shY + 14} Q${-W / 2 - 6},${hipY - 30} -10,${hipY - 4}`} stroke={K.dress} strokeWidth={19} fill="none" strokeLinecap="round" />
          <path d={`M${W / 2 - 4},${shY + 14} Q${W / 2 + 6},${hipY - 30} 10,${hipY - 4}`} stroke={K.dress} strokeWidth={19} fill="none" strokeLinecap="round" />
          <circle cx={-12} cy={hipY - 2} r={13} fill={K.skin} />
          <circle cx={12} cy={hipY - 2} r={13} fill={K.skin} />
          {/* dedos cruzados */}
          <g opacity={crossed}>
            <line x1={14} y1={hipY - 10} x2={6} y2={hipY + 26} stroke={K.skin} strokeWidth={8} strokeLinecap="round" />
            <line x1={4} y1={hipY - 10} x2={16} y2={hipY + 26} stroke={K.skin2} strokeWidth={8} strokeLinecap="round" />
          </g>
        </g>
      ) : view !== 'front' ? arm(1, armR, 'ar') : arm(1, armR, 'ar')}
      {hold ? <g transform={`translate(${pR.hx} ${pR.hy})`}>{hold}</g> : null}
    </g>
  );
};

// Pétalos / motas de luz que se desprenden (para que ella se desvanezca)
export const Motes: React.FC<{x: number; y: number; p: number; n?: number; c?: string; spread?: number; seed?: number}> = ({x, y, p, n = 36, c = '#F3B4A8', spread = 160, seed = 5}) =>
  p <= 0 || p >= 1 ? null : (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const a = rnd(i, seed) * Math.PI * 2;
        const r0 = rnd(i, seed + 1) * spread * 0.5;
        const dx = Math.cos(a) * r0 - p * (80 + rnd(i, seed + 2) * 220);
        const dy = Math.sin(a) * r0 * 1.6 - p * (120 + rnd(i, seed + 3) * 260);
        return <ellipse key={i} cx={x + dx} cy={y + dy} rx={6 + rnd(i, seed + 4) * 6} ry={3.5} fill={i % 3 ? c : '#FFE2A6'} opacity={Math.sin(p * Math.PI) * 0.9} transform={`rotate(${p * 300 + i * 20} ${x + dx} ${y + dy})`} />;
      })}
    </g>
  );

// Luz flotante suave
export const Sparkle: React.FC<{x: number; y: number; r: number; a: number; c?: string}> = ({x, y, r, a, c = '#FFE9B8'}) =>
  a <= 0.01 ? null : (
    <g opacity={Math.min(1, a)}>
      <circle cx={x} cy={y} r={r * 4.5} fill="url(#bk-warm)" opacity={0.6} />
      <circle cx={x} cy={y} r={r} fill={c} />
    </g>
  );
