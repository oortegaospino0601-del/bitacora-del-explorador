import React from 'react';
import {random} from 'remotion';
import {C} from './characters';

// Escenario nocturno compartido por las escenas de "El negociador".

/** Filtros y degradados. Cada escena tiene su propio <svg>, y solo una está montada a la vez. */
export const Defs: React.FC = () => (
  <defs>
    <filter id="desenfoque8" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation={8} />
    </filter>
    <filter id="desenfoque20" x="-80%" y="-80%" width="260%" height="260%">
      <feGaussianBlur stdDeviation={20} />
    </filter>
    <filter id="desenfoque40" x="-120%" y="-120%" width="340%" height="340%">
      <feGaussianBlur stdDeviation={40} />
    </filter>
    <linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#050b20" />
      <stop offset="1" stopColor="#1d2c5c" />
    </linearGradient>
    <linearGradient id="calle" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#1a2240" />
      <stop offset="1" stopColor="#080b16" />
    </linearGradient>
    <linearGradient id="fondoOscuro" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#0a1030" />
      <stop offset="1" stopColor="#05070f" />
    </linearGradient>
    <linearGradient id="haz" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#ffffff" stopOpacity={0.05} />
      <stop offset="1" stopColor="#eaf3ff" stopOpacity={0.22} />
    </linearGradient>
    <radialGradient id="luzCalida" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#fff1c9" stopOpacity={0.9} />
      <stop offset="1" stopColor="#ffcf73" stopOpacity={0} />
    </radialGradient>
    <radialGradient id="vineta" cx="0.5" cy="0.5" r="0.75">
      <stop offset="0.6" stopColor="#000" stopOpacity={0} />
      <stop offset="1" stopColor="#000" stopOpacity={0.6} />
    </radialGradient>
  </defs>
);

export const Sky: React.FC<{frame: number; height?: number}> = ({frame, height = 1300}) => (
  <g>
    <rect x={-400} y={-400} width={1880} height={height + 400} fill="url(#cielo)" />
    {Array.from({length: 70}).map((_, i) => {
      const tw = 0.5 + 0.5 * Math.sin(frame * (0.06 + random(`st${i}`) * 0.1) + i * 1.7);
      return (
        <circle
          key={i}
          cx={random(`sx${i}`) * 1080}
          cy={random(`sy${i}`) * (height * 0.6)}
          r={1.4 + random(`sr${i}`) * 2.6}
          fill="#fff"
          opacity={0.25 + 0.65 * tw}
        />
      );
    })}
  </g>
);

export const Moon: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g>
    <circle cx={x} cy={y} r={130} fill="#f3eed2" opacity={0.18} filter="url(#desenfoque40)" />
    <circle cx={x} cy={y} r={58} fill="#f3eed2" />
    <circle cx={x - 18} cy={y - 10} r={12} fill="#dcd5b4" />
    <circle cx={x + 16} cy={y + 18} r={8} fill="#dcd5b4" />
  </g>
);

export const Skyline: React.FC<{baseY: number; seed: string; color?: string}> = ({baseY, seed, color = '#0d1634'}) => {
  const buildings: React.ReactNode[] = [];
  let x = -40;
  let i = 0;
  while (x < 1120) {
    const w = 70 + random(`${seed}w${i}`) * 80;
    const h = 140 + random(`${seed}h${i}`) * 260;
    const windows: React.ReactNode[] = [];
    for (let wy = baseY - h + 24; wy < baseY - 20; wy += 34) {
      for (let wx = x + 14; wx < x + w - 18; wx += 26) {
        const lit = random(`${seed}l${i}-${wx}-${wy}`) > 0.62;
        if (lit) {
          windows.push(<rect key={`${wx}-${wy}`} x={wx} y={wy} width={12} height={16} fill="#ffd36b" opacity={0.55} />);
        }
      }
    }
    buildings.push(
      <g key={i}>
        <rect x={x} y={baseY - h} width={w} height={h + 400} fill={color} />
        {windows}
      </g>,
    );
    x += w + 6;
    i++;
  }
  return <g>{buildings}</g>;
};

export const Street: React.FC<{y0: number}> = ({y0}) => (
  <g>
    <rect x={-400} y={y0} width={1880} height={2400 - y0} fill="url(#calle)" />
    <rect x={-400} y={y0} width={1880} height={10} fill="#2c3657" />
  </g>
);

