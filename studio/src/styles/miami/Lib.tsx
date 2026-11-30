// Piezas de "Historia: Otra Noche en Miami" (ilustración plana, personajes inventados y sin rostro).
// Paleta propia: morados, rosas neón, azules de playa de noche, reflejos en el agua y luz cálida de ciudad.
import React from 'react';
import {clamp, ease, easeOut, lerp, rnd} from '../luciernagas/Lib';

export {clamp, ease, easeOut, lerp, rnd};
export const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));

export const M = {
  n0: '#08041A',
  n1: '#140A35',
  n2: '#24125A',
  n3: '#3A1C7E',
  violet: '#6A2FC0',
  purple: '#9446E0',
  lilac: '#C9A2FF',
  pink: '#FF4FB8',
  pink2: '#FF93D6',
  rose: '#FFC2E4',
  cyan: '#3FE0FF',
  blue: '#2F62FF',
  sea0: '#0A1240',
  sea1: '#15287A',
  sea2: '#2949B8',
  warm: '#FFB45E',
  warm2: '#FFD79A',
  cream: '#FFF4E8',
  gold: '#F4B942',
  steel: '#8C93B8',
  // personajes
  skin: '#C48A6A',
  skin2: '#A36F54',
  hair: '#120C1E',
  coat: '#2B1F5C', // saco morado oscuro
  coatD: '#1E1545',
  lapel: '#4C3896',
  shirt: '#EDE6F7',
  pants: '#130E2C',
  shoe: '#E9E4F5',
  herDress: '#FFC46E',
  herDressD: '#E8A24C',
  herHair: '#3A1F2E',
  crowd: '#2A1655',
};

/** Cámara: pone el punto (cx, cy) del mundo en el centro del cuadro. */
export const camT = (cx: number, cy: number, s = 1, rot = 0): React.CSSProperties => ({
  position: 'absolute',
  left: 0,
  top: 0,
  width: 1080,
  height: 1920,
  transformOrigin: '0 0',
  transform: `translate(540px, 960px) rotate(${rot}deg) scale(${s}) translate(${-cx}px, ${-cy}px)`,
});

export const World: React.FC<{cam: React.CSSProperties; w?: number; h?: number; children?: React.ReactNode; style?: React.CSSProperties}> = ({cam, w = 1080, h = 1920, children, style}) => (
  <div style={{...cam, ...style}}>
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      {children}
    </svg>
  </div>
);

