// Escenas de "Historia: Otra Noche en Miami". Cada escena recibe t (segundos locales), d (duración) y at(palabra).
// Sin texto legible, sin números, sin logos. Personajes inventados y sin rostro.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {
  BG, Bokeh, Bubble, Car, Crowd, Figure, Heart, Hearts, LiveBadge, M, Moon, NeonPath, Palm, Phone, Sea, Skyline, Stars, Watch, World,
  camT, clamp, ease, easeOut, lerp, rnd, seg,
} from './Lib';

export type SP = {t: number; d: number; at: (w: string, fb?: number) => number};

const FLOOR = 1150;

// ---------------------------------------------------------------------------
// Penthouse: sala con neón, lujos y un ventanal enorme frente al mar.
// dawn: 0 = noche, 1 = amanecer (las luces de neón se apagan).
const Penthouse: React.FC<{t: number; dawn?: number}> = ({t, dawn = 0}) => {
  const neon = 1 - clamp(dawn * 1.6);
  const sunY = lerp(1060, 880, dawn);
  return (
    <g>
      <rect x={-600} y={-800} width={4400} height={FLOOR + 800} fill="url(#mi-room)" />
      {/* --- ventanal --- */}
      <g>
        <rect x={1650} y={240} width={1500} height={FLOOR - 240} fill="url(#mi-sky)" />
        <rect x={1650} y={240} width={1500} height={FLOOR - 240} fill="url(#mi-dawn)" opacity={dawn} />
        <Stars t={t} n={70} x0={1650} w={1500} y0={250} h={560} o={1 - dawn} />
        <Moon x={2790} y={470} r={58} o={1 - dawn * 0.85} />
        {dawn > 0 && (
          <g opacity={clamp(dawn * 2)}>
            <circle cx={2380} cy={sunY} r={420} fill="url(#mi-glowW)" opacity={0.8} />
            <circle cx={2380} cy={sunY} r={78} fill="#FFE7B0" />
          </g>
        )}
        <Skyline t={t} x0={1650} x1={2120} y={905} seed={4} scale={0.9} o={0.95} neon={neon > 0.2} />
        <Skyline t={t} x0={2980} x1={3150} y={905} seed={8} scale={0.9} o={0.95} neon={neon > 0.2} />
        <Sea t={t} x0={1650} x1={3150} y={900} h={FLOOR - 900} moonX={dawn < 0.5 ? 2790 : 2380} lights={[{x: 1760, c: M.pink}, {x: 1980, c: M.cyan}, {x: 3060, c: M.pink}]} />
        {dawn > 0 && <rect x={1650} y={900} width={1500} height={FLOOR - 900} fill="#FFB36B" opacity={dawn * 0.25} />}
        {/* reflejo del cuarto en el vidrio */}
        <path d="M1650 240 L2100 240 L1800 1150 L1650 1150 Z" fill="#FFFFFF" opacity={0.04} />
        <path d="M2400 240 L2520 240 L2220 1150 L2100 1150 Z" fill="#FFFFFF" opacity={0.05} />
        {[1650, 2150, 2650, 3150].map((x) => (
          <rect key={x} x={x - 14} y={230} width={28} height={FLOOR - 230} fill="#0B0520" />
        ))}
        <rect x={1636} y={226} width={1528} height={24} fill="#0B0520" />
      </g>
      {/* --- pared con arte de neón (sin letras) --- */}
      <rect x={120} y={360} width={620} height={360} rx={30} fill="#170B3C" />
      <NeonPath t={t} c={M.pink} w={12} o={0.25 + 0.75 * neon} d="M170 560 q 60 -90 120 0 t 120 0 t 120 0 t 120 0" flick={1} />
      <NeonPath t={t + 1} c={M.cyan} w={9} o={0.25 + 0.75 * neon} d="M190 640 q 60 -60 120 0 t 120 0 t 120 0 t 120 0" />
      <NeonPath t={t} c={M.pink2} w={9} o={0.25 + 0.75 * neon} d="M960 720 L1000 420 M1000 420 q -90 -10 -150 50 M1000 420 q 80 -40 150 20 M1000 420 q -40 -70 -110 -80 M1000 420 q 50 -70 120 -60" />
      <NeonPath t={t} c={M.lilac} w={8} o={0.25 + 0.75 * neon} d="M880 760 Q1000 700 1120 760" />
      {/* candelabro con cristales */}
      <g transform={`translate(1340 0) rotate(${Math.sin(t * 0.8) * 1.2})`}>
        <rect x={-3} y={-200} width={6} height={430} fill="#5B4A8C" />
        {Array.from({length: 18}).map((_, i) => {
          const a = (i / 18) * Math.PI * 2;
          const xx = Math.cos(a) * 120;
          const yy = 260 + Math.sin(a) * 30 + (i % 3) * 30;
          return (
            <g key={i}>
              <line x1={0} y1={230} x2={xx} y2={yy} stroke="#7C6BB8" strokeWidth={2} />
              <path d={`M${xx} ${yy} l 8 18 l -8 18 l -8 -18 Z`} fill="#E9DEFF" opacity={0.5 + 0.5 * Math.abs(Math.sin(t * 3 + i))} />
            </g>
          );
        })}
        <circle cx={0} cy={270} r={180} fill="url(#mi-glowW)" opacity={0.35 * (0.4 + 0.6 * neon)} />
      </g>
      {/* lámpara de pie */}
      <g transform="translate(1530 0)">
        <rect x={-4} y={700} width={8} height={FLOOR - 700} fill="#3E2E74" />
        <path d="M-60 700 L60 700 L40 620 L-40 620 Z" fill={M.warm2} />
        <circle cx={0} cy={720} r={200} fill="url(#mi-glowW)" opacity={0.45} />
      </g>
      {/* tiras LED de neón en techo y zócalo */}
      <rect x={-600} y={176} width={2250} height={10} fill={M.pink} opacity={0.35 + 0.65 * neon} style={{filter: `drop-shadow(0 0 14px ${M.pink})`}} />
      <rect x={-600} y={FLOOR - 10} width={2250} height={8} fill={M.cyan} opacity={0.3 + 0.6 * neon} style={{filter: `drop-shadow(0 0 12px ${M.cyan})`}} />
      {/* vitrina iluminada con relojes y cadenas */}
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <path d={`M${200 + i * 150} 186 L${150 + i * 150} 830 L${250 + i * 150} 830 Z`} fill="#FFF3D6" opacity={0.06 + 0.04 * neon} />
          <circle cx={200 + i * 150} cy={812} r={70} fill="url(#mi-glowW)" opacity={0.45} />
        </g>
      ))}
      <rect x={130} y={830} width={640} height={14} rx={6} fill="#C9A2FF" opacity={0.55} />
      <rect x={130} y={844} width={640} height={6} fill="#FFFFFF" opacity={0.15} />
      <g transform="translate(200 790)">
        <rect x={-18} y={0} width={36} height={40} rx={6} fill="#2A1C5E" />
        <Watch x={0} y={-6} s={0.28} hh={(t * 15) % 360} mm={(t * 90) % 360} shine={Math.max(0, Math.sin(t * 2.6))} strap={false} />
      </g>
      <g transform="translate(350 800)" stroke={M.gold} strokeWidth={5} fill="none">
        <path d="M-40 -40 Q0 40 40 -40" />
        <path d="M-30 -40 Q0 20 30 -40" opacity={0.7} />
      </g>
      <g transform="translate(500 810)">
        <rect x={-34} y={-30} width={68} height={50} rx={8} fill="#3A1F7A" />
        <circle cx={0} cy={-34} r={16} fill="none" stroke={M.gold} strokeWidth={6} />
        <path d="M0 -58 l 4 10 l 10 4 l -10 4 l -4 10 l -4 -10 l -10 -4 l 10 -4 Z" fill="#FFFFFF" opacity={Math.max(0, Math.sin(t * 3.3 + 1))} />
      </g>
      <g transform="translate(650 790)">
        <rect x={-18} y={0} width={36} height={40} rx={6} fill="#2A1C5E" />
        <Watch x={0} y={-6} s={0.28} hh={(t * 12) % 360} mm={(t * 70) % 360} shine={Math.max(0, Math.sin(t * 2.6 + 2))} strap={false} />
      </g>
      {/* sofá de terciopelo y mesa con joyas */}
      <path d="M260 1150 L260 960 Q260 900 330 900 L960 900 Q1030 900 1030 960 L1030 1150 Z" fill="#4A1F8C" />
      <rect x={230} y={1000} width={830} height={110} rx={40} fill="#5B2BA8" />
      <rect x={300} y={1040} width={340} height={40} rx={18} fill="#6E3BC4" />
      <rect x={660} y={1040} width={340} height={40} rx={18} fill="#6E3BC4" />
      <rect x={520} y={1100} width={380} height={24} rx={10} fill="#C9A2FF" opacity={0.35} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${590 + i * 70} 1092)`}>
          <circle r={16} fill="none" stroke={M.gold} strokeWidth={5} />
          <path d="M0 -26 l 3 8 l 8 3 l -8 3 l -3 8 l -3 -8 l -8 -3 l 8 -3 Z" fill="#FFFFFF" opacity={Math.max(0, Math.sin(t * 3 + i * 1.7))} />
        </g>
      ))}
      {/* piso brillante con reflejos */}
      <rect x={-600} y={FLOOR} width={4400} height={1400} fill="url(#mi-floor)" />
      <rect x={1650} y={FLOOR} width={1500} height={900} fill="#C9A2FF" opacity={0.06} />
      <path d={`M1650 ${FLOOR} L3150 ${FLOOR} L3600 2400 L1300 2400 Z`} fill={dawn > 0.3 ? '#FFC98A' : '#7C8CFF'} opacity={0.08 + dawn * 0.08} />
      <g style={{filter: 'blur(16px)'}}>
        {[300, 560, 1000, 1340].map((x, i) => (
          <rect key={x} x={x - 30} y={FLOOR + 10} width={60 + i * 10} height={360} rx={30} fill={i % 2 ? M.cyan : M.pink} opacity={0.07 * (0.3 + 0.7 * neon)} />
        ))}
      </g>
    </g>
  );
};

// 0 — Gancho: la cámara cruza el penthouse y termina en él, solo frente al ventanal.
export const S0: React.FC<SP> = ({t}) => {
  const p = clamp(t / 4.4);
  const e = 1 - Math.pow(1 - p, 2.1); // arranca en movimiento desde el primer fotograma
  const cx = lerp(470, 2470, e) + Math.sin(t * 1.6) * 6;
  const cy = lerp(700, 880, e) + Math.cos(t * 1.2) * 4;
  const s = lerp(1.22, 0.98, e);
  const rot = lerp(-4, 0, e);
  const fx = lerp(-200, 3600, e);
  return (
    <AbsoluteFill style={{background: M.n0}}>
      <World cam={camT(cx, cy, s, rot)} w={3200}>
        <Penthouse t={t} />
        {/* reflejo en el piso */}
        <g transform={`translate(0 ${FLOOR * 2}) scale(1 -1)`} opacity={0.18}>
          <Figure x={2470} y={FLOOR} s={1.05} back t={t} />
        </g>
        <Figure x={2470} y={FLOOR} s={1.05} back t={t} sway={Math.sin(t * 0.9) * 0.8} />
      </World>
      {/* primer plano con paralaje: columna y hojas que pasan rápido */}
      <World cam={camT(fx, 960, 1.15, rot * 1.3)} w={4000}>
        <g opacity={0.95}>
          <path d="M1150 2000 Q1080 1400 1200 1000 Q1240 1500 1300 2000 Z" fill="#06021A" />
          <path d="M1200 1100 Q900 900 760 980 Q1000 980 1190 1180 Z" fill="#06021A" />
          <path d="M1210 1050 Q1420 760 1600 800 Q1400 900 1230 1160 Z" fill="#06021A" />
          <path d="M1190 1300 Q880 1240 780 1380 Q1000 1320 1200 1400 Z" fill="#06021A" />
          <rect x={2350} y={-200} width={130} height={2400} fill="#07031C" />
          <rect x={2470} y={-200} width={10} height={2400} fill={M.pink} opacity={0.5} />
        </g>
        <Bokeh t={t} n={30} x0={-200} w={2600} y0={200} h={1500} r={50} seed={17} o={0.9} />
      </World>
    </AbsoluteFill>
  );
};

// 1 — Se arregla para salir: el reloj se cierra en la muñeca, la cámara sube al espejo.
export const S1: React.FC<SP> = ({t}) => {
  const up = ease(seg(t, 0.9, 3.6));
  const cam = camT(lerp(600, 560, up), lerp(1640, 860, up), lerp(1.18, 1.0, up), lerp(3, 0, up));
  const slide = easeOut(seg(t, 0, 1.0));
  const glint = Math.max(0, Math.sin(seg(t, 1.0, 1.6) * Math.PI));
  return (
    <AbsoluteFill style={{background: M.n1}}>
      <World cam={cam} h={2400}>
        <BG fill="url(#mi-room)" />
        {/* clóset con sacos idénticos: la costumbre */}
        <rect x={-120} y={360} width={470} height={880} fill="#120833" />
        <rect x={-120} y={420} width={470} height={10} fill="#6C5BA8" />
        {Array.from({length: 5}).map((_, i) => (
          <g key={i} transform={`translate(${-60 + i * 92} 430) rotate(${Math.sin(t * 1.5 + i) * 1.5})`}>
            <path d="M0 0 L0 20" stroke="#8C7CC8" strokeWidth={4} />
            <path d="M-44 30 Q0 14 44 30 L52 330 L-52 330 Z" fill={M.coat} />
            <path d="M-10 30 L0 140 L10 30 Z" fill={M.shirt} />
            <path d="M-26 30 L-4 150 L-16 150 L-36 60 Z" fill={M.lapel} />
          </g>
        ))}
        {/* espejo con bombillas y borde de neón */}
        <path d="M400 1250 L400 620 Q400 330 680 330 Q960 330 960 620 L960 1250 Z" fill="#241452" />
        <clipPath id="mi-mirror">
          <path d="M420 1250 L420 625 Q420 350 680 350 Q940 350 940 625 L940 1250 Z" />
        </clipPath>
        <g clipPath="url(#mi-mirror)">
          <rect x={380} y={300} width={600} height={1000} fill="#2F1B66" />
          <path d="M420 300 L560 300 L420 900 Z" fill="#FFFFFF" opacity={0.06} />
          <Figure x={680} y={1460} s={1.18} t={t} armR={20 + Math.sin(t * 3) * 3} armL={-20 - Math.sin(t * 3) * 3} />
          <circle cx={680} cy={1020} r={14} fill="#FFFFFF" opacity={glint} />
        </g>
        <NeonPath t={t} c={M.pink} w={7} d="M400 1250 L400 620 Q400 330 680 330 Q960 330 960 620 L960 1250" />
        {Array.from({length: 14}).map((_, i) => {
          const a = Math.PI + (i / 13) * Math.PI;
          return <circle key={i} cx={680 + Math.cos(a) * 300} cy={620 + Math.sin(a) * 310} r={12} fill={M.warm2} opacity={0.75 + 0.25 * Math.sin(t * 4 + i)} />;
        })}
        {/* tocador */}
        <rect x={-200} y={1250} width={1500} height={120} fill="#3A1F7A" />
        <rect x={-200} y={1250} width={1500} height={14} fill="#C9A2FF" opacity={0.4} />
        <rect x={-200} y={1370} width={1500} height={1200} fill="#150A36" />
        {/* estuche con relojes */}
        <rect x={120} y={1200} width={220} height={60} rx={10} fill="#0F0828" />
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={160 + i * 70} cy={1225} r={20} fill="none" stroke={M.gold} strokeWidth={5} />
        ))}
        <rect x={860} y={1130} width={60} height={130} rx={14} fill={M.lilac} opacity={0.55} />
        <rect x={874} y={1110} width={32} height={24} rx={6} fill={M.gold} />
        {/* antebrazo en primer plano con el reloj */}
        <g transform="translate(0 1700) rotate(-8 700 0)">
          <rect x={700} y={-90} width={700} height={190} rx={60} fill={M.coat} />
          <rect x={660} y={-80} width={70} height={170} rx={24} fill={M.shirt} />
          <rect x={440} y={-62} width={260} height={124} rx={56} fill={M.skin} />
          <path d="M300 -60 Q250 -40 260 20 Q270 70 330 74 L470 64 L470 -60 Z" fill={M.skin} />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={262 - (i === 0 ? 10 : 0)} y={-52 + i * 32} width={90} height={30} rx={15} fill={M.skin2} opacity={0.35} />
          ))}
          <g transform={`translate(${lerp(380, 580, slide)} 0)`} opacity={clamp(slide * 2)}>
            <Watch x={0} y={0} s={0.62} rot={90} hh={(t * 20) % 360} mm={(t * 140) % 360} shine={glint} />
          </g>
        </g>
      </World>
    </AbsoluteFill>
  );
};

// 2 — Recorre la ciudad: auto de lujo, palmeras, neón y luces que pasan.
const DecoBuilding: React.FC<{x: number; w: number; h: number; c1: string; c2: string; t: number; i: number}> = ({x, w, h, c1, c2, t, i}) => (
  <g>
    <rect x={x} y={880 - h} width={w} height={h} fill={i % 2 ? '#2A1660' : '#311A6E'} />
    <rect x={x + w * 0.2} y={880 - h - 50} width={w * 0.6} height={50} fill={i % 2 ? '#2A1660' : '#311A6E'} />
    <rect x={x + w * 0.42} y={880 - h - 110} width={w * 0.16} height={60} fill={i % 2 ? '#2A1660' : '#311A6E'} />
    {[0.25, 0.5, 0.75].map((k) => (
      <rect key={k} x={x} y={880 - h * k} width={w} height={6} fill={c1} opacity={0.75 + 0.25 * Math.sin(t * 3 + i + k * 5)} style={{filter: `drop-shadow(0 0 8px ${c1})`}} />
    ))}
    <rect x={x + w * 0.46} y={880 - h - 50} width={w * 0.08} height={h + 50} fill={c2} opacity={0.85} style={{filter: `drop-shadow(0 0 10px ${c2})`}} />
    {Array.from({length: 6}).map((_, r) => (
      <rect key={r} x={x + 14} y={880 - h + 30 + r * (h / 7)} width={w * 0.3} height={14} fill={M.warm2} opacity={rnd(r, i) > 0.4 ? 0.6 : 0.15} />
    ))}
  </g>
);

export const S2: React.FC<SP> = ({t}) => {
  const cam = camT(540 + Math.sin(t * 0.7) * 10, lerp(1080, 1040, seg(t, 0, 5)), lerp(1.0, 1.1, ease(seg(t, 0, 5))), lerp(2.5, -1.5, ease(seg(t, 0, 5))));
  const bob = Math.sin(t * 16) * 2;
  return (
    <AbsoluteFill style={{background: M.n0}}>
      <World cam={cam}>
        <BG fill="url(#mi-sky)" />
        <Stars t={t} n={40} y0={200} h={400} />
        <Moon x={830} y={470} r={44} />
        <g transform={`translate(${-t * 40} 0)`}>
          <Skyline t={t} x0={-400} x1={1800} y={880} seed={11} scale={0.7} tone="#1F0F4D" />
        </g>
        <g transform={`translate(${-t * 190} 0)`}>
          {Array.from({length: 11}).map((_, i) => (
            <DecoBuilding key={i} x={-300 + i * 300} w={210 + rnd(i, 2) * 50} h={300 + rnd(i, 3) * 200} c1={i % 2 ? M.pink : M.cyan} c2={i % 3 ? M.lilac : M.pink2} t={t} i={i} />
          ))}
        </g>
        <g transform={`translate(${-t * 480} 0)`}>
          {Array.from({length: 12}).map((_, i) => (
            <Palm key={i} x={-200 + i * 380} y={890} s={0.8} t={t} c="#120632" />
          ))}
        </g>
        {/* calle mojada */}
        <rect x={-300} y={880} width={1700} height={260} fill="#160B3A" />
        <rect x={-300} y={880} width={1700} height={8} fill={M.pink} opacity={0.5} />
        {Array.from({length: 16}).map((_, i) => (
          <rect key={i} x={-300 + i * 160 - ((t * 950) % 160)} y={1010} width={80} height={8} rx={4} fill="#F2E9FF" opacity={0.55} />
        ))}
        {/* auto que viene en sentido contrario */}
        <Car x={1700 - ((t * 1300) % 3200)} y={960} s={0.6} t={t} c={M.cyan} flip />
        {/* el auto de él */}
        <Car x={520} y={1080 + bob} s={1.0} t={t} c="#C42583" driver />
        {/* reflejos en el asfalto */}
        <rect x={-300} y={1140} width={1700} height={900} fill="#0B0524" />
        {Array.from({length: 14}).map((_, i) => (
          <rect key={i} x={-300 + i * 140 - ((t * 190) % 140)} y={1150} width={22} height={260 + rnd(i, 4) * 200} rx={11} fill={i % 2 ? M.pink : M.cyan} opacity={0.14} />
        ))}
        {/* estelas de luz */}
        {Array.from({length: 8}).map((_, i) => {
          const p = (t * 1.3 + rnd(i, 6)) % 1;
          return <rect key={i} x={lerp(1300, -600, p)} y={940 + rnd(i, 7) * 180} width={360} height={4} rx={2} fill={i % 2 ? M.warm2 : M.pink2} opacity={Math.sin(p * Math.PI) * 0.7} />;
        })}
        {/* postes en primer plano */}
        <g transform={`translate(${-t * 1300} 0)`}>
          {Array.from({length: 10}).map((_, i) => (
            <g key={i} transform={`translate(${400 + i * 900} 0)`}>
              <rect x={-14} y={600} width={28} height={1400} fill="#05021A" />
              <circle cx={0} cy={600} r={160} fill="url(#mi-glowW)" opacity={0.5} />
              <rect x={-40} y={590} width={80} height={20} rx={10} fill={M.warm2} />
            </g>
          ))}
        </g>
      </World>
    </AbsoluteFill>
  );
};

// 3 — La fiesta en vivo: todos miran el teléfono, él mira hacia el mar.
export const S3: React.FC<SP> = ({t}) => {
  const pan = ease(seg(t, 1.2, 4.4));
  const cam = camT(lerp(470, 1120, pan), lerp(800, 830, pan), lerp(1.18, 1.02, pan));
  const phoneCam = camT(lerp(470, 1450, pan), 800, lerp(1.18, 1.05, pan), lerp(-2, 3, pan));
  const blurPhone = lerp(0, 7, pan);
  const blurBack = lerp(5, 0, pan);
  return (
    <AbsoluteFill style={{background: M.n0}}>
      <World cam={cam} w={1700}>
        <BG fill="url(#mi-sky)" />
        <g style={{filter: `blur(${blurBack * 0.6}px)`}}>
          <Skyline t={t} x0={-400} x1={1200} y={900} seed={21} scale={0.8} tone="#1C0D47" />
          <Sea t={t} x0={1200} x1={2200} y={880} h={400} moonX={1650} lights={[{x: 1350, c: M.pink}]} />
          <Moon x={1650} y={480} r={40} />
          {/* luces colgantes */}
          {[0, 1].map((k) => {
            const pts = Array.from({length: 16}).map((_, i) => {
              const x = -300 + i * 100;
              const y = 520 + k * 90 + Math.sin((i / 15) * Math.PI) * 90;
              return [x, y];
            });
            return (
              <g key={k}>
                <path d={`M${pts.map((p) => p.join(' ')).join(' L')}`} stroke="#3B2A70" strokeWidth={3} fill="none" />
                {pts.map(([x, y], i) => (
                  <circle key={i} cx={x} cy={y + 8} r={9} fill={[M.warm2, M.pink2, M.cyan][(i + k) % 3]} opacity={0.6 + 0.4 * Math.sin(t * 5 + i)} />
                ))}
              </g>
            );
          })}
          {/* láseres */}
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${200 + i * 300} 1100 L${200 + i * 300 + Math.sin(t * 1.6 + i * 2) * 600} 200`} stroke={[M.pink, M.cyan, M.purple][i]} strokeWidth={6} opacity={0.5} style={{filter: `drop-shadow(0 0 10px ${[M.pink, M.cyan, M.purple][i]})`}} />
          ))}
          <rect x={-400} y={1100} width={1600} height={900} fill="#1A0B40" />
          <Crowd t={t} x0={-300} x1={1050} y={1110} s={1.0} c="#2C145E" seed={3} />
          <Crowd t={t + 0.3} x0={-260} x1={1000} y={1180} s={1.15} c="#1B0B42" seed={8} />
        </g>
        {/* barandal y él, mirando hacia el mar */}
        <rect x={1120} y={1000} width={900} height={10} fill="#8C7CC8" opacity={0.6} />
        <rect x={1120} y={1000} width={1000} height={900} fill="#120733" opacity={0.85} />
        {Array.from({length: 10}).map((_, i) => (
          <rect key={i} x={1130 + i * 60} y={1000} width={6} height={150} fill="#8C7CC8" opacity={0.4} />
        ))}
        <Figure x={1290} y={1150} s={1.0} t={t} head={1} armL={-10} armR={-30} />
        <circle cx={1290} cy={780} r={260} fill="url(#mi-glowP)" opacity={0.12} />
      </World>
      {/* teléfono transmitiendo en vivo (primer plano) */}
      <World cam={phoneCam} w={1700} style={{filter: `blur(${blurPhone}px)`}}>
        <g transform="translate(470 760) rotate(-6)">
          <path d="M-120 330 Q-160 420 -140 900 L120 900 Q150 520 110 330 Z" fill={M.skin2} />
          <rect x={-180} y={600} width={300} height={600} rx={80} fill="#24164E" />
          <Phone x={0} y={0} w={340} h={660} id="mi-live" glow={0.8}>
            <rect x={-200} y={-360} width={400} height={720} fill="url(#mi-sky)" />
            <Crowd t={t} x0={-200} x1={200} y={300} s={0.55} c="#3A1A78" seed={5} />
            <circle cx={60} cy={-60} r={140} fill="url(#mi-glowP)" opacity={0.5} />
            <LiveBadge x={-120} y={-270} t={t} s={0.9} />
            <rect x={-90} y={-282} width={70} height={24} rx={12} fill="#000" opacity={0.35} />
            <rect x={90} y={-282} width={60} height={24} rx={12} fill="#000" opacity={0.35} />
            {Array.from({length: 5}).map((_, i) => {
              const y = 260 - ((t * 70 + i * 60) % 300);
              return (
                <g key={i} opacity={clamp((y + 40) / 120) * clamp((300 - y) / 60)}>
                  <circle cx={-130} cy={y} r={14} fill={[M.pink2, M.cyan, M.warm2][i % 3]} />
                  <rect x={-108} y={y - 9} width={80 + rnd(i, 3) * 80} height={18} rx={9} fill="#FFFFFF" opacity={0.35} />
                </g>
              );
            })}
            <Hearts t={t} x={120} y={300} n={12} h={460} s={0.8} />
          </Phone>
          <Hearts t={t} x={160} y={-260} n={8} h={380} s={1.1} seed={9} />
          <path d="M-190 120 Q-210 60 -180 20 Q-150 40 -160 140 Z" fill={M.skin} />
          <path d="M175 60 Q210 70 205 120 Q190 150 168 140 Z" fill={M.skin} />
        </g>
      </World>
    </AbsoluteFill>
  );
};

