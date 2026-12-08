import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, Cam, Glow, Layer, Svg, clamp, ev, easeInOut, kf, nz, rnd, smooth} from './lib';
import {City, Dust, GlassDrops, RainLines, Sky} from './Env';
import {ChicoSentado} from './Chars';

const WIN = {x: 70, y: 330, w: 520, h: 730};
const BOY = {x: 610, y: 1330, s: 0.95};

const focus = (fx: number, fy: number, z: number, r = 0): Cam => ({x: (fx - 540) * z, y: (fy - 960) * z, z, r});

/** exterior visto por la ventana (capas lejanas) */
const Outside: React.FC<{t: number; cam: Cam}> = ({t, cam}) => (
  <>
    <Layer cam={cam} depth={0.35}>
      <Svg>
        <Sky t={t} id="rsky" x={-200} y={0} w={1500} h={1400} />
        <City t={t} layer={0} x={-200} y={1000} w={1400} />
      </Svg>
    </Layer>
    <Layer cam={cam} depth={0.5}>
      <Svg>
        <City t={t} layer={1} x={-260} y={1120} w={1300} />
      </Svg>
    </Layer>
    <Layer cam={cam} depth={0.65}>
      <Svg>
        <City t={t} layer={2} x={-300} y={1250} w={1300} />
        <RainLines t={t} n={90} seed={2} o={0.28} len={60} speed={2100} />
      </Svg>
    </Layer>
  </>
);

