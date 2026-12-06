import React from 'react';
import {noise, rnd, lerp, clamp, rgba} from './kit';

// ======================================================================
// Escenografía del Pacífico colombiano: palafitos, palmas, mar, muelle,
// lanchas, aves, luces de fiesta, parlantes y moto. Todo genérico.
// ======================================================================

export const PAL = {
  sun: '#ffd166',
  orange: '#ff9f45',
  deep: '#ff6b3d',
  rose: '#e8576a',
  skyHi: '#2c3f8f',
  skyMid: '#7a5bb0',
  green: '#1f7a5a',
  green2: '#2fa36b',
  lime: '#7fd36b',
  sea: '#0f4c75',
  sea2: '#1b7fa8',
  sea3: '#3fb8d6',
  neon: '#3ae0ff',
  neon2: '#5b6bff',
  wood: '#7a4a2e',
};

const HOUSE_COLORS = [
  ['#2fa3a0', '#21807e'],
  ['#f2b33d', '#c98b22'],
  ['#e8642c', '#b9481b'],
  ['#3b7fd1', '#2a5ea0'],
  ['#d9486a', '#a8304e'],
  ['#7fc45a', '#5c9a3d'],
  ['#f4e3c1', '#cdb48a'],
  ['#8a5cc4', '#64409a'],
];

/** cielo de atardecer con sol y nubes iluminadas por debajo */
export const Sky: React.FC<{t: number; id: string; x?: number; y?: number; w?: number; h?: number; stops: string[]; sun?: {x: number; y: number; r: number; color?: string; glow?: number}; clouds?: number; cloudColor?: string; cloudLit?: string; stars?: number}> = ({t, id, x = -600, y = -400, w = 2400, h = 2200, stops, sun, clouds = 6, cloudColor = '#c4577a', cloudLit = '#ffcf7a', stars = 0}) => (
  <g>
    <defs>
      <linearGradient id={`sky${id}`} x1="0" y1="0" x2="0" y2="1">
        {stops.map((c, i) => <stop key={i} offset={i / (stops.length - 1)} stopColor={c} />)}
      </linearGradient>
      {sun && (
        <radialGradient id={`sunG${id}`}>
          <stop offset="0" stopColor="#fff6d0" stopOpacity={1} />
          <stop offset="0.18" stopColor={sun.color || PAL.sun} stopOpacity={0.9} />
          <stop offset="0.5" stopColor={PAL.orange} stopOpacity={0.35} />
          <stop offset="1" stopColor={PAL.deep} stopOpacity={0} />
        </radialGradient>
      )}
    </defs>
    <rect x={x} y={y} width={w} height={h} fill={`url(#sky${id})`} />
    {stars > 0 && Array.from({length: stars}).map((_, i) => (
      <circle key={i} cx={x + rnd(i * 3.1) * w} cy={y + rnd(i * 7.3) * h * 0.45} r={1.2 + rnd(i) * 2.2} fill="#fff" opacity={(0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * (1 + rnd(i + 2) * 2) + i))) * 0.8} />
    ))}
    {sun && (
      <g>
        <circle cx={sun.x} cy={sun.y} r={sun.r * 7 * (sun.glow ?? 1)} fill={`url(#sunG${id})`} opacity={0.9} />
        <circle cx={sun.x} cy={sun.y} r={sun.r} fill="#fff3c4" />
        <circle cx={sun.x} cy={sun.y} r={sun.r * 1.06} fill="none" stroke="#ffe39a" strokeWidth={sun.r * 0.12} opacity={0.6} />
      </g>
    )}
    {Array.from({length: clouds}).map((_, i) => {
      const cw = 260 + rnd(i * 5 + 1) * 380;
      const cx = x + ((rnd(i * 9 + 2) * w + t * (6 + rnd(i) * 10)) % w);
      const cy = y + 260 + rnd(i * 13 + 3) * h * 0.32;
      return (
        <g key={i} transform={`translate(${cx} ${cy})`} opacity={0.85}>
          <path d={`M ${-cw / 2} 0 C ${-cw / 2} -30 ${-cw / 4} -46 ${-cw / 8} -34 C ${-cw / 16} -70 ${cw / 6} -66 ${cw / 5} -40 C ${cw / 3} -60 ${cw / 2} -36 ${cw / 2} 0 Z`} fill={cloudColor} />
          <path d={`M ${-cw / 2} 0 C ${-cw / 4} 10 ${cw / 4} 10 ${cw / 2} 0 C ${cw / 3} -10 ${-cw / 3} -10 ${-cw / 2} 0 Z`} fill={cloudLit} opacity={0.9} />
          <path d={`M ${-cw / 2.4} -4 L ${cw / 2.4} -4`} stroke={cloudLit} strokeWidth={4} opacity={0.5} strokeLinecap="round" />
        </g>
      );
    })}
  </g>
);

