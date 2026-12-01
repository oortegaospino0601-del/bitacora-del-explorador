// Piezas de "Historia: La Última Vez" (ilustración plana, personajes inventados y sin rostro).
// Paleta propia: azul medianoche, rojo apagado, destellos de luz de celular y lluvia en ventanas.
import React from 'react';
import {clamp, lerp, rnd, ease, easeOut, easeIn, seg, Boy, Heart, C} from '../luciernagas/Lib';
import {Girl, MiniCouple, cam} from '../bokete/Lib';

export {clamp, lerp, rnd, ease, easeOut, easeIn, seg, Boy, Heart, C, Girl, MiniCouple, cam};

export const U = {
  sky0: '#050817',
  sky1: '#0A1030',
  sky2: '#111C48',
  sky3: '#1B2B62',
  wall: '#141D42',
  wall2: '#10173A',
  wallL: '#1D2A5A',
  floor: '#0B1129',
  floor2: '#080D20',
  red: '#9A3B48',
  redD: '#6C2734',
  redL: '#C2586A',
  friend: '#B65560',
  glass: '#1A2A5E',
  light: '#D6ECFF',
  lightB: '#8CCBFF',
  lamp: '#F2B46A',
  cream: '#FFF6E6',
  gold: '#F4B942',
  screen: '#0B1430',
  bubble: '#26345F',
  line: '#5C6C9A',
  wood: '#2A2340',
  wood2: '#211B34',
};

export const UDefs: React.FC = () => (
  <svg width={0} height={0} style={{position: 'absolute'}}>
    <defs>
      <linearGradient id="uv-night" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={U.sky0} />
        <stop offset="0.55" stopColor={U.sky1} />
        <stop offset="1" stopColor={U.sky3} />
      </linearGradient>
      <linearGradient id="uv-city" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0B1234" />
        <stop offset="0.7" stopColor="#1C2A63" />
        <stop offset="1" stopColor="#3A2E5E" />
      </linearGradient>
      <linearGradient id="uv-dawn" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0E1A48" />
        <stop offset="0.7" stopColor="#2D4785" />
        <stop offset="1" stopColor="#6A5E92" />
      </linearGradient>
      <linearGradient id="uv-room" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0E1536" />
        <stop offset="1" stopColor="#1A2552" />
      </linearGradient>
      <linearGradient id="uv-street" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#141B3F" />
        <stop offset="1" stopColor="#0A0F26" />
      </linearGradient>
      <radialGradient id="uv-screenGlow">
        <stop offset="0" stopColor="#E6F4FF" stopOpacity={0.8} />
        <stop offset="0.4" stopColor="#8CCBFF" stopOpacity={0.28} />
        <stop offset="1" stopColor="#5A8FFF" stopOpacity={0} />
      </radialGradient>
      <radialGradient id="uv-redGlow">
        <stop offset="0" stopColor="#FF8A95" stopOpacity={0.8} />
        <stop offset="0.45" stopColor="#C2586A" stopOpacity={0.3} />
        <stop offset="1" stopColor="#9A3B48" stopOpacity={0} />
      </radialGradient>
      <radialGradient id="uv-lamp">
        <stop offset="0" stopColor="#FFE2B0" stopOpacity={0.85} />
        <stop offset="0.4" stopColor="#F2B46A" stopOpacity={0.3} />
        <stop offset="1" stopColor="#F2B46A" stopOpacity={0} />
      </radialGradient>
      <radialGradient id="uv-vig" cx="0.5" cy="0.5" r="0.75">
        <stop offset="0.5" stopColor="#000" stopOpacity={0} />
        <stop offset="1" stopColor="#000" stopOpacity={0.6} />
      </radialGradient>
      <linearGradient id="uv-beam" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#E9F2FF" stopOpacity={0.7} />
        <stop offset="1" stopColor="#E9F2FF" stopOpacity={0} />
      </linearGradient>
      <linearGradient id="uv-storm" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0A0F28" />
        <stop offset="0.6" stopColor="#2A1F45" />
        <stop offset="1" stopColor="#6C2734" />
      </linearGradient>
    </defs>
  </svg>
);

