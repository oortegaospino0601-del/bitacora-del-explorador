import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {C, Cam, H, W, scribblePath, sway} from './lib';

/** capa con parallax en coordenadas de mundo; (cam.x=0, z=1) => mundo = pantalla */
export const WL: React.FC<{
  cam: Cam;
  d: number;
  blur?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({cam, d, blur = 0, style, children}) => {
  const z = 1 + (cam.z - 1) * d;
  return (
    <AbsoluteFill style={{filter: blur > 0.3 ? `blur(${blur}px)` : undefined, ...style}}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
        <g
          transform={`translate(540 960) rotate(${(cam.r ?? 0) * d}) scale(${z}) translate(${-540 - cam.x * d} ${-960 - cam.y * d})`}
        >
          {children}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const RadialDefs: React.FC<{id: string; color: string; inner?: number}> = ({id, color, inner = 1}) => (
  <radialGradient id={id}>
    <stop offset="0" stopColor={color} stopOpacity={inner} />
    <stop offset="0.35" stopColor={color} stopOpacity={inner * 0.45} />
    <stop offset="1" stopColor={color} stopOpacity={0} />
  </radialGradient>
);

/** puerta de madera de tablones con marco verde. ancho w, alto h, origen esquina superior izquierda del vano. open 0..1 */
export const Door: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  open: number;
  t: number;
  id: string;
  inside?: React.ReactNode; // lo que se ve detrás (luz)
  hingeLeft?: boolean;
  frameColor?: string;
}> = ({x, y, w, h, open, id, inside, hingeLeft = true, frameColor = '#2C5E4C'}) => {
  // la hoja gira sobre la bisagra: ancho proyectado
  const ang = open * 78;
  const pw = w * Math.cos((ang * Math.PI) / 180);
  const skew = Math.sin((ang * Math.PI) / 180) * 26;
  const hx = hingeLeft ? x : x + w;
  const dir = hingeLeft ? 1 : -1;
  const x2 = hx + dir * pw;
  const planks = 5;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-wood`} x1="0" x2="1">
          <stop offset="0" stopColor="#8A4A2A" />
          <stop offset="0.5" stopColor="#7A3E22" />
          <stop offset="1" stopColor="#5E2E18" />
        </linearGradient>
        <clipPath id={`${id}-clip`}>
          <rect x={x} y={y} width={w} height={h} />
        </clipPath>
      </defs>
      {/* vano: interior */}
      <rect x={x} y={y} width={w} height={h} fill="#120A08" />
      <g clipPath={`url(#${id}-clip)`}>{inside}</g>
      {/* hoja */}
      <path
        d={`M ${hx} ${y} L ${x2} ${y - skew * 0.4} L ${x2} ${y + h + skew * 0.4} L ${hx} ${y + h} Z`}
        fill={`url(#${id}-wood)`}
      />
      {Array.from({length: planks - 1}).map((_, i) => {
        const px = hx + (dir * pw * (i + 1)) / planks;
        const k = (i + 1) / planks;
        return (
          <line
            key={i}
            x1={px}
            y1={y - skew * 0.4 * k}
            x2={px}
            y2={y + h + skew * 0.4 * k}
            stroke="#3E1D0F"
            strokeWidth={2.5}
            opacity={0.55}
          />
        );
      })}
      {/* travesaños */}
      {[0.16, 0.84].map((k) => (
        <path
          key={k}
          d={`M ${hx} ${y + h * k - 14} L ${x2} ${y + h * k - 14 - skew * 0.1} L ${x2} ${y + h * k + 14 - skew * 0.1} L ${hx} ${y + h * k + 14} Z`}
          fill="#5A2B16"
          opacity={0.75}
        />
      ))}
      {/* clavos de hierro */}
      {[0.16, 0.84].map((k) =>
        [0.15, 0.5, 0.85].map((q) => (
          <circle key={`${k}${q}`} cx={hx + dir * pw * q} cy={y + h * k} r={3.5} fill="#2A1A12" />
        )),
      )}
      {/* aldaba / manija */}
      <circle cx={hx + dir * pw * 0.85} cy={y + h * 0.52} r={9} fill="none" stroke="#C99A45" strokeWidth={4} />
      <circle cx={hx + dir * pw * 0.85} cy={y + h * 0.5 - 8} r={4} fill="#C99A45" />
      {/* marco */}
      <path
        d={`M ${x - 22} ${y + h} L ${x - 22} ${y - 22} L ${x + w + 22} ${y - 22} L ${x + w + 22} ${y + h} L ${x + w} ${y + h} L ${x + w} ${y} L ${x} ${y} L ${x} ${y + h} Z`}
        fill={frameColor}
      />
      <rect x={x - 22} y={y - 22} width={w + 44} height={8} fill="#000" opacity={0.18} />
      <rect x={x - 34} y={y + h} width={w + 68} height={16} rx={3} fill="#6E5A4A" />
    </g>
  );
};

/** fachada colonial: muro, ventanas con herrería, balcón con macetas */
export const Facade: React.FC<{
  x: number;
  ground: number;
  w: number;
  h: number;
  color: string;
  trim: string;
  t: number;
  seed: string;
  windows?: number;
  lit?: number[]; // 0..1 por ventana
  balcony?: boolean;
  door?: boolean;
}> = ({x, ground, w, h, color, trim, t, seed, windows = 2, lit = [], balcony = false, door = false}) => {
  const top = ground - h;
  const ww = 92;
  const wh = 150;
  return (
    <g>
      <rect x={x} y={top} width={w} height={h} fill={color} />
      {/* zócalo */}
      <rect x={x} y={ground - 90} width={w} height={90} fill={trim} opacity={0.85} />
      {/* cornisa */}
      <rect x={x - 8} y={top - 18} width={w + 16} height={24} fill={trim} />
      <rect x={x - 8} y={top + 6} width={w + 16} height={6} fill="#000" opacity={0.15} />
      {/* manchas de humedad / textura */}
      {Array.from({length: 4}).map((_, i) => (
        <ellipse
          key={i}
          cx={x + random(`${seed}m${i}`) * w}
          cy={top + 60 + random(`${seed}n${i}`) * (h - 200)}
          rx={30 + random(`${seed}o${i}`) * 70}
          ry={14 + random(`${seed}p${i}`) * 30}
          fill="#000"
          opacity={0.05}
        />
      ))}
      {Array.from({length: windows}).map((_, i) => {
        const cx = x + (w * (i + 1)) / (windows + 1);
        const wy = top + 120;
        const l = lit[i] ?? 0;
        const flick = 0.92 + 0.08 * Math.sin(t * 3 + i * 7 + seed.length);
        return (
          <g key={i}>
            <rect x={cx - ww / 2 - 10} y={wy - 10} width={ww + 20} height={wh + 20} fill={trim} />
            <rect x={cx - ww / 2} y={wy} width={ww} height={wh} fill={l > 0 ? '#FFB55A' : '#1A2747'} opacity={l > 0 ? 0.35 + l * 0.65 * flick : 1} />
            {l > 0 && <rect x={cx - ww / 2} y={wy} width={ww} height={wh} fill="#FFD9A0" opacity={0.25 * l} />}
            {/* cortina */}
            {l > 0 && (
              <path
                d={`M ${cx - ww / 2} ${wy} L ${cx - ww / 2 + 30 + sway(t, i) * 3} ${wy} Q ${cx - ww / 2 + 18} ${wy + wh * 0.6} ${cx - ww / 2 + 26 + sway(t, i) * 4} ${wy + wh} L ${cx - ww / 2} ${wy + wh} Z`}
                fill="#C86A3E"
                opacity={0.6}
              />
            )}
            {/* herrería */}
            {[0.25, 0.5, 0.75].map((k) => (
              <line key={k} x1={cx - ww / 2 + ww * k} y1={wy} x2={cx - ww / 2 + ww * k} y2={wy + wh} stroke="#1B1412" strokeWidth={3.5} />
            ))}
            <line x1={cx - ww / 2} y1={wy + wh * 0.5} x2={cx + ww / 2} y2={wy + wh * 0.5} stroke="#1B1412" strokeWidth={3} />
            <path d={`M ${cx - ww / 2} ${wy + 26} Q ${cx} ${wy - 6} ${cx + ww / 2} ${wy + 26}`} stroke="#1B1412" strokeWidth={3} fill="none" />
            {balcony && (
              <g>
                <rect x={cx - ww / 2 - 26} y={wy + wh} width={ww + 52} height={12} fill="#2A201C" />
                {Array.from({length: 9}).map((_, k) => (
                  <line key={k} x1={cx - ww / 2 - 20 + k * ((ww + 40) / 8)} y1={wy + wh - 52} x2={cx - ww / 2 - 20 + k * ((ww + 40) / 8)} y2={wy + wh} stroke="#1B1412" strokeWidth={3} />
                ))}
                <line x1={cx - ww / 2 - 24} y1={wy + wh - 52} x2={cx + ww / 2 + 24} y2={wy + wh - 52} stroke="#1B1412" strokeWidth={4} />
                <Pot x={cx - ww / 2 - 6} y={wy + wh - 2} s={0.55} t={t} seed={`${seed}${i}a`} />
                <Pot x={cx + ww / 2 + 6} y={wy + wh - 2} s={0.5} t={t} seed={`${seed}${i}b`} flower />
              </g>
            )}
          </g>
        );
      })}
      {/* luz de noche: arriba más oscuro, abajo rebote cálido */}
      <defs>
        <linearGradient id={`${seed}-nshade`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#0A1230" stopOpacity={0.55} />
          <stop offset="0.6" stopColor="#0A1230" stopOpacity={0.12} />
          <stop offset="1" stopColor="#2A1408" stopOpacity={0.25} />
        </linearGradient>
        <linearGradient id={`${seed}-edge`} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity={0.25} />
          <stop offset="0.12" stopColor="#000" stopOpacity={0} />
          <stop offset="0.88" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.3} />
        </linearGradient>
      </defs>
      <rect x={x - 8} y={top - 18} width={w + 16} height={h + 18} fill={`url(#${seed}-nshade)`} />
      <rect x={x} y={top} width={w} height={h} fill={`url(#${seed}-edge)`} />
      {door && <rect x={x + w / 2 - 60} y={ground - 260} width={120} height={260} fill="#3A1E12" />}
    </g>
  );
};

/** maceta de barro con planta que se mece */
export const Pot: React.FC<{x: number; y: number; s?: number; t: number; seed: string; flower?: boolean; color?: string}> = ({
  x,
  y,
  s = 1,
  t,
  seed,
  flower = false,
  color = C.terra,
}) => {
  const leaves = 7;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {Array.from({length: leaves}).map((_, i) => {
        const a = -70 + (140 * i) / (leaves - 1) + sway(t * 0.9, i + seed.length) * 6;
        const len = 70 + random(`${seed}l${i}`) * 50;
        const rad = (a * Math.PI) / 180;
        const ex = Math.sin(rad) * len;
        const ey = -Math.cos(rad) * len - 30;
        return (
          <path
            key={i}
            d={`M 0 -30 Q ${ex * 0.3 - 12} ${ey * 0.6} ${ex} ${ey} Q ${ex * 0.3 + 12} ${ey * 0.5} 0 -30 Z`}
            fill={i % 2 ? C.leaf : C.greenL}
          />
        );
      })}
      {flower &&
        [-30, 6, 34].map((fx, i) => (
          <circle key={i} cx={fx + sway(t, i) * 3} cy={-96 + (i % 2) * 20} r={11} fill={i === 1 ? '#E8516E' : C.magenta} />
        ))}
      <path d="M -36 -34 L 36 -34 L 28 22 L -28 22 Z" fill={color} />
      <rect x={-40} y={-40} width={80} height={12} rx={3} fill={C.terraD} />
    </g>
  );
};

/** papel picado colgando y ondeando */
export const PapelPicado: React.FC<{x0: number; x1: number; y: number; sag: number; t: number; seed: string; wind?: number}> = ({
  x0,
  x1,
  y,
  sag,
  t,
  seed,
  wind = 1,
}) => {
  const n = Math.floor((x1 - x0) / 74);
  const cols = ['#D9486B', '#F2A93B', '#3E9C76', '#3E7CC0', '#E8753A', '#9B5BC2'];
  const pt = (k: number) => [x0 + (x1 - x0) * k, y + Math.sin(k * Math.PI) * sag + Math.sin(t * 1.4 + k * 4) * 6 * wind];
  return (
    <g>
      <path
        d={Array.from({length: 21})
          .map((_, i) => {
            const [px, py] = pt(i / 20);
            return `${i ? 'L' : 'M'} ${px} ${py}`;
          })
          .join(' ')}
        stroke="#2A1C16"
        strokeWidth={2}
        fill="none"
      />
      {Array.from({length: n}).map((_, i) => {
        const k = (i + 0.5) / n;
        const [px, py] = pt(k);
        const flap = Math.sin(t * 2.6 + i * 1.3) * 10 * wind;
        const skx = Math.sin(t * 2.1 + i) * 8 * wind;
        return (
          <g key={i} transform={`translate(${px} ${py}) skewX(${skx}) rotate(${flap * 0.4})`}>
            <path
              fillRule="evenodd"
              d={`M -28 0 L 28 0 L 28 64 L 20 70 L 12 64 L 4 70 L -4 64 L -12 70 L -20 64 L -28 70 Z
                  M -14 16 L -4 16 L -9 26 Z M 4 16 L 14 16 L 9 26 Z M -6 36 a 6 6 0 1 0 12 0 a 6 6 0 1 0 -12 0 Z M -18 48 L -10 48 L -14 56 Z M 10 48 L 18 48 L 14 56 Z`}
              fill={cols[(i + seed.length) % cols.length]}
              opacity={0.92}
            />
          </g>
        );
      })}
    </g>
  );
};

/** farol de pared con luz cálida */
export const Farol: React.FC<{x: number; y: number; t: number; id: string; on?: number; s?: number}> = ({x, y, t, id, on = 1, s = 1}) => {
  const fl = 0.94 + 0.06 * Math.sin(t * 9 + x) * Math.sin(t * 3.3);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <RadialDefs id={`${id}-g`} color="#FFC56B" />
      </defs>
      <ellipse cx={0} cy={60} rx={330} ry={380} fill={`url(#${id}-g)`} opacity={0.5 * on * fl} style={{mixBlendMode: 'screen'}} />
      <circle cx={0} cy={30} r={200} fill={`url(#${id}-g)`} opacity={0.6 * on * fl} style={{mixBlendMode: 'screen'}} />
      <path d="M -60 -10 Q -30 -40 0 -10" stroke="#1B1412" strokeWidth={6} fill="none" />
      <rect x={-64} y={-20} width={10} height={40} fill="#1B1412" />
      <path d="M -18 0 L 18 0 L 24 54 L -24 54 Z" fill="#FFD58C" opacity={0.4 + 0.6 * on * fl} />
      <path d="M -18 0 L 18 0 L 24 54 L -24 54 Z" fill="none" stroke="#1B1412" strokeWidth={4} />
      <path d="M -26 0 L 0 -22 L 26 0 Z" fill="#1B1412" />
      <rect x={-26} y={54} width={52} height={7} fill="#1B1412" />
      <circle cx={0} cy={28} r={46} fill={`url(#${id}-g)`} opacity={on * fl} style={{mixBlendMode: 'screen'}} />
    </g>
  );
};