/** mar con oleaje, brillos y camino de luz del sol */
export const Sea: React.FC<{t: number; id: string; x?: number; y: number; w?: number; h?: number; top: string; bottom: string; sunX?: number; glitter?: string; lines?: number}> = ({t, id, x = -600, y, w = 2400, h = 1600, top, bottom, sunX, glitter = '#ffe39a', lines = 46}) => (
  <g>
    <defs>
      <linearGradient id={`sea${id}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={top} />
        <stop offset="1" stopColor={bottom} />
      </linearGradient>
    </defs>
    <rect x={x} y={y} width={w} height={h} fill={`url(#sea${id})`} />
    {/* líneas de oleaje con perspectiva */}
    {Array.from({length: lines}).map((_, i) => {
      const k = i / lines;
      const yy = y + Math.pow(k, 1.8) * h;
      const len = 30 + k * 170;
      const n = 3 + Math.floor(rnd(i) * 4);
      return (
        <g key={i}>
          {Array.from({length: n}).map((__, j) => {
            const xx = x + ((rnd(i * 7 + j) * w + t * (8 + k * 30) * (j % 2 ? 1 : -1)) % w + w) % w;
            const op = 0.12 + 0.25 * (0.5 + 0.5 * Math.sin(t * 2 + i + j * 2));
            return <path key={j} d={`M ${xx} ${yy} q ${len / 2} ${-3 - k * 6} ${len} 0`} stroke="#ffffff" strokeWidth={1.5 + k * 3} fill="none" opacity={op} strokeLinecap="round" />;
          })}
        </g>
      );
    })}
    {/* camino de luz */}
    {sunX !== undefined && Array.from({length: 34}).map((_, i) => {
      const k = i / 34;
      const yy = y + 6 + Math.pow(k, 1.6) * h * 0.7;
      const spread = 30 + k * 260;
      const xx = sunX + (rnd(i * 3.3) - 0.5) * spread + noise(t * 1.4 + i, 4) * 10;
      const ww = 16 + k * 90 * rnd(i + 1);
      const op = (0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 5 + i * 1.7))) * (1 - k * 0.6);
      return <rect key={i} x={xx - ww / 2} y={yy} width={ww} height={2 + k * 5} rx={2} fill={glitter} opacity={op} />;
    })}
  </g>
);

