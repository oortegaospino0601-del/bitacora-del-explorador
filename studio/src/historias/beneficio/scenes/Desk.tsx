import React from 'react';
import {AbsoluteFill, random, staticFile} from 'remotion';
import {Character} from '../Character';
import {C, Cam, Dust, EIO, EOUT, ESOFT, cl, keys, scribblePath, sway, tw} from '../lib';
import {LetterShape, RadialDefs, WL} from '../Props';

// Cartas que nunca envió.
const DESK_Y = 1120;

const Crumple: React.FC<{x: number; y: number; r: number; seed: string; rot?: number}> = ({x, y, r, seed, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <circle r={r} fill="#EADBC0" />
    {Array.from({length: 6}).map((_, i) => {
      const a = random(`${seed}a${i}`) * Math.PI * 2;
      return (
        <path
          key={i}
          d={`M ${Math.cos(a) * r * 0.2} ${Math.sin(a) * r * 0.2} L ${Math.cos(a + 0.6) * r * 0.9} ${Math.sin(a + 0.6) * r * 0.9}`}
          stroke="#B9A47E"
          strokeWidth={2}
        />
      );
    })}
    <circle r={r} fill="url(#dk-ball)" />
  </g>
);

const Wide: React.FC<{t: number}> = ({t}) => {
  const t0 = cl('cartas', 0);
  const cam: Cam = {
    x: keys(t, [
      [t0 - 0.3, 260],
      [t0 + 1.3, 40],
      [22.2, 20],
      [22.6, 40],
    ]),
    y: keys(t, [
      [t0 - 0.3, -520],
      [t0 + 1.3, -40],
      [22.2, 20],
      [22.6, 150],
    ], ESOFT),
    z: keys(t, [
      [t0 - 0.3, 1.3],
      [t0 + 1.3, 1.12],
      [22.15, 1.18],
      [22.6, 3.2],
    ]),
    r: sway(t * 0.4, 3) * 0.4,
  };
  const writeArm = Math.sin(t * 14) * 4 + Math.sin(t * 3.1) * 3;
  // bola de papel lanzada
  const throwP = tw(t, 21.35, 22.05, 0, 1);
  const bx = 520 + throwP * 380;
  const by = 1040 - Math.sin(throwP * Math.PI) * 260 + throwP * 330;
  const lamp = 0.94 + 0.06 * Math.sin(t * 6) * Math.sin(t * 2.2);
  return (
    <>
      <WL cam={cam} d={0.25} blur={2}>
        <rect x={-600} y={-1000} width={2400} height={3000} fill="#0F1A38" />
        {Array.from({length: 50}).map((_, i) => (
          <circle key={i} cx={500 + random(`ds${i}`) * 700} cy={-600 + random(`dt${i}`) * 900} r={1 + random(`du${i}`) * 1.6} fill="#E8EEFF" opacity={0.4 + 0.5 * Math.abs(Math.sin(t + i))} />
        ))}
        <circle cx={900} cy={-250} r={70} fill="#EEF3FF" />
        <circle cx={900} cy={-250} r={220} fill="#9DB8F0" opacity={0.12} />
        <path d="M 500 400 L 620 400 L 620 300 L 760 300 L 760 380 L 1000 380 L 1000 260 L 1100 260 L 1100 900 L 500 900 Z" fill="#14234A" />
        {Array.from({length: 18}).map((_, i) => (
          <rect key={i} x={520 + random(`dw${i}`) * 560} y={300 + random(`dv${i}`) * 400} width={10} height={14} fill="#FFC56B" opacity={0.3 + 0.5 * random(`dx${i}`)} />
        ))}
      </WL>
      <WL cam={cam} d={1}>
        <defs>
          <RadialDefs id="dk-lamp" color="#FFC56B" />
          <radialGradient id="dk-ball" cx="0.35" cy="0.3">
            <stop offset="0.4" stopColor="#000" stopOpacity={0} />
            <stop offset="1" stopColor="#000" stopOpacity={0.28} />
          </radialGradient>
          <linearGradient id="dk-wall" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#1E2A4E" />
            <stop offset="1" stopColor="#3A3550" />
          </linearGradient>
        </defs>
        {/* pared con ventana */}
        <path d="M -600 -1000 L 1800 -1000 L 1800 1600 L -600 1600 Z M 460 -560 L 460 820 L 1140 820 L 1140 -560 Z" fill="url(#dk-wall)" fillRule="evenodd" />
        <rect x={460} y={-560} width={680} height={1380} fill="none" stroke="#2A1E1A" strokeWidth={26} />
        <line x1={800} y1={-560} x2={800} y2={820} stroke="#2A1E1A" strokeWidth={14} />
        <line x1={460} y1={130} x2={1140} y2={130} stroke="#2A1E1A" strokeWidth={14} />
        {[0, 1].map((k) => {
          const bx = k ? 1180 : 420;
          const dir = k ? -1 : 1;
          const s1 = sway(t * 0.9, k + 6) * 18;
          return (
            <path
              key={k}
              d={`M ${bx} -600 L ${bx + dir * 110} -600 C ${bx + dir * (90 + s1)} -100, ${bx + dir * (70 + s1 * 1.4)} 400, ${bx + dir * (100 + s1 * 2)} 860 L ${bx} 860 Z`}
              fill="#C9B9A0"
              opacity={0.8}
            />
          );
        })}
        {/* luz de luna en la pared */}
        <path d="M 460 -560 L 1140 -560 L 700 1600 L -200 1600 Z" fill="#9DB8F0" opacity={0.07} style={{mixBlendMode: 'screen'}} />
        {/* él escribiendo detrás del escritorio */}
        <Character
          who="el"
          id="el-desk"
          t={t}
          x={420}
          y={DESK_Y + 160}
          s={1}
          pose={{
            sit: 1,
            lean: 10,
            headTilt: 14 + Math.sin(t * 0.8) * 2,
            lookY: 1,
            lookX: 0.25,
            worry: 0.75,
            smile: -0.25,
            armL: [14, 64],
            armR: [10 + writeArm * 0.5, 72 + writeArm],
          }}
          rim="rgba(255,190,110,0.6)"
        />
        {/* escritorio */}
        <rect x={60} y={DESK_Y} width={880} height={36} rx={6} fill="#7A4A2E" />
        <rect x={80} y={DESK_Y + 36} width={840} height={260} fill="#5E3620" />
        <rect x={110} y={DESK_Y + 70} width={360} height={90} rx={6} fill="#6E4128" stroke="#4A2A18" strokeWidth={4} />
        <rect x={250} y={DESK_Y + 104} width={80} height={16} rx={8} fill="#C99A45" />
        <rect x={510} y={DESK_Y + 70} width={380} height={90} rx={6} fill="#6E4128" stroke="#4A2A18" strokeWidth={4} />
        <rect x={660} y={DESK_Y + 104} width={80} height={16} rx={8} fill="#C99A45" />
        {/* cosas sobre el escritorio */}
        <g transform={`translate(330 ${DESK_Y + 4})`}>
          <rect x={-120} y={-14} width={240} height={14} fill="#F5E8CF" transform="skewX(-30)" />
        </g>
        <Crumple x={150} y={DESK_Y - 22} r={24} seed="c1" rot={20} />
        <Crumple x={205} y={DESK_Y - 18} r={19} seed="c2" />
        <g transform={`translate(860 ${DESK_Y})`}>
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={-70 + i * 2} y={-10 - i * 10} width={130} height={10} fill={i % 2 ? '#EBDDC3' : '#F5E8CF'} stroke="#C9B38E" strokeWidth={1} />
          ))}
        </g>
        {/* taza */}
        <g transform={`translate(620 ${DESK_Y})`}>
          <path d="M -24 -50 L 24 -50 L 20 0 L -20 0 Z" fill={C.terra} />
          <path d="M 22 -40 q 18 2 16 16 q -2 12 -16 10" stroke={C.terra} strokeWidth={6} fill="none" />
          {[0, 1].map((k) => (
            <path key={k} d={`M ${-8 + k * 12} -58 q ${6 + sway(t, k) * 6} -20 0 -40 q -6 -16 2 -30`} stroke="#fff" strokeWidth={3} fill="none" opacity={0.15 + 0.1 * Math.sin(t * 2 + k)} transform={`translate(0 ${-((t * 10) % 8)})`} />
          ))}
        </g>
        {/* lámpara de escritorio articulada */}
        <g>
          <ellipse cx={780} cy={DESK_Y - 4} rx={60} ry={12} fill="#1E1A18" />
          <line x1={780} y1={DESK_Y - 8} x2={720} y2={DESK_Y - 250} stroke="#1E1A18" strokeWidth={10} />
          <line x1={720} y1={DESK_Y - 250} x2={600} y2={DESK_Y - 300} stroke="#1E1A18" strokeWidth={10} />
          <path d={`M 560 ${DESK_Y - 330} L 640 ${DESK_Y - 290} L 596 ${DESK_Y - 220} L 520 ${DESK_Y - 266} Z`} fill="#2A5A48" />
          <path d={`M 520 ${DESK_Y - 266} L 596 ${DESK_Y - 220} L 340 ${DESK_Y} L 640 ${DESK_Y} Z`} fill="#FFC56B" opacity={0.16 * lamp} style={{mixBlendMode: 'screen'}} />
          <ellipse cx={500} cy={DESK_Y - 10} rx={330} ry={150} fill="url(#dk-lamp)" opacity={0.75 * lamp} style={{mixBlendMode: 'screen'}} />
          <circle cx={560} cy={DESK_Y - 240} r={120} fill="url(#dk-lamp)" opacity={0.9 * lamp} style={{mixBlendMode: 'screen'}} />
        </g>
        {/* bote de basura con papeles */}
        <g transform={`translate(1010 ${DESK_Y + 300})`}>
          <path d="M -70 -150 L 70 -150 L 56 0 L -56 0 Z" fill="#3A3048" />
          <Crumple x={-30} y={-160} r={26} seed="c3" />
          <Crumple x={20} y={-170} r={24} seed="c4" rot={40} />
          <Crumple x={-80} y={-10} r={22} seed="c5" />
        </g>
        {throwP > 0 && throwP < 1 && <Crumple x={bx} y={by} r={22} seed="c6" rot={throwP * 500} />}
        {throwP >= 1 && <Crumple x={920} y={DESK_Y + 270} r={22} seed="c6" rot={70} />}
        {/* piso */}
        <rect x={-600} y={DESK_Y + 296} width={2400} height={800} fill="#1E1620" />
        <Dust t={t} n={30} seed="dk" box={[300, 700, 600, 450]} color="#FFE2B0" size={[1.2, 3]} drift={[4, -6]} />
      </WL>
    </>
  );
};