// Lluvia: trazos diagonales que caen dentro de un rectángulo
export const Rain: React.FC<{t: number; x0: number; y0: number; w: number; h: number; n?: number; speed?: number; slant?: number; c?: string; o?: number; seed?: number; len?: number}> = ({
  t, x0, y0, w, h, n = 60, speed = 1500, slant = 0.18, c = '#9FB8F0', o = 0.5, seed = 3, len = 60,
}) => (
  <g opacity={o}>
    {Array.from({length: n}).map((_, i) => {
      const sp = speed * (0.7 + rnd(i, seed) * 0.6);
      const yy = y0 + ((rnd(i, seed + 1) * h + t * sp) % h);
      const xx = x0 + ((rnd(i, seed + 2) * w + (yy - y0) * slant) % w);
      const L = len * (0.6 + rnd(i, seed + 3) * 0.8);
      return <line key={i} x1={xx} y1={yy} x2={xx - L * slant} y2={yy - L} stroke={c} strokeWidth={2 + rnd(i, seed + 4) * 2} strokeLinecap="round" />;
    })}
  </g>
);

// Gotas que resbalan por el vidrio
export const Drops: React.FC<{t: number; x0: number; y0: number; w: number; h: number; n?: number; seed?: number; o?: number}> = ({t, x0, y0, w, h, n = 22, seed = 8, o = 1}) => (
  <g opacity={o}>
    {Array.from({length: n}).map((_, i) => {
      const per = 2.5 + rnd(i, seed) * 3;
      const ph = ((t + rnd(i, seed + 1) * per) % per) / per;
      const x = x0 + rnd(i, seed + 2) * w;
      const y = y0 + easeIn(ph) * h;
      const r = 4 + rnd(i, seed + 3) * 5;
      return (
        <g key={i} opacity={Math.sin(ph * Math.PI) * 0.9 + 0.1}>
          <line x1={x} y1={y0 + Math.max(0, easeIn(ph) * h - 90)} x2={x} y2={y} stroke="#B9CCF5" strokeWidth={r * 0.5} opacity={0.35} strokeLinecap="round" />
          <circle cx={x} cy={y} r={r} fill="#CFDDF8" opacity={0.75} />
        </g>
      );
    })}
  </g>
);

// Ciudad nocturna (siluetas con ventanas encendidas)
export const City: React.FC<{x0: number; x1: number; y: number; seed?: number; c?: string; lit?: string; t?: number}> = ({x0, x1, y, seed = 2, c = '#0A1030', lit = '#F2C48A', t = 0}) => {
  const out: React.ReactNode[] = [];
  let x = x0;
  let i = 0;
  while (x < x1) {
    const bw = 90 + rnd(i, seed) * 120;
    const bh = 160 + rnd(i, seed + 1) * 360;
    out.push(<rect key={'b' + i} x={x} y={y - bh} width={bw - 8} height={bh + 400} fill={c} />);
    for (let r = 0; r < 8; r++)
      for (let k = 0; k < 3; k++) {
        const q = rnd(i * 31 + r * 7 + k, seed + 3);
        if (q > 0.72 && 30 + r * 48 < bh - 20) {
          const flick = 0.55 + 0.45 * Math.sin(t * (0.5 + q) + i + r);
          out.push(<rect key={`w${i}-${r}-${k}`} x={x + 14 + k * ((bw - 30) / 3)} y={y - bh + 30 + r * 48} width={14} height={20} fill={q > 0.9 ? '#9FC9FF' : lit} opacity={0.5 * flick} />);
        }
      }
    x += bw;
    i++;
  }
  return <g>{out}</g>;
};