/** casa de madera sobre pilotes (palafito) */
export const Palafito: React.FC<{t: number; x: number; y: number; w: number; h: number; seed: number; stilts?: number; night?: number; lights?: number; laundry?: boolean; plants?: boolean; balcony?: boolean; music?: number; dancers?: number; shade?: number; rim?: string}> = ({t, x, y, w, h, seed, stilts = 120, night = 0, lights = 0.6, laundry = true, plants = true, balcony = true, music = 0, dancers = 0, shade = 0, rim}) => {
  const [c, cs] = HOUSE_COLORS[seed % HOUSE_COLORS.length];
  const planks = Math.floor(h / 18);
  const roofH = h * 0.32;
  const winN = w > 260 ? 3 : 2;
  const winW = w * 0.17;
  const winH = h * 0.32;
  const bass = music > 0 ? Math.pow(0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 1.7), 6) : 0;
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* pilotes y reflejo */}
      {Array.from({length: 5}).map((_, i) => (
        <rect key={i} x={-w / 2 + 10 + (i * (w - 30)) / 4} y={0} width={10} height={stilts} fill="#3b2416" />
      ))}
      <rect x={-w / 2 - 6} y={-6} width={w + 12} height={12} fill="#5a3824" />
      {/* cuerpo de tablas */}
      <rect x={-w / 2} y={-h} width={w} height={h} fill={c} />
      {Array.from({length: planks}).map((_, i) => (
        <rect key={i} x={-w / 2} y={-h + i * 18 + 16} width={w} height={2.4} fill={cs} opacity={0.55} />
      ))}
      {/* sombra de ambiente */}
      <rect x={-w / 2} y={-h} width={w} height={h} fill="#1b0f2a" opacity={shade} />
      {/* techo de zinc */}
      <path d={`M ${-w / 2 - 26} ${-h + 2} L 0 ${-h - roofH} L ${w / 2 + 26} ${-h + 2} Z`} fill="#8d8f9e" />
      {Array.from({length: 9}).map((_, i) => (
        <path key={i} d={`M ${lerp(-w / 2 - 20, w / 2 + 20, i / 8)} ${-h} L 0 ${-h - roofH + 6}`} stroke="#6c6e7e" strokeWidth={3} opacity={0.6} />
      ))}
      <path d={`M ${-w / 2 - 26} ${-h + 2} L 0 ${-h - roofH} L ${w / 2 + 26} ${-h + 2}`} stroke={rim || '#ffd28a'} strokeWidth={4} fill="none" opacity={0.65} />
      <path d={`M ${-w / 2 - 26} ${-h + 2} L 0 ${-h - roofH} L ${w / 2 + 26} ${-h + 2} Z`} fill="#1b0f2a" opacity={shade * 0.8} />
      {/* ventanas con postigos y luz */}
      {Array.from({length: winN}).map((_, i) => {
        const wx = lerp(-w / 2 + w * 0.12, w / 2 - w * 0.12 - winW, winN === 1 ? 0.5 : i / (winN - 1));
        const wy = -h + h * 0.22;
        const on = rnd(seed * 7 + i) < lights;
        const flick = 0.85 + 0.15 * noise(t * 3 + i, seed);
        const winLight = on ? lerp(0.15, 1, night) * flick : 0.1;
        const dance = dancers > 0 && i === 1;
        const shOpen = 0.5 + 0.5 * Math.sin(t * 0.8 + seed + i) * 0.2;
        return (
          <g key={i}>
            <rect x={wx} y={wy} width={winW} height={winH} fill="#2a1830" />
            <rect x={wx} y={wy} width={winW} height={winH} fill="#ffcf6b" opacity={winLight} />
            {music > 0 && on && <rect x={wx} y={wy} width={winW} height={winH} fill={i % 2 ? PAL.neon : '#ff4fa3'} opacity={bass * 0.35 * night} />}
            {dance && (
              <g transform={`translate(${wx + winW / 2} ${wy + winH})`} opacity={0.9}>
                <g transform={`translate(${Math.sin(t * 5.6) * 4} ${-Math.abs(Math.sin(t * 5.6)) * 4})`}>
                  <circle cx={0} cy={-winH * 0.72} r={winW * 0.14} fill="#24122a" />
                  <path d={`M ${-winW * 0.2} 0 L ${-winW * 0.16} ${-winH * 0.58} L ${winW * 0.16} ${-winH * 0.58} L ${winW * 0.2} 0 Z`} fill="#24122a" />
                  <path d={`M ${-winW * 0.14} ${-winH * 0.52} L ${-winW * 0.32} ${-winH * (0.8 + 0.1 * Math.sin(t * 5.6))}`} stroke="#24122a" strokeWidth={winW * 0.08} strokeLinecap="round" />
                </g>
              </g>
            )}
            {/* postigos abiertos */}
            <rect x={wx - winW * 0.42 * shOpen} y={wy} width={winW * 0.42 * shOpen} height={winH} fill={cs} />
            <rect x={wx + winW} y={wy} width={winW * 0.42 * shOpen} height={winH} fill={cs} />
            <rect x={wx - 4} y={wy + winH} width={winW + 8} height={7} fill={cs} />
            {plants && rnd(seed + i * 3) > 0.45 && (
              <g transform={`translate(${wx + winW / 2} ${wy + winH})`}>
                <rect x={-14} y={-4} width={28} height={16} rx={3} fill="#c4673f" />
                {[-1, -0.4, 0.3, 1].map((d, j) => (
                  <path key={j} d={`M 0 -2 q ${d * 10 + noise(t + j, seed) * 3} -14 ${d * 22} -${20 + j * 3}`} stroke={j % 2 ? PAL.green2 : PAL.lime} strokeWidth={6} strokeLinecap="round" fill="none" />
                ))}
              </g>
            )}
          </g>
        );
      })}
      {/* puerta */}
      <rect x={-w * 0.08} y={-h * 0.42} width={w * 0.16} height={h * 0.42} fill={cs} />
      <rect x={-w * 0.08} y={-h * 0.42} width={w * 0.16} height={h * 0.42} fill="#1b0f2a" opacity={0.35} />
      {/* baranda / balcón */}
      {balcony && (
        <g>
          <rect x={-w / 2 - 10} y={-h * 0.46} width={w + 20} height={6} fill="#f4e3c1" opacity={0.9} />
          {Array.from({length: Math.floor(w / 22)}).map((_, i) => (
            <rect key={i} x={-w / 2 - 6 + i * 22} y={-h * 0.46} width={4} height={h * 0.16} fill="#f4e3c1" opacity={0.8} />
          ))}
        </g>
      )}
      {/* ropa colgada que se mece */}
      {laundry && (
        <g>
          <path d={`M ${w / 2} ${-h * 0.75} Q ${w / 2 + 70} ${-h * 0.68} ${w / 2 + 140} ${-h * 0.76}`} stroke="#2a1a14" strokeWidth={2} fill="none" />
          {[0, 1, 2].map((i) => {
            const px = w / 2 + 22 + i * 42;
            const py = -h * 0.72 + Math.sin((i / 2) * Math.PI) * 6;
            const sw = noise(t * 1.3 + i, seed + i) * 10;
            const col = ['#f5b82e', '#3ae0ff', '#e8576a', '#ffffff'][(seed + i) % 4];
            return <path key={i} d={`M ${px - 13} ${py} L ${px + 13} ${py} L ${px + 15 + sw} ${py + 40} L ${px - 11 + sw} ${py + 40} Z`} fill={col} opacity={0.92} />;
          })}
        </g>
      )}
      {rim && <rect x={-w / 2} y={-h} width={6} height={h} fill={rim} opacity={0.5} />}
    </g>
  );
};

