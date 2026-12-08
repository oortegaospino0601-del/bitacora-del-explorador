import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {Character, rightHand} from '../Character';
import {C, Cam, EIO, EOUT, cl, keys, scribblePath, sway, tw} from '../lib';
import {RadialDefs, WL} from '../Props';

// Un live: la gente le llena la pantalla de corazones y de un mismo consejo: búscala.
const heart = (s: number) =>
  `M 0 ${s * 0.3} C ${-s * 0.1} ${s * 0.1}, ${-s * 0.5} ${s * 0.05}, ${-s * 0.5} ${-s * 0.25} C ${-s * 0.5} ${-s * 0.55}, ${-s * 0.1} ${-s * 0.6}, 0 ${-s * 0.3}
   C ${s * 0.1} ${-s * 0.6}, ${s * 0.5} ${-s * 0.55}, ${s * 0.5} ${-s * 0.25} C ${s * 0.5} ${s * 0.05}, ${s * 0.1} ${s * 0.1}, 0 ${s * 0.3} Z`;

const DoorIcon: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-11} y={-16} width={22} height={32} rx={3} fill="#7A3E22" />
    <path d="M -11 -16 L 4 -12 L 4 16 L -11 16 Z" fill="#A55A32" />
    <rect x={4} y={-12} width={7} height={28} fill="#FFC56B" />
    <circle cx={-2} cy={2} r={2} fill="#F2C14E" />
  </g>
);