/** pared, ventana, cama, lámpara (todo a profundidad ~0.9-1) con huecos para el exterior */
const Interior: React.FC<{t: number; lamp: number}> = ({t, lamp}) => {
  const neon = 0.55 + 0.45 * (rnd(Math.floor(t * 12)) > 0.08 ? 1 : 0.25);
  const curtain = (x: number, w: number, seed: number) => {
    const sw = nz(t * 0.7, seed) * 14;
    return (
      <path
        d={`M${x},${WIN.y - 70} L${x + w},${WIN.y - 70} C${x + w + sw * 0.5},${WIN.y + 300} ${x + w + sw},${WIN.y + 600} ${x + w + sw * 1.3},${WIN.y + WIN.h + 120} L${x + sw},${WIN.y + WIN.h + 120} C${x + sw * 0.6},${WIN.y + 500} ${x},${WIN.y + 200} ${x},${WIN.y - 70} Z`}
        fill="#251c4a"
      />
    );
  };
  return (
    <Svg>
      <defs>
        <linearGradient id="wall" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#141a42" />
          <stop offset="0.6" stopColor="#0e1232" />
          <stop offset="1" stopColor="#090b22" />
        </linearGradient>
        <mask id="winmask">
          <rect x={-600} y={-600} width={2400} height={3200} fill="#fff" />
          <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} fill="#000" />
        </mask>
        <linearGradient id="moonp" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8aa0ff" stopOpacity={0.3} />
          <stop offset="1" stopColor="#6a6fe0" stopOpacity={0.04} />
        </linearGradient>
        <clipPath id="moonclip">
          <path d="M600,420 L1300,620 L1300,1700 L560,1420 Z" />
        </clipPath>
        <linearGradient id="blanket" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a2f72" />
          <stop offset="1" stopColor="#1d1640" />
        </linearGradient>
      </defs>
      {/* pared con hueco de ventana */}
      <g mask="url(#winmask)">
        <rect x={-600} y={-600} width={2400} height={3200} fill="url(#wall)" />
        {/* textura de pared */}
        {Array.from({length: 40}).map((_, i) => (
          <circle key={i} cx={rnd(i) * 1300 - 100} cy={rnd(i + 50) * 1600} r={60 + rnd(i + 9) * 120} fill="#1c2152" opacity={0.18} />
        ))}
        {/* póster abstracto */}
        <g transform="translate(770,430) rotate(2)">
          <rect width={220} height={290} rx={6} fill="#1a1740" stroke="#2c2860" strokeWidth={4} />
          <circle cx={110} cy={120} r={60} fill="#4b2f78" opacity={0.7} />
          <rect x={30} y={210} width={160} height={14} rx={7} fill="#3a3270" />
          <rect x={30} y={236} width={100} height={10} rx={5} fill="#3a3270" />
        </g>
        {/* reflejo rojo del neón exterior */}
        <Glow id="neonwall" cx={WIN.x + WIN.w + 40} cy={WIN.y + 300} r={260} color={C.neonRed} o={0.22 * neon} />
      </g>
      {/* marco de ventana */}
      <rect x={WIN.x - 16} y={WIN.y - 16} width={WIN.w + 32} height={WIN.h + 32} fill="none" stroke="#232a5c" strokeWidth={32} />
      <rect x={WIN.x + WIN.w / 2 - 8} y={WIN.y} width={16} height={WIN.h} fill="#232a5c" />
      <rect x={WIN.x} y={WIN.y + WIN.h * 0.45 - 8} width={WIN.w} height={16} fill="#232a5c" />
      <rect x={WIN.x - 40} y={WIN.y + WIN.h + 10} width={WIN.w + 80} height={26} rx={6} fill="#2b3270" />
      {/* gotas en el vidrio */}
      <GlassDrops t={t} x={WIN.x} y={WIN.y} w={WIN.w} h={WIN.h} n={70} seed={3} />
      {curtain(10, 110, 1)}
      {curtain(WIN.x + WIN.w - 20, 90, 2)}
      {/* luz de luna proyectada con sombras de gotas */}
      <path d="M600,420 L1300,620 L1300,1700 L560,1420 Z" fill="url(#moonp)" style={{mixBlendMode: 'screen'}} />
      <g clipPath="url(#moonclip)" opacity={0.8}>
        {Array.from({length: 34}).map((_, i) => {
          const sp = 30 + rnd(i) * 90;
          const y = ((rnd(i + 3) * 1400 + t * sp) % 1500) + 380;
          const x = 560 + rnd(i * 7) * 700;
          const r = 5 + rnd(i + 5) * 12;
          return (
            <g key={i}>
              <ellipse cx={x} cy={y} rx={r} ry={r * 1.3} fill="#06071a" opacity={0.3} />
              <line x1={x} y1={y - 70} x2={x} y2={y - r} stroke="#06071a" strokeWidth={r * 0.45} opacity={0.16} strokeLinecap="round" />
            </g>
          );
        })}
      </g>
      {/* cama */}
      <rect x={200} y={1300} width={1000} height={260} rx={20} fill="#151135" />
      <path d="M220,1250 C400,1230 700,1236 1120,1250 L1120,1340 C800,1352 500,1350 220,1336 Z" fill="url(#blanket)" />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M${300 + i * 200},1270 C${340 + i * 200},1300 ${330 + i * 200},1320 ${360 + i * 200},1336`} stroke="#140f32" strokeWidth={6} fill="none" opacity={0.6} />
      ))}
      <path d="M880,1180 C900,1150 1080,1150 1100,1180 L1100,1250 C1000,1262 900,1260 880,1250 Z" fill="#4a4290" />
      {/* mesa de noche y lámpara */}
      <rect x={90} y={1290} width={230} height={290} rx={10} fill="#1d1630" />
      <rect x={90} y={1290} width={230} height={22} rx={6} fill="#2e2346" />
      <rect x={110} y={1380} width={190} height={8} rx={4} fill="#0e0a18" />
      <rect x={196} y={1140} width={14} height={150} fill="#3a3256" />
      <path d="M140,1060 L270,1060 L300,1150 L110,1150 Z" fill={lamp > 0.05 ? '#c79ad6' : '#3c3462'} opacity={0.6 + 0.4 * lamp} />
      <Glow id="lampg" cx={205} cy={1140} r={420} color="#c07acb" o={0.45 * lamp} />
      {/* piso */}
      <rect x={-600} y={1560} width={2400} height={900} fill="#0a0b1f" />
      <path d="M560,1560 L1300,1560 L1300,1800 L700,1700 Z" fill="#6a6fe0" opacity={0.07} />
    </Svg>
  );
};

/** escena del cuarto. mode: 'cuarto' (plano general que se abre), 'cara' (primer plano), 'reflejo' (ventana) */
export const Cuarto: React.FC<{t: number; start: number; mode: 'cuarto' | 'cara' | 'reflejo'; dur: number}> = ({t, start, mode, dur}) => {
  const lt = t - start;
  const phoneFace = {x: BOY.x, y: BOY.y - 215 * BOY.s};
  const face = {x: BOY.x + 4, y: BOY.y - 470 * BOY.s};
  let cam: Cam;
  let lids = 0.35;
  let headTilt = 14;
  let thumb = 0;
  let blur = 0;
  if (mode === 'cuarto') {
    const z = kf(lt, [[0, 3.1], [2.4, 1.02], [dur - 0.55, 1.1], [dur, 2.6]], easeInOut);
    const fx = kf(lt, [[0, phoneFace.x], [2.4, 560], [dur - 0.55, 520], [dur, phoneFace.x]], easeInOut);
    const fy = kf(lt, [[0, phoneFace.y], [2.4, 980], [dur - 0.55, 990], [dur, phoneFace.y]], easeInOut);
    cam = focus(fx, fy, z, kf(lt, [[0, -4], [2.4, 0], [dur, 1]]));
    thumb = lt * 0.8;
    headTilt = 16;
  } else if (mode === 'cara') {
    const z = kf(lt, [[0, 3.0], [dur, 3.55]], smooth);
    cam = focus(face.x + kf(lt, [[0, 40], [dur, 0]]), face.y + 40, z, kf(lt, [[0, 2], [dur, -2]]));
    lids = kf(lt, [[0, 0.3], [1.1, 0.35], [1.9, 0.95], [dur, 0.98]], smooth);
    headTilt = kf(lt, [[0, 12], [dur, 20]], smooth);
    blur = 8;
  } else {
    const z = kf(lt, [[0, 1.55], [dur, 1.95]], smooth);
    cam = focus(kf(lt, [[0, 420], [dur, 330]], smooth), kf(lt, [[0, 760], [dur, 700]], smooth), z, kf(lt, [[0, 2], [dur, -1]]));
    thumb = 0.2;
  }
  cam.x += nz(lt * 0.7, 1) * 8;
  cam.y += nz(lt * 0.6, 2) * 8;
  const boy = (
    <g transform={`translate(${BOY.x},${BOY.y}) scale(${BOY.s})`}>
      <ChicoSentado t={t} lids={lids} headTilt={headTilt} thumb={thumb} phoneLight={1} rim="#7f8cff" />
    </g>
  );
  return (
    <AbsoluteFill style={{background: C.night0}}>
      <div style={{position: 'absolute', inset: 0, filter: blur ? `blur(${blur}px)` : undefined}}>
        <Outside t={t} cam={cam} />
        <Layer cam={cam} depth={0.95}>
          <Interior t={t} lamp={0} />
        </Layer>
      </div>
      <Layer cam={cam} depth={1}>
        <Svg>
          {/* sombra de la lluvia sobre él */}
          {mode !== 'reflejo' && boy}
          <Glow id="phoneroom" cx={phoneFace.x} cy={phoneFace.y - 40} r={520} color={C.screenMid} o={0.2 * (0.9 + 0.1 * Math.sin(t * 3))} />
          <g opacity={0.35}>
            {Array.from({length: 14}).map((_, i) => {
              const y = ((rnd(i) * 900 + t * (40 + rnd(i + 2) * 50)) % 900) + 700;
              const x = BOY.x - 180 + rnd(i + 8) * 360;
              return <ellipse key={i} cx={x} cy={y} rx={9} ry={13} fill="#05061a" opacity={0.35} />;
            })}
          </g>
          <Dust t={t} n={40} x={300} y={500} w={800} h={1100} o={0.55} />
        </Svg>
      </Layer>
      {mode === 'reflejo' && (
        <Layer cam={cam} depth={0.95}>
          <Svg>
            <defs>
              <clipPath id="winclip2">
                <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} />
              </clipPath>
            </defs>
            <g clipPath="url(#winclip2)" opacity={0.6} style={{mixBlendMode: 'screen'}}>
              <Glow id="reflglow" cx={WIN.x + WIN.w * 0.5} cy={WIN.y + WIN.h * 0.62} r={260} color={C.screenMid} o={0.5} />
              <g transform={`translate(${WIN.x + WIN.w * 0.5},${WIN.y + WIN.h + 60}) scale(-0.95,0.95)`}>
                <ChicoSentado t={t} lids={0.4} headTilt={10} thumb={0} phoneLight={1.4} rim="#b48cff" seed={1} />
              </g>
            </g>
          </Svg>
        </Layer>
      )}
      {/* primer plano: silla con la chaqueta morada (la misma de los recuerdos) */}
      <Layer cam={cam} depth={1.35}>
        <Svg style={{filter: 'blur(10px)'}}>
          <rect x={860} y={1480} width={40} height={600} fill="#120e26" />
          <rect x={1060} y={1480} width={40} height={600} fill="#120e26" />
          <rect x={840} y={1440} width={280} height={60} rx={14} fill="#1a1436" />
          <path d={`M850,1450 C840,1600 ${870 + nz(t, 4) * 6},1760 ${880 + nz(t, 4) * 8},1900 L1100,1900 C1110,1760 1110,1600 1100,1450 Z`} fill={C.jacket} />
          <path d="M900,1460 L960,1700 L1000,1460 Z" fill={C.jacketShade} />
        </Svg>
      </Layer>
    </AbsoluteFill>
  );
};