/** palma de coco que se mece */
export const Palm: React.FC<{t: number; x: number; y: number; h: number; seed: number; lean?: number; color?: string; trunk?: string; dark?: number}> = ({t, x, y, h, seed, lean = 0.15, color = PAL.green, trunk = '#6b4a32', dark = 0}) => {
  const sway = noise(t * 0.5, seed) * 0.05 + Math.sin(t * 0.9 + seed) * 0.02;
  const tx = (lean + sway) * h;
  const top: [number, number] = [x + tx, y - h];
  const fronds = 9;
  return (
    <g>
      <path d={`M ${x - 14} ${y} Q ${x + tx * 0.3} ${y - h * 0.5} ${top[0] - 6} ${top[1]} L ${top[0] + 6} ${top[1]} Q ${x + tx * 0.3 + 18} ${y - h * 0.5} ${x + 14} ${y} Z`} fill={trunk} />
      {Array.from({length: 10}).map((_, i) => {
        const k = i / 10;
        const px = lerp(x, top[0], k * k * 0.6 + k * 0.4);
        const py = lerp(y, top[1], k);
        return <path key={i} d={`M ${px - 12 + k * 4} ${py} q 12 -5 ${24 - k * 8} 0`} stroke="#3e2a1c" strokeWidth={2.5} fill="none" opacity={0.6} />;
      })}
      {Array.from({length: fronds}).map((_, i) => {
        const a = -172 + (i / (fronds - 1)) * 164 + noise(t * 0.8 + i, seed + i) * 7 + sway * 110;
        const len = h * (0.38 + rnd(seed + i) * 0.12);
        const r = (a * Math.PI) / 180;
        const ex = top[0] + Math.cos(r) * len;
        const ey = top[1] + Math.sin(r) * len * 0.5 + len * 0.45;
        const cx1 = top[0] + Math.cos(r) * len * 0.55;
        const cy1 = top[1] + Math.sin(r) * len * 0.55 - len * 0.18;
        const N = 22;
        const P = (u: number) => [(1 - u) * (1 - u) * top[0] + 2 * (1 - u) * u * cx1 + u * u * ex, (1 - u) * (1 - u) * top[1] + 2 * (1 - u) * u * cy1 + u * u * ey];
        const up: string[] = [];
        const dn: string[] = [];
        for (let j = 0; j <= N; j++) {
          const u = j / N;
          const [px, py] = P(u);
          const [qx, qy] = P(Math.min(1, u + 0.01));
          const tx = qx - px, ty = qy - py;
          const L = Math.hypot(tx, ty) || 1;
          const nx = -ty / L, ny = tx / L;
          const wv = Math.sin(Math.PI * Math.min(1, u * 1.15)) * len * 0.16 * (j % 2 ? 1 : 0.55);
          const droop = len * 0.07 * u;
          up.push(`${(px + nx * wv).toFixed(1)} ${(py + ny * wv + droop).toFixed(1)}`);
          dn.unshift(`${(px - nx * wv).toFixed(1)} ${(py - ny * wv + droop).toFixed(1)}`);
        }
        const leaf = `M ${up.join(' L ')} L ${dn.join(' L ')} Z`;
        const back = i % 2 === 0;
        return (
          <g key={i}>
            <path d={leaf} fill={back ? color : '#2f8f5f'} />
            <path d={`M ${top[0]} ${top[1]} Q ${cx1} ${cy1} ${ex} ${ey}`} stroke="#1c5a3c" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.7} />
          </g>
        );
      })}
      {[[-10, 12], [10, 14], [0, 22]].map(([dx, dy], i) => <circle key={i} cx={top[0] + dx} cy={top[1] + dy} r={11} fill="#5a3a1e" />)}
      {dark > 0 && <rect x={x - h} y={y - h * 1.6} width={h * 2} height={h * 1.7} fill="#120a20" opacity={0} />}
    </g>
  );
};