/** cielo nocturno con estrellas y luna */
export const NightSky: React.FC<{t: number; id: string; moon?: [number, number]; h?: number; x0?: number; w?: number}> = ({
  t,
  id,
  moon = [800, 420],
  h = 1300,
  x0 = -600,
  w = 3600,
}) => (
  <g>
    <defs>
      <linearGradient id={`${id}-sky`} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#070D1F" />
        <stop offset="0.55" stopColor="#14264D" />
        <stop offset="1" stopColor="#2F4F84" />
      </linearGradient>
      <RadialDefs id={`${id}-moon`} color="#BFD3F2" />
    </defs>
    <rect x={x0} y={-400} width={w} height={h + 400} fill={`url(#${id}-sky)`} />
    {Array.from({length: 90}).map((_, i) => {
      const sx = x0 + random(`${id}sx${i}`) * w;
      const sy = -300 + random(`${id}sy${i}`) * (h * 0.75);
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * (0.8 + random(`${id}st${i}`) * 2) + i));
      return <circle key={i} cx={sx} cy={sy} r={0.8 + random(`${id}sr${i}`) * 1.8} fill="#E8EEFF" opacity={tw * 0.85} />;
    })}
    <circle cx={moon[0]} cy={moon[1]} r={330} fill={`url(#${id}-moon)`} opacity={0.35} />
    <circle cx={moon[0]} cy={moon[1]} r={62} fill="#EEF3FF" />
    <circle cx={moon[0] - 16} cy={moon[1] - 10} r={12} fill="#D5DDF0" />
    <circle cx={moon[0] + 20} cy={moon[1] + 18} r={8} fill="#D5DDF0" />
    {/* nubes finas que se desplazan */}
    {[0, 1, 2].map((i) => {
      const cx = x0 + ((random(`${id}c${i}`) * w + t * (14 + i * 6)) % w);
      const cy = 250 + i * 170;
      return <ellipse key={i} cx={cx} cy={cy} rx={300 + i * 60} ry={26 + i * 6} fill="#8FA8D6" opacity={0.12} />;
    })}
  </g>
);