export const Defs: React.FC = () => (
  <svg width={0} height={0} style={{position: 'absolute'}}>
    <defs>
      <linearGradient id="mi-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={M.n0} />
        <stop offset="0.45" stopColor={M.n2} />
        <stop offset="0.8" stopColor={M.violet} />
        <stop offset="1" stopColor={M.pink} />
      </linearGradient>
      <linearGradient id="mi-sea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={M.sea1} />
        <stop offset="1" stopColor={M.n0} />
      </linearGradient>
      <linearGradient id="mi-dawn" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2A1F6E" />
        <stop offset="0.45" stopColor="#B05AC0" />
        <stop offset="0.75" stopColor="#FF8FA8" />
        <stop offset="1" stopColor="#FFD18A" />
      </linearGradient>
      <linearGradient id="mi-room" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1A0E40" />
        <stop offset="1" stopColor="#0C0624" />
      </linearGradient>
      <linearGradient id="mi-floor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2A1660" />
        <stop offset="1" stopColor="#0A0520" />
      </linearGradient>
      <linearGradient id="mi-screen" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2A1A5E" />
        <stop offset="1" stopColor="#140B33" />
      </linearGradient>
      <linearGradient id="mi-memory" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFE3B0" />
        <stop offset="0.6" stopColor="#FFB46E" />
        <stop offset="1" stopColor="#E9787A" />
      </linearGradient>
      <linearGradient id="mi-beam" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#FFF3D6" stopOpacity={0.9} />
        <stop offset="1" stopColor="#FFF3D6" stopOpacity={0} />
      </linearGradient>
      <radialGradient id="mi-glowP">
        <stop offset="0" stopColor="#FFD6F0" stopOpacity={1} />
        <stop offset="0.35" stopColor={M.pink} stopOpacity={0.55} />
        <stop offset="1" stopColor={M.pink} stopOpacity={0} />
      </radialGradient>
      <radialGradient id="mi-glowC">
        <stop offset="0" stopColor="#E0FAFF" stopOpacity={1} />
        <stop offset="0.35" stopColor={M.cyan} stopOpacity={0.5} />
        <stop offset="1" stopColor={M.cyan} stopOpacity={0} />
      </radialGradient>
      <radialGradient id="mi-glowW">
        <stop offset="0" stopColor="#FFF3D6" stopOpacity={1} />
        <stop offset="0.4" stopColor={M.warm} stopOpacity={0.6} />
        <stop offset="1" stopColor={M.warm} stopOpacity={0} />
      </radialGradient>
      <radialGradient id="mi-moon">
        <stop offset="0" stopColor="#FFFFFF" stopOpacity={1} />
        <stop offset="0.25" stopColor="#FBE9FF" stopOpacity={0.9} />
        <stop offset="0.5" stopColor={M.lilac} stopOpacity={0.3} />
        <stop offset="1" stopColor={M.lilac} stopOpacity={0} />
      </radialGradient>
      <radialGradient id="bk-warm">
        <stop offset="0" stopColor="#FFE9B8" stopOpacity={1} />
        <stop offset="0.5" stopColor="#F7C98A" stopOpacity={0.55} />
        <stop offset="1" stopColor="#F2A36E" stopOpacity={0} />
      </radialGradient>
    </defs>
  </svg>
);

export const BG: React.FC<{fill: string}> = ({fill}) => <rect x={-3000} y={-3000} width={8000} height={8000} fill={fill} />;

/** Luna con halo. */
export const Moon: React.FC<{x: number; y: number; r?: number; o?: number}> = ({x, y, r = 60, o = 1}) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={r * 5} fill="url(#mi-moon)" opacity={0.6} />
    <circle cx={x} cy={y} r={r} fill="#FDF3FF" />
  </g>
);

export const Stars: React.FC<{t: number; n?: number; x0?: number; w?: number; y0?: number; h?: number; seed?: number; o?: number}> = ({t, n = 50, x0 = 0, w = 1080, y0 = 0, h = 800, seed = 5, o = 1}) => (
  <g opacity={o}>
    {Array.from({length: n}).map((_, i) => (
      <circle key={i} cx={x0 + rnd(i, seed) * w} cy={y0 + rnd(i, seed + 1) * h} r={1.4 + rnd(i, seed + 2) * 2.4} fill="#FFFFFF" opacity={0.3 + 0.7 * Math.abs(Math.sin(t * (0.7 + rnd(i, 3)) + i))} />
    ))}
  </g>
);

