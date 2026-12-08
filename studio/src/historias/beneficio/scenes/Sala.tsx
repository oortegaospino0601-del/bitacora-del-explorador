import React from 'react';
import {AbsoluteFill, random, staticFile} from 'remotion';
import {Character} from '../Character';
import {C, Cam, Dust, EIO, EOUT, EIN, cl, keys, sway, tw} from '../lib';
import {Door, Pot, RadialDefs, WL} from '../Props';

// Sala: (casa) hogar cálido -> (falla) discusión y la puerta se cierra -> (vacía) la casa en silencio.
const FLOOR = 1330;
const DX = 1140; // puerta
const DW = 280;
const DH = 690;

const Cup: React.FC<{x: number; y: number; kind: number; o?: number}> = ({x, y, kind, o = 1}) => {
  const body = ['#F1EBDD', C.terra, '#E2B13C'][kind];
  return (
    <g transform={`translate(${x} ${y})`} opacity={o}>
      <path d="M 20 -34 q 18 2 16 16 q -2 12 -16 10" stroke={body} strokeWidth={6} fill="none" />
      <path d="M -20 -44 L 22 -44 L 18 0 L -16 0 Z" fill={body} />
      {kind === 0 && (
        <g>
          <path d="M -18 -30 q 9 -8 18 0 q 9 8 18 0" stroke={C.talavera} strokeWidth={4} fill="none" />
          <circle cx={0} cy={-16} r={5} fill={C.talavera} />
          <path d="M -17 -8 L 17 -8" stroke={C.talavera} strokeWidth={2} />
        </g>
      )}
      {kind === 1 && <path d="M -18 -36 L 20 -36" stroke="#F3E2C2" strokeWidth={3} opacity={0.7} />}
      <path d="M -20 -44 L 22 -44 L 18 0 L -16 0 Z" fill="url(#sala-cupsh)" />
    </g>
  );
};

const PhotoFrame: React.FC<{x: number; y: number; w: number; h: number; rot: number; kind: number; crack?: number}> = ({
  x,
  y,
  w,
  h,
  rot,
  kind,
  crack = 0,
}) => (
  <g transform={`rotate(${rot} ${x + w / 2} ${y + h / 2})`}>
    <rect x={x - 8} y={y + 8} width={w + 16} height={h + 16} fill="#000" opacity={0.18} />
    <rect x={x - 12} y={y - 12} width={w + 24} height={h + 24} fill="#6B3E22" />
    <rect x={x} y={y} width={w} height={h} fill={kind === 0 ? '#E8A867' : '#8FB5C9'} />
    {kind === 0 ? (
      // atardecer con dos siluetas
      <g>
        <rect x={x} y={y + h * 0.62} width={w} height={h * 0.38} fill="#5C7DA6" />
        <circle cx={x + w * 0.5} cy={y + h * 0.62} r={w * 0.16} fill="#FFD58C" />
        <path d={`M ${x + w * 0.36} ${y + h} l 8 -${h * 0.34} a 10 10 0 1 1 12 0 l 8 ${h * 0.34} Z`} fill="#3A2219" />
        <path d={`M ${x + w * 0.54} ${y + h} l 6 -${h * 0.3} a 9 9 0 1 1 12 0 l 8 ${h * 0.3} Z`} fill="#3A2219" />
      </g>
    ) : (
      <g>
        <path d={`M ${x} ${y + h * 0.75} Q ${x + w * 0.5} ${y + h * 0.5} ${x + w} ${y + h * 0.72} L ${x + w} ${y + h} L ${x} ${y + h} Z`} fill="#4E8C5E" />
        <circle cx={x + w * 0.42} cy={y + h * 0.62} r={7} fill="#3A2219" />
        <circle cx={x + w * 0.58} cy={y + h * 0.62} r={7} fill="#3A2219" />
      </g>
    )}
    <rect x={x} y={y} width={w} height={h} fill="url(#sala-glass)" />
    {crack > 0 && (
      <g stroke="#F6F1E6" strokeWidth={2.2} fill="none" opacity={0.95} strokeLinecap="round">
        {[
          `M ${x + w * 0.6} ${y + h * 0.35} l -22 -30 l -10 -22`,
          `M ${x + w * 0.6} ${y + h * 0.35} l 26 -12 l 20 -28`,
          `M ${x + w * 0.6} ${y + h * 0.35} l 6 34 l -14 30 l 6 28`,
          `M ${x + w * 0.6} ${y + h * 0.35} l -30 16 l -24 8`,
          `M ${x + w * 0.6} ${y + h * 0.35} l 30 22 l 14 26`,
        ].map((d, i) => (
          <path key={i} d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, crack * 1.4 - i * 0.08)} />
        ))}
      </g>
    )}
  </g>
);

