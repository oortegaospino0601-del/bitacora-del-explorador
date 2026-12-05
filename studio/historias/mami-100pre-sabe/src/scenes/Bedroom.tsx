import React from 'react';
import {CityLights, Dust, Layer, noise, rnd} from '../kit';

/** Fondo del cuarto de noche (capas de fondo y plano medio). messy = humor del desorden */
export const BedroomBack: React.FC<{t: number; messy?: number; id: string}> = ({t, messy = 0, id}) => {
  const cloud = (t * 6) % 900;
  return (
    <>
      <defs>
        <linearGradient id={`wall${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#141b38" />
          <stop offset="1" stopColor="#0b1028" />
        </linearGradient>
        <linearGradient id={`sky${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1d2a5c" />
          <stop offset="1" stopColor="#3c4f8f" />
        </linearGradient>
        <radialGradient id={`moon${id}`}>
          <stop offset="0" stopColor="#eef3ff" stopOpacity={0.9} />
          <stop offset="1" stopColor="#eef3ff" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`shaft${id}`} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9fbaff" stopOpacity={0.22} />
          <stop offset="1" stopColor="#9fbaff" stopOpacity={0} />
        </linearGradient>
      </defs>
      {/* pared lejana */}
      <Layer d={0.25}>
        <rect x={-600} y={-600} width={2300} height={3200} fill={`url(#wall${id})`} />
        {/* ventana */}
        <g transform="translate(600 180)">
          <rect x={0} y={0} width={420} height={560} fill={`url(#sky${id})`} />
          <circle cx={300} cy={130} r={150} fill={`url(#moon${id})`} />
          <circle cx={300} cy={130} r={44} fill="#f4f6ff" />
          <circle cx={316} cy={120} r={9} fill="#dfe5f7" />
          <g opacity={0.55}>
            <ellipse cx={cloud - 200} cy={210} rx={120} ry={22} fill="#6b7cb5" />
            <ellipse cx={((cloud + 450) % 900) - 200} cy={90} rx={90} ry={16} fill="#5f70ab" />
          </g>
          {/* ciudad */}
          <path d="M 0 560 L 0 400 L 50 400 L 50 360 L 110 360 L 110 420 L 160 420 L 160 330 L 230 330 L 230 390 L 290 390 L 290 300 L 350 300 L 350 380 L 420 380 L 420 560 Z" fill="#0d1430" />
          <CityLights t={t} x={10} y={310} w={400} h={230} seed={3} n={55} />
          <rect x={-14} y={-14} width={448} height={588} fill="none" stroke="#2b3666" strokeWidth={28} />
          <rect x={200} y={0} width={20} height={560} fill="#2b3666" />
          <rect x={0} y={270} width={420} height={18} fill="#2b3666" />
        </g>
        {/* cortina transparente que se mece */}
        <path d={`M 560 150 L 700 150 C ${690 + noise(t * 0.5, 1) * 20} 400 ${700 + noise(t * 0.4, 2) * 30} 600 ${680 + noise(t * 0.45, 3) * 34} 800 L 560 800 Z`} fill="#c9d6ff" opacity={0.13} />
        <path d={`M 1000 150 L 1080 150 L 1080 800 L ${1010 + noise(t * 0.5, 5) * 22} 800 C ${1000 + noise(t * 0.4, 6) * 20} 600 1010 300 1000 150 Z`} fill="#c9d6ff" opacity={0.1} />
        {/* haz de luna en la pared */}
        <path d="M 600 740 L 1020 740 L 640 1500 L -100 1500 Z" fill={`url(#shaft${id})`} />
        {/* boleto de cine clavado en la pared (símbolo) */}
        <g transform={`translate(150 420) rotate(${-8 + noise(t * 0.3, 8) * 1.5})`}>
          <rect x={-70} y={-36} width={140} height={72} rx={8} fill="#d9a441" opacity={0.85} />
          <circle cx={-70} cy={0} r={12} fill="#141b38" />
          <circle cx={70} cy={0} r={12} fill="#141b38" />
          <rect x={-40} y={-14} width={80} height={9} rx={4.5} fill="#7a0f1f" opacity={0.7} />
          <rect x={-40} y={4} width={50} height={7} rx={3.5} fill="#7a0f1f" opacity={0.5} />
          <circle cx={0} cy={-40} r={6} fill="#c23a4e" />
        </g>
        <g transform="translate(330 360) rotate(5)">
          <rect x={-60} y={-80} width={120} height={150} rx={6} fill="#f1e6cc" opacity={0.75} />
          <rect x={-50} y={-70} width={100} height={110} fill="#e8667a" opacity={0.7} />
          <circle cx={-15} cy={-20} r={14} fill="#2a1a20" />
          <circle cx={18} cy={-20} r={14} fill="#3a2219" />
        </g>
      </Layer>
      {/* plano medio: cabecero, mesa de noche, lámpara apagada, planta */}
      <Layer d={0.55}>
        <rect x={-300} y={1000} width={1700} height={900} fill="#0e1330" />
        <rect x={-200} y={800} width={1500} height={260} rx={30} fill="#1c2550" />
        <rect x={-200} y={800} width={1500} height={24} rx={12} fill="#2c3870" />
        <g transform="translate(900 1000)">
          <rect x={-110} y={0} width={220} height={260} rx={10} fill="#2a2140" />
          <rect x={-110} y={0} width={220} height={18} rx={6} fill="#3b2f5a" />
          <rect x={-20} y={100} width={40} height={10} rx={5} fill="#d9a441" opacity={0.6} />
          {/* lámpara */}
          <rect x={-60} y={-40} width={16} height={40} fill="#4a3a6a" />
          <path d="M -100 -40 L -6 -40 L -26 -120 L -80 -120 Z" fill="#4a3a6a" />
          {/* planta (cae más si hay desorden: humor) */}
          <rect x={40} y={-60} width={50} height={60} rx={8} fill="#b85a3c" />
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M 65 -60 Q ${50 + i * 14 + noise(t * 0.6, i) * 6} ${-120 + messy * 50} ${30 + i * 26 + noise(t * 0.5, i + 3) * 8} ${-150 + messy * 110 + i * 6}`} stroke="#5f8a5a" strokeWidth={9} fill="none" strokeLinecap="round" />
          ))}
        </g>
        {messy > 0 && (
          <g opacity={messy}>
            {/* caja de pizza y pañuelos (desorden del que "está mejor") */}
            <g transform="translate(80 1200) rotate(-6)">
              <rect x={-110} y={-20} width={220} height={40} rx={4} fill="#c98a4a" />
              <path d="M -110 -20 L -90 -110 L 130 -100 L 110 -20 Z" fill="#d9a35e" />
              <circle cx={10} cy={-62} r={18} fill="#a8392a" opacity={0.6} />
            </g>
            {[0, 1, 2, 3, 4].map((i) => (
              <circle key={i} cx={260 + rnd(i) * 520} cy={1160 + rnd(i + 3) * 90} r={22 + rnd(i + 5) * 10} fill="#e9e4f2" opacity={0.75} />
            ))}
          </g>
        )}
      </Layer>
      <Layer d={0.7}>
        <Dust t={t} n={26} x={100} y={300} w={900} h={1200} color="#c9d6ff" size={2.6} op={0.5} seed={2} />
      </Layer>
    </>
  );
};
