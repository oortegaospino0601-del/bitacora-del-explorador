import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {Character} from '../Character';
import {Cam, EIO, EOUT, cl, keys, sway, tw} from '../lib';
import {Cobbles, Facade, Farol, RadialDefs, WL} from '../Props';
import {DOOR_W, DOOR_X, GROUND, HerHouse, StreetBack} from './Hook';

// Toca la puerta. Adentro se enciende una luz. La puerta queda entreabierta. Final abierto.
const S = 0.5;

export const DoorEnd: React.FC<{t: number}> = ({t}) => {
  const t0 = cl('puerta', 0);
  const tToco = cl('puerta', 1);
  const tLuz = cl('puerta', 2);
  const tCta = cl('cta', 0);
  const arrive = tw(t, t0 - 0.2, t0 + 1.15, 0, 1, EOUT);
  const hx = 1540 + arrive * 290 - tw(t, tLuz + 0.25, tLuz + 0.9, 0, 26, EIO);
  const walking = t < t0 + 1.1;
  const phase = (hx - 1540) / 230;
  // golpes en la puerta
  const k1 = Math.max(0, 1 - Math.abs(t - (tToco + 0.12)) * 8);
  const k2 = Math.max(0, 1 - Math.abs(t - (tToco + 0.42)) * 8);
  const raise = keys(t, [
    [tToco - 0.45, 0],
    [tToco - 0.1, 1],
    [tToco + 0.75, 1],
    [tToco + 1.1, 0],
  ]);
  const knock = Math.max(k1, k2);
  const light = tw(t, tLuz, tLuz + 0.35, 0, 1, EOUT) * (t < tLuz + 0.12 ? 0.6 + 0.4 * Math.sin(t * 60) : 1);
  const open = tw(t, tLuz + 0.85, tLuz + 1.9, 0, 0.42, EIO);
  const shake = (k1 + k2) * 4;
  const crane = tw(t, tCta - 0.9, tCta + 1.6, 0, 1, EIO);
  const cam: Cam = {
    x: keys(t, [
      [t0 - 0.2, 1230],
      [t0 + 1.2, 1370],
      [tLuz, 1390],
      [tCta - 0.9, 1420],
    ]) + Math.sin(t * 50) * shake - crane * 60 + crane * sway(t * 0.45, 3) * 22,
    y: keys(t, [
      [t0 - 0.2, 110],
      [tToco, 60],
      [tLuz + 1, 50],
      [tCta - 0.9, 40],
    ]) + Math.cos(t * 43) * shake - crane * 330,
    z: keys(t, [
      [t0 - 0.2, 1.7],
      [tToco, 2.15],
      [tLuz, 2.1],
      [tLuz + 1.8, 2.3],
      [tCta - 0.9, 2.36],
    ]) - crane * 1.06 + tw(t, tCta + 1.6, tCta + 9, 0, 0.16, EIO),
    r: sway(t * 0.4, 8) * 0.4,
  };
  const gap = DOOR_W * (1 - Math.cos((open * 78 * Math.PI) / 180));
  return (
    <AbsoluteFill style={{background: '#0B1429'}}>
      <StreetBack t={t} cam={cam} id="de" wind={0.7} />
      <WL cam={cam} d={1}>
        <defs>
          <RadialDefs id="de-warm" color="#FFC56B" />
          <linearGradient id="de-wedge" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#FFD58C" stopOpacity={0.75} />
            <stop offset="1" stopColor="#FFB55A" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="de-refl" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#FFC56B" stopOpacity={0.55} />
            <stop offset="1" stopColor="#FFC56B" stopOpacity={0} />
          </linearGradient>
        </defs>
        <Facade x={1160} ground={GROUND} w={540} h={780} color="#5E3A52" trim="#3E2438" t={t} seed="de4" windows={2} lit={[0, 0.5]} />
        <Facade x={2420} ground={GROUND} w={560} h={820} color="#2F4A6E" trim="#1E3050" t={t} seed="de5" windows={2} lit={[0.7, 0]} balcony />
        <Farol x={1160} y={GROUND - 540} t={t} id="def2" />
        <HerHouse t={t} id="deh" open={open} inner={light} windowLit={light} />
        {/* resplandor de la ventana encendida */}
        <circle cx={2270} cy={GROUND - 245} r={260} fill="url(#de-warm)" opacity={0.55 * light} style={{mixBlendMode: 'screen'}} />
        <rect x={-800} y={GROUND} width={4600} height={40} fill="#3A3F55" />
        <Cobbles x0={-800} w={4600} y0={GROUND + 40} h={720} seed="dec" />
        {[1160, 1875, 2270].map((rx, i) => (
          <rect key={i} x={rx - 40 + Math.sin(t * 2 + i) * 4} y={GROUND + 44} width={80} height={420} fill="url(#de-refl)" opacity={i === 2 ? 0.7 * light : 0.6} style={{filter: 'blur(8px)'}} />
        ))}
        {/* cuña de luz que sale por la puerta entreabierta */}
        {open > 0.01 && (
          <g style={{mixBlendMode: 'screen'}}>
            <path
              d={`M ${DOOR_X + DOOR_W - gap} ${GROUND} L ${DOOR_X + DOOR_W} ${GROUND} L ${DOOR_X + DOOR_W + 150 + gap * 4} ${GROUND + 520} L ${DOOR_X + DOOR_W - 120 - gap * 2} ${GROUND + 520} Z`}
              fill="url(#de-wedge)"
              opacity={tw(open, 0, 0.3, 0, 1)}
            />
            <path
              d={`M ${DOOR_X + DOOR_W - gap} ${GROUND - 360} L ${DOOR_X + DOOR_W} ${GROUND - 360} L ${hx + 60} ${GROUND - 300} L ${hx - 40} ${GROUND}`}
              fill="#FFD58C"
              opacity={0.12 * tw(open, 0, 0.3, 0, 1)}
            />
          </g>
        )}
        {/* luz bajo la puerta reflejada en la banqueta */}
        <ellipse cx={DOOR_X + DOOR_W / 2} cy={GROUND + 20} rx={160} ry={30} fill="url(#de-warm)" opacity={0.7 * light} style={{mixBlendMode: 'screen'}} />
        {/* reflejo de él */}
        <g transform={`translate(0 ${GROUND * 2 + 40}) scale(1 -1)`} opacity={0.18} style={{filter: 'blur(3px)'}}>
          <Character who="el" id="el-de-refl" t={t} x={hx} y={GROUND} s={S} facing={1} pose={walking ? {walk: phase} : {}} />
        </g>
        <Character
          who="el"
          id="el-de"
          t={t}
          x={hx}
          y={GROUND}
          s={S}
          facing={1}
          wind={0.8}
          rim={light > 0.2 ? 'rgba(255,200,120,0.95)' : 'rgba(255,190,110,0.6)'}
          pose={
            walking
              ? {walk: phase, lookX: 0.8, worry: 0.5, hold: 'letter', holdHand: 'L'}
              : {
                  lookX: keys(t, [
                    [t0 + 1.1, 0.8],
                    [tLuz + 0.2, 1],
                  ]),
                  lookY: keys(t, [
                    [t0 + 1.1, 0],
                    [tLuz, -0.2],
                    [tLuz + 1.2, -0.5],
                  ]),
                  worry: keys(t, [
                    [t0 + 1.1, 0.6],
                    [tLuz, 0.6],
                    [tLuz + 1.4, 0.2],
                  ]),
                  smile: keys(t, [
                    [t0 + 1.1, -0.2],
                    [tLuz + 1.0, -0.1],
                    [tLuz + 2.0, 0.35],
                  ]),
                  armR: [12 + raise * 62 + knock * 6, 20 + raise * 70 - knock * 26],
                  armL: [10, 40],
                  hold: 'letter',
                  holdHand: 'L',
                  breathe: 1.6,
                  headTilt: keys(t, [
                    [t0 + 1.1, 4],
                    [tLuz + 1.2, -3],
                  ]),
                }
          }
        />
        {/* ondas de los golpes */}
        {[tToco + 0.12, tToco + 0.42].map((kt, i) => {
          const a = t - kt;
          if (a < 0 || a > 0.5) return null;
          return <circle key={i} cx={DOOR_X + 40} cy={GROUND - 190} r={10 + a * 90} fill="none" stroke="#FFE2B0" strokeWidth={3} opacity={0.5 * (1 - a * 2)} />;
        })}
        {/* polillas alrededor del farol */}
        {Array.from({length: 5}).map((_, i) => {
          const a = t * (2 + i * 0.3) + i * 2;
          return <circle key={i} cx={DOOR_X - 70 + Math.cos(a) * (30 + i * 8)} cy={GROUND - 350 + Math.sin(a * 1.3) * (20 + i * 6)} r={2.4} fill="#FFF1D0" opacity={0.8} />;
        })}
        {/* luciérnagas/polvo cálido al final */}
        {Array.from({length: 46}).map((_, i) => {
          const x = 1350 + random(`dfx${i}`) * 1250 + Math.sin(t * 0.8 + i) * 40;
          const y = GROUND - 900 + random(`dfy${i}`) * 950 - ((t * 16 + i * 30) % 260);
          return <circle key={i} cx={x} cy={y} r={2.2 + random(`dfr${i}`) * 2.6} fill="#FFE2A8" opacity={(0.2 + 0.7 * Math.abs(Math.sin(t * 1.5 + i))) * light} style={{filter: 'drop-shadow(0 0 4px #FFC56B)'}} />;
        })}
      </WL>
      <WL cam={cam} d={1.5} blur={16}>
        <rect x={1500} y={0} width={60} height={2400} fill="#090C16" opacity={1 - tw(t, t0 + 0.6, t0 + 1.2, 0, 1)} />
      </WL>
      <AbsoluteFill
        style={{background: 'linear-gradient(180deg, rgba(20,35,80,0.35) 0%, rgba(20,35,80,0) 45%, rgba(0,0,0,0) 65%, rgba(10,8,20,0.55) 100%)'}}
      />
    </AbsoluteFill>
  );
};