/** ave (fragata/gaviota) aleteando */
export const Bird: React.FC<{t: number; x: number; y: number; s?: number; seed?: number; color?: string}> = ({t, x, y, s = 1, seed = 0, color = '#2a1830'}) => {
  const fl = Math.sin(t * 7 + seed * 3);
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d={`M -26 ${-fl * 12} Q -12 ${-6 - fl * 6} 0 2 Q 12 ${-6 - fl * 6} 26 ${-fl * 12} Q 12 ${-2 - fl * 3} 0 6 Q -12 ${-2 - fl * 3} -26 ${-fl * 12} Z`}
      fill={color}
    />
  );
};

/** lancha que se mece sobre el agua */
export const Boat: React.FC<{t: number; x: number; y: number; s?: number; seed?: number; color?: string}> = ({t, x, y, s = 1, seed = 0, color = '#e8642c'}) => {
  const rock = Math.sin(t * 1.3 + seed) * 2.5;
  const bob = Math.sin(t * 1.1 + seed * 2) * 4;
  return (
    <g transform={`translate(${x} ${y + bob}) rotate(${rock}) scale(${s})`}>
      <path d="M -120 -20 L 130 -20 Q 120 20 90 26 L -96 26 Q -118 10 -120 -20 Z" fill="#f4efe6" />
      <path d="M -120 -20 L 130 -20 L 126 -6 L -118 -6 Z" fill={color} />
      <path d="M -96 26 L 90 26" stroke="#1b2a4a" strokeWidth={6} />
      <rect x={-30} y={-46} width={50} height={26} rx={4} fill="#3b7fd1" />
      <ellipse cx={0} cy={44} rx={130} ry={10} fill="#0b2a44" opacity={0.25} />
    </g>
  );
};