export const Live: React.FC<{t: number}> = ({t}) => {
  const t0 = cl('live', 0);
  const tGente = cl('live', 1);
  const tBusca = cl('live', 2);
  const tEnd = cl('valor', 0);
  const lt = t - t0;
  const cam: Cam = {
    x: keys(t, [
      [t0, 80],
      [tGente, 40],
      [tBusca, 0],
      [tEnd, -10],
    ]) + sway(t * 0.6, 3) * 6,
    y: keys(t, [
      [t0, -120],
      [tGente, -60],
      [tBusca, -130],
      [tEnd, -150],
    ]),
    z: keys(t, [
      [t0 - 0.2, 1.5],
      [t0 + 0.8, 1.18],
      [tGente, 1.12],
      [tBusca, 1.3],
      [tEnd, 1.4],
    ]),
    r: keys(t, [
      [t0, 2],
      [tBusca, -1],
      [tEnd, 0],
    ]),
  };
  const lower = tw(t, tBusca + 0.05, tBusca + 0.6, 0, 1, EIO); // baja el teléfono y levanta la mirada
  const armR: [number, number] = [120 - lower * 40, -94 + lower * 10];
  const [phoneX, phoneY0] = rightHand('el', 430, 2060, 2.05, armR);
  const phoneY = phoneY0 - 40;
  const rate = t < tGente ? 2.2 : 6.5; // comentarios por segundo
  const bubbles = [];
  const nb = 34;
  for (let i = 0; i < nb; i++) {
    const born = t0 - 0.6 + i / (i < 6 ? 2.2 : rate) + (i >= 6 ? (6 / 2.2 - 6 / rate) * (t0 < tGente ? 0 : 0) : 0);
    const bornAdj = i < 6 ? t0 - 0.6 + i / 2.2 : tGente - 0.2 + (i - 6) / rate;
    void born;
    const age = t - bornAdj;
    if (age < 0 || age > 2.6) continue;
    const side = random(`lb${i}`) > 0.5 ? 1 : -1;
    const p = age / 2.6;
    const swirl = t > tBusca ? tw(t, tBusca, tBusca + 0.6, 0, 1, EOUT) : 0;
    const bx = phoneX + side * (120 + p * 260 + random(`lc${i}`) * 80) * (1 - swirl * 0.4) - 110;
    const by = phoneY - 40 - p * 480 - random(`ld${i}`) * 80;
    const o = Math.min(1, age * 4) * (1 - Math.max(0, (p - 0.75) * 4));
    const same = bornAdj >= tGente - 0.2; // el mismo consejo: el icono de la puerta
    bubbles.push(
      <g key={i} transform={`translate(${bx} ${by}) rotate(${(random(`le${i}`) - 0.5) * 8}) scale(${0.85 + Math.min(1, age * 5) * 0.15})`} opacity={o}>
        <rect x={0} y={0} width={230} height={66} rx={33} fill="#FFFFFF" opacity={0.92} />
        <circle cx={33} cy={33} r={20} fill={['#E8753A', '#3E9C76', '#3E7CC0', '#D9486B', '#9B5BC2', '#E2B13C'][i % 6]} />
        <circle cx={33} cy={27} r={7} fill="#fff" opacity={0.85} />
        <path d="M 21 46 q 12 -14 24 0" fill="#fff" opacity={0.85} />
        {same ? (
          <g>
            <DoorIcon x={82} y={33} s={1} />
            <path d={heart(26)} transform="translate(122 35)" fill="#EE537E" />
            <path d={scribblePath(146, 34, 60, `ls${i}`, 3)} stroke="#9AA0B2" strokeWidth={3} fill="none" strokeLinecap="round" />
          </g>
        ) : (
          <path d={scribblePath(64, 34, 140, `ls${i}`, 3)} stroke="#8E94A8" strokeWidth={3.2} fill="none" strokeLinecap="round" />
        )}
      </g>,
    );
  }
  const hearts = [];
  for (let i = 0; i < 46; i++) {
    const born = i < 16 ? t0 + i * 0.22 : tBusca - 0.1 + (i - 16) * 0.035;
    const age = t - born;
    if (age < 0 || age > 2.2) continue;
    const p = age / 2.2;
    const burst = i >= 16;
    const ang = random(`hh${i}`) * Math.PI - Math.PI;
    const hx = burst ? phoneX + Math.cos(ang) * p * 520 : phoneX + 90 + Math.sin(age * 4 + i) * 30 + p * 60;
    const hy = burst ? phoneY + Math.sin(ang) * p * 620 - p * 200 : phoneY - p * 620;
    const sz = (burst ? 40 : 34) + random(`hs${i}`) * 26;
    hearts.push(
      <path
        key={i}
        d={heart(sz)}
        transform={`translate(${hx} ${hy}) rotate(${Math.sin(age * 5 + i) * 18}) scale(${Math.min(1, age * 6)})`}
        fill={['#EE537E', '#FF7A9A', '#F2A93B', '#E8455A'][i % 4]}
        opacity={1 - p * p}
      />,
    );
  }
  return (
    <AbsoluteFill style={{background: '#0A0F24'}}>
      <WL cam={cam} d={0.35} blur={10}>
        <rect x={-500} y={-400} width={2100} height={2800} fill="#121B3E" />
        <rect x={620} y={260} width={420} height={560} fill="#1E3570" />
        <circle cx={900} cy={380} r={40} fill="#E6EEFF" opacity={0.85} />
        {Array.from({length: 16}).map((_, i) => (
          <circle key={i} cx={-200 + random(`lv${i}`) * 1400} cy={200 + random(`lw${i}`) * 1200} r={26 + random(`lx${i}`) * 40} fill={i % 2 ? '#4C78C8' : '#C2407A'} opacity={0.18} />
        ))}
        {/* repisa y cuadros */}
        <rect x={20} y={480} width={180} height={140} fill="#2A3050" />
        <rect x={40} y={500} width={140} height={100} fill="#E8A867" opacity={0.4} />
      </WL>
      <WL cam={cam} d={0.8} blur={3}>
        {/* cama con sarape */}
        <rect x={-300} y={1360} width={1700} height={600} fill="#2A2E52" />
        {['#B5402E', '#E2B13C', '#2E7A6A', '#2E5AA8'].map((col, i) => (
          <rect key={i} x={-300} y={1400 + i * 40} width={1700} height={16} fill={col} opacity={0.55} />
        ))}
      </WL>
      <WL cam={cam} d={1}>
        <defs>
          <RadialDefs id="lv-scr" color="#B6CCFF" />
          <RadialDefs id="lv-warm" color="#FFB56B" />
        </defs>
        {/* luz de pantalla */}
        <circle cx={phoneX - 120} cy={phoneY - 160} r={520} fill="url(#lv-scr)" opacity={0.5 * (1 - lower * 0.5)} style={{mixBlendMode: 'screen'}} />
        <circle cx={420} cy={700} r={460} fill="url(#lv-warm)" opacity={0.15 + lower * 0.4} style={{mixBlendMode: 'screen'}} />
        <Character
          who="el"
          id="el-live"
          t={t}
          x={430}
          y={2060}
          s={2.05}
          facing={1}
          rim={lower > 0.3 ? 'rgba(255,190,110,0.8)' : 'rgba(170,200,255,0.8)'}
          pose={{
            lookX: keys(t, [
              [t0, 0.9],
              [tBusca + 0.2, 0.9],
              [tBusca + 0.7, 0.15],
            ]),
            lookY: keys(t, [
              [t0, 0.2],
              [tBusca + 0.2, 0.2],
              [tBusca + 0.7, -0.4],
            ]),
            worry: keys(t, [
              [t0, 0.7],
              [tGente + 0.6, 0.45],
              [tBusca + 0.5, 0.15],
            ]),
            smile: keys(t, [
              [t0, -0.2],
              [tGente + 0.8, 0.15],
              [tBusca + 0.6, 0.35],
            ]),
            armL: [8, 20],
            armR,
            headTilt: keys(t, [
              [t0, 6],
              [tBusca + 0.6, -2],
            ]),
          }}
        />
        {/* celular (de espaldas a nosotros) */}
        <g transform={`translate(${phoneX} ${phoneY}) rotate(${-12 + lower * 20})`}>
          <rect x={-58} y={-112} width={116} height={224} rx={22} fill="#1A1C24" />
          <rect x={-58} y={-112} width={116} height={224} rx={22} fill="none" stroke="#3A3E4C" strokeWidth={3} />
          <rect x={-40} y={-96} width={44} height={44} rx={12} fill="#2A2D38" />
          <circle cx={-26} cy={-82} r={8} fill="#0A0B10" />
          <circle cx={-10} cy={-66} r={8} fill="#0A0B10" />
          {/* dedos */}
          <rect x={-86} y={-30} width={40} height={30} rx={14} fill="#B97A57" />
          <rect x={-86} y={4} width={40} height={30} rx={14} fill="#B97A57" />
          <rect x={46} y={10} width={36} height={44} rx={16} fill="#B97A57" />
        </g>
        {/* insignia de en vivo: círculo rojo, sin texto */}
        <g transform={`translate(${phoneX - 150} ${phoneY - 250 - lower * 40})`} opacity={1 - tw(t, tEnd - 0.4, tEnd, 0, 1)}>
          <rect x={-56} y={-26} width={112} height={52} rx={26} fill="#E8283F" />
          <circle cx={-26} cy={0} r={10} fill="#fff" opacity={0.6 + 0.4 * Math.sin(t * 8)} />
          <circle cx={-26} cy={0} r={18 + ((t * 30) % 14)} fill="none" stroke="#fff" strokeWidth={2} opacity={0.5 - ((t * 30) % 14) / 28} />
          <rect x={-4} y={-6} width={44} height={12} rx={6} fill="#fff" opacity={0.85} />
          <g transform="translate(110 0)">
            <rect x={-46} y={-26} width={92} height={52} rx={26} fill="#000" opacity={0.45} />
            <ellipse cx={-18} cy={0} rx={13} ry={8} fill="none" stroke="#fff" strokeWidth={3} />
            <circle cx={-18} cy={0} r={4} fill="#fff" />
            {[0, 1, 2].map((k) => (
              <circle key={k} cx={6 + k * 11} cy={0} r={3.5} fill="#fff" opacity={0.8} />
            ))}
          </g>
        </g>
        {bubbles}
        {hearts}
      </WL>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 55% at 50% 45%, rgba(0,0,0,0) 50%, rgba(6,4,20,0.6) 100%)'}} />
      <AbsoluteFill style={{background: C.magenta, mixBlendMode: 'soft-light', opacity: 0.15}} />
    </AbsoluteFill>
  );
};
