import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {C, Cam, EIO, EOUT, cl, keys, scribblePath, sway, tw} from '../lib';
import {RadialDefs, WL} from '../Props';

// Celular: mensajes sin respuesta, un audio que graba y borra, fotos viejas, una llamada que no hace.
const PX = 300; // pantalla (coordenadas de mundo)
const PY = 440;
const PW = 480;
const PH = 820;

const Bubble: React.FC<{y: number; w: number; mine: boolean; seed: string; lines?: number; p?: number}> = ({y, w, mine, seed, lines = 2, p = 1}) => {
  const x = mine ? PX + PW - 28 - w : PX + 28;
  const h = 26 + lines * 26;
  return (
    <g opacity={p} transform={`translate(${mine ? (1 - p) * 30 : 0} ${(1 - p) * 20})`}>
      <rect x={x} y={y} width={w} height={h} rx={26} fill={mine ? '#2E7A66' : '#2B2F3D'} />
      {Array.from({length: lines}).map((_, i) => (
        <path
          key={i}
          d={scribblePath(x + 22, y + 32 + i * 26, w - 54 - (i === lines - 1 ? w * 0.25 : 0), `${seed}${i}`, 2.6)}
          stroke={mine ? '#CFEDE2' : '#8E94A8'}
          strokeWidth={3}
          fill="none"
          strokeLinecap="round"
          opacity={0.85}
        />
      ))}
      {mine && (
        <path d={`M ${x + w - 44} ${y + h - 14} l 6 6 l 10 -12 M ${x + w - 34} ${y + h - 14} l 6 6 l 10 -12`} stroke="#9FD8C6" strokeWidth={2.6} fill="none" opacity={0.8} />
      )}
    </g>
  );
};

const Thumb: React.FC<{x: number; y: number; s: number; kind: number}> = ({x, y, s, kind}) => {
  const skies = ['#F2A65A', '#E58C5A', '#7EA6D8', '#F7C873', '#D9738A', '#5E86C0'];
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={s} height={s} rx={10} fill={skies[kind % 6]} />
      {kind % 3 === 0 && <circle cx={s * 0.5} cy={s * 0.55} r={s * 0.16} fill="#FFE2A8" />}
      <rect y={s * 0.66} width={s} height={s * 0.34} fill={kind % 2 ? '#3E7C5E' : '#4C6E9C'} />
      <path d={`M ${s * 0.38} ${s} l 5 -${s * 0.36} a 9 9 0 1 1 12 0 l 5 ${s * 0.36} Z`} fill="#3A2219" />
      {kind % 2 === 0 && <path d={`M ${s * 0.56} ${s} l 4 -${s * 0.3} a 8 8 0 1 1 11 0 l 5 ${s * 0.3} Z`} fill="#3A2219" />}
      {kind === 4 &&
        [0, 1, 2, 3].map((i) => <rect key={i} x={8 + i * 30} y={10 + (i % 2) * 6} width={20} height={26} fill={['#D9486B', '#F2A93B', '#3E9C76', '#3E7CC0'][i]} />)}
      <rect width={s} height={s} rx={10} fill="none" stroke="#000" strokeOpacity={0.2} />
    </g>
  );
};