/** Mar de noche con reflejos que titilan (luna y luces de ciudad). */
export const Sea: React.FC<{t: number; x0: number; x1: number; y: number; h?: number; moonX?: number; lights?: {x: number; c: string}[]; o?: number}> = ({t, x0, x1, y, h = 900, moonX, lights = [], o = 1}) => (
  <g opacity={o}>
    <rect x={x0} y={y} width={x1 - x0} height={h} fill="url(#mi-sea)" />
    {/* olas */}
    {Array.from({length: 26}).map((_, i) => {
      const yy = y + 10 + Math.pow(i / 26, 1.6) * h;
      const off = ((t * (18 + i * 2)) % 160) - 160;
      let d = `M${x0 + off} ${yy}`;
      for (let x = x0 + off; x < x1 + 160; x += 80) d += ` q 20 -${3 + i * 0.3} 40 0 t 40 0`;
      return <path key={i} d={d} stroke="#5B7BE0" strokeWidth={1.5 + i * 0.12} fill="none" opacity={0.18 + 0.1 * Math.sin(t + i)} />;
    })}
    {/* reflejo de la luna */}
    {moonX !== undefined &&
      Array.from({length: 22}).map((_, i) => {
        const yy = y + 12 + i * (h / 26);
        const w = 40 + i * 9 + Math.sin(t * 3 + i * 1.7) * 18;
        return <rect key={i} x={moonX - w / 2 + Math.sin(t * 2 + i) * 10} y={yy} width={w} height={5 + i * 0.3} rx={3} fill="#F6E8FF" opacity={(0.75 - i * 0.025) * (0.6 + 0.4 * Math.sin(t * 4 + i * 2))} />;
      })}
    {/* reflejos de neón */}
    {lights.map((L, j) =>
      Array.from({length: 12}).map((_, i) => {
        const yy = y + 10 + i * (h / 20);
        const w = 14 + i * 4 + Math.sin(t * 3.4 + i + j) * 8;
        return <rect key={`${j}-${i}`} x={L.x - w / 2 + Math.sin(t * 2.2 + i * 1.3 + j) * 8} y={yy} width={w} height={4} rx={2} fill={L.c} opacity={(0.6 - i * 0.045) * (0.5 + 0.5 * Math.sin(t * 5 + i * 2 + j))} />;
      }),
    )}
  </g>
);

/** Skyline de la ciudad: torres con ventanas encendidas y bordes de neón. */
export const Skyline: React.FC<{t: number; x0: number; x1: number; y: number; seed?: number; scale?: number; tone?: string; neon?: boolean; o?: number}> = ({t, x0, x1, y, seed = 2, scale = 1, tone = '#1B0F45', neon = true, o = 1}) => {
  const items: React.ReactNode[] = [];
  let x = x0;
  let i = 0;
  while (x < x1) {
    const w = (60 + rnd(i, seed) * 70) * scale;
    const h = (180 + rnd(i, seed + 1) * 380) * scale;
    const nc = rnd(i, seed + 3) > 0.5 ? M.pink : M.cyan;
    items.push(
      <g key={i}>
        <rect x={x} y={y - h} width={w} height={h + 4} fill={tone} />
        {rnd(i, seed + 4) > 0.55 && <path d={`M${x} ${y - h} L${x + w / 2} ${y - h - 40 * scale} L${x + w} ${y - h}`} fill={tone} />}
        {neon && rnd(i, seed + 2) > 0.45 && <rect x={x} y={y - h} width={w} height={4 * scale} fill={nc} opacity={0.6 + 0.4 * Math.sin(t * 2 + i)} />}
        {Array.from({length: Math.floor(h / (34 * scale))}).map((_, r) =>
          Array.from({length: Math.max(1, Math.floor(w / (24 * scale)))}).map((__, c) =>
            rnd(i * 31 + r * 7 + c, seed + 9) > 0.62 ? (
              <rect key={`${r}-${c}`} x={x + 8 * scale + c * 24 * scale} y={y - h + 16 * scale + r * 34 * scale} width={10 * scale} height={14 * scale} fill={rnd(r + c, i) > 0.5 ? M.warm2 : M.rose} opacity={0.45 + 0.4 * rnd(r, c + i)} />
            ) : null,
          ),
        )}
      </g>,
    );
    x += w + 6 * scale;
    i++;
  }
  return <g opacity={o}>{items}</g>;
};

/** Palmera estilizada que se mece. */
export const Palm: React.FC<{x: number; y: number; s?: number; t: number; c?: string; lean?: number}> = ({x, y, s = 1, t, c = '#0E0628', lean = 8}) => {
  const sway = Math.sin(t * 1.4 + x * 0.01) * 4;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={`M-10 0 Q${lean * 3} -200 ${lean * 6} -420 L${lean * 6 + 16} -420 Q${lean * 3 + 20} -200 12 0 Z`} fill={c} />
      <g transform={`translate(${lean * 6 + 8} -420) rotate(${sway})`}>
        {[-160, -120, -70, -20, 20, 60, 110, 150].map((a, i) => (
          <path key={i} transform={`rotate(${a})`} d="M0 0 Q90 -40 190 20 Q120 -10 0 10 Z" fill={c} />
        ))}
      </g>
    </g>
  );
};