// 4 — "Ya la olvidé": sonríe con todos, pero su sombra en la pared dice otra cosa.
export const S4: React.FC<SP> = ({t, d}) => {
  const k = ease(seg(t, 0.4, d));
  const cam = camT(lerp(560, 400, k), lerp(900, 700, k), lerp(1.0, 1.3, k));
  return (
    <AbsoluteFill style={{background: M.n1}}>
      <World cam={cam}>
        <BG fill="#1C0E46" />
        <circle cx={980} cy={1200} r={900} fill="url(#mi-glowW)" opacity={0.25} />
        {/* sombra en la pared: cabizbajo y solo */}
        <g transform="translate(330 1110) rotate(-4) translate(-330 -1110)" opacity={0.85}>
          <Figure x={330} y={1160} s={1.75} t={t * 0.5} tone="#0B0424" sway={-9} armL={2} armR={-2} />
        </g>
        <rect x={-400} y={1150} width={1900} height={900} fill="#120733" />
        {/* amigos alrededor */}
        {[{x: 200, s: 0.95}, {x: 860, s: 1.0}, {x: 990, s: 0.9}].map((g, i) => (
          <Figure key={i} x={g.x} y={1180 + i * 6} s={g.s} look="guest" t={t + i} flip={g.x > 540} armR={-20 - Math.abs(Math.sin(t * 5 + i)) * 30} sway={Math.sin(t * 4 + i) * 3} dim={0.25} />
        ))}
        {/* él, con los brazos abiertos */}
        <Figure x={560} y={1200} s={1.05} t={t} armL={45 + Math.sin(t * 3) * 6} armR={-45 - Math.sin(t * 3) * 6} sway={Math.sin(t * 2.5) * 2} />
        <Bokeh t={t} n={14} y0={300} h={600} o={0.7} />
      </World>
    </AbsoluteFill>
  );
};

