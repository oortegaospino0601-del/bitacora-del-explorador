import React from 'react';
import {C, clamp, ev, easeOut, nz, rnd, smooth} from './lib';

// Pantallas genéricas inventadas: sin texto legible ni logos reales.
export const PW = 520; // ancho de pantalla en coordenadas locales
export const PH = 1080;

/** marco del celular visto de frente. children = contenido de pantalla (0..PW, 0..PH) */
export const PhoneFront: React.FC<{children?: React.ReactNode; glare?: number; id: string; light?: number}> = ({children, glare = 0.5, id, light = 1}) => (
  <g>
    <defs>
      <clipPath id={`${id}scr`}>
        <rect x={0} y={0} width={PW} height={PH} rx={56} />
      </clipPath>
      <linearGradient id={`${id}gl`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity={0.16 * glare} />
        <stop offset="0.35" stopColor="#fff" stopOpacity={0.03 * glare} />
        <stop offset="0.36" stopColor="#fff" stopOpacity={0} />
        <stop offset="1" stopColor="#fff" stopOpacity={0} />
      </linearGradient>
      <linearGradient id={`${id}body`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#3a4170" />
        <stop offset="0.5" stopColor="#1a1d36" />
        <stop offset="1" stopColor="#2d3360" />
      </linearGradient>
    </defs>
    <rect x={-22} y={-22} width={PW + 44} height={PH + 44} rx={76} fill={`url(#${id}body)`} />
    <rect x={-14} y={-14} width={PW + 28} height={PH + 28} rx={68} fill="#06070d" />
    <g clipPath={`url(#${id}scr)`} opacity={light}>
      {children}
    </g>
    <rect x={PW / 2 - 70} y={18} width={140} height={38} rx={19} fill="#06070d" />
    <rect x={0} y={0} width={PW} height={PH} rx={56} fill={`url(#${id}gl)`} />
  </g>
);

/** barra de "texto" ilegible */
export const Bar: React.FC<{x: number; y: number; w: number; h?: number; c?: string; o?: number}> = ({x, y, w, h = 14, c = '#fff', o = 0.85}) => (
  <rect x={x} y={y} width={Math.max(0, w)} height={h} rx={h / 2} fill={c} opacity={o} />
);

/** avatar genérico de ella: silueta con pelo largo, difuminada */
export const AvatarElla: React.FC<{cx: number; cy: number; r: number; tint?: string; id: string}> = ({cx, cy, r, tint = '#ff8fb3', id}) => (
  <g>
    <defs>
      <clipPath id={`${id}av`}>
        <circle cx={cx} cy={cy} r={r} />
      </clipPath>
      <linearGradient id={`${id}avbg`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={tint} />
        <stop offset="1" stopColor="#3a2b6e" />
      </linearGradient>
    </defs>
    <g clipPath={`url(#${id}av)`}>
      <rect x={cx - r} y={cy - r} width={r * 2} height={r * 2} fill={`url(#${id}avbg)`} />
      <path
        d={`M${cx - r * 0.55},${cy + r} C${cx - r * 0.7},${cy + r * 0.1} ${cx - r * 0.6},${cy - r * 0.62} ${cx},${cy - r * 0.62} C${cx + r * 0.6},${cy - r * 0.62} ${cx + r * 0.7},${cy + r * 0.1} ${cx + r * 0.55},${cy + r} Z`}
        fill={C.herHair}
      />
      <ellipse cx={cx} cy={cy - r * 0.08} rx={r * 0.3} ry={r * 0.36} fill={C.herSkin} />
      <path d={`M${cx - r * 0.75},${cy + r} Q${cx},${cy + r * 0.35} ${cx + r * 0.75},${cy + r} Z`} fill={C.herTop} />
    </g>
    <circle cx={cx} cy={cy} r={r} fill="none" stroke="#fff" strokeOpacity={0.25} strokeWidth={3} />
  </g>
);

/** pantalla de llamada entrante: anillos que pulsan en el color del símbolo */
export const CallScreen: React.FC<{t: number; color: string; id: string; accept?: number; decline?: number; ringK?: number}> = ({t, color, id, accept = 0, decline = 0, ringK = 1}) => {
  const rings = [0, 1, 2].map((i) => ((t * 0.9 + i / 3) % 1));
  return (
    <g>
      <defs>
        <linearGradient id={`${id}cbg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0d1230" />
          <stop offset="0.55" stopColor={C.indigo} />
          <stop offset="1" stopColor="#120b26" />
        </linearGradient>
        <radialGradient id={`${id}cglow`}>
          <stop offset="0" stopColor={color} stopOpacity={0.55} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={PW} height={PH} fill={`url(#${id}cbg)`} />
      <circle cx={PW / 2} cy={360} r={260} fill={`url(#${id}cglow)`} opacity={0.6 + 0.4 * Math.sin(t * 6) * ringK} />
      {rings.map((k, i) => (
        <circle key={i} cx={PW / 2} cy={360} r={100 + k * 170} fill="none" stroke={color} strokeWidth={6 * (1 - k)} opacity={(1 - k) * 0.9 * ringK} />
      ))}
      <AvatarElla cx={PW / 2} cy={360} r={100} tint={color} id={`${id}a`} />
      {/* nombre ilegible: barras difuminadas */}
      <Bar x={PW / 2 - 120} y={510} w={240} h={30} o={0.9} />
      <Bar x={PW / 2 - 80} y={560} w={160} h={16} o={0.45} />
      {/* botones */}
      <g transform={`translate(${130},${880}) scale(${1 + decline * 0.15})`}>
        <circle r={56} fill="#e2485f" />
        <path d="M-26,6 Q0,-16 26,6" stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" />
      </g>
      <g transform={`translate(${PW - 130},${880 + Math.sin(t * 7) * 6 * (1 - accept)}) scale(${1 + accept * 0.15})`}>
        <circle r={56} fill="#3cc77a" />
        <path d="M-22,-10 Q0,-28 22,-10" stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" transform="rotate(-30)" />
      </g>
    </g>
  );
};

type Bub = {me: boolean; lines: number[]; photo?: boolean};
export const HIST: Bub[] = [
  {me: false, lines: [0.7, 0.45]},
  {me: true, lines: [0.55]},
  {me: false, lines: [0.8, 0.6, 0.3]},
  {me: true, lines: [0.6, 0.4]},
  {me: false, lines: [0.5], photo: true},
  {me: true, lines: [0.35]},
  {me: false, lines: [0.65, 0.5]},
  {me: true, lines: [0.75, 0.3]},
  {me: false, lines: [0.4]},
  {me: true, lines: [0.6, 0.55]},
  {me: true, lines: [0.3]},
];

/** miniatura del recuerdo: los dos bajo la chaqueta, en neón rosado */
export const FotoRecuerdo: React.FC<{x: number; y: number; w: number; h: number; id: string}> = ({x, y, w, h, id}) => (
  <g>
    <defs>
      <linearGradient id={`${id}fr`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3b2370" />
        <stop offset="0.6" stopColor="#a8406f" />
        <stop offset="1" stopColor="#2a1838" />
      </linearGradient>
      <clipPath id={`${id}frc`}>
        <rect x={x} y={y} width={w} height={h} rx={22} />
      </clipPath>
    </defs>
    <g clipPath={`url(#${id}frc)`}>
      <rect x={x} y={y} width={w} height={h} fill={`url(#${id}fr)`} />
      {[0.1, 0.3, 0.55, 0.8].map((k, i) => (
        <circle key={i} cx={x + w * k} cy={y + h * (0.3 + (i % 2) * 0.1)} r={w * 0.08} fill="#ffb3c8" opacity={0.35} />
      ))}
      <path d={`M${x + w * 0.22},${y + h * 0.42} Q${x + w * 0.5},${y + h * 0.18} ${x + w * 0.8},${y + h * 0.42} Z`} fill={C.jacket} />
      <circle cx={x + w * 0.4} cy={y + h * 0.52} r={w * 0.08} fill="#1d1426" />
      <circle cx={x + w * 0.6} cy={y + h * 0.53} r={w * 0.08} fill={C.herHair} />
      <rect x={x + w * 0.33} y={y + h * 0.6} width={w * 0.14} height={h * 0.4} rx={10} fill="#1d1426" />
      <rect x={x + w * 0.53} y={y + h * 0.6} width={w * 0.14} height={h * 0.4} rx={10} fill="#2b1e2e" />
      <rect x={x} y={y + h * 0.86} width={w} height={h * 0.14} fill="#ff8fb3" opacity={0.25} />
    </g>
  </g>
);

/** chat: scroll (px), typing: barras escritas 0..1, dots: "escribiendo" del otro lado 0..1 */
export const ChatScreen: React.FC<{t: number; id: string; scroll?: number; typing?: number; dots?: number; keyboard?: number; photoGlow?: number; sendK?: number}> = ({
  t,
  id,
  scroll = 0,
  typing = 0,
  dots = 0,
  keyboard = 1,
  photoGlow = 0,
  sendK = 0,
}) => {
  let y = 150 - scroll;
  const items: React.ReactNode[] = [];
  HIST.forEach((b, i) => {
    const bh = b.photo ? 260 : 26 + b.lines.length * 30;
    const bw = b.photo ? 300 : Math.max(...b.lines) * 340 + 40;
    const bx = b.me ? PW - 24 - bw : 24;
    items.push(
      <g key={i}>
        {b.photo ? (
          <>
            <FotoRecuerdo x={bx} y={y} w={bw} h={bh} id={`${id}p`} />
            <rect x={bx - 6} y={y - 6} width={bw + 12} height={bh + 12} rx={26} fill="none" stroke="#ff8fb3" strokeWidth={4} opacity={photoGlow} />
          </>
        ) : (
          <>
            <rect x={bx} y={y} width={bw} height={bh} rx={24} fill={b.me ? '#4b4fc4' : '#262a4d'} />
            {b.lines.map((l, j) => (
              <Bar key={j} x={bx + 20} y={y + 20 + j * 30} w={l * 340} h={12} o={b.me ? 0.75 : 0.55} />
            ))}
          </>
        )}
      </g>,
    );
    y += bh + 18;
  });
  const kbH = 400 * keyboard;
  const inputY = PH - kbH - 92;
  const tw = clamp(typing) * 300;
  return (
    <g>
      <rect width={PW} height={PH} fill="#0b0e22" />
      <g>{items}</g>
      {/* escribiendo del otro lado */}
      {dots > 0 && (
        <g transform={`translate(24,${inputY - 90}) scale(${0.6 + 0.4 * dots})`} opacity={dots}>
          <rect x={0} y={0} width={120} height={64} rx={32} fill="#262a4d" />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={30 + i * 30} cy={32 - Math.max(0, Math.sin(t * 9 - i * 0.9)) * 9} r={9} fill="#cfd3ff" opacity={0.85} />
          ))}
        </g>
      )}
      {/* cabecera */}
      <rect x={0} y={0} width={PW} height={130} fill="#12163a" />
      <path d="M40,82 L26,96 L40,110" stroke="#cfd3ff" strokeWidth={5} fill="none" strokeLinecap="round" />
      <AvatarElla cx={100} cy={96} r={30} id={`${id}h`} />
      <Bar x={146} y={80} w={150} h={16} o={0.9} />
      <Bar x={146} y={104} w={dots > 0.3 ? 70 : 100} h={10} c={dots > 0.3 ? '#7ee0a8' : '#fff'} o={0.5} />
      <circle cx={PW - 50} cy={96} r={16} fill="none" stroke="#cfd3ff" strokeWidth={4} />
      {/* campo de texto */}
      <rect x={20} y={inputY} width={PW - 120} height={64} rx={32} fill="#1c2048" stroke="#3a3f7a" strokeWidth={2} />
      <Bar x={46} y={inputY + 26} w={tw} h={12} o={0.9} />
      {typing > 0 && <rect x={46 + tw + 4} y={inputY + 18} width={4} height={28} fill="#9fd2ff" opacity={Math.sin(t * 12) > 0 ? 1 : 0} />}
      <g transform={`translate(${PW - 60},${inputY + 32}) scale(${1 + sendK * 0.2})`}>
        <circle r={30} fill={typing > 0.05 ? '#5b5ff0' : '#2a2e60'} />
        <path d="M-10,8 L12,0 L-10,-8 Z" fill="#fff" />
      </g>
      {/* teclado */}
      {keyboard > 0 && (
        <g transform={`translate(0,${PH - kbH})`}>
          <rect width={PW} height={400} fill="#141834" />
          {[0, 1, 2, 3].map((r) =>
            Array.from({length: r === 3 ? 3 : 10 - (r === 2 ? 2 : 0)}).map((_, k) => {
              const n = r === 3 ? 3 : 10 - (r === 2 ? 2 : 0);
              const kw = r === 3 ? (k === 1 ? 260 : 80) : 42;
              const total = r === 3 ? 80 + 260 + 80 + 20 : n * 42 + (n - 1) * 8;
              let kx = (PW - total) / 2 + (r === 3 ? (k === 0 ? 0 : k === 1 ? 90 : 360) : k * 50);
              const hot = rnd(Math.floor(t * 9) + k * 7 + r * 13) > 0.92 && typing > 0 && typing < 1;
              return <rect key={`${r}-${k}`} x={kx} y={30 + r * 90} width={kw} height={70} rx={10} fill={hot ? '#5b5ff0' : '#272c56'} />;
            }),
          )}
        </g>
      )}
    </g>
  );
};

/** live de ella visto en el celular: círculo rojo "en vivo", corazones flotando, comentarios ilegibles */
export const LiveScreen: React.FC<{t: number; id: string}> = ({t, id}) => {
  const hearts = Array.from({length: 14}).map((_, i) => {
    const life = 2.6;
    const k = ((t + i * 0.37) % life) / life;
    const x = PW - 80 + Math.sin(k * 6 + i) * 30 - k * 40 * rnd(i);
    const y = PH - 160 - k * 560;
    const c = ['#ff5c8a', '#ff8fb3', '#ffd0dd', '#e2485f'][i % 4];
    return {x, y, k, c, s: 0.7 + rnd(i + 3) * 0.6};
  });
  const sway = Math.sin(t * 1.3) * 8;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}lbg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a1650" />
          <stop offset="0.6" stopColor="#6a2a6e" />
          <stop offset="1" stopColor="#1a0f2a" />
        </linearGradient>
      </defs>
      <rect width={PW} height={PH} fill={`url(#${id}lbg)`} />
      {/* bokeh de fiesta / ciudad detrás de ella */}
      {Array.from({length: 18}).map((_, i) => (
        <circle
          key={i}
          cx={rnd(i) * PW}
          cy={150 + rnd(i + 40) * 520}
          r={14 + rnd(i + 9) * 34}
          fill={['#ff8fb3', '#b48cff', '#ffd08a', '#8fc3ff'][i % 4]}
          opacity={0.18 + 0.15 * Math.sin(t * 2 + i)}
        />
      ))}
      {/* ella, de lejos, de espaldas a medias */}
      <g transform={`translate(${PW / 2 + sway},${PH - 140})`}>
        <path d={`M-130,0 C-120,-150 -90,-260 0,-270 C90,-260 120,-150 130,0 Z`} fill="#8e2f45" />
        <rect x={-18} y={-320} width={36} height={60} fill={C.herSkinShade} />
        <ellipse cx={0} cy={-370} rx={66} ry={78} fill={C.herSkin} />
        <path d={`M-74,-370 C-90,-460 80,-480 74,-380 C80,-300 ${90 + sway},-220 ${60 + sway * 1.5},-170 C40,-260 60,-330 40,-400 C10,-430 -30,-430 -50,-400 C-66,-330 ${-40 + sway},-250 ${-70 + sway * 1.5},-170 C${-100 + sway},-230 -90,-300 -74,-370 Z`} fill={C.herHair} />
      </g>
      {/* parte superior: círculo rojo de en vivo (sin texto), espectadores */}
      <AvatarElla cx={64} cy={110} r={34} id={`${id}lv`} />
      <Bar x={110} y={96} w={110} h={14} o={0.9} />
      <g transform="translate(110,122)">
        <rect x={0} y={0} width={86} height={34} rx={17} fill="#ff2d55" />
        <circle cx={22} cy={17} r={8 + Math.sin(t * 6) * 1.5} fill="#fff" />
        <rect x={38} y={12} width={36} height={10} rx={5} fill="#fff" opacity={0.9} />
      </g>
      <g transform={`translate(${PW - 150},96)`}>
        <rect x={0} y={0} width={110} height={40} rx={20} fill="#000" opacity={0.35} />
        <circle cx={26} cy={20} r={9} fill="none" stroke="#fff" strokeWidth={3} />
        <Bar x={44} y={14} w={50} h={12} o={0.8} />
      </g>
      {/* comentarios que suben */}
      {Array.from({length: 6}).map((_, i) => {
        const k = ((t * 0.5 + i / 6) % 1);
        const yy = PH - 120 - k * 300;
        return (
          <g key={i} opacity={Math.sin(k * Math.PI)}>
            <circle cx={44} cy={yy} r={16} fill={['#8fc3ff', '#ffb38a', '#b48cff'][i % 3]} />
            <Bar x={70} y={yy - 14} w={70} h={10} o={0.7} />
            <Bar x={70} y={yy + 2} w={80 + rnd(i) * 120} h={10} o={0.5} />
          </g>
        );
      })}
      {hearts.map((h, i) => (
        <g key={i} transform={`translate(${h.x},${h.y}) scale(${h.s * (0.6 + Math.min(1, h.k * 4) * 0.4)})`} opacity={Math.sin(h.k * Math.PI)}>
          <path d="M0,10 C-30,-14 -22,-38 0,-26 C22,-38 30,-14 0,10 Z" fill={h.c} />
        </g>
      ))}
    </g>
  );
};

export const Heart: React.FC<{x: number; y: number; s: number; c: string; o: number}> = ({x, y, s, c, o}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
    <path d="M0,10 C-30,-14 -22,-38 0,-26 C22,-38 30,-14 0,10 Z" fill={c} />
  </g>
);