// Ventana con lluvia: marco, ciudad de fondo, lluvia y gotas
export const RainWindow: React.FC<{t: number; x: number; y: number; w: number; h: number; sky?: string; flash?: number; rain?: number}> = ({t, x, y, w, h, sky = 'url(#uv-city)', flash = 0, rain = 1}) => {
  const id = `win${Math.round(x)}${Math.round(y)}${Math.round(w)}`;
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <rect x={x} y={y} width={w} height={h} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <rect x={x} y={y} width={w} height={h} fill={sky} />
        <City x0={x - 40} x1={x + w + 40} y={y + h * 0.9} t={t} />
        <rect x={x} y={y} width={w} height={h} fill="#DCE8FF" opacity={flash * 0.7} />
        <Rain t={t} x0={x} y0={y} w={w} h={h} n={Math.round((w * h) / 9000 * rain)} o={0.45} />
        <Drops t={t} x0={x} y0={y} w={w} h={h} n={Math.round((w / 22) * rain)} />
      </g>
      <rect x={x} y={y} width={w} height={h} fill="none" stroke="#0A0F26" strokeWidth={22} />
      <line x1={x + w / 2} y1={y} x2={x + w / 2} y2={y + h} stroke="#0A0F26" strokeWidth={14} />
      <rect x={x - 26} y={y + h} width={w + 52} height={22} rx={6} fill="#20295A" />
    </g>
  );
};

// Puerta (símbolo recurrente). Bisagra a la derecha; open 0 = cerrada, 1 = abierta del todo.
export const Door: React.FC<{x: number; y: number; w: number; h: number; open: number; light?: string; under?: number; color?: string; children?: React.ReactNode}> = ({
  x, y, w, h, open, light = '#CFE0FF', under = 0, color = U.red, children,
}) => {
  const th = clamp(open) * (Math.PI / 2) * 0.92;
  const vis = w * Math.cos(th);
  const grow = h * 0.08 * Math.sin(th);
  const hx = x + w;
  const fx = hx - vis;
  return (
    <g>
      {/* lo que hay del otro lado */}
      <rect x={x} y={y} width={w} height={h} fill={light} />
      {children}
      {/* marco */}
      <rect x={x - 22} y={y - 22} width={w + 44} height={h + 22} fill="none" stroke="#0A0F26" strokeWidth={22} />
      {/* hoja */}
      <path d={`M${hx},${y} L${fx},${y - grow} L${fx},${y + h + grow * 0.4} L${hx},${y + h} Z`} fill={color} />
      <path d={`M${hx - (vis * 0.12)},${y + h * 0.08} L${fx + vis * 0.12},${y + h * 0.08 - grow * 0.85} L${fx + vis * 0.12},${y + h * 0.46} L${hx - vis * 0.12},${y + h * 0.46} Z`} fill={U.redD} opacity={0.55} />
      <path d={`M${hx - (vis * 0.12)},${y + h * 0.54} L${fx + vis * 0.12},${y + h * 0.54} L${fx + vis * 0.12},${y + h * 0.92 + grow * 0.3} L${hx - vis * 0.12},${y + h * 0.92} Z`} fill={U.redD} opacity={0.55} />
      {vis > 30 ? <circle cx={fx + vis * 0.1} cy={y + h * 0.52} r={10} fill="#E8C27A" /> : null}
      {/* luz bajo la puerta */}
      {under > 0 ? (
        <g opacity={under}>
          <rect x={x} y={y + h - 8} width={w} height={8} fill={light} />
          <path d={`M${x},${y + h} L${x + w},${y + h} L${x + w + 160},${y + h + 260} L${x - 160},${y + h + 260} Z`} fill="url(#uv-beam)" opacity={0.6} />
        </g>
      ) : null}
    </g>
  );
};

// Teléfono genérico (sin marca). Contenido en coordenadas de pantalla (0..sw, 0..sh)
export const UPhone: React.FC<{x: number; y: number; w: number; h: number; rot?: number; glow?: number; children?: React.ReactNode; id: string; jitter?: number}> = ({
  x, y, w, h, rot = 0, glow = 0.6, children, id, jitter = 0,
}) => {
  const pad = w * 0.045;
  const sw = w - pad * 2;
  const sh = h - pad * 2;
  return (
    <g transform={`translate(${x + jitter} ${y}) rotate(${rot + jitter * 0.4})`}>
      {glow > 0 ? <ellipse cx={0} cy={0} rx={w * 1.15} ry={h * 0.85} fill="url(#uv-screenGlow)" opacity={glow} /> : null}
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w * 0.12} fill="#070A16" stroke="#3A4A7A" strokeWidth={Math.max(3, w * 0.008)} />
      <defs>
        <clipPath id={`uph-${id}`}>
          <rect x={0} y={0} width={sw} height={sh} rx={w * 0.09} />
        </clipPath>
      </defs>
      <g transform={`translate(${-w / 2 + pad} ${-h / 2 + pad})`}>
        <g clipPath={`url(#uph-${id})`}>
          <rect x={0} y={0} width={sw} height={sh} fill={U.screen} />
          {children}
        </g>
      </g>
      <rect x={-w * 0.14} y={-h / 2 + pad + w * 0.025} width={w * 0.28} height={w * 0.05} rx={w * 0.025} fill="#03050C" />
    </g>
  );
};
export const screenSize = (w: number, h: number) => {
  const pad = w * 0.045;
  return {sw: w - pad * 2, sh: h - pad * 2};
};

