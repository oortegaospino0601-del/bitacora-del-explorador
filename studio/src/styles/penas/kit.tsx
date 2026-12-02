// Piezas compartidas del estilo "penas": paleta papel viejo / sepia / lámpara / madrugada,
// utilidades de animación y personajes genéricos inventados (sin rasgos faciales).
import React from 'react';
import {Easing, interpolate} from 'remotion';

export const C = {
  paper: '#efe2c6',
  paper2: '#e4d2ad',
  paperDark: '#cdb489',
  sepia: '#b98f5a',
  sepiaDeep: '#7a5634',
  brown: '#3a2a1e',
  brownDeep: '#241911',
  ink: '#1c1611',
  lamp: '#f2b45a',
  lampGlow: '#ffd892',
  night: '#121a2b',
  midnight: '#1c2842',
  dawnBlue: '#3a4d72',
  dawnRose: '#c98a86',
  peach: '#f3bd8f',
  gold: '#e8b04a',
  cream: '#f6ead2',
  hoodie: '#3d5c6b',
  hoodieDark: '#2b4350',
  beanie: '#c3873a',
  skin: '#b98a68',
  hair: '#2b2019',
  herHair: '#6a3a2a',
  herSweater: '#e7d8bd',
  herScarf: '#7f9b85',
  live: '#e5484d',
};

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const ease = Easing.bezier(0.45, 0, 0.2, 1);
export const easeOut = Easing.bezier(0.15, 0.7, 0.25, 1);
export const ramp = (f: number, a: number, b: number, from = 0, to = 1, e = ease) =>
  interpolate(f, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// pseudo-aleatorio estable
export const rnd = (i: number, salt = 1) => {
  const x = Math.sin(i * 127.1 * salt + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export type SceneProps = {f: number; d: number; fps: number};

// Cámara: transforma todo el escenario (pan, zoom, giro) alrededor de un punto.
export const Cam: React.FC<{x?: number; y?: number; s?: number; r?: number; ox?: number; oy?: number; blur?: number; children: React.ReactNode}> = ({
  x = 0,
  y = 0,
  s = 1,
  r = 0,
  ox = 540,
  oy = 960,
  blur = 0,
  children,
}) => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      transformOrigin: `${ox}px ${oy}px`,
      transform: `translate(${x}px, ${y}px) rotate(${r}deg) scale(${s})`,
      filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
    }}
  >
    {children}
  </div>
);

export const Svg: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, overflow: 'visible', ...style}}>
    {children}
  </svg>
);

// Defs comunes (filtros de brillo y difuminado)
export const Defs: React.FC<{id: string}> = ({id}) => (
  <defs>
    <filter id={`${id}-glow`} x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="18" />
    </filter>
    <filter id={`${id}-soft`} x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="6" />
    </filter>
    <filter id={`${id}-smoke`} x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="10" />
    </filter>
    <radialGradient id={`${id}-lamp`} cx="50%" cy="0%" r="100%">
      <stop offset="0%" stopColor={C.lampGlow} stopOpacity="0.75" />
      <stop offset="55%" stopColor={C.lamp} stopOpacity="0.18" />
      <stop offset="100%" stopColor={C.lamp} stopOpacity="0" />
    </radialGradient>
    <radialGradient id={`${id}-halo`} cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor={C.lampGlow} stopOpacity="0.9" />
      <stop offset="45%" stopColor={C.lamp} stopOpacity="0.35" />
      <stop offset="100%" stopColor={C.lamp} stopOpacity="0" />
    </radialGradient>
    <radialGradient id={`${id}-blue`} cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="#9fc3ff" stopOpacity="0.75" />
      <stop offset="100%" stopColor="#9fc3ff" stopOpacity="0" />
    </radialGradient>
  </defs>
);

// Partículas de polvo flotando en la luz
export const Dust: React.FC<{f: number; n?: number; x0?: number; y0?: number; w?: number; h?: number; color?: string; seed?: number; op?: number}> = ({
  f,
  n = 26,
  x0 = 0,
  y0 = 0,
  w = 1080,
  h = 1920,
  color = C.lampGlow,
  seed = 3,
  op = 0.7,
}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const sp = 0.25 + rnd(i, seed) * 0.6;
      const x = x0 + ((rnd(i, seed + 1) * w + Math.sin((f + i * 20) / 40) * 30) % w);
      const y = y0 + (((rnd(i, seed + 2) * h - f * sp) % h) + h) % h;
      const r = 1.5 + rnd(i, seed + 3) * 3.5;
      const tw = 0.4 + 0.6 * Math.abs(Math.sin((f + i * 13) / 22));
      return <circle key={i} cx={x} cy={y} r={r} fill={color} opacity={op * tw} />;
    })}
  </g>
);

