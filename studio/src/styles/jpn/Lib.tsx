// Piezas de "Historia: JPN" (ilustración plana, personajes inventados y sin rostro).
// Paleta propia: azules de aeropuerto al amanecer, rosas de cerezo y neón de ciudad.
import React from 'react';
import {Img, staticFile} from 'remotion';
import {clamp, ease, easeOut, lerp, rnd} from '../luciernagas/Lib';

export {clamp, ease, easeOut, lerp, rnd};
export const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));

export const P = {
  // amanecer de aeropuerto
  sky0: '#0B1838',
  sky1: '#16306A',
  sky2: '#3563A8',
  sky3: '#7FA6DC',
  dawn: '#F6C1B4',
  dawn2: '#FBE0CF',
  glass: '#A9C6EC',
  floor: '#1A2B52',
  floor2: '#24396A',
  steel: '#5D77A8',
  // cerezo
  sak0: '#FFE4EC',
  sak1: '#F9B9CD',
  sak2: '#EE86A6',
  sak3: '#C9557E',
  bark: '#3B2433',
  // neón
  nPink: '#FF4FA3',
  nCyan: '#4FE6FF',
  nViolet: '#9C6BFF',
  night: '#0A0C24',
  // personajes
  skin: '#C99272',
  skin2: '#A87458',
  hair: '#1C1622',
  hairR: '#8A3E2E',
  him: '#EAE2D2', // suéter crema
  himD: '#CFC3AE',
  pants: '#22305A',
  her: '#EE7FA1', // abrigo rosa
  herD: '#C95E82',
  other: '#7FAE92', // la otra persona
  otherD: '#62907A',
  shoe: '#F3EDE2',
  gold: '#F4B942',
  cream: '#FFF6E6',
  ticket: '#FFF7EE',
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

/** Mundo con cámara: un SVG grande + capas HTML (botella) en las mismas coordenadas. */
export const World: React.FC<{cam: React.CSSProperties; w?: number; h?: number; children?: React.ReactNode; html?: React.ReactNode}> = ({cam, w = 1080, h = 1920, children, html}) => (
  <div style={cam}>
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      {children}
    </svg>
    {html}
  </div>
);

/** Botella de Manzana Postobón: pequeña, en segundo plano, nunca al centro. */
export const Bottle: React.FC<{x: number; y: number; h: number; o?: number; blur?: number; tint?: number}> = ({x, y, h, o = 1, blur = 0, tint = 0}) => {
  const w = (h * 328) / 1335;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h, width: w, height: h, opacity: o}}>
      <div style={{position: 'absolute', left: -w * 0.3, right: -w * 0.3, bottom: -h * 0.03, height: h * 0.06, borderRadius: '50%', background: 'rgba(0,0,0,0.35)', filter: 'blur(3px)'}} />
      <Img src={staticFile('jpn-botella.png')} style={{width: w, height: h, filter: `blur(${blur}px) brightness(${1 - tint * 0.35}) saturate(${1 - tint * 0.2})`}} />
    </div>
  );
};

export const Defs: React.FC = () => (
  <svg width={0} height={0} style={{position: 'absolute'}}>
    <defs>
      <linearGradient id="jp-dawn" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={P.sky0} />
        <stop offset="0.38" stopColor={P.sky1} />
        <stop offset="0.66" stopColor={P.sky2} />
        <stop offset="0.86" stopColor={P.dawn} />
        <stop offset="1" stopColor={P.dawn2} />
      </linearGradient>
      <linearGradient id="jp-night" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#060818" />
        <stop offset="0.6" stopColor="#141A44" />
        <stop offset="1" stopColor="#2A1F57" />
      </linearGradient>
      <linearGradient id="jp-screen" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#F4F7FF" />
        <stop offset="1" stopColor="#DDE6FA" />
      </linearGradient>
      <radialGradient id="jp-glow">
        <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.95} />
        <stop offset="0.35" stopColor="#CFE3FF" stopOpacity={0.45} />
        <stop offset="1" stopColor="#7FA6DC" stopOpacity={0} />
      </radialGradient>
      <radialGradient id="jp-pinkglow">
        <stop offset="0" stopColor="#FFE1EC" stopOpacity={1} />
        <stop offset="0.4" stopColor="#FF7FB0" stopOpacity={0.55} />
        <stop offset="1" stopColor="#FF4FA3" stopOpacity={0} />
      </radialGradient>
      <radialGradient id="jp-fire">
        <stop offset="0" stopColor="#FFF3D6" stopOpacity={1} />
        <stop offset="0.3" stopColor="#FFB36B" stopOpacity={0.9} />
        <stop offset="0.65" stopColor="#FF5E8A" stopOpacity={0.55} />
        <stop offset="1" stopColor="#9C3BFF" stopOpacity={0} />
      </radialGradient>
      <radialGradient id="bk-warm">
        <stop offset="0" stopColor="#FFE9B8" stopOpacity={1} />
        <stop offset="0.5" stopColor="#F7C98A" stopOpacity={0.55} />
        <stop offset="1" stopColor="#F2A36E" stopOpacity={0} />
      </radialGradient>
    </defs>
  </svg>
);