export const Sala: React.FC<{t: number}> = ({t}) => {
  const tFalla = cl('falla', 0);
  const tConf = cl('falla', 1);
  const tVacia = cl('vacia', 0);
  const tCel = cl('cel', 0);

  // fases
  const isCasa = t < tFalla - 0.12;
  const toNight = tw(t, tVacia - 0.25, tVacia + 0.9, 0, 1, EIO); // lámpara se apaga, luz azul
  const cool = tw(t, tFalla - 0.2, tFalla + 0.8, 0, 1) * 0.5 + toNight * 0.5;

  // cámara
  const camX = keys(t, [
    [4.4, 600],
    [6.3, 470],
    [7.1, 90],
    [8.8, 120],
    [9.05, 520],
    [11.2, 560],
    [12.0, 600],
    [12.5, 600],
    [13.4, 180],
    [14.4, 175],
  ]);
  const camY = keys(t, [
    [4.4, -190],
    [6.3, -150],
    [7.1, -40],
    [8.8, -20],
    [9.05, -60],
    [12.0, -60],
    [12.5, -60],
    [13.4, 30],
    [14.4, 175],
  ]);
  const camZ = keys(t, [
    [4.4, 1.9],
    [6.3, 1.72],
    [7.1, 1.28],
    [8.8, 1.36],
    [9.05, 1.3],
    [10.2, 1.36],
    [11.2, 1.22],
    [12.0, 1.3],
    [12.5, 1.26],
    [13.4, 1.12],
    [13.8, 1.2],
    [14.45, 2.6],
  ]);
  const shake = Math.max(0, 1 - Math.abs(t - (tConf + 0.15)) * 6) * 6 + Math.max(0, 1 - Math.abs(t - 11.95) * 7) * 9;
  const cam: Cam = {
    x: camX + Math.sin(t * 47) * shake,
    y: camY + Math.cos(t * 41) * shake,
    z: camZ,
    r: Math.sin(t * 0.5) * 0.4,
  };
  // desenfoque por paneo rápido
  const vel = Math.abs(camX - keys(t - 1 / 30, [
    [4.4, 600],
    [6.3, 470],
    [7.1, 90],
    [8.8, 120],
    [9.05, 520],
    [11.2, 560],
    [12.0, 600],
    [12.5, 600],
    [13.4, 180],
    [14.4, 175],
  ]));
  const mb = Math.min(16, Math.max(0, vel - 6) * 0.45);

  const lampOn = 1 - toNight * (t > tVacia + 0.15 && t < tVacia + 0.3 ? 0.4 : 1);
  const lampFl = 0.95 + 0.05 * Math.sin(t * 7) * Math.sin(t * 2.3);

  // puerta
  const doorOpen = keys(t, [
    [tFalla, 0.0],
    [tFalla + 0.4, 0.82],
    [11.45, 0.82],
    [11.95, 0],
  ], EIN);
  const doorEase = t < 11.45 ? doorOpen : tw(t, 11.45, 11.95, 0.82, 0, EIN);
  const hallLight = t < 11.95 ? 1 : 0;

  // personajes
  const elFalla = !isCasa && t < 12.45;
  const elVacia = tw(t, 12.4, 13.0, 0, 1);
  const herExitP = tw(t, 10.9, 11.55, 0, 1, EIO);
  const herX = 1060 + herExitP * 230;
  const herInDoor = herExitP > 0.25;

  const casaPose = {
    el: {
      sit: 1,
      sitSide: true,
      smile: keys(t, [
        [4.4, 0.6],
        [7.2, 0.9],
      ]),
      open: Math.max(0, Math.sin(t * 9)) * 0.5 * tw(t, 7.1, 7.4, 0, 1) * (1 - tw(t, 8.4, 8.8, 0, 1)),
      lookX: keys(t, [
        [4.4, 0.2],
        [7.1, 0.9],
      ]),
      headTilt: keys(t, [
        [4.4, 0],
        [7.2, 6],
      ]),
      armL: [10, 30] as [number, number],
      armR: [62, 70] as [number, number],
    },
    ella: {
      sit: 1,
      sitSide: true,
      lean: -9,
      headTilt: -12 + Math.sin(t * 1.3) * 1.5,
      smile: 0.85,
      open: Math.max(0, Math.sin(t * 8 + 1)) * 0.45 * tw(t, 7.2, 7.5, 0, 1),
      eyesClosed: tw(t, 7.2, 7.4, 0, 1) * (1 - tw(t, 8.5, 8.8, 0, 1)),
      lookX: 0.5,
      armL: [14, 50] as [number, number],
      armR: [12, 44] as [number, number],
    },
  };

  const gestureUp = keys(t, [
    [tFalla, 0],
    [tFalla + 0.4, 1],
    [tConf, 0.6],
    [tConf + 0.4, 0.1],
  ]);

  return (
    <AbsoluteFill style={{background: '#1A1210'}}>
      {/* fondo: ciudad por la ventana */}
      <WL cam={cam} d={0.55} blur={3}>
        <rect x={-300} y={300} width={900} height={900} fill="#1B2D55" />
        {Array.from({length: 40}).map((_, i) => (
          <rect
            key={i}
            x={-250 + random(`sw${i}`) * 800}
            y={620 + random(`sh${i}`) * 360}
            width={12}
            height={16}
            fill="#FFC56B"
            opacity={0.25 + 0.6 * random(`so${i}`) * (0.8 + 0.2 * Math.sin(t * 2 + i))}
          />
        ))}
        <path d="M -300 760 L -160 760 L -160 700 L -20 700 L -20 780 L 140 780 L 140 680 L 260 680 L 260 760 L 600 760 L 600 1200 L -300 1200 Z" fill="#10193A" />
        <circle cx={180} cy={460} r={36} fill="#E6EEFF" opacity={0.9} />
      </WL>
      {/* habitación */}
      <WL cam={cam} d={1} blur={mb}>
        <defs>
          <linearGradient id="sala-wall" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#B9764E" />
            <stop offset="0.5" stopColor="#D49A6C" />
            <stop offset="1" stopColor="#C4855A" />
          </linearGradient>
          <linearGradient id="sala-floor" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#6E4128" />
            <stop offset="1" stopColor="#3E2416" />
          </linearGradient>
          <linearGradient id="sala-glass" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity={0.22} />
            <stop offset="0.4" stopColor="#fff" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="sala-cupsh" x1="0" x2="1">
            <stop offset="0.5" stopColor="#000" stopOpacity={0} />
            <stop offset="1" stopColor="#000" stopOpacity={0.3} />
          </linearGradient>
          <linearGradient id="sala-sofa" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#3F7A62" />
            <stop offset="1" stopColor="#24503F" />
          </linearGradient>
          <RadialDefs id="sala-lamp" color="#FFC56B" />
          <filter id="sala-shf" x="-50%" y="-50%" width="200%" height="200%">
            <feColorMatrix type="matrix" values="0 0 0 0 0.12  0 0 0 0 0.05  0 0 0 0 0.04  0 0 0 1 0" />
            <feGaussianBlur stdDeviation="9" />
          </filter>
          <RadialDefs id="sala-moon" color="#8FB0F0" />
          <pattern id="sala-plaster" width={1024} height={1024} patternUnits="userSpaceOnUse">
            <image href={staticFile('beneficio/plaster.png')} width={1024} height={1024} />
          </pattern>
        </defs>
        {/* muro */}
        <rect x={-500} y={-200} width={2400} height={FLOOR + 200} fill="url(#sala-wall)" />
        <rect x={-500} y={-200} width={2400} height={FLOOR + 200} fill="url(#sala-plaster)" opacity={0.18} style={{mixBlendMode: 'multiply'}} />
        {/* lambrín terracota */}
        <rect x={-500} y={FLOOR - 230} width={2400} height={230} fill="#9E4C30" />
        <rect x={-500} y={FLOOR - 238} width={2400} height={10} fill="#7A3620" />
        {/* cenefa de azulejo */}
        {Array.from({length: 60}).map((_, i) => (
          <g key={i} transform={`translate(${-500 + i * 40} ${FLOOR - 270})`}>
            <rect width={38} height={30} fill="#EFE6D2" />
            <path d="M 19 3 L 35 15 L 19 27 L 3 15 Z" fill={C.talavera} opacity={0.85} />
            <circle cx={19} cy={15} r={4} fill="#E2B13C" />
          </g>
        ))}
        {/* ventana */}
        <g>
          <rect x={20} y={500} width={300} height={480} fill="none" stroke="#5A3420" strokeWidth={22} />
          <line x1={170} y1={500} x2={170} y2={980} stroke="#5A3420" strokeWidth={12} />
          <line x1={20} y1={740} x2={320} y2={740} stroke="#5A3420" strokeWidth={12} />
          <rect x={6} y={980} width={328} height={22} fill="#7A4A2E" />
          {/* cortinas */}
          {[0, 1].map((k) => {
            const bx = k === 0 ? 0 : 340;
            const dir = k === 0 ? 1 : -1;
            const s1 = sway(t * 0.8, k + 2) * 14;
            return (
              <path
                key={k}
                d={`M ${bx} 470 L ${bx + dir * 70} 470 C ${bx + dir * (60 + s1)} 650, ${bx + dir * (40 + s1 * 1.5)} 850, ${bx + dir * (64 + s1 * 2)} 1020 L ${bx} 1020 Z`}
                fill="#EAD9B8"
                opacity={0.92}
              />
            );
          })}
          <rect x={-20} y={462} width={380} height={12} rx={6} fill="#4F2D1B" />
          {/* luz de luna entrando */}
          <path d={`M 20 520 L 320 520 L ${640 + 40} ${FLOOR + 160} L ${180} ${FLOOR + 160} Z`} fill="#9DB8F0" opacity={0.06 + toNight * 0.16} style={{mixBlendMode: 'screen'}} />
        </g>
        {/* lámpara de pie */}
        <g>
          <rect x={333} y={830} width={8} height={FLOOR - 830} fill="#2A1A12" />
          <ellipse cx={337} cy={FLOOR - 4} rx={40} ry={9} fill="#2A1A12" />
          <path d="M 280 760 L 394 760 L 420 840 L 254 840 Z" fill={lampOn > 0.5 ? '#F7D199' : '#8C7356'} />
          <path d="M 280 760 L 394 760 L 420 840 L 254 840 Z" fill="#000" opacity={0.15} />
        </g>
        {/* fotos sobre el sillón */}
        <PhotoFrame x={540} y={600} w={200} h={150} rot={-3.5} kind={0} />
        {/* en la casa vacía falta la foto: queda la marca en la pared */}
        <rect x={540} y={600} width={200} height={150} fill="#E5B48A" opacity={toNight * 0.0} />
        <PhotoFrame x={790} y={640} w={96} h={120} rot={5} kind={1} />
        {/* repisa con recuerdos */}
        <g>
          <rect x={940} y={860} width={170} height={14} fill="#5A3420" />
          <path d="M 960 874 L 980 900 L 990 874 Z" fill="#4A2A18" />
          <path d="M 1090 874 L 1070 900 L 1060 874 Z" fill="#4A2A18" />
          <Cup x={972} y={860} kind={0} />
          <Cup x={1020} y={860} kind={1} o={1 - toNight} />
          <Cup x={1066} y={860} kind={2} o={1 - toNight} />
          {/* planta necia */}
          <g transform="translate(1050 760)">
            <rect x={-16} y={-10} width={32} height={30} rx={4} fill={C.terra} />
            <path d={`M 0 -10 C -6 -40, 4 -56, 0 -70`} stroke={C.leaf} strokeWidth={14} strokeLinecap="round" fill="none" />
            <path d={`M 0 -36 C 10 -40, 16 -46, 16 -56`} stroke={C.greenL} strokeWidth={10} strokeLinecap="round" fill="none" />
          </g>
          <rect x={940} y={740} width={170} height={12} fill="#5A3420" />
          <PhotoFrame x={968} y={600} w={92} h={110} rot={-6} kind={0} crack={tw(t, tConf, tConf + 0.45, 0, 1, EOUT)} />
        </g>
        {/* foco de lámpara sobre la pared */}
        <ellipse cx={337} cy={700} rx={420} ry={360} fill="url(#sala-lamp)" opacity={0.55 * lampOn * lampFl} style={{mixBlendMode: 'screen'}} />
        {/* puerta */}
        <Door
          x={DX}
          y={FLOOR - DH}
          w={DW}
          h={DH}
          open={doorEase}
          t={t}
          id="sala-door"
          inside={
            <g>
              <rect x={DX} y={FLOOR - DH} width={DW} height={DH} fill="#E9A65E" opacity={hallLight} />
              <rect x={DX + 40} y={FLOOR - DH + 60} width={DW - 80} height={DH - 60} fill="#F7C98A" opacity={hallLight * 0.6} />
              {herInDoor && !isCasa && (
                <Character who="ella" id="ella-exit" t={t} x={herX} y={FLOOR - 10} s={0.95} facing={1} pose={{lookX: 0.7, worry: 0.6, smile: -0.4}} />
              )}
            </g>
          }
        />
        {/* piso */}
        <rect x={-500} y={FLOOR} width={2400} height={700} fill="url(#sala-floor)" />
        {Array.from({length: 26}).map((_, i) => (
          <line key={i} x1={-500 + i * 100} y1={FLOOR} x2={-900 + i * 140} y2={FLOOR + 700} stroke="#2A160C" strokeWidth={3} opacity={0.4} />
        ))}
        {/* tapete de sarape */}
        <g transform={`translate(640 ${FLOOR + 120})`}>
          {['#B5402E', '#E2B13C', '#2E7A6A', '#C0562F', '#2E5AA8', '#E2B13C', '#B5402E'].map((col, i) => (
            <path key={i} d={`M ${-420 + i * 4} ${-60 + i * 18} L ${420 - i * 4} ${-60 + i * 18} L ${440 - i * 4} ${-42 + i * 18} L ${-440 + i * 4} ${-42 + i * 18} Z`} fill={col} opacity={0.85} />
          ))}
        </g>
        {/* reflejo cálido en el piso */}
        <ellipse cx={420} cy={FLOOR + 60} rx={520} ry={90} fill="url(#sala-lamp)" opacity={0.4 * lampOn} style={{mixBlendMode: 'screen'}} />
        <ellipse cx={DX + DW / 2 + 60} cy={FLOOR + 50} rx={300} ry={60} fill="url(#sala-lamp)" opacity={0.5 * hallLight * doorEase} style={{mixBlendMode: 'screen'}} />
        {/* sombras proyectadas por la lámpara sobre la pared */}
        <g filter="url(#sala-shf)" opacity={0.28 * lampOn}>
          <rect x={430} y={960} width={600} height={190} rx={50} transform="translate(60 -40)" />
          {isCasa && (
            <g transform="translate(120 -70) scale(1.06)">
              <Character who="ella" id="sh-ella" t={t} x={760} y={FLOOR - 14} s={0.92} facing={-1} pose={casaPose.ella} />
              <Character who="el" id="sh-el" t={t} x={612} y={FLOOR - 14} s={0.95} facing={1} pose={casaPose.el} />
            </g>
          )}
          {elFalla && (
            <g transform="translate(150 -90) scale(1.08)" opacity={1 - elVacia}>
              <Character who="el" id="sh-el2" t={t} x={800} y={FLOOR - 8} s={0.95} facing={1} pose={{armR: [20 + gestureUp * 30, 30 + gestureUp * 70], headTilt: t > tConf ? 8 : -2}} />
            </g>
          )}
        </g>
        {/* sillón */}
        <g>
          <rect x={380} y={1000} width={580} height={190} rx={40} fill="url(#sala-sofa)" />
          <rect x={360} y={1120} width={620} height={150} rx={30} fill="#2F6550" />
          <rect x={350} y={1060} width={70} height={230} rx={30} fill="#33705A" />
          <rect x={920} y={1060} width={70} height={230} rx={30} fill="#2A5A48" />
          <rect x={380} y={1270} width={20} height={60} fill="#3A2219" />
          <rect x={940} y={1270} width={20} height={60} fill="#3A2219" />
          {/* cojín bordado */}
          <g transform={`rotate(-8 450 1110)`}>
            <rect x={410} y={1066} width={90} height={84} rx={18} fill="#E8DCC2" />
            <circle cx={455} cy={1108} r={18} fill="#C2407A" />
            <circle cx={455} cy={1108} r={8} fill="#E2B13C" />
            {[0, 1, 2, 3, 4, 5].map((k) => (
              <ellipse key={k} cx={455 + Math.cos(k) * 28} cy={1108 + Math.sin(k) * 28} rx={7} ry={4} fill="#3E9C76" transform={`rotate(${k * 57} ${455 + Math.cos(k) * 28} ${1108 + Math.sin(k) * 28})`} />
            ))}
          </g>
        </g>
        {/* CASA: juntos en el sillón */}
        {isCasa && (
          <g>
            <Character who="ella" id="ella-casa" t={t} x={760} y={FLOOR - 14} s={0.92} facing={-1} pose={casaPose.ella} />
            <Character who="el" id="el-casa" t={t} x={612} y={FLOOR - 14} s={0.95} facing={1} pose={casaPose.el} />
          </g>
        )}
        {/* FALLA: de pie, discusión */}
        {elFalla && (
          <g opacity={1 - elVacia}>
            <Character
              who="el"
              id="el-falla"
              t={t}
              x={800}
              y={FLOOR - 8}
              s={0.95}
              facing={1}
              pose={{
                lookX: 0.8,
                worry: 0.9,
                smile: -0.5,
                open: t < tConf ? Math.max(0, Math.sin(t * 11)) * 0.45 : 0,
                armR: [20 + gestureUp * 30, 30 + gestureUp * 70],
                armL: [8, 10],
                headTilt: t > tConf ? 8 : -2,
                lean: t > tConf ? 3 : -2,
              }}
            />
          </g>
        )}
        {!isCasa && !herInDoor && (
          <Character
            who="ella"
            id="ella-falla"
            t={t}
            x={herX}
            y={FLOOR - 10}
            s={0.95}
            facing={t > 10.75 ? 1 : -1}
            pose={{
              lookX: t > tConf ? -0.2 : 0.7,
              worry: 0.8,
              smile: -0.5,
              eyesClosed: tw(t, tConf, tConf + 0.15, 0, 1) * (1 - tw(t, tConf + 0.5, tConf + 0.65, 0, 1)),
              armL: [6, 70],
              armR: [12, 80],
              headTilt: t > tConf ? -6 : 0,
            }}
          />
        )}
        {/* VACÍA: él solo, sentado, mira el celular */}
        {elVacia > 0 && (
          <Character
            who="el"
            id="el-vacia"
            t={t}
            x={660}
            y={FLOOR - 14}
            s={0.95}
            facing={1}
            opacity={elVacia}
            shade={toNight * 0.35}
            pose={{
              sit: 1,
              sitSide: true,
              lean: 6,
              headTilt: 10,
              lookY: 1,
              lookX: 0.2,
              worry: 0.7,
              smile: -0.35,
              armL: [8, 105],
              armR: [8, 100],
              hold: 'phone',
              holdHand: 'R',
              screenGlow: tw(t, 13.2, 13.6, 0.2, 1),
            }}
          />
        )}
        {/* brillo del celular en la cara */}
        <ellipse cx={680} cy={1000} rx={140} ry={160} fill="url(#sala-moon)" opacity={tw(t, 13.2, 13.7, 0, 0.7)} style={{mixBlendMode: 'screen'}} />
        {/* polvo en la luz */}
        <Dust t={t} n={40} seed="sala-dust" box={[150, 560, 700, 700]} color="#FFE2B0" size={[1.4, 3.6]} drift={[6, -8]} opacity={0.75 * lampOn + 0.3} />
      </WL>
      {/* foco del sillón / guirnalda de luces (cerca de la cámara) */}
      <WL cam={cam} d={1.08}>
        {Array.from({length: 18}).map((_, i) => {
          const x = -380 + i * 110;
          const y = 470 + Math.sin(((i % 9) / 9) * Math.PI) * 60 + Math.sin(t * 1.2 + i) * 2;
          const on = (1 - toNight * 0.85) * (0.8 + 0.2 * Math.sin(t * 3 + i * 1.7));
          return (
            <g key={i}>
              <circle cx={x} cy={y} r={34} fill="url(#sala-lamp)" opacity={on * 0.7} style={{mixBlendMode: 'screen'}} />
              <circle cx={x} cy={y} r={7} fill="#FFE2A8" opacity={0.3 + on * 0.7} />
            </g>
          );
        })}
        <path
          d={Array.from({length: 18})
            .map((_, i) => `${i ? 'L' : 'M'} ${-380 + i * 110} ${462 + Math.sin(((i % 9) / 9) * Math.PI) * 60 + Math.sin(t * 1.2 + i) * 2}`)
            .join(' ')}
          stroke="#2A1A12"
          strokeWidth={2}
          fill="none"
        />
      </WL>
      {/* primer plano: monstera desenfocada */}
      <WL cam={cam} d={1.5} blur={16}>
        <g transform={`translate(-180 ${FLOOR + 140}) rotate(${sway(t * 0.7, 9) * 2})`}>
          {Array.from({length: 6}).map((_, i) => (
            <ellipse key={i} cx={60 + i * 30} cy={-200 - i * 90} rx={150} ry={70} fill={i % 2 ? '#1F4A37' : '#2A5E45'} transform={`rotate(${-40 + i * 16} ${60 + i * 30} ${-200 - i * 90})`} />
          ))}
        </g>
        <Pot x={1500} y={FLOOR + 380} s={3} t={t} seed="sala-fg" />
      </WL>
      {/* etalonaje: cálido -> frío */}
      <AbsoluteFill style={{background: `rgba(${Math.round(255 - cool * 140)}, ${Math.round(226 - cool * 90)}, ${Math.round(190 + cool * 30)}, 1)`, mixBlendMode: 'multiply', opacity: 0.35 + cool * 0.45}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 60% 45% at 35% 40%, rgba(255,190,110,0.22), rgba(255,190,110,0) 70%)', mixBlendMode: 'screen', opacity: (1 - cool) * lampFl}} />
    </AbsoluteFill>
  );
};