// Avatar genérico (círculo con silueta). kind: 'her' | 'friend' | 'him'
export const Avatar: React.FC<{x: number; y: number; r: number; kind: 'her' | 'friend' | 'him'}> = ({x, y, r, kind}) => {
  const bg = kind === 'her' ? '#C8697C' : kind === 'friend' ? '#6E5AA8' : '#D2603A';
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={bg} />
      <circle cx={x} cy={y - r * 0.15} r={r * 0.36} fill="#F3D7C6" opacity={0.92} />
      <path d={`M${x - r * 0.62},${y + r * 0.78} Q${x},${y + r * 0.1} ${x + r * 0.62},${y + r * 0.78} Z`} fill="#F3D7C6" opacity={0.92} />
      {kind !== 'him' ? <path d={`M${x - r * 0.42},${y - r * 0.1} C${x - r * 0.5},${y - r * 0.7} ${x + r * 0.5},${y - r * 0.7} ${x + r * 0.42},${y - r * 0.1} C${x + r * 0.3},${y - r * 0.45} ${x - r * 0.3},${y - r * 0.45} ${x - r * 0.42},${y - r * 0.1} Z`} fill="#2A1B24" /> : null}
      {kind === 'friend' ? <circle cx={x + r * 0.3} cy={y - r * 0.58} r={r * 0.18} fill="#2A1B24" /> : null}
    </g>
  );
};

// Burbuja de chat sin texto legible: solo líneas
export const Bubble: React.FC<{x: number; y: number; w: number; lines?: number; side: 'L' | 'R'; c?: string; p?: number; icon?: 'broken' | 'warn' | 'eye' | 'none'}> = ({
  x, y, w, lines = 2, side, c, p = 1, icon = 'none',
}) => {
  if (p <= 0) return null;
  const h = 26 + lines * 26;
  const s = 0.6 + 0.4 * easeOut(p);
  const ox = side === 'L' ? x : x + w;
  const fill = c ?? (side === 'L' ? U.bubble : '#2F5DB8');
  const iconW = icon === 'none' ? 0 : 44;
  return (
    <g transform={`translate(${ox} ${y}) scale(${s}) translate(${-ox} ${-y})`} opacity={clamp(p * 2)}>
      <rect x={x} y={y} width={w} height={h} rx={22} fill={fill} />
      <path d={side === 'L' ? `M${x + 6},${y + h - 18} L${x - 12},${y + h + 4} L${x + 26},${y + h - 4} Z` : `M${x + w - 6},${y + h - 18} L${x + w + 12},${y + h + 4} L${x + w - 26},${y + h - 4} Z`} fill={fill} />
      {Array.from({length: lines}).map((_, i) => (
        <rect key={i} x={x + 20 + iconW} y={y + 20 + i * 26} width={(w - 40 - iconW) * (i === lines - 1 ? 0.6 : 1)} height={11} rx={5.5} fill="#E6ECFF" opacity={0.42} />
      ))}
      {icon === 'broken' ? (
        <g transform={`translate(${x + 38} ${y + h / 2 + 2}) scale(0.9)`}>
          <Heart x={0} y={0} s={0.85} c="#FF6B7A" />
          <path d="M0,-20 L-5,-8 L4,-2 L-3,8" fill="none" stroke={fill} strokeWidth={4} />
        </g>
      ) : null}
      {icon === 'warn' ? (
        <g transform={`translate(${x + 38} ${y + h / 2})`}>
          <path d="M0,-17 L17,13 L-17,13 Z" fill="#F4B942" />
          <rect x={-2.5} y={-6} width={5} height={11} rx={2} fill={fill} />
          <circle cx={0} cy={9} r={2.6} fill={fill} />
        </g>
      ) : null}
      {icon === 'eye' ? (
        <g transform={`translate(${x + 38} ${y + h / 2})`}>
          <path d="M-18,0 Q0,-16 18,0 Q0,16 -18,0 Z" fill="#E6ECFF" opacity={0.85} />
          <circle cx={0} cy={0} r={6} fill={fill} />
        </g>
      ) : null}
    </g>
  );
};