/** muelle de madera (vista lateral/perspectiva) */
export const Pier: React.FC<{x0: number; x1: number; y: number; t: number; plank?: string}> = ({x0, x1, y, t, plank = '#8a5a36'}) => (
  <g>
    {Array.from({length: Math.floor((x1 - x0) / 120) + 1}).map((_, i) => (
      <rect key={i} x={x0 + i * 120} y={y} width={16} height={260} fill="#3b2416" />
    ))}
    <rect x={x0} y={y - 16} width={x1 - x0} height={22} fill={plank} />
    {Array.from({length: Math.floor((x1 - x0) / 40)}).map((_, i) => (
      <rect key={i} x={x0 + i * 40} y={y - 16} width={3} height={22} fill="#5a3824" opacity={0.6} />
    ))}
    <rect x={x0} y={y - 18} width={x1 - x0} height={4} fill="#ffcf8a" opacity={0.5} />
  </g>
);

/** guirnalda de bombillos con resplandor */
export const StringLights: React.FC<{t: number; x0: number; y0: number; x1: number; y1: number; sag?: number; n?: number; colors?: string[]; seed?: number; on?: number; r?: number}> = ({t, x0, y0, x1, y1, sag = 80, n = 14, colors = ['#ffd166', '#ffd166', '#ff9f45', '#3ae0ff'], seed = 0, on = 1, r = 7}) => {
  const sw = noise(t * 0.6, seed) * 6;
  const pt = (u: number) => [lerp(x0, x1, u), lerp(y0, y1, u) + Math.sin(u * Math.PI) * (sag + sw)];
  return (
    <g>
      <path d={`M ${x0} ${y0} Q ${(x0 + x1) / 2} ${(y0 + y1) / 2 + (sag + sw) * 2} ${x1} ${y1}`} stroke="#1b1020" strokeWidth={2.5} fill="none" />
      {Array.from({length: n}).map((_, i) => {
        const [x, y] = pt((i + 0.5) / n);
        const c = colors[(i + seed) % colors.length];
        const fl = 0.75 + 0.25 * Math.sin(t * (2 + rnd(i + seed) * 3) + i);
        return (
          <g key={i} opacity={on}>
            <circle cx={x} cy={y + r + 2} r={r * 4.2} fill={c} opacity={0.16 * fl} />
            <circle cx={x} cy={y + r + 2} r={r} fill={c} opacity={0.95 * fl} />
            <circle cx={x - r * 0.3} cy={y + r * 0.7 + 2} r={r * 0.35} fill="#fff" opacity={0.8} />
          </g>
        );
      })}
    </g>
  );
};