// Escritor sentado de perfil (mirando a la derecha). (x,y) = punto del asiento.
export const Writer: React.FC<{x: number; y: number; s?: number; f: number; writing?: boolean; lean?: number; lit?: string; flip?: boolean}> = ({
  x,
  y,
  s = 1,
  f,
  writing = true,
  lean = 0,
  lit,
  flip = false,
}) => {
  const breath = Math.sin(f / 18) * 2;
  const hx = writing ? Math.sin(f / 3.2) * 9 + Math.sin(f / 11) * 14 : 0;
  const hy = writing ? Math.abs(Math.sin(f / 3.2)) * -4 : 0;
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
      {/* silla */}
      <rect x={-70} y={-10} width={120} height={16} rx={6} fill={C.brownDeep} />
      <rect x={-70} y={-170} width={16} height={170} rx={6} fill={C.brownDeep} />
      <rect x={-60} y={6} width={12} height={150} fill={C.brownDeep} />
      <rect x={30} y={6} width={12} height={150} fill={C.brownDeep} />
      {/* piernas */}
      <path d="M-30,-6 L80,-6 L84,26 L-30,26 Z" fill="#26323d" />
      <path d="M62,0 L88,0 L96,150 L72,150 Z" fill="#26323d" />
      <ellipse cx={96} cy={152} rx={26} ry={10} fill={C.ink} />
      <g transform={`rotate(${lean + breath * 0.3}, 0, -10)`}>
        {/* torso con sudadera */}
        <path d={`M-48,0 C-56,-90 -40,-170 10,-180 C52,-184 64,-120 58,-60 L52,0 Z`} fill={C.hoodie} />
        <path d="M-38,-150 C-30,-178 0,-196 24,-186 C6,-176 -18,-162 -38,-150 Z" fill={C.hoodieDark} />
        {/* cabeza */}
        <g transform={`translate(${18},${-222 + breath})`}>
          <ellipse cx={0} cy={0} rx={40} ry={46} fill={C.skin} />
          <path d="M-42,-4 C-44,-40 -16,-62 12,-58 C38,-54 46,-30 42,-14 C24,-24 -6,-26 -42,-4 Z" fill={C.hair} />
          {/* gorro */}
          <path d="M-44,-10 C-48,-58 -10,-80 18,-74 C46,-68 52,-38 46,-16 Z" fill={C.beanie} />
          <rect x={-46} y={-22} width={94} height={16} rx={8} fill="#a66f2c" />
          {/* oreja */}
          <ellipse cx={-8} cy={6} rx={8} ry={11} fill="#a77a5a" />
          {lit && <ellipse cx={30} cy={6} rx={18} ry={34} fill={lit} opacity={0.35} />}
        </g>
        {/* brazo */}
        <path d={`M10,-150 C40,-120 70,-80 ${120 + hx},${-70 + hy}`} stroke={C.hoodie} strokeWidth={30} strokeLinecap="round" fill="none" />
        <circle cx={124 + hx} cy={-72 + hy} r={13} fill={C.skin} />
        {writing && <line x1={120 + hx} y1={-64 + hy} x2={140 + hx} y2={-96 + hy} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />}
      </g>
    </g>
  );
};