// Indicador "escribiendo"
export const Typing: React.FC<{x: number; y: number; t: number; o?: number; c?: string}> = ({x, y, t, o = 1, c = U.bubble}) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <rect x={x} y={y} width={110} height={56} rx={28} fill={c} />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={x + 30 + i * 25} cy={y + 28 - Math.max(0, Math.sin(t * 9 - i * 0.9)) * 8} r={8} fill="#E6ECFF" opacity={0.75} />
      ))}
    </g>
  );

// Doble check de "visto" (sin texto)
export const Seen: React.FC<{x: number; y: number; p: number; s?: number}> = ({x, y, p, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[0, 14].map((dx) => (
      <path key={dx} d={`M${dx - 12},0 L${dx - 3},10 L${dx + 14},-10`} fill="none" stroke={p > 0.5 ? '#5FB8FF' : '#8A96B8'} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
    ))}
  </g>
);

// Tarjeta de notificación (sin texto legible)
export const Notif: React.FC<{x: number; y: number; w: number; kind?: 'her' | 'friend' | 'him'; o?: number}> = ({x, y, w, kind = 'friend', o = 1}) => (
  <g opacity={o}>
    <rect x={x} y={y} width={w} height={110} rx={26} fill="#E9EEFF" opacity={0.16} />
    <rect x={x} y={y} width={w} height={110} rx={26} fill="none" stroke="#B9C6F0" strokeWidth={2} opacity={0.35} />
    <Avatar x={x + 56} y={y + 55} r={32} kind={kind} />
    <rect x={x + 106} y={y + 30} width={w * 0.38} height={14} rx={7} fill="#F1F4FF" opacity={0.75} />
    <rect x={x + 106} y={y + 62} width={w * 0.58} height={12} rx={6} fill="#C9D3F5" opacity={0.5} />
    <circle cx={x + w - 34} cy={y + 36} r={9} fill={U.redL} />
  </g>
);

