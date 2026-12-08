import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {Character} from '../Character';
import {Cam, EIO, cl, keys, sway, tw} from '../lib';
import {Cobbles, Facade, Farol, Pot, WL} from '../Props';
import {GROUND, StreetBack} from './Hook';

// Reúne el valor: camina de noche hacia ella, con la carta en la mano.
const S = 0.5;
export const heroX = (t: number, t0: number, x0: number, speed: number) => x0 + (t - t0) * speed;

export const Walk: React.FC<{t: number}> = ({t}) => {
  const t0 = cl('valor', 0) - 0.05;
  const tPero = cl('valor', 1);
  const tEnd = cl('puerta', 0);
  // acelera el paso cuando decide
  const speed = (tt: number) => (tt < tPero ? 210 : 290);
  const dist = (tt: number) => (tt < tPero ? (tt - t0) * 210 : (tPero - t0) * 210 + (tt - tPero) * 290);
  const hx = 300 + dist(t);
  const phase = dist(t) / 230 / S * 0.5;
  void speed;
  const cam: Cam = {
    x: hx - 540 + keys(t, [
      [t0, -40],
      [tPero, 40],
      [tEnd, 70],
    ]),
    y: keys(t, [
      [t0, 120],
      [tPero, 110],
      [tPero + 0.9, 50],
      [tEnd, 40],
    ]),
    z: keys(t, [
      [t0 - 0.2, 1.5],
      [tPero, 1.75],
      [tPero + 0.9, 2.45],
      [tEnd, 2.55],
    ]),
    r: sway(t * 0.5, 4) * 0.5,
  };
  const decided = tw(t, tPero - 0.1, tPero + 0.6, 0, 1, EIO);
  return (
    <AbsoluteFill style={{background: '#0B1429'}}>
      <StreetBack t={t} cam={{...cam, x: cam.x - 1200}} id="wk" wind={1.2} />
      <WL cam={cam} d={1}>
        <defs>
          <linearGradient id="wk-refl" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#FFC56B" stopOpacity={0.55} />
            <stop offset="1" stopColor="#FFC56B" stopOpacity={0} />
          </linearGradient>
        </defs>
        {[
          ['#5E3A52', '#3E2438', 560],
          ['#2F4A6E', '#1E3050', 520],
          ['#6E5A3A', '#4A3C26', 600],
          ['#305245', '#1F3A30', 540],
          ['#7B4538', '#4E2A22', 560],
          ['#2F4A6E', '#1E3050', 600],
        ].map(([col, trim, w], i) => {
          const x = -300 + [0, 560, 1080, 1680, 2220, 2780][i];
          return (
            <Facade
              key={i}
              x={x}
              ground={GROUND}
              w={w as number}
              h={760 + (i % 3) * 60}
              color={col as string}
              trim={trim as string}
              t={t}
              seed={`wk${i}`}
              windows={2}
              lit={[random(`wl${i}`) > 0.4 ? 0.8 : 0, random(`wm${i}`) > 0.5 ? 0.7 : 0]}
              balcony={i % 2 === 0}
            />
          );
        })}
        {[260, 820, 1380, 1940, 2500, 3060].map((fx, i) => (
          <Farol key={i} x={fx} y={GROUND - 540 + (i % 2) * 20} t={t} id={`wkf${i}`} />
        ))}
        <rect x={-800} y={GROUND} width={4600} height={40} fill="#3A3F55" />
        <Cobbles x0={-800} w={4600} y0={GROUND + 40} h={720} seed="wkc" />
        {[260, 820, 1380, 1940, 2500, 3060].map((rx, i) => (
          <rect key={i} x={rx - 40 + Math.sin(t * 2 + i) * 4} y={GROUND + 44} width={80} height={420} fill="url(#wk-refl)" opacity={0.6} style={{filter: 'blur(8px)'}} />
        ))}
        {/* su reflejo en la calle mojada */}
        <g transform={`translate(0 ${GROUND * 2 + 40}) scale(1 -1)`} opacity={0.18} style={{filter: 'blur(3px)'}}>
          <Character who="el" id="el-wk-refl" t={t} x={hx} y={GROUND} s={S} facing={1} pose={{walk: phase}} />
        </g>
        <Character
          who="el"
          id="el-wk"
          t={t}
          x={hx}
          y={GROUND}
          s={S}
          facing={1}
          wind={1.6}
          rim="rgba(255,190,110,0.7)"
          pose={{
            walk: phase,
            lookX: 0.4 + decided * 0.5,
            lookY: 0.9 - decided * 1.1,
            worry: 0.8 - decided * 0.55,
            smile: -0.35 + decided * 0.35,
            headTilt: 8 - decided * 10,
            lean: 2 + decided * 3,
            hold: 'letter',
            holdHand: 'R',
          }}
        />
        {/* hojas y polvo en el viento */}
        {Array.from({length: 12}).map((_, i) => {
          const x = hx - 700 + ((random(`wlf${i}`) * 1600 + t * 500) % 1600);
          const y = GROUND - 30 - random(`wly${i}`) * 420 + Math.sin(t * 3 + i) * 30;
          return <ellipse key={i} cx={x} cy={y} rx={7} ry={3} fill={i % 2 ? '#B9783C' : '#7E8F3E'} transform={`rotate(${t * 380 + i * 40} ${x} ${y})`} />;
        })}
      </WL>
      {/* primer plano: postes y macetas que pasan rápido */}
      <WL cam={cam} d={1.5} blur={16}>
        {Array.from({length: 8}).map((_, i) => (
          <g key={i}>
            <rect x={-200 + i * 700} y={0} width={60} height={2400} fill="#090C16" />
            <Pot x={140 + i * 700} y={GROUND + 640} s={2.4} t={t} seed={`wkp${i}`} flower={i % 2 === 0} />
          </g>
        ))}
      </WL>
      <AbsoluteFill
        style={{background: 'linear-gradient(180deg, rgba(20,35,80,0.35) 0%, rgba(20,35,80,0) 45%, rgba(0,0,0,0) 70%, rgba(10,8,20,0.5) 100%)'}}
      />
    </AbsoluteFill>
  );
};