// 5 — El reloj: las agujas giran y se detienen en la hora en que se acuerda de ella.
export const S5: React.FC<SP> = ({t}) => {
  const q = easeOut(seg(t, 0, 2.2));
  const mm = 204 - 1800 * (1 - q);
  const hh = 347 - 150 * (1 - q);
  const glow = ease(seg(t, 2.0, 3.2));
  const z = ease(seg(t, 0, 3.0));
  const cam = camT(540, lerp(900, 700, z), lerp(0.9, 1.3, z), lerp(-2, 0, z));
  return (
    <AbsoluteFill style={{background: M.n0}}>
      <World cam={cam}>
        <BG fill="url(#mi-room)" />
        <circle cx={540} cy={640} r={600} fill="url(#mi-glowP)" opacity={0.18 + glow * 0.2} />
        <circle cx={540} cy={640} r={520} fill="url(#mi-glowW)" opacity={glow * 0.55} />
        <Watch x={540} y={640} s={2.3} hh={hh} mm={mm} strap={false} shine={0} />
        {/* el recuerdo de ella aparece en el vidrio del reloj */}
        <clipPath id="mi-clockface">
          <circle cx={540} cy={640} r={215} />
        </clipPath>
        <g clipPath="url(#mi-clockface)" opacity={glow * 0.75}>
          <Figure x={540} y={900} s={0.75} look="her" t={t} tone="#FFD79A" hairWind={0.6} />
        </g>
        {/* él, pequeño, sentado mirando el reloj */}
        <path d="M250 1260 L250 1150 Q250 1110 300 1110 L780 1110 Q830 1110 830 1150 L830 1260 Z" fill="#3A1A78" />
        <Figure x={500} y={1180} s={0.62} t={t} sit back />
        <rect x={-400} y={1260} width={1900} height={900} fill="#0D0628" />
      </World>
    </AbsoluteFill>
  );
};