// ---------- Boleto (sin números ni texto legible) ----------
export const Ticket: React.FC<{x: number; y: number; w?: number; rot?: number; band?: string; o?: number; bend?: number}> = ({x, y, w = 420, rot = 0, band = P.sak2, o = 1, bend = 0}) => {
  const h = w * 0.42;
  const stub = w * 0.28;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) skewY(${bend}) translate(${-w / 2} ${-h / 2})`} opacity={o}>
      <rect x={4} y={8} width={w} height={h} rx={16} fill="rgba(5,10,30,0.28)" />
      <path d={`M16 0 H${w - 16} Q${w} 0 ${w} 16 V${h - 16} Q${w} ${h} ${w - 16} ${h} H16 Q0 ${h} 0 ${h - 16} V16 Q0 0 16 0 Z`} fill={P.ticket} />
      <path d={`M16 0 H${w - 16} Q${w} 0 ${w} 16 V${h * 0.24} H0 V16 Q0 0 16 0 Z`} fill={band} />
      {/* avión */}
      <g transform={`translate(${w * 0.36} ${h * 0.12}) scale(${w / 900})`} fill={P.ticket}>
        <path d="M-60 0 L40 -8 L70 -40 L86 -40 L72 -6 L110 -4 Q124 0 110 4 L72 6 L86 40 L70 40 L40 8 L-60 0 Z" />
      </g>
      {/* flor de cerezo */}
      <g transform={`translate(${w * 0.84} ${h * 0.12})`}>
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cx={0} cy={-h * 0.055} rx={h * 0.035} ry={h * 0.055} fill={P.ticket} transform={`rotate(${a})`} />
        ))}
        <circle r={h * 0.025} fill={band} />
      </g>
      {/* líneas de "texto" ilegible */}
      {[0.38, 0.52, 0.66].map((yy, i) => (
        <rect key={i} x={w * 0.07} y={h * yy} width={w * (i === 1 ? 0.34 : 0.46)} height={h * 0.06} rx={h * 0.03} fill={i === 0 ? '#9AA9C9' : '#C5CEE2'} />
      ))}
      <rect x={w * 0.07} y={h * 0.8} width={w * 0.2} height={h * 0.07} rx={h * 0.035} fill={band} opacity={0.8} />
      {/* perforación */}
      {Array.from({length: 9}).map((_, i) => (
        <circle key={i} cx={w - stub} cy={h * 0.3 + i * (h * 0.075)} r={h * 0.016} fill="#B9C2D8" />
      ))}
      {/* código de barras */}
      {Array.from({length: 16}).map((_, i) => (
        <rect key={i} x={w - stub + stub * 0.18 + i * stub * 0.04} y={h * 0.38} width={stub * (rnd(i, 4) > 0.5 ? 0.022 : 0.012)} height={h * 0.48} fill="#2A3558" />
      ))}
    </g>
  );
};

// ---------- Avión (silueta) ----------
export const Plane: React.FC<{x: number; y: number; s?: number; rot?: number; c?: string; o?: number}> = ({x, y, s = 1, rot = 0, c = '#E9F0FB', o = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
    <path d="M-150 -6 Q-150 -18 -120 -18 L120 -18 Q160 -14 176 0 Q160 14 120 16 L-120 16 Q-150 14 -150 -6 Z" fill={c} />
    <path d="M-10 -14 L-70 -96 L-40 -96 L60 -14 Z" fill={c} opacity={0.9} />
    <path d="M-10 12 L-60 80 L-34 80 L54 12 Z" fill={c} />
    <path d="M-150 -10 L-178 -64 L-156 -64 L-120 -14 Z" fill={c} />
    {Array.from({length: 9}).map((_, i) => (
      <rect key={i} x={-90 + i * 22} y={-8} width={9} height={7} rx={3} fill={P.sky1} opacity={0.6} />
    ))}
  </g>
);

// ---------- Teléfono ----------
export const Phone: React.FC<{x: number; y: number; w: number; h: number; rot?: number; id: string; glow?: number; bg?: string; children?: React.ReactNode}> = ({x, y, w, h, rot = 0, id, glow = 0.5, bg = 'url(#jp-screen)', children}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-w / 2 - 40} y={-h / 2 - 40} width={w + 80} height={h + 80} rx={80} fill="#BFD6FF" opacity={glow * 0.25} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w * 0.13} fill="#0E1330" />
    <clipPath id={id}>
      <rect x={-w / 2 + w * 0.05} y={-h / 2 + w * 0.05} width={w * 0.9} height={h - w * 0.1} rx={w * 0.1} />
    </clipPath>
    <g clipPath={`url(#${id})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={bg} />
      {children}
    </g>
    <rect x={-w * 0.14} y={-h / 2 + w * 0.08} width={w * 0.28} height={w * 0.06} rx={w * 0.03} fill="#0E1330" />
  </g>
);