/** Tubo de neón abstracto (ondas, palmera, luna): sin letras ni logos. */
export const NeonPath: React.FC<{d: string; c: string; t: number; w?: number; flick?: number; o?: number}> = ({d, c, t, w = 10, flick = 0, o = 1}) => {
  const f = flick ? (Math.sin(t * 37) > 0.93 ? 0.35 : 1) : 1;
  return (
    <g opacity={o * f} style={{filter: `drop-shadow(0 0 10px ${c}) drop-shadow(0 0 26px ${c})`}}>
      <path d={d} stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke="#FFFFFF" strokeWidth={w * 0.35} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />
    </g>
  );
};

/** Reloj de lujo (de pulsera): esfera sin números, agujas en movimiento, destello. */
export const Watch: React.FC<{x: number; y: number; s?: number; rot?: number; hh: number; mm: number; shine?: number; dull?: number; strap?: boolean}> = ({x, y, s = 1, rot = 0, hh, mm, shine = 1, dull = 0, strap = true}) => {
  const metal = dull ? `rgb(${lerp(244, 150, dull)},${lerp(205, 145, dull)},${lerp(110, 160, dull)})` : '#F4CD6E';
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {strap && (
        <>
          <rect x={-58} y={-260} width={116} height={180} rx={16} fill={metal} opacity={0.9} />
          <rect x={-58} y={80} width={116} height={180} rx={16} fill={metal} opacity={0.9} />
          {Array.from({length: 6}).map((_, i) => (
            <rect key={i} x={-58} y={-250 + i * 30 + (i > 2 ? 330 - 90 : 0)} width={116} height={3} fill="#000" opacity={0.15} />
          ))}
        </>
      )}
      <circle r={118} fill={metal} />
      <circle r={104} fill="#1A1240" />
      <circle r={96} fill="#24195A" />
      {/* marcas de hora: solo rayitas, sin números */}
      {Array.from({length: 12}).map((_, i) => (
        <rect key={i} x={-4} y={-90} width={8} height={i % 3 === 0 ? 22 : 12} rx={3} fill={metal} transform={`rotate(${i * 30})`} />
      ))}
      <rect x={-6} y={-58} width={12} height={62} rx={6} fill="#FFF4E8" transform={`rotate(${hh})`} />
      <rect x={-4} y={-84} width={8} height={88} rx={4} fill="#FFF4E8" transform={`rotate(${mm})`} />
      <circle r={9} fill={metal} />
      {/* bisel con brillantes */}
      {Array.from({length: 24}).map((_, i) => (
        <circle key={i} cx={Math.cos((i / 24) * Math.PI * 2) * 111} cy={Math.sin((i / 24) * Math.PI * 2) * 111} r={4.5} fill="#FFFFFF" opacity={(0.4 + 0.6 * rnd(i, 4)) * (1 - dull * 0.8)} />
      ))}
      {/* destello */}
      {shine > 0 && (
        <g opacity={shine * (1 - dull)} transform="translate(-50 -60)">
          <path d="M0 -60 L10 -10 L60 0 L10 10 L0 60 L-10 10 L-60 0 L-10 -10 Z" fill="#FFFFFF" />
        </g>
      )}
      <path d="M-80 -60 Q-40 -100 30 -96" stroke="#FFFFFF" strokeWidth={8} fill="none" opacity={0.18 * (1 - dull)} strokeLinecap="round" />
    </g>
  );
};

/** Corazones flotando hacia arriba (para el live). */
export const Hearts: React.FC<{t: number; x: number; y: number; n?: number; h?: number; s?: number; seed?: number}> = ({t, x, y, n = 12, h = 500, s = 1, seed = 3}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const p = (t * (0.35 + rnd(i, seed) * 0.25) + rnd(i, seed + 1)) % 1;
      const xx = x + Math.sin(p * 9 + i) * 40 * s + (rnd(i, seed + 2) - 0.5) * 60 * s;
      const yy = y - p * h;
      const c = [M.pink, '#FF6F8E', M.pink2, M.lilac][i % 4];
      return <Heart key={i} x={xx} y={yy} s={(0.7 + rnd(i, seed + 3) * 0.6) * s} c={c} o={Math.sin(p * Math.PI)} />;
    })}
  </g>
);