// Fondo de ventana con la ciudad desenfocada (para escenas del teléfono).
const NightWindow: React.FC<{t: number; warm?: number}> = ({t, warm = 0}) => (
  <g>
    <BG fill="url(#mi-sky)" />
    <g style={{filter: 'blur(6px)'}}>
      <Skyline t={t} x0={-300} x1={1400} y={1000} seed={14} scale={1.0} tone="#1A0C45" />
      <Sea t={t} x0={-300} x1={1400} y={1000} h={900} moonX={820} />
    </g>
    <Bokeh t={t} n={20} y0={300} h={900} r={70} />
    {warm > 0 && <rect x={-400} y={-400} width={1900} height={2800} fill="#FFB46E" opacity={warm} />}
  </g>
);

// 6 — El chat: escribe, borra; su último mensaje sigue visto desde hace mucho.
export const S6: React.FC<SP> = ({t, at}) => {
  const k = ease(seg(t, 0, 4.6));
  const cam = camT(540, lerp(800, 770, k), lerp(1.0, 1.1, k), lerp(1.5, -1, k));
  const tw = at('escribía', 0.9);
  const tb = at('borraba', 1.8);
  const typed = clamp((t - tw + 0.1) / 0.9) * (1 - clamp((t - tb) / 0.6));
  const cursor = Math.floor(t * 2.4) % 2 === 0 ? 1 : 0;
  const seenFocus = ease(seg(t, at('último', 2.6) - 0.2, at('último', 2.6) + 0.5));
  return (
    <AbsoluteFill style={{background: M.n0}}>
      <World cam={cam}>
        <NightWindow t={t} />
        {/* reflejo del teléfono y de él en el ventanal */}
        <rect x={660} y={380} width={300} height={520} rx={40} fill={M.lilac} opacity={0.12} style={{filter: 'blur(14px)'}} />
        <g opacity={0.12}>
          <Figure x={810} y={1300} s={1.2} t={t} tone="#C9A2FF" armR={40} />
        </g>
        {/* mano y teléfono */}
        <path d="M330 1180 Q300 1300 320 1900 L760 1900 Q780 1300 720 1180 Z" fill={M.coat} />
        <ellipse cx={530} cy={1150} rx={220} ry={130} fill={M.skin} />
        <Phone x={540} y={760} w={470} h={820} id="mi-chat" glow={0.9}>
          {/* cabecera */}
          <rect x={-240} y={-410} width={480} height={120} fill="#1E1248" />
          <circle cx={-140} cy={-330} r={30} fill="url(#mi-memory)" />
          <rect x={-95} y={-345} width={150} height={14} rx={7} fill="#B7A8E6" />
          <rect x={-95} y={-322} width={90} height={10} rx={5} fill="#6E5FA8" />
          {/* mensajes viejos (polvorientos) */}
          <g opacity={0.45}>
            <Bubble x={-200} y={-250} w={230} />
            <Bubble x={200} y={-160} w={250} mine />
            <Bubble x={-200} y={-80} w={180} lines={1} />
          </g>
          {/* su último mensaje, visto hace mucho */}
          <g opacity={0.6 + 0.4 * seenFocus}>
            <Bubble x={200} y={10} w={280} mine lines={3} />
            <g transform="translate(170 110)" stroke="#7FE6FF" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d="M-26 0 l 9 9 l 16 -18" />
              <path d="M-10 0 l 9 9 l 16 -18" />
            </g>
            <circle cx={200} cy={80} r={120} fill="url(#mi-glowC)" opacity={seenFocus * 0.18} />
          </g>
          {/* indicador de "nadie responde": espacio vacío */}
          <rect x={-150} y={190} width={300} height={4} rx={2} fill="#3B2A70" />
          {/* caja de escritura */}
          <rect x={-215} y={300} width={350} height={64} rx={32} fill="#2A1C5E" />
          <rect x={-190} y={325} width={260 * typed} height={14} rx={7} fill="#E9DEFF" />
          <rect x={-188 + 260 * typed} y={316} width={4} height={32} fill="#FFFFFF" opacity={cursor} />
          <circle cx={180} cy={332} r={30} fill={typed > 0.05 ? M.violet : '#3A2A72'} />
          <path d="M168 332 L194 332 M184 320 L196 332 L184 344" stroke="#FFFFFF" strokeWidth={5} fill="none" strokeLinecap="round" />
        </Phone>
        <path d="M720 900 Q800 880 800 980 Q790 1100 700 1130 Z" fill={M.skin} />
        <ellipse cx={lerp(690, 640, typed)} cy={lerp(1060, 1100, typed)} rx={34} ry={46} fill={M.skin} />
      </World>
    </AbsoluteFill>
  );
};