// Máscara de sonrisa (símbolo recurrente). crack 0..1 agrieta; fall 0..1 la rompe en pedazos que caen.
export const SmileMask: React.FC<{x: number; y: number; s?: number; crack?: number; fall?: number; rot?: number}> = ({x, y, s = 1, crack = 0, fall = 0, rot = 0}) => {
  const shards = [
    'M0,-60 L-46,-44 L-50,0 L-8,-6 Z',
    'M0,-60 L46,-44 L50,-4 L-8,-6 Z',
    'M-50,0 L-8,-6 L-4,30 L-36,44 Z',
    'M50,-4 L-8,-6 L-4,30 L38,42 Z',
    'M-36,44 L-4,30 L38,42 L0,64 Z',
  ];
  const off = [
    [-60, 260, -40],
    [70, 300, 50],
    [-90, 380, -70],
    [80, 420, 80],
    [10, 460, 20],
  ];
  const mask = (
    <g>
      <ellipse cx={0} cy={2} rx={50} ry={62} fill="#F4EEE4" />
      <path d="M-30,-14 Q-20,-24 -10,-14 Q-20,-8 -30,-14 Z" fill="#1A1F3A" />
      <path d="M10,-14 Q20,-24 30,-14 Q20,-8 10,-14 Z" fill="#1A1F3A" />
      <path d="M-28,18 Q0,46 28,18" fill="none" stroke="#B5404F" strokeWidth={6} strokeLinecap="round" />
      <circle cx={-32} cy={12} r={7} fill="#E8A5A8" opacity={0.5} />
      <circle cx={32} cy={12} r={7} fill="#E8A5A8" opacity={0.5} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <defs>
        {shards.map((d, i) => (
          <clipPath key={i} id={`shard-${i}-${Math.round(x)}-${Math.round(y)}`}>
            <path d={d} />
          </clipPath>
        ))}
      </defs>
      {fall <= 0 ? (
        mask
      ) : (
        shards.map((d, i) => {
          const f = easeIn(clamp(fall * 1.3 - i * 0.07));
          return (
            <g key={i} transform={`translate(${off[i][0] * f} ${off[i][1] * f}) rotate(${off[i][2] * f})`} opacity={1 - clamp((f - 0.6) / 0.4)}>
              <g clipPath={`url(#shard-${i}-${Math.round(x)}-${Math.round(y)})`}>{mask}</g>
            </g>
          );
        })
      )}
      {crack > 0 && fall < 0.05 ? (
        <g fill="none" stroke="#1A1F3A" strokeWidth={3.2} strokeLinejoin="round" strokeLinecap="round">
          <path d="M0,-60 L-4,-34 L4,-18 L-8,-6" strokeDasharray="80" strokeDashoffset={80 * (1 - clamp(crack * 2))} />
          <path d="M-8,-6 L-30,-2 L-50,0" strokeDasharray="60" strokeDashoffset={60 * (1 - clamp(crack * 2 - 0.4))} />
          <path d="M-8,-6 L20,-5 L50,-4" strokeDasharray="70" strokeDashoffset={70 * (1 - clamp(crack * 2 - 0.5))} />
          <path d="M-8,-6 L-4,30 L-36,44" strokeDasharray="90" strokeDashoffset={90 * (1 - clamp(crack * 2 - 0.8))} />
          <path d="M-4,30 L38,42" strokeDasharray="50" strokeDashoffset={50 * (1 - clamp(crack * 2 - 1))} />
        </g>
      ) : null}
    </g>
  );
};

// Rayo
export const Bolt: React.FC<{x: number; y: number; s?: number; o?: number; c?: string}> = ({x, y, s = 1, o = 1, c = '#E6EEFF'}) =>
  o <= 0.01 ? null : (
    <path transform={`translate(${x} ${y}) scale(${s})`} opacity={o} fill={c} d="M10,-120 L-30,-10 L0,-10 L-20,110 L40,-30 L8,-30 L30,-120 Z" />
  );

// Nube oscura
export const Cloud: React.FC<{x: number; y: number; s?: number; c?: string; o?: number}> = ({x, y, s = 1, c = '#1B1D3E', o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} fill={c}>
    <circle cx={-60} cy={10} r={50} />
    <circle cx={0} cy={-20} r={70} />
    <circle cx={70} cy={5} r={55} />
    <rect x={-110} y={10} width={230} height={50} rx={25} />
  </g>
);

// Lámpara de mesa. on 0..1
export const Lamp: React.FC<{x: number; y: number; s?: number; on: number}> = ({x, y, s = 1, on}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={0} cy={-150} r={330} fill="url(#uv-lamp)" opacity={on} />
    <rect x={-8} y={-130} width={16} height={130} fill="#2A2340" />
    <ellipse cx={0} cy={-2} rx={50} ry={12} fill="#2A2340" />
    <path d="M-70,-120 L70,-120 L44,-210 L-44,-210 Z" fill={on > 0.5 ? '#E9A55E' : '#5A4560'} />
    <path d="M-70,-120 L70,-120 L44,-210 L-44,-210 Z" fill="#FFE2B0" opacity={0.5 * on} />
  </g>
);

// Corazones que suben (live)
export const HeartStream: React.FC<{t: number; x: number; y: number; n?: number; h?: number; s?: number; o?: number}> = ({t, x, y, n = 14, h = 520, s = 1, o = 1}) => (
  <g opacity={o}>
    {Array.from({length: n}).map((_, i) => {
      const per = 1.6 + rnd(i, 4) * 1.2;
      const p = ((t + rnd(i, 5) * per) % per) / per;
      const xx = x + Math.sin(p * 6 + i) * 30 * s + (rnd(i, 6) - 0.5) * 60 * s;
      const yy = y - p * h;
      const col = ['#FF5C7A', '#FF8FA3', '#C2586A', '#FFB0C0'][i % 4];
      return <Heart key={i} x={xx} y={yy} s={(1.1 + rnd(i, 7) * 0.8) * s * (0.6 + 0.4 * Math.min(1, p * 4))} c={col} o={Math.sin(p * Math.PI) * 0.95} />;
    })}
  </g>
);