// Persona de pie, de frente/espaldas (sin rostro). pose: 'stand' | 'armsUp' | 'phone'
export const Stander: React.FC<{x: number; y: number; s?: number; f: number; pose?: 'stand' | 'armsUp' | 'phone' | 'mic' | 'cup'; armsT?: number; tone?: string; faded?: number}> = ({
  x,
  y,
  s = 1,
  f,
  pose = 'stand',
  armsT = 1,
  tone,
  faded = 0,
}) => {
  const sway = Math.sin(f / 20) * 1.5;
  const body = tone ?? C.hoodie;
  const up = pose === 'armsUp' ? armsT : 0;
  const armL = `M-46,-250 C${-70 - up * 10},${-200 - up * 120} ${-80 - up * 30},${-150 - up * 230} ${-70 - up * 40},${-110 - up * 300}`;
  const armR = `M46,-250 C${70 + up * 10},${-200 - up * 120} ${80 + up * 30},${-150 - up * 230} ${70 + up * 40},${-110 - up * 300}`;
  return (
    <g transform={`translate(${x},${y}) scale(${s}) rotate(${sway},0,0)`} opacity={1 - faded * 0.55}>
      <ellipse cx={0} cy={4} rx={70} ry={12} fill="#000" opacity={0.25} />
      <path d="M-40,-150 L-12,-150 L-16,0 L-44,0 Z" fill="#26323d" />
      <path d="M12,-150 L40,-150 L44,0 L16,0 Z" fill="#26323d" />
      <path d="M-58,-150 C-64,-220 -52,-280 0,-290 C52,-280 64,-220 58,-150 Z" fill={body} />
      {pose === 'phone' ? (
        <>
          <path d="M-46,-250 C-70,-200 -40,-180 -10,-200" stroke={body} strokeWidth={26} strokeLinecap="round" fill="none" />
          <path d="M46,-250 C70,-200 40,-180 10,-200" stroke={body} strokeWidth={26} strokeLinecap="round" fill="none" />
          <rect x={-18} y={-236} width={36} height={56} rx={6} fill="#0d0f14" />
          <ellipse cx={0} cy={-330} rx={60} ry={50} fill="#9fc3ff" opacity={0.25} />
        </>
      ) : pose === 'mic' ? (
        <>
          <path d="M-46,-250 C-70,-200 -66,-160 -56,-130" stroke={body} strokeWidth={26} strokeLinecap="round" fill="none" />
          <path d="M46,-250 C80,-260 90,-300 70,-330" stroke={body} strokeWidth={26} strokeLinecap="round" fill="none" />
        </>
      ) : pose === 'cup' ? (
        <>
          <path d="M-46,-250 C-70,-200 -66,-160 -56,-130" stroke={body} strokeWidth={26} strokeLinecap="round" fill="none" />
          <path d="M46,-250 C70,-210 60,-190 40,-180" stroke={body} strokeWidth={26} strokeLinecap="round" fill="none" />
          <path d="M28,-206 L56,-206 L52,-170 L32,-170 Z" fill="#cfc7bf" />
        </>
      ) : (
        <>
          <path d={armL} stroke={body} strokeWidth={26} strokeLinecap="round" fill="none" />
          <path d={armR} stroke={body} strokeWidth={26} strokeLinecap="round" fill="none" />
          <circle cx={-70 - up * 40} cy={-110 - up * 300} r={13} fill={C.skin} />
          <circle cx={70 + up * 40} cy={-110 - up * 300} r={13} fill={C.skin} />
        </>
      )}
      <g transform="translate(0,-336)">
        <ellipse cx={0} cy={0} rx={40} ry={46} fill={C.skin} />
        <path d="M-46,-6 C-50,-56 -14,-76 14,-72 C44,-66 52,-36 46,-8 Z" fill={C.beanie} />
        <rect x={-48} y={-20} width={96} height={16} rx={8} fill="#a66f2c" />
      </g>
    </g>
  );
};

// Ella: personaje inventado, pelo largo, bufanda (sin rostro)
export const Her: React.FC<{x: number; y: number; s?: number; f: number; bust?: boolean}> = ({x, y, s = 1, f, bust = false}) => {
  const sway = Math.sin(f / 24) * 1.2;
  return (
    <g transform={`translate(${x},${y}) scale(${s}) rotate(${sway})`}>
      {!bust && (
        <>
          <path d="M-36,-150 L-10,-150 L-14,0 L-40,0 Z" fill="#5a4a44" />
          <path d="M10,-150 L36,-150 L40,0 L14,0 Z" fill="#5a4a44" />
        </>
      )}
      <path d="M-62,-80 C-70,-200 -54,-280 0,-290 C54,-280 70,-200 62,-80 Z" fill={C.herSweater} />
      <path d="M-50,-140 C-70,-220 -60,-330 0,-350 C60,-330 70,-220 50,-140 C30,-200 -30,-200 -50,-140 Z" fill={C.herHair} />
      <path d="M-40,-280 C-20,-262 20,-262 40,-280 L36,-250 C16,-236 -16,-236 -36,-250 Z" fill={C.herScarf} />
      <path d="M18,-252 L34,-180 L14,-178 Z" fill={C.herScarf} />
      <g transform="translate(0,-336)">
        <ellipse cx={0} cy={0} rx={38} ry={44} fill="#c49674" />
        <path d="M-44,10 C-50,-44 -20,-66 6,-64 C38,-60 50,-30 44,10 C30,-20 -26,-24 -44,10 Z" fill={C.herHair} />
      </g>
    </g>
  );
};

