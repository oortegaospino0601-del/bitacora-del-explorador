import React from 'react';
import {Layer, noise, rnd, lerp, Dust} from '../kit';
import {PAL, Palm} from '../env';

// Cuarto de ella: paredes de tablas turquesa, ventana de persianas de madera, tocador con espejo,
// ventilador de techo, cama con colcha de retazos. mode: 0 = hora dorada, 1 = noche azul.
export const ROOM_FLOOR = 1640;

export const RoomBack: React.FC<{t: number; night: number; shutter?: number; viewNode?: React.ReactNode; id: string; fanLight?: number}> = ({t, night, shutter = 0, viewNode, id, fanLight = 1}) => {
  const wall = night > 0.5 ? '#1d3a5a' : '#2c8f8a';
  const wallSh = night > 0.5 ? '#142a44' : '#21706c';
  const fan = t * 260;
  return (
    <g>
      {/* pared del fondo (lejos) */}
      <Layer d={0.85}>
        <rect x={-900} y={-200} width={3000} height={2400} fill={wall} />
        {Array.from({length: 60}).map((_, i) => (
          <rect key={i} x={-900} y={-200 + i * 40} width={3000} height={3} fill={wallSh} opacity={0.6} />
        ))}
        {/* zócalo y piso de madera */}
        <rect x={-900} y={ROOM_FLOOR - 40} width={3000} height={40} fill={night > 0.5 ? '#2a1f3a' : '#6a3a22'} />
        {/* ventana con vista */}
        <g transform="translate(60 640)">
          <rect x={-250} y={-330} width={500} height={620} fill="#16203a" />
          <svg x={-250} y={-330} width={500} height={620} viewBox="0 0 500 620" overflow="hidden">
            {viewNode}
          </svg>
          {/* persianas (postigos) que se cierran */}
          {[-1, 1].map((d) => {
            const ww = 250 * (0.1 + shutter * 0.9);
            const x0 = d < 0 ? -250 : 250 - ww;
            return (
              <g key={d}>
                <rect x={x0} y={-330} width={ww} height={620} fill={night > 0.5 ? '#3a2f5a' : '#e8a43a'} />
                {Array.from({length: 18}).map((_, i) => (
                  <rect key={i} x={x0 + 8} y={-312 + i * 33} width={Math.max(0, ww - 16)} height={9} fill={night > 0.5 ? '#251d40' : '#b9781f'} />
                ))}
                <rect x={d < 0 ? x0 + ww - 6 : x0} y={-330} width={6} height={620} fill="#7a4a1e" />
              </g>
            );
          })}
          <rect x={-270} y={-350} width={540} height={20} fill="#f4e3c1" />
          <rect x={-270} y={290} width={540} height={26} fill="#f4e3c1" />
          <rect x={-270} y={-350} width={20} height={660} fill="#f4e3c1" />
          <rect x={250} y={-350} width={20} height={660} fill="#f4e3c1" />
          {/* cortina que se mece */}
          <path d={`M 270 -350 L 380 -350 Q ${360 + noise(t * 0.8, 2) * 20} 0 ${400 + noise(t * 0.6, 3) * 26} 330 L 300 330 Q ${290 + noise(t * 0.7, 4) * 14} 0 270 -350 Z`} fill={night > 0.5 ? '#5a3f7a' : '#ff9f45'} opacity={0.95} />
        </g>
        {/* cuadros y repisas */}
        <rect x={560} y={420} width={150} height={190} rx={6} fill="#f4e3c1" />
        <rect x={574} y={434} width={122} height={162} fill={night > 0.5 ? '#2a3a6a' : '#ffb36b'} />
        <circle cx={635} cy={500} r={34} fill={night > 0.5 ? '#f4e3c1' : '#ffd166'} />
        <rect x={760} y={470} width={110} height={130} rx={6} fill="#f4e3c1" />
        <rect x={772} y={482} width={86} height={106} fill={PAL.green2} />
        <path d="M 772 588 L 815 520 L 858 588 Z" fill={PAL.green} />
        {/* guirnalda de bombillos en la pared */}
        {Array.from({length: 12}).map((_, i) => {
          const x = 440 + i * 60;
          const y = 330 + Math.sin((i / 11) * Math.PI) * 60;
          const fl = 0.7 + 0.3 * Math.sin(t * 3 + i);
          return (
            <g key={i}>
              <circle cx={x} cy={y} r={26} fill="#ffd166" opacity={0.18 * fl * (0.4 + night)} />
              <circle cx={x} cy={y} r={7} fill="#ffe39a" opacity={0.9 * fl} />
            </g>
          );
        })}
        <path d="M 440 330 Q 770 450 1100 330" stroke="#1b1020" strokeWidth={2} fill="none" />
      </Layer>
      {/* ventilador de techo con sombra que gira en la pared */}
      <Layer d={0.9}>
        <g transform="translate(700 60)">
          <rect x={-6} y={0} width={12} height={90} fill="#3a2a2a" />
          <g transform={`translate(0 96) scale(1 0.22) rotate(${fan})`}>
            {[0, 90, 180, 270].map((a) => <rect key={a} x={-26} y={10} width={52} height={230} rx={22} fill="#5a3a2a" transform={`rotate(${a})`} />)}
          </g>
          <ellipse cx={0} cy={96} rx={30} ry={14} fill="#3a2a2a" />
          {night < 0.5 && <ellipse cx={0} cy={112} rx={14} ry={8} fill="#ffe39a" opacity={0.8 * fanLight} />}
        </g>
      </Layer>
    </g>
  );
};

/** haces de luz de la persiana atravesando el cuarto con polvo */
export const SlatLight: React.FC<{t: number; amt: number; color?: string}> = ({t, amt, color = '#ffd28a'}) => (
  <g style={{mixBlendMode: 'screen'}} opacity={amt}>
    {Array.from({length: 9}).map((_, i) => (
      <path key={i} d={`M ${-180 + i * 62} ${330 + i * 30} L ${-130 + i * 62} ${330 + i * 30} L ${900 + i * 120} ${1700 + i * 40} L ${820 + i * 120} ${1700 + i * 40} Z`} fill={color} opacity={0.16 + 0.04 * Math.sin(t * 1.2 + i)} />
    ))}
    <Dust t={t} n={60} x={-100} y={300} w={1300} h={1400} color="#fff1c8" size={3} op={0.7} drift={0.5} seed={9} />
  </g>
);

/** vista desde la ventana a la hora dorada: calle, palma, mar y el muchacho bueno */
export const WindowView: React.FC<{t: number; children?: React.ReactNode}> = ({t, children}) => (
  <g>
    <defs>
      <linearGradient id="wvsky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ff9f45" />
        <stop offset="1" stopColor="#ffd166" />
      </linearGradient>
    </defs>
    <rect width={500} height={620} fill="url(#wvsky)" />
    <circle cx={330} cy={250} r={46} fill="#fff3c4" />
    <circle cx={330} cy={250} r={120} fill="#fff3c4" opacity={0.2} />
    <rect y={300} width={500} height={110} fill="#e88a6a" />
    {Array.from({length: 8}).map((_, i) => <rect key={i} x={rnd(i) * 460} y={320 + i * 10} width={40} height={2} fill="#fff1c8" opacity={0.5} />)}
    <rect y={400} width={500} height={220} fill="#c9744a" />
    <Palm t={t} x={90} y={420} h={300} seed={4} lean={0.15} />
    {children}
  </g>
);

export const lr = lerp;