// Píldora de "en vivo" sin letras: círculo rojo latiendo
export const LivePill: React.FC<{x: number; y: number; t: number; s?: number}> = ({x, y, t, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-46} y={-22} width={92} height={44} rx={22} fill="#E0314B" />
    <circle cx={-18} cy={0} r={9 + Math.sin(t * 6) * 2} fill="#FFFFFF" />
    <circle cx={-18} cy={0} r={16 + ((t * 1.5) % 1) * 14} fill="none" stroke="#FFFFFF" strokeWidth={2.5} opacity={1 - ((t * 1.5) % 1)} />
    <rect x={2} y={-5} width={28} height={10} rx={5} fill="#FFFFFF" opacity={0.85} />
  </g>
);

// Mini foto de la pareja (galería). v cambia escena
export const CouplePhoto: React.FC<{x: number; y: number; w: number; h: number; v?: number; id: string; dim?: number}> = ({x, y, w, h, v = 0, id, dim = 0}) => {
  const skies = [
    ['#1B2B62', '#3A2E5E'],
    ['#2D4785', '#9A6E8E'],
    ['#111C48', '#6C2734'],
    ['#24407A', '#C2867A'],
  ][v % 4];
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        <clipPath id={`cp-${id}`}>
          <rect x={0} y={0} width={w} height={h} rx={10} />
        </clipPath>
        <linearGradient id={`cps-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={skies[0]} />
          <stop offset="1" stopColor={skies[1]} />
        </linearGradient>
      </defs>
      <g clipPath={`url(#cp-${id})`}>
        <rect x={0} y={0} width={w} height={h} fill={`url(#cps-${id})`} />
        {v % 2 === 0 ? (
          <g>
            {Array.from({length: 7}).map((_, i) => (
              <circle key={i} cx={w * rnd(i + v, 11)} cy={h * 0.15 + h * 0.4 * rnd(i + v, 12)} r={w * 0.035} fill={i % 2 ? '#F2C48A' : '#FF8FA3'} opacity={0.7} />
            ))}
          </g>
        ) : (
          <circle cx={w * 0.72} cy={h * 0.28} r={w * 0.1} fill="#FFF3D6" opacity={0.9} />
        )}
        <rect x={0} y={h * 0.78} width={w} height={h * 0.22} fill="#0B1129" />
        {v % 3 === 1 ? <path d={`M${w * 0.2},${h * 0.42} Q${w * 0.5},${h * 0.18} ${w * 0.8},${h * 0.42} Z`} fill={U.red} /> : null}
        {v % 3 === 1 ? <line x1={w * 0.5} y1={h * 0.32} x2={w * 0.5} y2={h * 0.78} stroke="#0B1129" strokeWidth={3} /> : null}
        <MiniCouple x={w * 0.5} y={h * 0.8} s={(h / 260) * 1.05} sit={v % 4 === 2} />
      </g>
      <rect x={0} y={0} width={w} height={h} rx={10} fill="#000" opacity={dim} />
    </g>
  );
};

// Sofá
export const Sofa: React.FC<{x: number; y: number; w: number; c?: string; c2?: string}> = ({x, y, w, c = '#2B3670', c2 = '#222B5C'}) => (
  <g>
    <rect x={x - w / 2} y={y - 250} width={w} height={190} rx={40} fill={c2} />
    <rect x={x - w / 2 - 50} y={y - 150} width={90} height={190} rx={36} fill={c} />
    <rect x={x + w / 2 - 40} y={y - 150} width={90} height={190} rx={36} fill={c} />
    <rect x={x - w / 2 + 20} y={y - 80} width={w - 40} height={110} rx={24} fill={c} />
    <rect x={x - w / 2 - 30} y={y + 30} width={24} height={40} fill="#0A0F26" />
    <rect x={x + w / 2 + 6} y={y + 30} width={24} height={40} fill="#0A0F26" />
  </g>
);