/** Burbujas de chat genéricas (sin texto). */
export const Bubble: React.FC<{x: number; y: number; w: number; mine?: boolean; o?: number; s?: number}> = ({x, y, w, mine, o = 1, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <rect x={mine ? -w : 0} y={0} width={w} height={54} rx={24} fill={mine ? P.sky2 : '#FFFFFF'} />
    <rect x={mine ? -w + 22 : 22} y={16} width={w * 0.62} height={9} rx={4.5} fill={mine ? '#BFD3F2' : '#C5CEE2'} />
    <rect x={mine ? -w + 22 : 22} y={31} width={w * 0.4} height={9} rx={4.5} fill={mine ? '#BFD3F2' : '#C5CEE2'} />
  </g>
);

// ---------- Cerezo ----------
export const Blossom: React.FC<{x: number; y: number; r: number; c?: string; o?: number; rot?: number}> = ({x, y, r, c = P.sak1, o = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
    {[0, 72, 144, 216, 288].map((a) => (
      <ellipse key={a} cx={0} cy={-r * 0.55} rx={r * 0.38} ry={r * 0.55} fill={c} transform={`rotate(${a})`} />
    ))}
    <circle r={r * 0.22} fill={P.sak3} />
  </g>
);

export const Petals: React.FC<{t: number; n?: number; x0?: number; x1?: number; y0?: number; y1?: number; seed?: number; s?: number; o?: number; wind?: number}> = ({t, n = 26, x0 = -100, x1 = 1180, y0 = -100, y1 = 2000, seed = 1, s = 1, o = 1, wind = 60}) => (
  <g opacity={o}>
    {Array.from({length: n}).map((_, i) => {
      const sp = 0.07 + rnd(i, seed) * 0.08;
      const p = (rnd(i, seed + 1) + t * sp) % 1;
      const x = x0 + rnd(i, seed + 2) * (x1 - x0) + Math.sin(t * 1.3 + i) * 40 + p * wind * 4;
      const y = y0 + p * (y1 - y0);
      const r = (10 + rnd(i, seed + 3) * 12) * s;
      return <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.55} fill={i % 3 ? P.sak1 : P.sak0} transform={`rotate(${t * 90 + i * 40} ${x} ${y})`} />;
    })}
  </g>
);

export const CherryTree: React.FC<{x: number; y: number; s?: number; t: number; seed?: number; o?: number}> = ({x, y, s = 1, t, seed = 3, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <path d="M-18 0 Q-10 -120 -30 -220 Q-60 -280 -120 -310 M-22 -150 Q20 -230 90 -270 M-28 -230 Q-10 -300 10 -360" stroke={P.bark} strokeWidth={26} fill="none" strokeLinecap="round" />
    {Array.from({length: 26}).map((_, i) => {
      const a = rnd(i, seed) * Math.PI * 2;
      const rr = 60 + rnd(i, seed + 1) * 150;
      const cx = Math.cos(a) * rr * 1.2 - 10;
      const cy = -290 + Math.sin(a) * rr * 0.6 + Math.sin(t * 1.4 + i) * 4;
      return <circle key={i} cx={cx} cy={cy} r={52 + rnd(i, seed + 2) * 40} fill={i % 3 === 0 ? P.sak2 : i % 3 === 1 ? P.sak1 : P.sak0} opacity={0.92} />;
    })}
  </g>
);

// ---------- Personajes (inventados, sin rostro) ----------
type Look = 'him' | 'her' | 'other' | 'bride';
const LOOK: Record<Look, {top: string; topD: string; hair: string; long: number; bottom: string; dress?: boolean}> = {
  him: {top: P.him, topD: P.himD, hair: P.hair, long: 0, bottom: P.pants},
  her: {top: P.her, topD: P.herD, hair: P.hair, long: 1, bottom: '#3A2C52'},
  other: {top: P.other, topD: P.otherD, hair: P.hairR, long: 0.45, bottom: '#2E3550'},
  bride: {top: '#FFF8F4', topD: '#E9DCD6', hair: P.hair, long: 1, bottom: '#FFF8F4', dress: true},
};

/**
 * Persona de pie o sentada, (x, y) = pies. armL/armR: ángulo del brazo (0 = abajo, 90 = adelante).
 * wind: mueve pelo y ropa. back: vista de espaldas.
 */
export const Person: React.FC<{
  x: number; y: number; s?: number; look: Look; t?: number; armL?: number; armR?: number; sit?: boolean;
  wind?: number; lean?: number; walk?: number; o?: number; flip?: boolean; dim?: number; children?: React.ReactNode;
}> = ({x, y, s = 1, look, t = 0, armL = 8, armR = -8, sit, wind = 0, lean = 0, walk, o = 1, flip, dim = 0, children}) => {
  const L = LOOK[look];
  const br = Math.sin(t * 2.2) * 2.5; // respiración
  const sw = walk !== undefined ? Math.sin(walk * Math.PI * 2) * 22 : 0;
  const hairBlow = Math.sin(t * 6) * 6 * wind + 18 * wind;
  const legH = sit ? 0 : 150;
  const hipY = -legH;
  const shY = hipY - 150 - br;
  const headY = shY - 62;
  const filt = dim ? `saturate(${1 - dim * 0.8}) brightness(${1 - dim * 0.3})` : undefined;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${lean})`} opacity={o} style={{filter: filt}}>
      <ellipse cx={0} cy={4} rx={70} ry={12} fill="rgba(0,0,0,0.25)" />
      {/* piernas */}
      {sit ? (
        <>
          <path d={`M-30 ${hipY - 6} L62 ${hipY - 6} L62 ${hipY + 90}`} stroke={L.bottom} strokeWidth={36} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d={`M-6 ${hipY - 6} L86 ${hipY - 6} L86 ${hipY + 90}`} stroke={L.bottom} strokeWidth={36} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />
        </>
      ) : L.dress ? (
        <path d={`M-38 ${hipY - 40} L-80 0 L80 0 L38 ${hipY - 40} Z`} fill={L.bottom} />
      ) : (
        <>
          <rect x={-34} y={hipY - 6} width={30} height={legH} rx={14} fill={L.bottom} transform={`rotate(${sw} -19 ${hipY})`} />
          <rect x={4} y={hipY - 6} width={30} height={legH} rx={14} fill={L.bottom} transform={`rotate(${-sw} 19 ${hipY})`} />
          <ellipse cx={-22 + Math.sin((sw * Math.PI) / 180) * -legH} cy={-2} rx={22} ry={10} fill={P.shoe} />
          <ellipse cx={22 + Math.sin((sw * Math.PI) / 180) * legH} cy={-2} rx={22} ry={10} fill={P.shoe} />
        </>
      )}
      {/* pelo largo por detrás */}
      {L.long > 0.6 && <path d={`M-40 ${headY - 20} Q${-52 - hairBlow} ${headY + 70} ${-38 - hairBlow * 1.6} ${shY + 70} L${34 - hairBlow * 1.2} ${shY + 70} Q${48 - hairBlow} ${headY + 60} 40 ${headY - 20} Z`} fill={L.hair} />}
      {/* torso */}
      <path d={`M-46 ${shY + 10} Q-46 ${shY - 6} -30 ${shY - 6} L30 ${shY - 6} Q46 ${shY - 6} 46 ${shY + 10} L${look === 'her' ? 52 + wind * 6 : 40} ${hipY + (look === 'her' ? 40 : 4)} L${look === 'her' ? -52 + wind * 6 : -40} ${hipY + (look === 'her' ? 40 : 4)} Z`} fill={L.top} />
      <path d={`M0 ${shY - 4} L0 ${hipY}`} stroke={L.topD} strokeWidth={4} opacity={look === 'her' ? 0.8 : 0} />
      {/* brazos */}
      <g transform={`rotate(${armL} -40 ${shY + 8})`}>
        <rect x={-58} y={shY} width={26} height={132} rx={13} fill={L.topD} />
        <circle cx={-45} cy={shY + 136} r={13} fill={P.skin} />
      </g>
      <g transform={`rotate(${armR} 40 ${shY + 8})`}>
        <rect x={32} y={shY} width={26} height={132} rx={13} fill={L.topD} />
        <circle cx={45} cy={shY + 136} r={13} fill={P.skin} />
        {children}
      </g>
      {/* cuello y cabeza (sin rostro) */}
      <rect x={-11} y={headY + 26} width={22} height={30} fill={P.skin2} />
      <ellipse cx={0} cy={headY} rx={40} ry={46} fill={P.skin} />
      {look === 'him' && <path d={`M-42 ${headY - 2} Q-46 ${headY - 52} 0 ${headY - 54} Q${46 + hairBlow * 0.4} ${headY - 52} ${42 + hairBlow * 0.3} ${headY - 8} Q20 ${headY - 34} -42 ${headY - 2} Z`} fill={L.hair} />}
      {look === 'other' && <path d={`M-44 ${headY + 22} Q-52 ${headY - 52} 0 ${headY - 52} Q52 ${headY - 52} 44 ${headY + 22} Q34 ${headY - 20} 0 ${headY - 26} Q-30 ${headY - 20} -44 ${headY + 22} Z`} fill={L.hair} />}
      {L.long > 0.6 && <path d={`M-44 ${headY + 10} Q-48 ${headY - 54} 0 ${headY - 54} Q48 ${headY - 54} 44 ${headY + 10} Q30 ${headY - 30} ${4 + hairBlow * 0.3} ${headY - 30} Q-24 ${headY - 28} -44 ${headY + 10} Z`} fill={L.hair} />}
      {look === 'bride' && <path d={`M-30 ${headY - 46} Q${-120 - hairBlow * 2} ${headY + 80} ${-110 - hairBlow * 3} ${shY + 200} L-20 ${shY + 120} Z`} fill="#FFFFFF" opacity={0.7} />}
    </g>
  );
};

/** Mano con manga (para primeros planos). (x, y) = muñeca; ang: dirección del brazo hacia abajo. */
export const Hand: React.FC<{x: number; y: number; s?: number; rot?: number; sleeve?: string}> = ({x, y, s = 1, rot = 0, sleeve = P.him}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-70} y={0} width={140} height={700} rx={50} fill={sleeve} />
    <rect x={-74} y={0} width={148} height={46} rx={20} fill={P.himD} />
    <path d="M-60 6 Q-70 -70 -40 -120 L-10 -126 Q10 -60 40 -40 L70 -60 Q86 -40 64 -10 Q56 14 40 20 Z" fill={P.skin} />
    {[0, 1, 2].map((i) => (
      <rect key={i} x={-58 + i * 30} y={-150 - (i === 1 ? 10 : 0)} width={28} height={70} rx={14} fill={P.skin} />
    ))}
  </g>
);

/** Indicador "en vivo": círculo rojo con punto blanco (sin texto). */
export const LiveDot: React.FC<{x: number; y: number; t: number; s?: number}> = ({x, y, t, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-56} y={-24} width={112} height={48} rx={24} fill="#E8233F" />
    <circle cx={-26} cy={0} r={10} fill="#FFFFFF" opacity={0.55 + 0.45 * Math.abs(Math.sin(t * 4))} />
    <rect x={-6} y={-6} width={44} height={12} rx={6} fill="#FFFFFF" opacity={0.9} />
  </g>
);

export const HeartShape: React.FC<{x: number; y: number; s?: number; c?: string; o?: number}> = ({x, y, s = 1, c = P.nPink, o = 1}) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} opacity={o} fill={c} d="M0 18 C-6 12 -30 -2 -30 -18 C-30 -30 -20 -36 -11 -36 C-5 -36 0 -32 0 -27 C0 -32 5 -36 11 -36 C20 -36 30 -30 30 -18 C30 -2 6 12 0 18 Z" />
);

export const Stars: React.FC<{t: number; n?: number; h?: number; seed?: number; o?: number; w?: number; x0?: number; y0?: number}> = ({t, n = 50, h = 900, seed = 9, o = 1, w = 1080, x0 = 0, y0 = 0}) => (
  <g opacity={o}>
    {Array.from({length: n}).map((_, i) => (
      <circle key={i} cx={x0 + rnd(i, seed) * w} cy={y0 + rnd(i, seed + 1) * h} r={1.5 + rnd(i, seed + 2) * 2.5} fill="#FFFFFF" opacity={0.35 + 0.65 * Math.abs(Math.sin(t * (0.8 + rnd(i, 3)) + i))} />
    ))}
  </g>
);