const Close: React.FC<{t: number}> = ({t}) => {
  const tAdm = cl('cartas', 1);
  const tPero = cl('cartas', 2);
  const tProm = cl('cartas', 3);
  const write = tw(t, 22.5, tPero - 0.15, 0, 1, (x) => x);
  const fold = tw(t, tPero + 0.05, tPero + 1.05, 0, 1, EIO);
  const toDrawer = tw(t, tProm - 0.15, tProm + 0.55, 0, 1, EIO);
  const drawerOpen = keys(t, [
    [tProm + 0.2, 0],
    [tProm + 0.75, 1],
    [28.45, 1],
    [28.95, 0.12],
  ]);
  const drop = tw(t, tProm + 0.75, tProm + 1.35, 0, 1, EOUT);
  const cam: Cam = {
    x: sway(t * 0.6, 7) * 18 + keys(t, [
      [22.5, 0],
      [tPero, 30],
    ]),
    y: keys(t, [
      [22.4, -40],
      [tPero, 10],
      [tProm - 0.15, 20],
      [tProm + 0.55, 880],
    ]),
    z: keys(t, [
      [22.4, 1.35],
      [tPero, 1.12],
      [tProm, 1.05],
      [29.3, 1.16],
    ]),
    r: keys(t, [
      [22.4, -4],
      [tPero, -1],
      [tProm, 0],
    ]),
  };
  // posición de la punta de la pluma sobre la línea que se está escribiendo
  const lines = 7;
  const li = Math.min(lines - 1, Math.floor(write * lines));
  const lp = write * lines - li;
  const LW = 560;
  const LY0 = 1010; // centro de la hoja
  const LX = 540 - LW / 2 + 20;
  const LY = LY0 - 410 + 150;
  const penX = LX + lp * (LW - 90 - (li === lines - 1 ? LW * 0.3 : 0)) + Math.sin(t * 40) * 3;
  const penY = LY + li * 96 + Math.sin(t * 31) * 5 - 4;
  const writing = write > 0 && write < 1;
  const handX = writing ? penX : keys(t, [
    [tPero - 0.15, penX],
    [tPero + 0.3, 900],
  ]);
  const handY = writing ? penY : keys(t, [
    [tPero - 0.15, penY],
    [tPero + 0.3, 1300],
  ]);
  const lamp = 0.94 + 0.06 * Math.sin(t * 6) * Math.sin(t * 2.2);
  // plegado de la hoja: altura visible
  const sheetH = 820 * (1 - fold * 0.66);
  const letterY = keys(t, [
    [tProm + 0.6, LY0],
    [tProm + 1.35, 1890],
  ], EIO);
  const letterS = 1 - drop * 0.55;
  return (
    <>
      <WL cam={cam} d={1}>
        <defs>
          <RadialDefs id="dc-lamp" color="#FFC56B" />
          <pattern id="dc-wood" width={1024} height={1024} patternUnits="userSpaceOnUse">
            <image href={staticFile('beneficio/wood.png')} width={1024} height={1024} />
          </pattern>
          <pattern id="paperTex" width={512} height={512} patternUnits="userSpaceOnUse">
            <image href={staticFile('beneficio/paper.png')} width={512} height={512} />
          </pattern>
        </defs>
        {/* mesa de madera */}
        <rect x={-400} y={-400} width={1900} height={1900} fill="#6E4128" />
        <rect x={-400} y={-400} width={1900} height={1900} fill="url(#dc-wood)" opacity={0.14} style={{mixBlendMode: 'multiply'}} />
        {Array.from({length: 12}).map((_, i) => (
          <g key={i}>
            <rect x={-400} y={-400 + i * 160} width={1900} height={4} fill="#3E2214" opacity={0.45} />
            <path d={`M -400 ${-330 + i * 160} q 400 ${18 - (i % 3) * 12} 900 0 t 900 0`} stroke="#5A3420" strokeWidth={3} fill="none" opacity={0.35} />
          </g>
        ))}
        <ellipse cx={560} cy={860} rx={720} ry={620} fill="url(#dc-lamp)" opacity={0.6 * lamp} style={{mixBlendMode: 'screen'}} />
        {/* frente del escritorio y cajón */}
        <rect x={-400} y={1500} width={1900} height={900} fill="#4A2A18" />
        <rect x={-400} y={1500} width={1900} height={20} fill="#2E1A0E" />
        {/* interior del cajón (visible cuando se abre) */}
        <g>
          <rect x={150} y={1560} width={780} height={360 * drawerOpen} fill="#24150C" />
          {drawerOpen > 0.3 &&
            Array.from({length: 14}).map((_, i) => (
              <g key={i} transform={`translate(${210 + (i % 7) * 100 + (random(`dl${i}`) - 0.5) * 20} ${1600 + Math.floor(i / 7) * 120 + (random(`dm${i}`) - 0.5) * 16}) rotate(${(random(`dr${i}`) - 0.5) * 24})`} opacity={tw(drawerOpen, 0.3, 0.7, 0, 1)}>
                <rect x={-50} y={-34} width={100} height={68} rx={3} fill={i % 3 ? '#F1E3C7' : '#E8D6B4'} />
                <path d="M -50 -34 L 0 4 L 50 -34" stroke="#C9B38E" strokeWidth={2} fill="none" />
              </g>
            ))}
          {drawerOpen > 0.3 && <path d={`M 160 ${1650} q 380 30 760 0`} stroke="#B5402E" strokeWidth={6} fill="none" opacity={tw(drawerOpen, 0.3, 0.7, 0, 1)} />}
        </g>
        <g transform={`translate(0 ${drawerOpen * 340})`}>
          <rect x={130} y={1540} width={820} height={300} rx={10} fill="#7A4A2E" stroke="#3E2214" strokeWidth={6} />
          <rect x={130} y={1540} width={820} height={300} rx={10} fill="url(#dc-wood)" opacity={0.1} style={{mixBlendMode: 'multiply'}} />
          <rect x={470} y={1670} width={140} height={28} rx={14} fill="#C99A45" />
          <rect x={470} y={1670} width={140} height={10} rx={5} fill="#fff" opacity={0.25} />
        </g>
        {/* objetos de contexto */}
        <g transform="translate(70 300) rotate(-12)">
          <rect x={-90} y={-60} width={180} height={130} rx={4} fill="#EDE0C5" />
          <rect x={-78} y={-48} width={156} height={106} fill="#E8A867" />
          <circle cx={0} cy={6} r={20} fill="#FFD58C" />
          <rect x={-78} y={20} width={156} height={38} fill="#5C7DA6" />
        </g>
        <g transform="translate(980 420) rotate(18)">
          <rect x={-14} y={-160} width={28} height={300} rx={14} fill="#2A2420" />
        </g>
        {/* la carta */}
        <g transform={`translate(540 ${letterY}) scale(${letterS}) rotate(${-4 + fold * 6})`} style={{filter: 'drop-shadow(0 18px 14px rgba(30,10,0,0.35))'}}>
          <g transform={`translate(0 ${410 - sheetH / 2})`}>
            <rect x={-LW / 2 - 20} y={-410} width={LW + 40} height={sheetH} rx={4} fill="#F5E8CF" />
            <rect x={-LW / 2 - 20} y={-410} width={LW + 40} height={sheetH} rx={4} fill="url(#paperTex)" opacity={0.14} style={{mixBlendMode: 'multiply'}} />
            {fold < 0.05 &&
              Array.from({length: lines}).map((_, i) => (
                <g key={i}>
                  <line x1={-LW / 2} y1={-410 + 150 + i * 96 + 14} x2={LW / 2} y2={-410 + 150 + i * 96 + 14} stroke="#D8C9AA" strokeWidth={2} />
                  <path
                    d={scribblePath(-LW / 2 + 20, -410 + 150 + i * 96, LW - 90 - (i === lines - 1 ? LW * 0.3 : 0), `carta${i}`, 9)}
                    stroke="#22305E"
                    strokeWidth={4.2}
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    pathLength={1}
                    strokeDasharray={1}
                    strokeDashoffset={1 - Math.max(0, Math.min(1, write * lines - i))}
                  />
                </g>
              ))}
            {fold >= 0.05 && (
              <g>
                <line x1={-LW / 2 - 20} y1={-410 + sheetH * 0.5} x2={LW / 2 + 20} y2={-410 + sheetH * 0.5} stroke="#CDB892" strokeWidth={3} opacity={fold} />
                {Array.from({length: 3}).map((_, i) => (
                  <path key={i} d={scribblePath(-LW / 2 + 20, -410 + 60 + i * 60 * (1 - fold * 0.5), LW - 120, `fold${i}`, 6)} stroke="#22305E" strokeWidth={3.6} fill="none" opacity={0.6 * (1 - fold)} />
                ))}
              </g>
            )}
          </g>
        </g>
        {/* mano con pluma */}
        <g transform={`translate(${handX} ${handY})`}>
          <line x1={0} y1={0} x2={70} y2={-150} stroke="#1E2440" strokeWidth={14} strokeLinecap="round" />
          <line x1={0} y1={0} x2={14} y2={-30} stroke="#C9A24A" strokeWidth={8} strokeLinecap="round" />
          <path d="M 30 -40 C 70 -80, 150 -60, 170 0 C 180 50, 120 90, 60 70 C 20 60, 10 10, 30 -40 Z" fill="#B97A57" />
          <path d="M 40 -20 C 30 0, 30 20, 44 30" stroke="#94593D" strokeWidth={4} fill="none" />
          <path d="M 120 40 L 420 380 L 560 260 L 170 -20 Z" fill="#2E5E50" />
        </g>
        <Dust t={t} n={34} seed="dc" box={[100, 300, 900, 1100]} color="#FFE2B0" size={[1.2, 3]} drift={[5, -7]} opacity={0.7} />
      </WL>
    </>
  );
};

export const DeskScene: React.FC<{t: number}> = ({t}) => {
  const swap = tw(t, 22.38, 22.62, 0, 1);
  return (
    <AbsoluteFill style={{background: '#0F1020'}}>
      {swap < 1 && (
        <AbsoluteFill style={{filter: swap > 0 ? `blur(${swap * 18}px)` : undefined}}>
          <Wide t={t} />
        </AbsoluteFill>
      )}
      {swap > 0 && (
        <AbsoluteFill style={{opacity: swap, filter: swap < 1 ? `blur(${(1 - swap) * 18}px)` : undefined}}>
          <Close t={t} />
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 55% at 50% 45%, rgba(0,0,0,0) 50%, rgba(6,4,14,0.65) 100%)'}} />
    </AbsoluteFill>
  );
};
