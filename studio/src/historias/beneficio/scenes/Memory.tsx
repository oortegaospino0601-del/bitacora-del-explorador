import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {Character} from '../Character';
import {C, Cam, Dust, EIO, cl, keys, sway, tw} from '../lib';
import {PapelPicado, Pot, RadialDefs, WL} from '../Props';

// Recuerdo dorado: bailaban en la azotea al atardecer. Eran felices.
const ROOF = 1300;

export const Memory: React.FC<{t: number}> = ({t}) => {
  const t0 = cl('recuerdo', 0);
  const t1 = cl('recuerdo', 1);
  const tEnd = cl('live', 0);
  const lt = t - t0;
  // giro de baile
  const spin = keys(t, [
    [t0 - 0.3, 0],
    [t0 + 1.2, 1],
    [t1 + 0.4, 1.2],
    [tEnd, 1.6],
  ]);
  const herFacing = -1;
  const herSquash = 0.9 + 0.1 * Math.cos(spin * Math.PI * 4);
  const fadeHer = tw(t, t1 + 0.6, tEnd - 0.1, 0, 0.85, EIO); // el recuerdo se desvanece
  const desat = tw(t, t1 + 0.3, tEnd, 0, 1, EIO);
  const cam: Cam = {
    x: keys(t, [
      [t0 - 0.4, -160],
      [tEnd, 120],
    ]),
    y: keys(t, [
      [t0 - 0.4, 60],
      [t1, -10],
      [tEnd, -40],
    ]),
    z: keys(t, [
      [t0 - 0.4, 1.12],
      [t1, 1.2],
      [tEnd, 1.42],
    ]),
    r: keys(t, [
      [t0 - 0.4, -2.5],
      [tEnd, 2],
    ]),
  };
  return (
    <AbsoluteFill style={{background: '#F2A65A', filter: `saturate(${1 - desat * 0.55})`}}>
      <WL cam={cam} d={0.1}>
        <defs>
          <linearGradient id="mm-sky" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#4A3C78" />
            <stop offset="0.35" stopColor="#D9738A" />
            <stop offset="0.65" stopColor="#F7A65A" />
            <stop offset="1" stopColor="#FFD58C" />
          </linearGradient>
          <RadialDefs id="mm-sun" color="#FFE7B0" />
        </defs>
        <rect x={-600} y={-500} width={2400} height={2400} fill="url(#mm-sky)" />
        <circle cx={620} cy={1060} r={520} fill="url(#mm-sun)" opacity={0.85} />
        <circle cx={620} cy={1060} r={110} fill="#FFF1D0" />
        {[0, 1, 2, 3].map((i) => (
          <ellipse
            key={i}
            cx={((i * 520 + lt * 18) % 2200) - 500}
            cy={500 + i * 110}
            rx={260}
            ry={22}
            fill="#FFD9C0"
            opacity={0.35}
          />
        ))}
      </WL>
      {/* pueblo lejano con cúpulas */}
      <WL cam={cam} d={0.3} blur={2}>
        <path
          d={`M -600 1120 L -300 1120 L -300 1060 L -100 1060 L -100 1100 L 160 1100 L 160 1030 L 300 1030 L 300 1090 L 900 1090 L 900 1040
             L 1100 1040 L 1100 1110 L 1700 1110 L 1700 1500 L -600 1500 Z`}
          fill="#A0566A"
        />
        <g transform="translate(420 1030)">
          <path d="M -70 0 Q 0 -120 70 0 Z" fill="#8E4A62" />
          <rect x={-6} y={-170} width={12} height={60} fill="#8E4A62" />
          <rect x={-22} y={-150} width={44} height={10} fill="#8E4A62" />
        </g>
        <g transform="translate(980 1040)">
          <rect x={-40} y={-200} width={80} height={200} fill="#8E4A62" />
          <path d="M -48 -200 Q 0 -280 48 -200 Z" fill="#8E4A62" />
        </g>
      </WL>
      {/* azotea */}
      <WL cam={cam} d={0.7} blur={0.6}>
        <PapelPicado x0={-500} x1={1500} y={520} sag={160} t={t} seed="mm1" wind={0.8} />
        <PapelPicado x0={-300} x1={1700} y={700} sag={120} t={t + 2} seed="mm2x" wind={0.8} />
        {/* tendedero con ropa */}
        <line x1={-300} y1={860} x2={1500} y2={900} stroke="#5A3A2A" strokeWidth={2} />
        {[0, 1, 2].map((i) => (
          <rect
            key={i}
            x={-100 + i * 520}
            y={866 + i * 12}
            width={110}
            height={150}
            fill={['#F3E2C2', '#E2B13C', '#7FB0C9'][i]}
            transform={`skewX(${sway(t, i) * 6})`}
            opacity={0.9}
          />
        ))}
      </WL>
      <WL cam={cam} d={1}>
        <defs>
          <RadialDefs id="mm-rim" color="#FFD58C" />
        </defs>
        {/* pretil y piso de la azotea */}
        <rect x={-600} y={ROOF - 200} width={2400} height={200} fill="#C4704A" />
        <rect x={-600} y={ROOF - 212} width={2400} height={18} fill="#A85A38" />
        <rect x={-600} y={ROOF} width={2400} height={800} fill="#B8643E" />
        {Array.from({length: 22}).map((_, i) => (
          <line key={i} x1={-600 + i * 120} y1={ROOF} x2={-1000 + i * 170} y2={ROOF + 800} stroke="#93492A" strokeWidth={3} opacity={0.5} />
        ))}
        <Pot x={60} y={ROOF - 10} s={1.3} t={t} seed="mmp1" flower />
        <Pot x={1040} y={ROOF - 10} s={1.15} t={t} seed="mmp2" />
        {/* bugambilia derramándose del pretil */}
        {Array.from({length: 70}).map((_, i) => {
          const a = random(`mmb${i}`);
          const b = random(`mmc${i}`);
          const x = 760 + a * 700;
          const y = ROOF - 230 + b * 160 + Math.sin(a * 9) * 20;
          return <circle key={i} cx={x + sway(t, i) * 3} cy={y} r={9 + b * 9} fill={['#B2366A', '#D9528A', '#8E2A55'][i % 3]} />;
        })}
        {/* sombras largas de atardecer */}
        <ellipse cx={560} cy={ROOF + 30} rx={300} ry={26} fill="#5A2A18" opacity={0.3} />
        {/* bailando */}
        <g opacity={1 - fadeHer}>
          <g transform={`translate(600 ${ROOF + 20}) scale(${herSquash} 1) translate(-600 ${-(ROOF + 20)})`}>
            <Character
              who="ella"
              id="ella-mm"
              t={t}
              x={600}
              y={ROOF + 20}
              s={1.05}
              facing={herFacing as 1 | -1}
              wind={2.2}
              rim="rgba(255,220,150,0.9)"
              pose={{
                armR: [150, 8 + Math.sin(t * 3) * 6],
                armL: [34, 40],
                smile: 1,
                open: 0.5,
                eyesClosed: 1,
                headTilt: -8 + Math.sin(t * 3) * 4,
                lean: Math.sin(spin * Math.PI * 2) * 6,
              }}
            />
          </g>
        </g>
        <Character
          who="el"
          id="el-mm"
          t={t}
          x={440}
          y={ROOF + 24}
          s={1.08}
          facing={1}
          wind={1.6}
          rim="rgba(255,220,150,0.9)"
          pose={{
            armR: [146, 8 + Math.sin(t * 3) * 6],
            armL: [24, 60],
            smile: keys(t, [
              [t0, 1],
              [t1 + 0.6, 1],
              [tEnd, 0.1],
            ]),
            open: Math.max(0, Math.sin(t * 8)) * 0.5 * (1 - fadeHer),
            lookX: 0.7,
            headTilt: 6 + Math.sin(t * 2.6) * 3,
            lean: 4 + Math.sin(t * 2.6) * 2,
          }}
        />
        {/* pétalos que caen */}
        {Array.from({length: 26}).map((_, i) => {
          const sp = 60 + random(`pt${i}`) * 80;
          const x = -200 + ((random(`px${i}`) * 1500 + lt * 40) % 1500);
          const y = 300 + ((random(`py${i}`) * 1300 + lt * sp) % 1300);
          return (
            <ellipse
              key={i}
              cx={x + Math.sin(lt * 2 + i) * 30}
              cy={y}
              rx={8}
              ry={4.5}
              fill={i % 2 ? '#D9528A' : '#F07FA6'}
              transform={`rotate(${lt * 120 + i * 40} ${x} ${y})`}
              opacity={0.9}
            />
          );
        })}
        <Dust t={t} n={40} seed="mmd" box={[0, 500, 1100, 900]} color="#FFF1D0" size={[1.5, 3.5]} drift={[10, -10]} />
      </WL>
      {/* primer plano: flores desenfocadas */}
      <WL cam={cam} d={1.6} blur={20}>
        {Array.from({length: 14}).map((_, i) => (
          <circle key={i} cx={-160 + (i % 7) * 50} cy={1500 + Math.floor(i / 7) * 120 + random(`fg${i}`) * 80} r={50} fill={i % 2 ? '#B2366A' : '#D9528A'} opacity={0.9} />
        ))}
        {Array.from({length: 8}).map((_, i) => (
          <circle key={i} cx={1160 + (i % 4) * 60} cy={300 + Math.floor(i / 4) * 90} r={44} fill={C.green} opacity={0.8} />
        ))}
      </WL>
      {/* look de recuerdo: velo cálido, fuga de luz, bordes suaves */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 65% 50% at 55% 55%, rgba(255,230,180,0.0) 45%, rgba(255,214,150,0.4) 100%)', mixBlendMode: 'screen'}} />
      <AbsoluteFill
        style={{
          background: `linear-gradient(${110 + lt * 10}deg, rgba(255,140,60,0) 30%, rgba(255,170,90,${0.25 + 0.1 * Math.sin(lt * 2)}) 50%, rgba(255,140,60,0) 70%)`,
          mixBlendMode: 'screen',
        }}
      />
      <AbsoluteFill style={{background: '#7A4A9A', mixBlendMode: 'soft-light', opacity: 0.25 + desat * 0.3}} />
    </AbsoluteFill>
  );
};