/** columna de parlantes de la fiesta con conos que laten */
export const Speaker: React.FC<{t: number; x: number; y: number; s?: number; bpm?: number; neon?: string}> = ({t, x, y, s = 1, bpm = 102, neon = PAL.neon}) => {
  const beat = (t * bpm) / 60;
  const kick = Math.pow(1 - (beat % 1), 4);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[0, 1].map((k) => (
        <g key={k} transform={`translate(0 ${-k * 230})`}>
          <rect x={-110} y={-225} width={220} height={225} rx={10} fill="#18121f" />
          <rect x={-110} y={-225} width={220} height={225} rx={10} fill="none" stroke={neon} strokeWidth={4} opacity={0.4 + kick * 0.6} />
          <circle cx={0} cy={-118} r={78 + kick * 5} fill="#0d0a12" />
          <circle cx={0} cy={-118} r={70 + kick * 6} fill="#2a2233" />
          <circle cx={0} cy={-118} r={30 + kick * 4} fill="#3a3046" />
          <circle cx={0} cy={-118} r={12} fill={neon} opacity={0.4 + kick * 0.6} />
          <circle cx={-80} cy={-205} r={6} fill={neon} opacity={kick} />
        </g>
      ))}
      {/* ondas de sonido */}
      {[0, 1, 2].map((i) => {
        const k = ((beat + i / 3) % 1);
        return <circle key={i} cx={0} cy={-230} r={120 + k * 260} fill="none" stroke={neon} strokeWidth={4 - k * 3} opacity={(1 - k) * 0.3} />;
      })}
    </g>
  );
};

/** moto genérica de perfil con faro (mira hacia la izquierda) */
export const Moto: React.FC<{t: number; s?: number; light?: number; wheelRot?: number; body?: string}> = ({t, s = 1, light = 0, wheelRot = 0, body = '#16141c'}) => {
  const wheel = (cx: number) => (
    <g transform={`translate(${cx} 0)`}>
      <circle r={62} fill="#0c0b10" />
      <circle r={44} fill="#2e2b36" />
      <circle r={40} fill="none" stroke="#9aa0b4" strokeWidth={3} />
      {Array.from({length: 6}).map((_, i) => (
        <path key={i} d="M 0 0 L 0 -40" stroke="#c9cede" strokeWidth={4} transform={`rotate(${i * 60 + wheelRot})`} />
      ))}
      <circle r={9} fill="#c9cede" />
    </g>
  );
  return (
    <g transform={`scale(${s})`}>
      {light > 0 && (
        <g>
          <defs>
            <linearGradient id="beam" x1="1" y1="0" x2="0" y2="0">
              <stop offset="0" stopColor="#fff6d6" stopOpacity={0.75} />
              <stop offset="1" stopColor="#fff6d6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <path d="M -170 -128 L -900 -330 L -900 120 Z" fill="url(#beam)" opacity={light} />
          <circle cx={-170} cy={-128} r={46} fill="#fff6d6" opacity={light * 0.5} />
        </g>
      )}
      {wheel(-150)}
      {wheel(150)}
      {/* chasis */}
      <path d="M -150 0 L -110 -120 L -60 -120 L 40 -60 L 150 0" stroke="#5a5f70" strokeWidth={14} fill="none" strokeLinejoin="round" />
      <path d="M -120 -110 C -80 -175 40 -170 90 -110 L 40 -70 L -60 -80 Z" fill={body} />
      <path d="M -112 -122 C -70 -170 30 -166 80 -118" stroke={PAL.neon} strokeWidth={5} fill="none" opacity={0.8} />
      <path d="M 10 -120 C 60 -134 130 -130 170 -110 L 160 -96 L 20 -100 Z" fill="#2a2433" />
      {/* manubrio y faro */}
      <path d="M -112 -118 L -150 -200 L -110 -214" stroke="#8a90a2" strokeWidth={10} fill="none" strokeLinecap="round" />
      <ellipse cx={-170} cy={-128} rx={16} ry={20} fill="#fff6d6" />
      <rect x={-40} y={-60} width={70} height={36} rx={8} fill="#3a3546" />
      <path d="M 40 -40 L 150 -20" stroke="#b8bccb" strokeWidth={10} strokeLinecap="round" />
      <circle cx={176} cy={-108} r={8} fill="#ff4f4f" opacity={0.9} />
    </g>
  );
};

/** público en silueta bailando */
export const Crowd: React.FC<{t: number; x: number; y: number; w: number; n: number; s?: number; color?: string; seed?: number; bpm?: number; rim?: string}> = ({t, x, y, w, n, s = 1, color = '#1a1024', seed = 0, bpm = 102, rim}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const sd = seed * 31 + i;
      const px = x + (i + rnd(sd) * 0.8) * (w / n);
      const sc = s * (0.85 + rnd(sd + 1) * 0.35);
      const b = (t * bpm) / 60 + rnd(sd + 2) * 2;
      const hop = Math.abs(Math.sin(b * Math.PI)) * 10;
      const sway = Math.sin(b * Math.PI) * 8;
      const armUp = rnd(sd + 3) > 0.55;
      const a1 = armUp ? -150 + Math.sin(b * Math.PI * 2) * 20 : -30 + Math.sin(b * Math.PI) * 25;
      const hx = Math.sin((a1 * Math.PI) / 180) * 70;
      const hy = Math.cos((a1 * Math.PI) / 180) * 70;
      return (
        <g key={i} transform={`translate(${px} ${y - hop}) scale(${sc}) rotate(${sway * 0.4})`}>
          <path d={`M -34 0 L -30 -150 C -30 -176 30 -176 30 -150 L 34 0 Z`} fill={color} />
          <circle cx={sway * 0.3} cy={-196} r={26} fill={color} />
          {rnd(sd + 5) > 0.5 && <ellipse cx={sway * 0.3} cy={-218} rx={30} ry={18} fill={color} />}
          <path d={`M -24 -140 L ${-24 - hx} ${-140 + hy}`} stroke={color} strokeWidth={18} strokeLinecap="round" />
          <path d={`M 24 -140 L ${24 + (armUp ? -hx * 0.4 : 40)} ${-140 + (armUp ? hy : 60)}`} stroke={color} strokeWidth={18} strokeLinecap="round" />
          {rim && <path d={`M 30 -150 L 34 0`} stroke={rim} strokeWidth={4} opacity={0.6} />}
          {rim && <circle cx={sway * 0.3 + 8} cy={-200} r={22} fill="none" stroke={rim} strokeWidth={3} opacity={0.5} strokeDasharray="30 200" />}
        </g>
      );
    })}
  </g>
);