export const PhoneScene: React.FC<{t: number}> = ({t}) => {
  const t0 = cl('cel', 0);
  const tAudio = cl('cel', 1);
  const tCall = cl('cel', 2);
  const tEnd = cl('cartas', 0);

  const cam: Cam = {
    x: sway(t * 0.7, 1) * 16 + Math.sin(t * 1.9) * 4,
    y: keys(t, [
      [t0 - 0.1, 120],
      [t0 + 1.0, 0],
      [tCall, -10],
      [tEnd, 30],
    ]) + sway(t * 0.8, 2) * 14,
    z: keys(t, [
      [t0 - 0.1, 1.55],
      [t0 + 1.0, 1.0],
      [tAudio, 1.04],
      [tAudio + 0.6, 1.08],
      [tCall, 1.04],
      [tCall + 0.8, 1.1],
      [tEnd, 1.14],
    ]),
    r: keys(t, [
      [t0, -3],
      [tAudio, -1.5],
      [tCall, 1],
      [tEnd, 2],
    ]) + sway(t * 0.6, 4) * 1.1,
  };

  // mensajes que se acumulan sin respuesta
  const msgs = [
    {at: t0 - 0.3, w: 340, lines: 2},
    {at: t0 + 0.05, w: 300, lines: 1},
    {at: t0 + 0.6, w: 380, lines: 3},
    {at: t0 + 1.25, w: 260, lines: 1},
  ];
  const typing = t > t0 + 1.4 && t < tAudio;
  const scrollChat = tw(t, t0 + 0.5, t0 + 1.6, 0, 120, EOUT);

  // audio
  const rec = tw(t, tAudio + 0.05, tAudio + 1.0, 0, 1, EIO);
  const del = tw(t, tAudio + 1.15, tAudio + 1.7, 0, 1, EIO);
  const showChat = t < tCall - 0.05;
  // galería y llamada
  const gal = tw(t, tCall - 0.15, tCall + 0.25, 0, 1, EOUT);
  const galScroll = tw(t, tCall + 0.1, tCall + 0.9, 0, 520, EIO);
  const call = tw(t, tCall + 0.85, tCall + 1.2, 0, 1, EOUT);
  const thumbIn = keys(t, [
    [tCall + 1.2, 0],
    [tCall + 1.55, 1],
    [tCall + 1.75, 1],
    [tCall + 2.1, 0.25],
  ]);
  const dim = tw(t, tEnd - 0.4, tEnd, 0, 0.6);

  const screenGlow = '#9CC4FF';

  return (
    <AbsoluteFill style={{background: '#070B18'}}>
      {/* fondo: cuarto oscuro con bokeh azul y ámbar */}
      <WL cam={cam} d={0.3} blur={18}>
        <rect x={-400} y={-400} width={1900} height={2800} fill="#0C1430" />
        <rect x={-200} y={150} width={700} height={900} fill="#1C3366" opacity={0.6} />
        {Array.from({length: 24}).map((_, i) => (
          <circle
            key={i}
            cx={-200 + random(`pb${i}`) * 1500}
            cy={100 + random(`pc${i}`) * 1500}
            r={20 + random(`pr${i}`) * 50}
            fill={i % 3 ? '#4C78C8' : '#FFB55A'}
            opacity={0.15 + 0.15 * Math.sin(t * 1.2 + i)}
          />
        ))}
      </WL>
      {/* él, desenfocado detrás del teléfono, iluminado por la pantalla */}
      <WL cam={cam} d={0.6} blur={12}>
        <ellipse cx={540} cy={1700} rx={520} ry={500} fill="#1F4238" />
        <ellipse cx={540} cy={1300} rx={160} ry={190} fill="#7C5444" />
        <path d="M 380 1220 C 380 1060, 700 1060, 700 1220 C 660 1150, 430 1150, 380 1220 Z" fill="#14100E" />
      </WL>
      {/* teléfono y manos */}
      <WL cam={cam} d={1}>
        <defs>
          <RadialDefs id="ph-gl" color="#9CC4FF" />
          <linearGradient id="ph-scr" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#151A28" />
            <stop offset="1" stopColor="#0E121D" />
          </linearGradient>
          <clipPath id="ph-clip">
            <rect x={PX} y={PY} width={PW} height={PH} rx={56} />
          </clipPath>
          <linearGradient id="ph-sheen" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity={0.1} />
            <stop offset="0.35" stopColor="#fff" stopOpacity={0} />
            <stop offset="0.7" stopColor="#fff" stopOpacity={0} />
            <stop offset="1" stopColor="#fff" stopOpacity={0.05} />
          </linearGradient>
        </defs>
        <ellipse cx={540} cy={960} rx={640} ry={760} fill="url(#ph-gl)" opacity={0.22 * (1 - dim)} style={{mixBlendMode: 'screen'}} />
        {/* mano izquierda (detrás) */}
        <path d="M 200 1210 C 190 1330, 250 1480, 330 1560 L 300 1900 L 60 1900 L 120 1400 C 130 1300, 150 1230, 200 1210 Z" fill="#94593D" />
        {/* cuerpo del teléfono */}
        <rect x={PX - 18} y={PY - 18} width={PW + 36} height={PH + 36} rx={72} fill="#1A1C24" />
        <rect x={PX - 18} y={PY - 18} width={PW + 36} height={PH + 36} rx={72} fill="none" stroke="#3A3E4C" strokeWidth={4} />
        <g clipPath="url(#ph-clip)">
          <rect x={PX} y={PY} width={PW} height={PH} fill="url(#ph-scr)" />
          {/* CHAT */}
          {showChat && (
            <g>
              {/* cabecera */}
              <rect x={PX} y={PY} width={PW} height={150} fill="#1D2232" />
              <circle cx={PX + 80} cy={PY + 96} r={34} fill={C.terra} />
              <path d={`M ${PX + 58} ${PY + 128} q 22 -34 44 0 Z`} fill="#3A1C12" />
              <circle cx={PX + 80} cy={PY + 86} r={14} fill="#3A1C12" />
              <rect x={PX + 132} y={PY + 80} width={150} height={14} rx={7} fill="#E4E7F0" opacity={0.85} />
              <rect x={PX + 132} y={PY + 104} width={90} height={10} rx={5} fill="#8E94A8" opacity={0.6} />
              <g transform={`translate(0 ${-scrollChat})`}>
                <Bubble y={PY + 180} w={300} mine={false} seed="old1" lines={2} />
                {msgs.map((m, i) => (
                  <Bubble key={i} y={PY + 290 + i * 104} w={m.w} mine seed={`m${i}`} lines={m.lines > 2 ? 2 : m.lines} p={tw(t, m.at, m.at + 0.28, 0, 1, EOUT)} />
                ))}
              </g>
              {typing && (
                <g>
                  <rect x={PX + PW - 150} y={PY + 640} width={110} height={56} rx={28} fill="#2E7A66" opacity={0.6} />
                  {[0, 1, 2].map((k) => (
                    <circle key={k} cx={PX + PW - 122 + k * 26} cy={PY + 668 - Math.max(0, Math.sin(t * 9 - k)) * 6} r={6} fill="#CFEDE2" />
                  ))}
                </g>
              )}
              {/* barra de escribir / grabar */}
              <rect x={PX + 24} y={PY + PH - 120} width={PW - 140} height={76} rx={38} fill="#232838" />
              {rec > 0 && del < 1 && (
                <g opacity={1 - del}>
                  <rect x={PX + 24} y={PY + PH - 120} width={(PW - 140) * Math.min(1, rec * 1.2)} height={76} rx={38} fill="#3A1D24" />
                  <circle cx={PX + 64} cy={PY + PH - 82} r={12} fill="#FF4A5E" opacity={0.6 + 0.4 * Math.sin(t * 10)} />
                  {Array.from({length: 22}).map((_, k) => {
                    const on = k / 22 < rec;
                    const hh = on ? 10 + Math.abs(Math.sin(k * 1.7 + t * 6)) * 34 * (1 - del) : 4;
                    return <rect key={k} x={PX + 96 + k * 14} y={PY + PH - 82 - hh / 2} width={7} height={hh} rx={3} fill="#FF9AA8" opacity={on ? 0.95 : 0.3} />;
                  })}
                </g>
              )}
              {/* papelera que se traga el audio */}
              {del > 0 && (
                <g transform={`translate(${PX + 70} ${PY + PH - 84}) scale(${1 + Math.sin(del * Math.PI) * 0.3})`} opacity={Math.sin(del * Math.PI) * 1.2}>
                  <rect x={-14} y={-12} width={28} height={30} rx={4} fill="#FF6B7D" />
                  <rect x={-18} y={-20} width={36} height={6} rx={3} fill="#FF6B7D" transform={`rotate(${-del * 30} -18 -17)`} />
                </g>
              )}
              {/* botón de micrófono */}
              <circle cx={PX + PW - 64} cy={PY + PH - 82} r={40 + rec * (1 - del) * 10} fill={rec > 0 && del < 1 ? '#E8455A' : '#2E7A66'} />
              <rect x={PX + PW - 72} y={PY + PH - 104} width={16} height={30} rx={8} fill="#fff" />
              <path d={`M ${PX + PW - 82} ${PY + PH - 84} q 18 22 36 0`} stroke="#fff" strokeWidth={4} fill="none" />
              {rec > 0 && del < 1 && <circle cx={PX + PW - 64} cy={PY + PH - 82} r={60 + Math.sin(t * 8) * 8} fill="none" stroke="#E8455A" strokeWidth={4} opacity={0.4} />}
            </g>
          )}
          {/* GALERÍA */}
          {gal > 0 && call < 1 && (
            <g opacity={gal * (1 - call)} transform={`translate(0 ${(1 - gal) * 60 - galScroll})`}>
              <rect x={PX} y={PY - 600} width={PW} height={PH + 1400} fill="#0E121D" />
              {Array.from({length: 24}).map((_, i) => (
                <Thumb key={i} x={PX + 12 + (i % 3) * 154} y={PY + 70 + Math.floor(i / 3) * 154} s={148} kind={i} />
              ))}
            </g>
          )}
          {/* LLAMADA (que no hace) */}
          {call > 0 && (
            <g opacity={call}>
              <rect x={PX} y={PY} width={PW} height={PH} fill="#151B2E" />
              <rect x={PX} y={PY} width={PW} height={PH} fill="url(#ph-gl)" opacity={0.25} />
              <circle cx={PX + PW / 2} cy={PY + 270} r={110 + Math.sin(t * 3) * 4} fill={C.terra} />
              <circle cx={PX + PW / 2} cy={PY + 245} r={44} fill="#3A1C12" />
              <path d={`M ${PX + PW / 2 - 74} ${PY + 360} q 74 -100 148 0 Z`} fill="#3A1C12" />
              {/* pelo largo del avatar */}
              <path d={`M ${PX + PW / 2 - 46} ${PY + 236} q -10 74 -18 100 l 28 0 Z M ${PX + PW / 2 + 46} ${PY + 236} q 10 74 18 100 l -28 0 Z`} fill="#3A1C12" />
              <rect x={PX + PW / 2 - 110} y={PY + 420} width={220} height={20} rx={10} fill="#E4E7F0" opacity={0.85} />
              {[0, 1, 2].map((k) => (
                <circle
                  key={k}
                  cx={PX + PW / 2}
                  cy={PY + PH - 160}
                  r={56 + ((t * 40 + k * 30) % 90)}
                  fill="none"
                  stroke="#3FC47A"
                  strokeWidth={3}
                  opacity={0.5 * (1 - ((t * 40 + k * 30) % 90) / 90)}
                />
              ))}
              <circle cx={PX + PW / 2} cy={PY + PH - 160} r={56} fill="#2DB36A" />
              <path
                d={`M ${PX + PW / 2 - 20} ${PY + PH - 184} q -6 26 18 46 l 10 -10 l -10 -12 l -8 6 q -10 -10 -6 -24 l 8 -2 l -2 -14 Z`}
                fill="#fff"
              />
            </g>
          )}
          <rect x={PX} y={PY} width={PW} height={PH} fill="url(#ph-sheen)" />
          <rect x={PX} y={PY} width={PW} height={PH} fill="#000" opacity={dim} />
          {/* isla de cámara */}
          <rect x={PX + PW / 2 - 70} y={PY + 18} width={140} height={36} rx={18} fill="#050608" />
        </g>
        {/* pulgar derecho */}
        <g
          transform={`translate(${keys(t, [
            [t0, 880],
            [tAudio - 0.25, 880],
            [tAudio, 722],
            [tAudio + 1.1, 722],
            [tAudio + 1.4, 900],
            [tCall + 1.2, 900],
          ]) - thumbIn * 330} ${keys(t, [
            [t0, 1400],
            [tAudio - 0.25, 1400],
            [tAudio, 1172],
            [tAudio + 1.1, 1172],
            [tAudio + 1.4, 1420],
            [tCall + 1.2, 1420],
          ]) - thumbIn * 300})`}
        >
          <path d="M 0 0 C 30 -40, 90 -30, 120 10 L 330 260 L 220 380 L 10 80 C -20 50, -20 20, 0 0 Z" fill="#B97A57" />
          <path d="M 2 4 C 20 -16, 46 -18, 60 -6" stroke="#E8C0A0" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.6} />
          <path d="M 150 120 L 360 330 L 360 520 L 120 420 Z" fill="#2E5E50" />
        </g>
        {/* dedos izquierdos sobre el borde */}
        {[0, 1, 2].map((k) => (
          <rect key={k} x={PX - 46} y={PY + 480 + k * 92} width={62} height={70} rx={32} fill="#B97A57" />
        ))}
        <path d="M 40 1900 L 120 1460 C 140 1380, 200 1360, 240 1400 L 360 1900 Z" fill="#2E5E50" />
      </WL>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 55% at 50% 45%, rgba(0,0,0,0) 55%, rgba(4,6,16,0.7) 100%)'}} />
      <AbsoluteFill style={{background: screenGlow, mixBlendMode: 'soft-light', opacity: 0.12}} />
    </AbsoluteFill>
  );
};