// Libreta vista desde arriba, abierta (spread). glow 0..1 = luz de las páginas
export const OpenBook: React.FC<{cx: number; cy: number; w?: number; h?: number; glow?: number; lines?: number; id: string}> = ({
  cx,
  cy,
  w = 300,
  h = 410,
  glow = 0,
  lines = 0,
  id,
}) => (
  <g>
    <ellipse cx={cx} cy={cy + 10} rx={w * 1.5} ry={h * 0.8} fill={`url(#${id}-halo)`} opacity={glow * 0.9} />
    <rect x={cx - w - 16} y={cy - h / 2 - 12} width={w * 2 + 32} height={h + 24} rx={14} fill="#5a3324" />
    <rect x={cx - w} y={cy - h / 2} width={w} height={h} rx={6} fill={C.paper} />
    <rect x={cx} y={cy - h / 2} width={w} height={h} rx={6} fill={C.paper2} />
    <rect x={cx - 4} y={cy - h / 2} width={8} height={h} fill={C.paperDark} opacity={0.7} />
    {Array.from({length: 11}).map((_, i) => (
      <g key={i}>
        <line x1={cx - w + 30} x2={cx - 24} y1={cy - h / 2 + 46 + i * 32} y2={cy - h / 2 + 46 + i * 32} stroke={C.sepia} strokeOpacity={0.25} strokeWidth={2} />
        <line x1={cx + 24} x2={cx + w - 30} y1={cy - h / 2 + 46 + i * 32} y2={cy - h / 2 + 46 + i * 32} stroke={C.sepia} strokeOpacity={0.25} strokeWidth={2} />
      </g>
    ))}
    {Array.from({length: 22}).map((_, i) => {
      const t = clamp01(lines * 22 - i);
      if (t <= 0) return null;
      const left = i < 11;
      const row = i % 11;
      const x1 = left ? cx - w + 34 : cx + 28;
      const len = (w - 70) * (0.55 + rnd(i, 9) * 0.45) * t;
      const yy = cy - h / 2 + 40 + row * 32;
      const d = `M${x1},${yy} ` + Array.from({length: 8}).map((__, k) => `Q${x1 + (len * (k + 0.5)) / 8},${yy + (k % 2 ? -7 : 7)} ${x1 + (len * (k + 1)) / 8},${yy}`).join(' ');
      return <path key={i} d={d} stroke={glow > 0.2 ? '#b67a1f' : C.ink} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.85} />;
    })}
    <rect x={cx - w} y={cy - h / 2} width={w * 2} height={h} fill={C.lampGlow} opacity={glow * 0.45} />
  </g>
);

// Celular genérico (sin marca). children dentro de la pantalla (coords locales 0..w,0..h)
export const Phone: React.FC<{x: number; y: number; w?: number; h?: number; r?: number; children?: React.ReactNode; clipId: string; screen?: string}> = ({
  x,
  y,
  w = 420,
  h = 860,
  r = 0,
  children,
  clipId,
  screen = '#10141d',
}) => (
  <g transform={`translate(${x},${y}) rotate(${r})`}>
    <defs>
      <clipPath id={clipId}>
        <rect x={0} y={0} width={w} height={h} rx={44} />
      </clipPath>
    </defs>
    <rect x={-18} y={-18} width={w + 36} height={h + 36} rx={60} fill="#0b0c10" />
    <rect x={-14} y={-14} width={w + 28} height={h + 28} rx={58} fill="none" stroke="#3b3f4a" strokeWidth={3} />
    <g clipPath={`url(#${clipId})`}>
      <rect x={0} y={0} width={w} height={h} fill={screen} />
      {children}
    </g>
    <rect x={w / 2 - 60} y={12} width={120} height={30} rx={15} fill="#0b0c10" />
  </g>
);

// Barras "de texto" ilegibles
export const Lines: React.FC<{x: number; y: number; w: number; n: number; gap?: number; color?: string; t?: number; seed?: number; hgt?: number}> = ({
  x,
  y,
  w,
  n,
  gap = 26,
  color = C.cream,
  t = 1,
  seed = 2,
  hgt = 10,
}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const k = clamp01(t * n - i);
      return <rect key={i} x={x} y={y + i * gap} width={w * (0.5 + rnd(i, seed) * 0.5) * k} height={hgt} rx={hgt / 2} fill={color} opacity={0.85} />;
    })}
  </g>
);

export const Heart: React.FC<{x: number; y: number; s?: number; color?: string; op?: number}> = ({x, y, s = 1, color = C.live, op = 1}) => (
  <path
    transform={`translate(${x},${y}) scale(${s})`}
    d="M0,12 C-22,-4 -26,-22 -12,-28 C-4,-31 0,-24 0,-20 C0,-24 4,-31 12,-28 C26,-22 22,-4 0,12 Z"
    fill={color}
    opacity={op}
  />
);

// Máscara teatral genérica (símbolo de esconderse)
export const Mask: React.FC<{x: number; y: number; s?: number; r?: number; op?: number; color?: string}> = ({x, y, s = 1, r = 0, op = 1, color = C.paper}) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`} opacity={op}>
    <path d="M-60,-50 C-40,-70 40,-70 60,-50 C70,0 40,60 0,70 C-40,60 -70,0 -60,-50 Z" fill={color} />
    <ellipse cx={-24} cy={-14} rx={15} ry={9} fill={C.ink} />
    <ellipse cx={24} cy={-14} rx={15} ry={9} fill={C.ink} />
    <path d="M-18,34 C-6,26 6,26 18,34" stroke={C.ink} strokeWidth={5} fill="none" strokeLinecap="round" />
  </g>
);