// Recuerdo: los dos, sencillos y felices (tonos cálidos).
const Memory: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={-400} y={-400} width={1900} height={2800} fill="url(#mi-memory)" />
    <circle cx={540} cy={820} r={170} fill="#FFF1D0" />
    <circle cx={540} cy={820} r={420} fill="#FFF1D0" opacity={0.25} />
    <rect x={-400} y={880} width={1900} height={260} fill="#E58A6E" />
    {Array.from({length: 10}).map((_, i) => (
      <rect key={i} x={360 + Math.sin(t * 2 + i) * 20 - i * 8} y={900 + i * 22} width={360 + i * 16} height={6} rx={3} fill="#FFF1D0" opacity={0.6 - i * 0.05} />
    ))}
    <rect x={-400} y={1140} width={1900} height={900} fill="#B8615C" />
    {/* muro bajo donde se sientan */}
    <rect x={-100} y={1080} width={1300} height={80} fill="#8E4A55" />
    {/* bicicleta vieja */}
    <g transform="translate(870 1160)" stroke="#5A2E3E" strokeWidth={8} fill="none">
      <circle cx={-70} cy={-50} r={50} />
      <circle cx={80} cy={-50} r={50} />
      <path d="M-70 -50 L0 -50 L40 -120 L-30 -120 Z M40 -120 L80 -50 M40 -120 L50 -150" />
    </g>
    {/* los dos sentados, ella recostada en su hombro, compartiendo audífonos */}
    <Figure x={430} y={1160} s={0.95} t={t} sit outfit={{top: '#F3E4D2', topD: '#DCC6AE', pants: '#5A4A7A', plain: true}} armR={-10} />
    <g transform={`rotate(${-6 + Math.sin(t * 1.5) * 1.5} 560 1100)`}>
      <Figure x={570} y={1160} s={0.9} look="her" t={t} sit flip outfit={{top: '#FF9F7A', topD: '#E98060'}} />
    </g>
    <path d={`M455 ${760} Q500 ${900} 520 ${880} Q540 ${860} 548 ${790}`} stroke="#FFFFFF" strokeWidth={3} fill="none" opacity={0.85} />
    {Array.from({length: 12}).map((_, i) => (
      <circle key={i} cx={rnd(i, 3) * 1080} cy={300 + rnd(i, 4) * 800 - ((t * 20) % 60)} r={3 + rnd(i, 5) * 4} fill="#FFF7E0" opacity={0.5} />
    ))}
  </g>
);