export const Heart: React.FC<{x: number; y: number; s?: number; c?: string; o?: number}> = ({x, y, s = 1, c = M.pink, o = 1}) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} opacity={o} fill={c} d="M0 18 C-6 12 -30 -2 -30 -18 C-30 -30 -20 -36 -11 -36 C-5 -36 0 -32 0 -27 C0 -32 5 -36 11 -36 C20 -36 30 -30 30 -18 C30 -2 6 12 0 18 Z" />
);

/** Círculo rojo de "en vivo" (sin texto). */
export const LiveBadge: React.FC<{x: number; y: number; t: number; s?: number}> = ({x, y, t, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={30} fill="#FF2D55" opacity={0.25 + 0.25 * Math.abs(Math.sin(t * 3))} transform={`scale(${1 + 0.3 * Math.abs(Math.sin(t * 3))})`} />
    <circle r={20} fill="#FF2D55" />
    <circle r={8} fill="#FFFFFF" opacity={0.6 + 0.4 * Math.abs(Math.sin(t * 4))} />
  </g>
);

/** Teléfono (vista frontal): marco oscuro con pantalla recortada. */
export const Phone: React.FC<{x: number; y: number; w: number; h: number; rot?: number; id: string; glow?: number; bg?: string; children?: React.ReactNode}> = ({x, y, w, h, rot = 0, id, glow = 0.6, bg = 'url(#mi-screen)', children}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-w / 2 - 50} y={-h / 2 - 50} width={w + 100} height={h + 100} rx={90} fill={M.lilac} opacity={glow * 0.18} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w * 0.14} fill="#07041A" />
    <rect x={-w / 2 + 3} y={-h / 2 + 3} width={w - 6} height={h - 6} rx={w * 0.14} fill="none" stroke="#3B2A70" strokeWidth={3} />
    <clipPath id={id}>
      <rect x={-w / 2 + w * 0.045} y={-h / 2 + w * 0.045} width={w * 0.91} height={h - w * 0.09} rx={w * 0.1} />
    </clipPath>
    <g clipPath={`url(#${id})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={bg} />
      {children}
    </g>
    <rect x={-w * 0.13} y={-h / 2 + w * 0.07} width={w * 0.26} height={w * 0.06} rx={w * 0.03} fill="#07041A" />
  </g>
);

/** Burbuja de chat sin texto (solo barras). */
export const Bubble: React.FC<{x: number; y: number; w: number; mine?: boolean; o?: number; lines?: number}> = ({x, y, w, mine, o = 1, lines = 2}) => {
  const h = 26 + lines * 20;
  return (
    <g transform={`translate(${x} ${y})`} opacity={o}>
      <rect x={mine ? -w : 0} y={0} width={w} height={h} rx={24} fill={mine ? M.violet : '#3A2A72'} />
      {Array.from({length: lines}).map((_, i) => (
        <rect key={i} x={(mine ? -w : 0) + 22} y={16 + i * 20} width={w * (i === lines - 1 ? 0.45 : 0.68)} height={9} rx={4.5} fill={mine ? '#C9B2F5' : '#8E80C2'} />
      ))}
    </g>
  );
};

/** Bokeh de luces de ciudad. */
export const Bokeh: React.FC<{t: number; n?: number; x0?: number; w?: number; y0?: number; h?: number; seed?: number; o?: number; r?: number}> = ({t, n = 26, x0 = 0, w = 1080, y0 = 0, h = 1920, seed = 7, o = 1, r = 60}) => (
  <g opacity={o}>
    {Array.from({length: n}).map((_, i) => {
      const c = [M.pink, M.cyan, M.warm, M.purple][i % 4];
      const xx = x0 + rnd(i, seed) * w + Math.sin(t * 0.6 + i) * 20;
      const yy = y0 + rnd(i, seed + 1) * h + Math.cos(t * 0.5 + i) * 16;
      const rr = r * (0.4 + rnd(i, seed + 2));
      return <circle key={i} cx={xx} cy={yy} r={rr} fill={c} opacity={0.16 + 0.14 * Math.sin(t * 1.3 + i)} />;
    })}
  </g>
);

// ---------- Personajes (inventados y sin rostro) ----------
type Look = 'him' | 'her' | 'guest';
/**
 * Figura estilizada de cuerpo alargado. (x, y) = pies.
 * pose: brazos (armL/armR en grados; 0 = abajo, positivo hacia delante), walk = fase de paso,
 * head = giro de cabeza (-1 mira a la izquierda, 1 a la derecha), back = de espaldas.
 */
export const Figure: React.FC<{
  x: number; y: number; s?: number; look?: Look; t?: number; armL?: number; armR?: number; walk?: number; head?: number;
  back?: boolean; o?: number; flip?: boolean; sway?: number; tone?: string; sit?: boolean; dim?: number; children?: React.ReactNode; hairWind?: number;
  outfit?: {top: string; topD: string; pants?: string; plain?: boolean};
}> = ({x, y, s = 1, look = 'him', t = 0, armL = 6, armR = -6, walk, head = 0, back, o = 1, flip, sway = 0, tone, sit, dim = 0, children, hairWind = 0, outfit}) => {
  const br = Math.sin(t * 2) * 2;
  const step = walk !== undefined ? Math.sin(walk * Math.PI * 2) : 0;
  const bob = walk !== undefined ? Math.abs(Math.cos(walk * Math.PI * 2)) * -6 : 0;
  const legH = sit ? 0 : 190;
  const hipY = -legH + bob;
  const shY = hipY - 170 - br;
  const headY = shY - 60;
  const isHer = look === 'her';
  const top = tone ?? outfit?.top ?? (isHer ? M.herDress : look === 'guest' ? '#3B2A78' : M.coat);
  const topD = tone ?? outfit?.topD ?? (isHer ? M.herDressD : look === 'guest' ? '#2C1F5E' : M.coatD);
  const pants = tone ?? outfit?.pants ?? M.pants;
  const hair = isHer ? M.herHair : M.hair;
  const filt = dim ? `saturate(${1 - dim * 0.7}) brightness(${1 - dim * 0.45})` : undefined;
  const hw = Math.sin(t * 5) * 5 * hairWind + 14 * hairWind;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${sway})`} opacity={o} style={{filter: filt}}>
      <ellipse cx={0} cy={4} rx={66} ry={11} fill="rgba(0,0,0,0.3)" />
      {/* piernas */}
      {sit ? (
        <>
          <path d={`M-26 ${hipY} L70 ${hipY} L70 ${hipY + 100}`} stroke={pants} strokeWidth={34} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d={`M-2 ${hipY} L92 ${hipY} L92 ${hipY + 100}`} stroke={pants} strokeWidth={34} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />
        </>
      ) : isHer ? (
        <>
          <rect x={-24} y={hipY + 60} width={18} height={legH - 60} rx={9} fill={M.skin} transform={`rotate(${step * 14} -15 ${hipY + 60})`} />
          <rect x={6} y={hipY + 60} width={18} height={legH - 60} rx={9} fill={M.skin} transform={`rotate(${-step * 14} 15 ${hipY + 60})`} />
          <path d={`M-34 ${hipY - 30} L${-70 - step * 8} ${hipY + 90} Q0 ${hipY + 108} ${70 - step * 8} ${hipY + 90} L34 ${hipY - 30} Z`} fill={top} />
        </>
      ) : (
        <>
          <rect x={-30} y={hipY - 6} width={28} height={legH + 4} rx={13} fill={pants} transform={`rotate(${step * 20} -16 ${hipY})`} />
          <rect x={2} y={hipY - 6} width={28} height={legH + 4} rx={13} fill={pants} transform={`rotate(${-step * 20} 16 ${hipY})`} />
          <ellipse cx={-18 - step * 64} cy={-2 + bob * 0.2} rx={22} ry={9} fill={tone ?? M.shoe} />
          <ellipse cx={18 + step * 64} cy={-2 + bob * 0.2} rx={22} ry={9} fill={tone ?? M.shoe} />
        </>
      )}
      {/* pelo largo (ella) por detrás */}
      {isHer && <path d={`M-38 ${headY - 16} Q${-60 - hw} ${headY + 80} ${-46 - hw * 1.5} ${shY + 96} Q0 ${shY + 120} ${44 - hw} ${shY + 96} Q${56 - hw * 0.6} ${headY + 70} 38 ${headY - 16} Z`} fill={tone ?? hair} />}
      {/* torso */}
      {isHer ? (
        <path d={`M-36 ${shY + 8} Q-36 ${shY - 6} -22 ${shY - 6} L22 ${shY - 6} Q36 ${shY - 6} 36 ${shY + 8} L30 ${hipY - 26} L-30 ${hipY - 26} Z`} fill={top} />
      ) : (
        <>
          <path d={`M-48 ${shY + 12} Q-48 ${shY - 8} -30 ${shY - 8} L30 ${shY - 8} Q48 ${shY - 8} 48 ${shY + 12} L42 ${hipY + 14} L-42 ${hipY + 14} Z`} fill={top} />
          {!back && !tone && !outfit?.plain && (
            <>
              <path d={`M-14 ${shY - 8} L0 ${shY + 60} L14 ${shY - 8} Z`} fill={M.shirt} />
              <path d={`M-30 ${shY - 8} L-4 ${shY + 74} L-16 ${shY + 74} L-40 ${shY + 20} Z`} fill={M.lapel} />
              <path d={`M30 ${shY - 8} L4 ${shY + 74} L16 ${shY + 74} L40 ${shY + 20} Z`} fill={M.lapel} />
              {look === 'him' && <path d={`M-12 ${shY - 2} Q0 ${shY + 34} 12 ${shY - 2}`} stroke={M.gold} strokeWidth={3.5} fill="none" />}
            </>
          )}
        </>
      )}
      {/* brazos */}
      <g transform={`rotate(${armL + (walk !== undefined ? -step * 16 : 0)} -40 ${shY + 8})`}>
        <rect x={-56} y={shY} width={isHer ? 18 : 26} height={150} rx={12} fill={isHer ? (tone ?? M.skin) : topD} />
        <circle cx={isHer ? -47 : -43} cy={shY + 154} r={12} fill={tone ?? M.skin} />
      </g>
      <g transform={`rotate(${armR + (walk !== undefined ? step * 16 : 0)} 40 ${shY + 8})`}>
        <rect x={isHer ? 38 : 30} y={shY} width={isHer ? 18 : 26} height={150} rx={12} fill={isHer ? (tone ?? M.skin) : topD} />
        <circle cx={isHer ? 47 : 43} cy={shY + 154} r={12} fill={tone ?? M.skin} />
        {children}
      </g>
      {/* cuello y cabeza, sin rostro */}
      <rect x={-10} y={headY + 26} width={20} height={34} fill={tone ?? M.skin2} />
      <g transform={`translate(${head * 6} 0)`}>
        <ellipse cx={0} cy={headY} rx={36} ry={44} fill={tone ?? M.skin} />
        {back ? (
          <ellipse cx={0} cy={headY - 4} rx={38} ry={44} fill={tone ?? hair} />
        ) : isHer ? (
          <path d={`M-40 ${headY + 12} Q-44 ${headY - 54} 0 ${headY - 52} Q44 ${headY - 54} 40 ${headY + 12} Q${30 + head * 10} ${headY - 30} ${head * 14} ${headY - 30} Q-26 ${headY - 26} -40 ${headY + 12} Z`} fill={tone ?? hair} />
        ) : (
          <path d={`M-38 ${headY - 4} Q-42 ${headY - 54} 0 ${headY - 52} Q42 ${headY - 52} 38 ${headY - 6} Q${18 + head * 16} ${headY - 34} ${-38} ${headY - 4} Z`} fill={tone ?? hair} />
        )}
      </g>
    </g>
  );
};