/** caja de regalo con moño */
export const Gift: React.FC<{s?: number; open?: number; color?: string; ribbon?: string; t?: number}> = ({s = 1, open = 0, color = '#e8576a', ribbon = '#ffd166', t = 0}) => (
  <g transform={`scale(${s})`}>
    <rect x={-40} y={-56} width={80} height={56} rx={4} fill={color} />
    <rect x={-8} y={-56} width={16} height={56} fill={ribbon} />
    <g transform={`translate(0 ${-56 - open * 30}) rotate(${-open * 25})`}>
      <rect x={-44} y={-16} width={88} height={18} rx={3} fill={color} />
      <rect x={-8} y={-16} width={16} height={18} fill={ribbon} />
      <path d="M 0 -16 C -30 -44 -40 -10 0 -16 C 40 -10 30 -44 0 -16 Z" fill={ribbon} />
    </g>
    {open > 0.2 && <circle cx={0} cy={-70} r={30 * open} fill="#fff3c4" opacity={0.5 * open} />}
  </g>
);

/** cono de luz volumétrico con polvo */
export const Beam: React.FC<{x: number; y: number; w0: number; w1: number; h: number; color: string; op: number; rot?: number}> = ({x, y, w0, w1, h, color, op, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <defs>
      <linearGradient id={`bm${Math.round(x)}${Math.round(y)}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={color} stopOpacity={op} />
        <stop offset="1" stopColor={color} stopOpacity={0} />
      </linearGradient>
    </defs>
    <path d={`M ${-w0 / 2} 0 L ${w0 / 2} 0 L ${w1 / 2} ${h} L ${-w1 / 2} ${h} Z`} fill={`url(#bm${Math.round(x)}${Math.round(y)})`} />
  </g>
);

export const shade = rgba;
export const cl = clamp;