const Thumb: React.FC<{x: number; y: number; w: number; i: number; t: number}> = ({x, y, w, i, t}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect width={w} height={w} rx={10} fill={['#FFC48A', '#F59C84', '#FFD9A0', '#E98AA0'][i % 4]} />
    <circle cx={w * (0.3 + rnd(i, 2) * 0.4)} cy={w * 0.35} r={w * 0.14} fill="#FFF1D0" />
    <rect y={w * 0.62} width={w} height={w * 0.38} rx={10} fill={['#C9685E', '#B8615C', '#D9876A', '#9E5466'][i % 4]} />
    <g transform={`translate(${w * 0.36} ${w * 0.86}) scale(${w / 900})`}>
      <Figure x={0} y={0} s={1} t={t} tone="#5A2E3E" />
      <Figure x={180} y={0} s={0.95} t={t} look="her" tone="#7A3A4E" />
    </g>
  </g>
);

// 7 — La galería: fotos de cuando no tenían casi nada y eran más felices.
export const S7: React.FC<SP> = ({t}) => {
  const open = ease(seg(t, 1.3, 2.4));
  const scroll = easeOut(seg(t, 0, 1.3)) * 190;
  const cam = camT(540, 780, lerp(1.04, 1.0, open));
  // la foto central (en la pantalla) crece hasta llenar el cuadro
  const tx = lerp(540, 540, open);
  const ty = lerp(760, 960, open);
  const sc = lerp(0.135, 1.0, open);
  return (
    <AbsoluteFill style={{background: M.n0}}>
      <World cam={cam}>
        <NightWindow t={t} warm={0.06} />
        <path d="M330 1180 Q300 1300 320 1900 L760 1900 Q780 1300 720 1180 Z" fill={M.coat} />
        <ellipse cx={530} cy={1150} rx={220} ry={130} fill={M.skin} />
        <Phone x={540} y={760} w={470} h={820} id="mi-gal" glow={0.9} bg="#140B33">
          <g transform={`translate(0 ${-scroll})`}>
            {Array.from({length: 18}).map((_, i) => {
              const c = i % 3;
              const r = Math.floor(i / 3);
              return <Thumb key={i} x={-205 + c * 140} y={-330 + r * 140} w={130} i={i} t={t} />;
            })}
          </g>
        </Phone>
        <ellipse cx={lerp(700, 610, easeOut(seg(t, 0, 1.2)))} cy={lerp(1100, 980, easeOut(seg(t, 0, 1.2)))} rx={34} ry={46} fill={M.skin} />
      </World>
      {open > 0 && (
        <AbsoluteFill style={{transformOrigin: '540px 960px', transform: `translate(${tx - 540}px, ${ty - 960}px) scale(${sc})`, opacity: clamp(open * 6), borderRadius: lerp(60, 0, open), overflow: 'hidden', boxShadow: '0 0 80px rgba(255,190,120,0.6)'}}>
          <World cam={camT(540 + Math.sin(t * 0.6) * 10, lerp(960, 900, seg(t, 2.2, 4.4)), lerp(1.0, 1.08, seg(t, 2.2, 4.4)))}>
            <Memory t={t} />
          </World>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// 8 — El sueño: dormido en el penthouse, sueña que ella camina por la orilla.
export const S8: React.FC<SP> = ({t}) => {
  const up = ease(seg(t, 0.3, 3.4));
  const cam = camT(540 + Math.sin(t * 0.8) * 14, lerp(1060, 700, up), lerp(1.0, 1.15, up), Math.sin(t * 0.7) * 1.6);
  const cloud = easeOut(seg(t, 0.2, 1.4));
  return (
    <AbsoluteFill style={{background: M.n0}}>
      <World cam={cam}>
        <BG fill="url(#mi-room)" />
        {/* ventana con luna */}
        <rect x={700} y={880} width={300} height={260} fill="url(#mi-sky)" />
        <Moon x={880} y={950} r={26} />
        <rect x={845} y={880} width={10} height={260} fill="#0B0520" />
        {/* cama */}
        <rect x={60} y={1080} width={900} height={170} rx={30} fill="#3A1A78" />
        <rect x={60} y={1010} width={120} height={160} rx={30} fill="#5B2BA8" />
        <g transform="translate(420 1080) rotate(-90)">
          <Figure x={0} y={0} s={0.75} t={t * 0.4} back />
        </g>
        <path d="M250 1030 Q600 980 940 1040 L940 1180 L250 1180 Z" fill="#6E3BC4" />
        {/* burbujas del sueño */}
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={230 + i * 50} cy={950 - i * 70} r={(14 + i * 10) * clamp(cloud * 3 - i * 0.6)} fill="#FFE6F4" opacity={0.85} />
        ))}
        <g transform={`translate(540 560) scale(${cloud}) translate(-540 -560)`}>
          <clipPath id="mi-dream">
            <path d="M200 700 Q120 600 210 520 Q190 380 350 360 Q420 250 560 300 Q700 230 800 340 Q940 350 920 500 Q990 600 880 700 Q800 790 540 760 Q280 800 200 700 Z" />
          </clipPath>
          <path d="M200 700 Q120 600 210 520 Q190 380 350 360 Q420 250 560 300 Q700 230 800 340 Q940 350 920 500 Q990 600 880 700 Q800 790 540 760 Q280 800 200 700 Z" fill="#FFE6F4" transform="translate(540 540) scale(1.04) translate(-540 -540)" opacity={0.6} />
          <g clipPath="url(#mi-dream)">
            <rect x={100} y={200} width={900} height={700} fill="#E7A6E8" />
            <rect x={100} y={200} width={900} height={350} fill="#B98AF0" />
            <circle cx={720} cy={540} r={70} fill="#FFF0D8" />
            <rect x={100} y={560} width={900} height={120} fill="#8D7BE0" />
            {Array.from({length: 6}).map((_, i) => (
              <rect key={i} x={640 - i * 6 + Math.sin(t * 2 + i) * 10} y={570 + i * 16} width={160 + i * 12} height={5} rx={2} fill="#FFF0D8" opacity={0.7} />
            ))}
            <rect x={100} y={680} width={900} height={200} fill="#F2C7D9" />
            <path d={`M100 ${684 + Math.sin(t * 1.5) * 6} Q300 ${670} 500 ${684} T1000 ${684} L1000 700 L100 700 Z`} fill="#FFFFFF" opacity={0.7} />
            <Figure x={lerp(330, 520, seg(t, 0, 4))} y={740} s={0.42} look="her" t={t} walk={t * 0.9} hairWind={1} />
            {Array.from({length: 16}).map((_, i) => (
              <circle key={i} cx={150 + rnd(i, 2) * 800} cy={300 + ((rnd(i, 3) * 400 - t * 30) % 400 + 400) % 400} r={3 + rnd(i, 4) * 4} fill="#FFFFFF" opacity={0.6} />
            ))}
          </g>
        </g>
      </World>
    </AbsoluteFill>
  );
};

// 9 — El reloj de lujo pierde su brillo frente al recuerdo de su sonrisa.
export const S9: React.FC<SP> = ({t, at}) => {
  const tr = at('brillaba', 2.0);
  const k = ease(seg(t, tr - 1.2, tr + 0.6));
  const cam = camT(lerp(390, 700, k), 760, lerp(1.2, 1.2, k));
  const dull = ease(seg(t, tr - 0.6, tr + 0.8)) * 0.85;
  const glow = ease(seg(t, tr - 0.8, tr + 1.0));
  return (
    <AbsoluteFill style={{background: M.n0}}>
      <World cam={cam}>
        <BG fill="#120833" />
        <Bokeh t={t} n={22} y0={250} h={1100} r={70} />
        {/* muñeca con reloj */}
        <g style={{filter: `blur(${k * 5}px)`}}>
          <g transform="translate(330 720) rotate(-18)">
            <rect x={-80} y={-620} width={160} height={560} rx={60} fill={M.coat} transform="translate(0 760)" opacity={0} />
            <rect x={-95} y={140} width={190} height={800} rx={60} fill={M.coat} />
            <rect x={-90} y={110} width={180} height={70} rx={24} fill={M.shirt} />
            <rect x={-70} y={-200} width={140} height={330} rx={60} fill={M.skin} />
            <ellipse cx={0} cy={-230} rx={88} ry={110} fill={M.skin} />
            <Watch x={0} y={-20} s={0.62} hh={347} mm={204} shine={Math.max(0, Math.sin(t * 2.4)) * (1 - dull)} dull={dull} />
          </g>
        </g>
        {/* foto de ella riendo, que brilla cada vez más */}
        <g style={{filter: `blur(${(1 - k) * 4}px)`}}>
          <circle cx={760} cy={720} r={lerp(200, 620, glow)} fill="url(#mi-glowW)" opacity={0.35 + glow * 0.6} />
          <g transform={`translate(760 720) rotate(${lerp(9, 4, k)})`}>
            <rect x={-200} y={-250} width={400} height={480} rx={8} fill="#FFF7EC" />
            <rect x={-176} y={-226} width={352} height={360} fill="url(#mi-memory)" />
            <circle cx={60} cy={-140} r={50} fill="#FFF1D0" />
            <g transform="translate(0 0)">
              <Figure x={-10} y={250} s={0.62} look="her" t={t} sway={-10} armL={150} armR={-160} hairWind={0.8} />
            </g>
            <rect x={-200} y={134} width={400} height={96} fill="#FFF7EC" />
          </g>
        </g>
        <rect x={-400} y={-400} width={1900} height={2800} fill="#FFB46E" opacity={glow * 0.14} />
      </World>
    </AbsoluteFill>
  );
};

// 10 — La puerta abierta: él la deja entreabierta, con la luz encendida, por si vuelve.
export const S10: React.FC<SP> = ({t, at}) => {
  const open = ease(seg(t, at('puerta', 0.8) - 0.4, at('puerta', 0.8) + 1.4)) * 0.42;
  const z = ease(seg(t, 0, 5));
  const cam = camT(lerp(560, 560, z), lerp(860, 780, z), lerp(1.0, 1.18, z));
  const xr = 700 - 300 * open * 1.5;
  return (
    <AbsoluteFill style={{background: M.n0}}>
      <World cam={cam}>
        <BG fill="url(#mi-room)" />
        {/* marco y luz del pasillo */}
        <rect x={380} y={400} width={340} height={680} fill="#2A1660" />
        <rect x={400} y={420} width={300} height={640} fill="url(#mi-memory)" />
        <circle cx={600} cy={700} r={300} fill="url(#mi-glowW)" opacity={0.3 + open * 1.2} />
        {/* hoja de la puerta que se abre hacia dentro */}
        <path d={`M400 420 L${xr} ${420 - 70 * open} L${xr} ${1060 + 70 * open} L400 1060 Z`} fill="#3A1F7A" />
        <path d={`M420 450 L${xr - 20} ${450 - 66 * open} L${xr - 20} ${700 - 20 * open} L420 700 Z`} fill="#4A2B92" opacity={0.6} />
        <circle cx={xr - 30} cy={760} r={10} fill={M.gold} />
        {/* luz derramada en el piso */}
        <rect x={-400} y={1060} width={1900} height={1000} fill="url(#mi-floor)" />
        <path d={`M${xr} 1060 L700 1060 L${1000 + open * 400} 1920 L${xr - 120} 1920 Z`} fill="#FFC98A" opacity={open * 1.0} />
        {/* consola con el teléfono esperando */}
        <rect x={60} y={900} width={260} height={24} rx={8} fill="#5B2BA8" />
        <rect x={80} y={924} width={14} height={140} fill="#3A1F7A" />
        <rect x={286} y={924} width={14} height={140} fill="#3A1F7A" />
        <g transform="translate(190 892) skewX(-30)">
          <rect x={-40} y={-14} width={80} height={14} rx={4} fill="#07041A" />
          <rect x={-36} y={-12} width={72} height={10} rx={3} fill={M.lilac} opacity={0.5 + 0.5 * Math.abs(Math.sin(t * 2))} />
        </g>
        <circle cx={190} cy={870} r={80} fill="url(#mi-glowC)" opacity={0.2 + 0.2 * Math.abs(Math.sin(t * 2))} />
        {/* él, junto a la puerta */}
        <Figure x={lerp(660, 840, ease(seg(t, 0.2, 2.6)))} y={1130} s={1.0} t={t} flip head={-1} walk={t < 2.6 ? t * 0.9 : undefined} armR={lerp(60, -4, ease(seg(t, 0.2, 2.0)))} />
      </World>
    </AbsoluteFill>
  );
};

// 11 — Vuelve solo al penthouse; amanece sobre el mar y sigue esperando.
export const S11: React.FC<SP> = ({t, d}) => {
  const back = ease(seg(t, 0, d + 0.4));
  const cam = camT(lerp(2440, 2420, back), lerp(760, 860, back), lerp(1.45, 0.95, back), lerp(1.5, 0, back));
  const dawn = ease(seg(t, 1.2, d + 1));
  const wx = lerp(2140, 2470, easeOut(seg(t, 0, 2.2)));
  const walking = t < 2.2;
  return (
    <AbsoluteFill style={{background: M.n0}}>
      <World cam={cam} w={3200}>
        <Penthouse t={t} dawn={dawn} />
        <g transform={`translate(0 ${FLOOR * 2}) scale(1 -1)`} opacity={0.18}>
          <Figure x={wx} y={FLOOR} s={1.05} back={!walking} t={t} walk={walking ? t * 0.85 : undefined} flip />
        </g>
        <Figure x={wx} y={FLOOR} s={1.05} back={!walking} t={t} walk={walking ? t * 0.85 : undefined} flip head={walking ? -1 : 0} />
      </World>
    </AbsoluteFill>
  );
};

// 12 — Cierre: el edificio al amanecer, él en lo alto, la ventana todavía encendida.
export const S12: React.FC<SP> = ({t}) => {
  const k = ease(seg(t, 0, 6));
  const cam = camT(540, lerp(980, 930, k), lerp(1.0, 1.06, k));
  return (
    <AbsoluteFill style={{background: M.n0}}>
      <World cam={cam}>
        <BG fill="url(#mi-dawn)" />
        <circle cx={420} cy={1000} r={520} fill="url(#mi-glowW)" opacity={0.8} />
        <circle cx={420} cy={lerp(1010, 980, k)} r={90} fill="#FFE7B0" />
        <rect x={-400} y={1040} width={1900} height={420} fill="#7D5BB8" />
        <rect x={-400} y={1040} width={1900} height={420} fill="url(#mi-sea)" opacity={0.55} />
        {Array.from({length: 14}).map((_, i) => (
          <rect key={i} x={420 - (40 + i * 16) / 2 + Math.sin(t * 2 + i) * 10} y={1050 + i * 26} width={40 + i * 16} height={6} rx={3} fill="#FFE1A8" opacity={0.8 - i * 0.045} />
        ))}
        {/* gaviotas */}
        {[0, 1, 2].map((i) => {
          const x = ((t * 60 + i * 260) % 1300) - 100;
          const y = 560 + i * 70 + Math.sin(t * 2 + i) * 10;
          const f = Math.sin(t * 7 + i) * 12;
          return <path key={i} d={`M${x - 24} ${y - f} Q${x - 10} ${y - 10} ${x} ${y} Q${x + 10} ${y - 10} ${x + 24} ${y - f}`} stroke="#3A1F5E" strokeWidth={4} fill="none" />;
        })}
        {/* torre con el penthouse encendido */}
        <rect x={700} y={380} width={460} height={1200} fill="#2A1660" />
        <rect x={700} y={380} width={20} height={1200} fill="#FFB98A" opacity={0.35} />
        {Array.from({length: 14}).map((_, r) =>
          Array.from({length: 4}).map((__, c) => (
            <rect key={`${r}-${c}`} x={740 + c * 100} y={520 + r * 70} width={70} height={40} fill={rnd(r, c) > 0.8 ? '#FFD79A' : '#3E2680'} opacity={rnd(r, c) > 0.8 ? 0.5 : 0.8} />
          )),
        )}
        <rect x={720} y={400} width={420} height={96} fill="#FFD79A" opacity={0.85} />
        <Figure x={850} y={492} s={0.17} back t={t} tone="#2A1660" />
        <rect x={700} y={360} width={460} height={20} fill="#1A0C45" />
        {/* playa en sombra (abajo a la izquierda queda oscura para la flecha) */}
        <path d="M-400 1440 Q300 1380 1500 1460 L1500 2400 L-400 2400 Z" fill="#2A1550" />
        <path d="M-400 1520 Q300 1470 1500 1540 L1500 2400 L-400 2400 Z" fill="#1A0B38" />
        <Palm x={120} y={1520} s={1.25} t={t} c="#140630" lean={6} />
        <Palm x={560} y={1540} s={0.9} t={t + 1} c="#140630" lean={-4} />
      </World>
    </AbsoluteFill>
  );
};

export const SCENES: React.FC<SP>[] = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12];

// Útil para la hoja de contacto
export {Heart};