/** Silueta de público (fiesta de fondo) que se mueve al ritmo. */
export const Crowd: React.FC<{t: number; x0: number; x1: number; y: number; s?: number; c?: string; seed?: number; o?: number}> = ({t, x0, x1, y, s = 1, c = M.crowd, seed = 4, o = 1}) => {
  const n = Math.floor((x1 - x0) / (70 * s));
  return (
    <g opacity={o}>
      {Array.from({length: n}).map((_, i) => {
        const x = x0 + i * 70 * s + rnd(i, seed) * 30 * s;
        const h = (200 + rnd(i, seed + 1) * 80) * s;
        const b = Math.abs(Math.sin(t * 4.2 + rnd(i, seed + 2) * 6)) * 14 * s;
        const arm = rnd(i, seed + 3) > 0.6;
        return (
          <g key={i} transform={`translate(${x} ${y - b})`}>
            <rect x={-26 * s} y={-h} width={52 * s} height={h} rx={24 * s} fill={c} />
            <circle cx={0} cy={-h - 26 * s} r={28 * s} fill={c} />
            {arm && <rect x={14 * s} y={-h - 110 * s + b} width={16 * s} height={120 * s} rx={8 * s} fill={c} transform={`rotate(${Math.sin(t * 4 + i) * 14} ${20 * s} ${-h})`} />}
          </g>
        );
      })}
    </g>
  );
};