/** carta doblada con escritura ilegible */
export const LetterShape: React.FC<{seed: string; w?: number; h?: number; lines?: number; ink?: string; draw?: number}> = ({
  seed,
  w = 150,
  h = 104,
  lines = 5,
  ink = '#2B3A66',
  draw = 1,
}) => (
  <g>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={3} fill="#F5E8CF" />
    
    <line x1={-w / 2} y1={-h / 6} x2={w / 2} y2={-h / 6} stroke="#D8C39C" strokeWidth={1.5} />
    <line x1={-w / 2} y1={h / 6} x2={w / 2} y2={h / 6} stroke="#D8C39C" strokeWidth={1.5} />
    {Array.from({length: lines}).map((_, i) => (
      <path
        key={i}
        d={scribblePath(-w / 2 + 12, -h / 2 + 18 + i * ((h - 30) / lines), w - 30 - (i === lines - 1 ? w * 0.3 : 0), `${seed}${i}`, 3.4)}
        stroke={ink}
        strokeWidth={1.8}
        fill="none"
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - Math.max(0, Math.min(1, draw * lines - i))}
      />
    ))}
  </g>
);

/** empedrado mojado */
export const Cobbles: React.FC<{x0: number; w: number; y0: number; h: number; seed: string; color?: string}> = ({
  x0,
  w,
  y0,
  h,
  seed,
  color = '#2A3048',
}) => {
  const rows = Math.floor(h / 34);
  return (
    <g>
      <rect x={x0} y={y0} width={w} height={h} fill="#161B2E" />
      {Array.from({length: rows}).map((_, r) => {
        const sc = 1 + r * 0.12;
        const cw = 64 * sc;
        const n = Math.ceil(w / cw) + 1;
        return Array.from({length: n}).map((_, i) => {
          const cx = x0 + i * cw + (r % 2) * cw * 0.5 + (random(`${seed}${r}-${i}`) - 0.5) * 10;
          const cy = y0 + 14 + r * 34 * (1 + r * 0.05);
          return (
            <ellipse
              key={`${r}-${i}`}
              cx={cx}
              cy={cy}
              rx={cw * 0.44}
              ry={12 * sc}
              fill={color}
              opacity={0.75 + random(`${seed}o${r}-${i}`) * 0.25}
            />
          );
        });
      })}
    </g>
  );
};