/** Reflejos de colores de las sirenas sobre el piso mojado. */
export const WetReflections: React.FC<{redOn: boolean; y: number; xs: number[]}> = ({redOn, y, xs}) => (
  <g filter="url(#desenfoque20)">
    {xs.map((x, i) => (
      <ellipse
        key={i}
        cx={x}
        cy={y}
        rx={40}
        ry={170}
        fill={(i % 2 === 0) === redOn ? C.red : C.blue}
        opacity={0.28}
      />
    ))}
  </g>
);

/** Destellos rojo/azul sobre toda la imagen. */
export const PoliceFlash: React.FC<{redOn: boolean; strength?: number}> = ({redOn, strength = 1}) => (
  <g style={{mixBlendMode: 'screen'}}>
    <ellipse cx={-80} cy={900} rx={700} ry={1100} fill={C.red} opacity={(redOn ? 0.34 : 0.06) * strength} filter="url(#desenfoque40)" />
    <ellipse cx={1160} cy={900} rx={700} ry={1100} fill={C.blue} opacity={(redOn ? 0.06 : 0.34) * strength} filter="url(#desenfoque40)" />
  </g>
);

export const Vignette: React.FC = () => <rect x={0} y={0} width={1080} height={1920} fill="url(#vineta)" />;

/** Reflector de helicóptero que barre la escena. */
export const Spotlight: React.FC<{frame: number; x: number; y: number; length: number}> = ({frame, x, y, length}) => {
  const a = Math.sin(frame * 0.05) * 9 + 22;
  return (
    <g transform={`translate(${x} ${y}) rotate(${a})`} style={{mixBlendMode: 'screen'}}>
      <path d={`M -14 0 L 14 0 L 170 ${length} L -170 ${length} Z`} fill="url(#haz)" filter="url(#desenfoque8)" />
      <ellipse cx={0} cy={length} rx={190} ry={60} fill="#eaf3ff" opacity={0.16} filter="url(#desenfoque20)" />
    </g>
  );
};

/** Luces desenfocadas de fondo (bokeh) que titilan con las sirenas. */
export const Bokeh: React.FC<{frame: number; redOn: boolean; dim?: number}> = ({frame, redOn, dim = 1}) => (
  <g>
    <rect x={-400} y={-400} width={1880} height={2720} fill="url(#fondoOscuro)" />
    <g filter="url(#desenfoque20)">
      {Array.from({length: 26}).map((_, i) => {
        const kind = Math.floor(random(`bk${i}`) * 4);
        const color = [C.red, C.blue, '#ffd36b', '#ffffff'][kind];
        const on = kind === 0 ? redOn : kind === 1 ? !redOn : true;
        const flicker = 0.75 + 0.25 * Math.sin(frame * 0.2 + i);
        return (
          <circle
            key={i}
            cx={random(`bx${i}`) * 1080}
            cy={random(`by${i}`) * 1920}
            r={40 + random(`br${i}`) * 90}
            fill={color}
            opacity={(on ? 0.5 : 0.12) * flicker * dim}
          />
        );
      })}
    </g>
  </g>
);

/** Burbujas de jabón que suben y se balancean. */
export const Bubbles: React.FC<{frame: number; x: number; y: number; spread: number; count?: number}> = ({
  frame,
  x,
  y,
  spread,
  count = 20,
}) => (
  <g>
    {Array.from({length: count}).map((_, i) => {
      const period = 38 + random(`bp${i}`) * 34;
      const age = (frame + random(`bo${i}`) * period) % period;
      const u = age / period;
      const bx = x + (random(`bxx${i}`) - 0.5) * spread + Math.sin(frame * 0.12 + i) * 20;
      const by = y - u * (260 + random(`bh${i}`) * 260);
      const r = 10 + random(`brr${i}`) * 26;
      const op = u < 0.12 ? u / 0.12 : u > 0.85 ? (1 - u) / 0.15 : 1;
      return (
        <g key={i} opacity={op * 0.95}>
          <circle cx={bx} cy={by} r={r} fill="rgba(200,235,255,0.2)" stroke="#e8f6ff" strokeWidth={3} />
          <circle cx={bx - r * 0.35} cy={by - r * 0.35} r={r * 0.22} fill="#fff" opacity={0.85} />
        </g>
      );
    })}
  </g>
);