/** Auto deportivo genérico (silueta, sin marca). */
export const Car: React.FC<{x: number; y: number; s?: number; t: number; c?: string; lights?: boolean; driver?: boolean; flip?: boolean}> = ({x, y, s = 1, t, c = '#E2338F', lights = true, driver, flip}) => {
  const wheel = (t * 900) % 360;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {lights && <path d="M230 -60 L900 -150 L900 60 L230 -30 Z" fill="url(#mi-beam)" opacity={0.55} />}
      <ellipse cx={0} cy={8} rx={260} ry={18} fill="rgba(0,0,0,0.4)" />
      <path d="M-250 -30 Q-252 -70 -210 -78 L-110 -86 Q-60 -140 20 -142 L90 -140 Q150 -134 190 -92 L236 -82 Q258 -76 256 -40 L250 -14 L-246 -14 Z" fill={c} />
      <path d="M-90 -88 Q-50 -128 10 -128 L80 -126 Q120 -122 150 -92 Z" fill="#1A1040" />
      <path d="M-30 -126 L-24 -90 M60 -127 L66 -90" stroke={c} strokeWidth={8} />
      {driver && <ellipse cx={20} cy={-102} rx={20} ry={22} fill={M.hair} />}
      <path d="M-240 -50 L240 -60" stroke="#FFFFFF" strokeWidth={3} opacity={0.35} />
      <rect x={232} y={-66} width={22} height={12} rx={6} fill="#FFF3D6" />
      <rect x={-252} y={-60} width={14} height={12} rx={6} fill="#FF2D55" />
      {[-150, 150].map((wx) => (
        <g key={wx} transform={`translate(${wx} -14) rotate(${wheel})`}>
          <circle r={44} fill="#0A0618" />
          <circle r={24} fill="#B8B4D8" />
          {[0, 60, 120].map((a) => (
            <rect key={a} x={-3} y={-24} width={6} height={48} fill="#5E587E" transform={`rotate(${a})`} />
          ))}
        </g>
      ))}
      {/* reflejo de neón sobre la carrocería */}
      <path d={`M${-200 + ((t * 300) % 500)} -76 L${-150 + ((t * 300) % 500)} -76 L${-180 + ((t * 300) % 500)} -20 L${-230 + ((t * 300) % 500)} -20 Z`} fill="#FFFFFF" opacity={0.25} />
    </g>
  );
};
