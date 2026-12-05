import React from 'react';
import {Camera, Layer, kf, noise, prog, outCubic, inOut, Dust, W, rnd} from '../kit';
import {Person, EL, CARMEN, Arm} from '../person';
import {Phone} from '../props';
import {BedroomBack} from './Bedroom';

const talk = (t: number, on: number, seed: number) => on * (0.18 + 0.5 * Math.abs(noise(t * 9, seed)) * (0.6 + 0.4 * Math.abs(Math.sin(t * 3.3))));

/** recorta y centra un "mundo" de 1080x1920 dentro de una franja horizontal */
const Panel: React.FC<{y0: number; y1: number; id: string; children: React.ReactNode}> = ({y0, y1, id, children}) => {
  if (y1 - y0 < 2) return null;
  return (
    <g>
      <defs>
        <clipPath id={`pn${id}`}>
          <rect x={0} y={y0} width={W} height={y1 - y0} />
        </clipPath>
      </defs>
      <g clipPath={`url(#pn${id})`}>
        <g transform={`translate(0 ${(y0 + y1) / 2 - 960})`}>{children}</g>
      </g>
    </g>
  );
};

const SmallPhone: React.FC<{rot: number}> = ({rot}) => (
  <g transform={`translate(${rot < 0 ? 16 : -16} -4) rotate(${rot}) scale(0.42 1)`}>
    <Phone id={`sp${rot}`} w={110} h={196} />
  </g>
);

const Kitchen: React.FC<{t: number}> = ({t}) => {
  const pend = Math.sin(t * 2.2) * 14;
  const lampSw = Math.sin(t * 0.9) * 2.5;
  return (
    <>
      <defs>
        <linearGradient id="kwall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a2330" />
          <stop offset="1" stopColor="#2a1320" />
        </linearGradient>
        <radialGradient id="kcone" cx="0.5" cy="0" r="1">
          <stop offset="0" stopColor="#ffd38a" stopOpacity={0.5} />
          <stop offset="1" stopColor="#ffd38a" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="knight" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b2550" />
          <stop offset="1" stopColor="#2f3f7a" />
        </linearGradient>
      </defs>
      <Layer d={0.3}>
        <rect x={-600} y={-600} width={2300} height={3200} fill="url(#kwall)" />
        {/* azulejos */}
        {Array.from({length: 9}).map((_, r) =>
          Array.from({length: 16}).map((_, c) => (
            <rect key={`${r}-${c}`} x={-260 + c * 100 + (r % 2) * 50} y={1080 + r * 60} width={92} height={52} rx={6} fill="#6b3442" opacity={0.35} />
          )),
        )}
        {/* ventana con noche */}
        <g transform="translate(40 420)">
          <rect width={300} height={380} fill="url(#knight)" />
          {Array.from({length: 14}).map((_, i) => (
            <circle key={i} cx={20 + rnd(i) * 260} cy={20 + rnd(i + 4) * 240} r={2 + rnd(i + 8) * 2} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(t * 1.5 + i))} />
          ))}
          <rect x={-12} y={-12} width={324} height={404} fill="none" stroke="#6b3b2c" strokeWidth={24} />
          <rect x={140} width={20} height={380} fill="#6b3b2c" />
          <rect x={-30} y={380} width={360} height={26} rx={6} fill="#7d4a36" />
          <rect x={200} y={330} width={60} height={50} rx={8} fill="#c2603e" />
          {[0, 1, 2].map((i) => <ellipse key={i} cx={215 + i * 16} cy={316 - i * 6 + noise(t * 0.7, i) * 3} rx={14} ry={26} fill="#6f9a62" transform={`rotate(${-20 + i * 20} ${215 + i * 16} 330)`} />)}
        </g>
        {/* repisa con frascos */}
        <g transform="translate(640 470)">
          <rect x={-40} y={60} width={420} height={18} rx={6} fill="#7d4a36" />
          {[0, 1, 2, 3].map((i) => (
            <g key={i} transform={`translate(${i * 95} 0)`}>
              <rect x={0} y={-10 + (i % 2) * 14} width={64} height={70 - (i % 2) * 14} rx={12} fill={['#f4c542', '#d68b45', '#8fa37e', '#e8b9a0'][i]} opacity={0.85} />
              <rect x={6} y={-20 + (i % 2) * 14} width={52} height={14} rx={5} fill="#5a3326" />
            </g>
          ))}
        </g>
        {/* reloj de pared con péndulo: el silencio se oye */}
        <g transform="translate(860 230)">
          <rect x={-60} y={-70} width={120} height={300} rx={24} fill="#5a3326" />
          <circle r={48} fill="#f4ead5" />
          <circle r={48} fill="none" stroke="#d9a441" strokeWidth={6} />
          <path d={`M 0 0 L ${Math.sin(t * 0.1) * 30} ${-Math.cos(t * 0.1) * 30}`} stroke="#3a2219" strokeWidth={5} strokeLinecap="round" />
          <path d={`M 0 0 L ${Math.sin(t * 1.05) * 38} ${-Math.cos(t * 1.05) * 38}`} stroke="#a8392a" strokeWidth={3} strokeLinecap="round" />
          <g transform={`translate(0 60) rotate(${pend})`}>
            <rect x={-3} y={0} width={6} height={110} fill="#d9a441" />
            <circle cx={0} cy={118} r={18} fill="#d9a441" />
          </g>
        </g>
        {/* nevera con fotos imantadas */}
        <g transform="translate(1000 900)">
          <rect x={0} y={-200} width={300} height={900} rx={30} fill="#c9c0b0" />
          <rect x={20} y={-150} width={110} height={130} rx={4} fill="#fff" transform="rotate(-6 75 -85)" />
          <rect x={30} y={-140} width={90} height={90} fill="#e99a7d" transform="rotate(-6 75 -85)" />
          <circle cx={62} cy={-100} r={12} fill="#2a1a20" />
          <circle cx={88} cy={-100} r={12} fill="#3a2219" />
        </g>
      </Layer>
      {/* lámpara colgante con cono de luz */}
      <Layer d={0.6}>
        <g transform={`translate(540 0) rotate(${lampSw})`}>
          <rect x={-3} y={-400} width={6} height={560} fill="#2a1418" />
          <path d="M -90 220 L 90 220 L 50 150 L -50 150 Z" fill="#d9a441" />
          <ellipse cx={0} cy={222} rx={90} ry={14} fill="#fff1c9" />
          <path d="M -90 222 L 90 222 L 420 1500 L -420 1500 Z" fill="url(#kcone)" opacity={0.55} style={{mixBlendMode: 'screen'}} />
        </g>
        <Dust t={t} n={30} x={200} y={260} w={700} h={1100} color="#ffe1a8" size={2.6} op={0.6} seed={5} />
      </Layer>
    </>
  );
};

/** Taza con vapor y la mesa (primer plano de la cocina) */
const Table: React.FC<{t: number; stir: number}> = ({t, stir}) => (
  <g>
    <rect x={-200} y={1420} width={1500} height={600} fill="#6b3b2c" />
    <rect x={-200} y={1420} width={1500} height={26} fill="#8a5038" />
    {/* tetera */}
    <g transform="translate(860 1340)">
      <ellipse cx={0} cy={20} rx={110} ry={90} fill="#3e6e78" />
      <rect x={-30} y={-80} width={60} height={20} rx={8} fill="#2f5560" />
      <path d="M 100 0 Q 170 -40 180 -70" stroke="#3e6e78" strokeWidth={22} strokeLinecap="round" fill="none" />
      <path d="M -100 -10 Q -160 10 -110 60" stroke="#2f5560" strokeWidth={16} fill="none" />
    </g>
    {/* vapor */}
    {[0, 1, 2].map((i) => {
      const k = ((t * 0.35 + i / 3) % 1);
      return (
        <path key={i} d={`M ${640 + i * 18} ${1330 - k * 220} q ${20 + noise(t + i, i) * 20} -40 0 -80 q ${-20} -40 0 -80`} stroke="#fff6e6" strokeWidth={10} strokeLinecap="round" fill="none" opacity={Math.sin(Math.PI * k) * 0.35} />
      );
    })}
    {/* taza */}
    <g transform="translate(650 1400)">
      <path d="M -70 -60 L 70 -60 L 58 30 Q 0 46 -58 30 Z" fill="#f1e6cc" />
      <ellipse cx={0} cy={-60} rx={70} ry={16} fill="#a86a3a" />
      <path d="M 66 -40 Q 110 -30 64 10" stroke="#f1e6cc" strokeWidth={12} fill="none" />
      <path d="M -40 -20 L 40 -20" stroke="#c2603e" strokeWidth={6} />
      {/* cuchara girando */}
      <line x1={Math.cos(stir) * 26} y1={-60 + Math.sin(stir) * 6} x2={Math.cos(stir) * 26 - 30} y2={-190} stroke="#cfd3dc" strokeWidth={8} strokeLinecap="round" />
    </g>
  </g>
);

export const splitAt = (t: number) => kf(t, [[0, 1920], [0.75, 960, outCubic], [3.25, 960], [3.85, 1250], [9.35, 1250], [9.95, 820], [14, 820]]);

// Escena 2: pantalla dividida. Arriba él (azul, mintiendo); abajo ella (cálida, sabe).
export const S2Split: React.FC<{t: number; gt: number}> = ({t, gt}) => {
  const split = splitAt(t);
  // --- él ---
  const lying = talk(t, prog(t, 3.35, 3.5) * (1 - prog(t, 9.1, 9.25)), 3);
  const thumbs = prog(t, 8.1, 8.55, outCubic) * (1 - prog(t, 9.6, 10.2));
  const armL: Arm = {
    e: kf(t, [[8.1, [-150, 230]], [8.55, [-175, 150]], [9.6, [-175, 150]], [10.2, [-150, 230]]]) as [number, number],
    h: kf(t, [[8.1, [-60, 330]], [8.55, [-120, 10]], [9.6, [-120, 10]], [10.2, [-60, 330]]]) as [number, number],
  };
  const thumb = thumbs > 0.01 ? <ellipse cx={4} cy={-30 * thumbs} rx={10} ry={20 * thumbs} fill={EL.skin} stroke={EL.skinSh} strokeWidth={2} /> : null;
  const elPose = {
    armR: {e: [170, 110], h: [70, -96]} as Arm,
    itemR: <SmallPhone rot={-18} />,
    armL,
    itemL: thumb,
    open: lying,
    smile: kf(t, [[0, 0.1], [1, 0], [3.3, -0.1], [4.6, 0.55], [7.5, 0.8], [9.3, 0.9], [10.5, 0.05], [13.8, -0.15]]),
    brow: kf(t, [[0, 0.2], [1.2, 0.45], [3.2, -0.3], [4.8, 0.5], [8.8, 0.8], [10.5, -0.2], [13.8, -0.5]]),
    lookX: kf(t, [[0, -0.3], [3.4, 0.1], [6, 0.6], [8.3, 0.1], [10.4, -0.7], [11.4, 0.7], [12.4, -0.6], [13.6, 0.4]]),
    lookY: kf(t, [[0, 0], [4, -0.3], [9, 0], [13, 0.2]]),
    eyeClose: kf(t, [[0, 0], [7.5, 0.25], [9.3, 0.35], [10, 0]]),
    headRot: kf(t, [[0, 6], [3.5, 3], [8.4, -4], [10.4, 6], [13.6, 2]]),
    turn: kf(t, [[0, 0.2], [4, 0], [8, -0.15], [10.4, 0.2]]),
    sweat: prog(t, 6.2, 6.9) * 0.6 + prog(t, 10.2, 11) * 0.4,
    blush: prog(t, 8.6, 9.4) * 0.7,
  };
  const topCam = {
    x: kf(t, [[0, 560], [3.3, 545], [9.3, 540], [13.8, 545]]),
    y: kf(t, [[0, 830], [0.75, 612], [3.3, 618], [3.85, 625], [9.3, 640], [9.95, 630], [13.8, 640]]),
    z: kf(t, [[0, 1.5], [3.3, 1.5], [3.85, 1.35], [9.3, 1.18], [9.95, 1.55], [13.8, 1.62]]),
  };

  // --- Carmen ---
  const asks = talk(t, prog(t, 0.15, 0.3) * (1 - prog(t, 2.85, 3.0)), 8);
  const stir = t * 5.5 * (1 - prog(t, 9.3, 9.8));
  const carmenPose = {
    armL: {e: [-175, 110], h: [-72, -96]} as Arm,
    itemL: <SmallPhone rot={18} />,
    armR: {e: [175, 250], h: [kf(t, [[0, 112], [9.3, 112], [9.8, 135]]) + Math.cos(stir) * 14, 330 + Math.sin(stir) * 4]} as Arm,
    open: asks,
    smile: kf(t, [[0, 0.45], [3, 0.35], [9.2, 0.1], [10.4, 0.0], [11.6, 0.45], [13.8, 0.55]]),
    brow: kf(t, [[0, 0.15], [3, 0], [9.4, -0.1]]),
    browR: kf(t, [[9.3, 0], [10.2, 1.1, outCubic], [13.8, 1.1]]),
    browL: kf(t, [[9.3, 0], [10.2, -0.3], [13.8, -0.3]]),
    eyeClose: kf(t, [[9.3, 0], [10.2, 0.3], [13.8, 0.3]]),
    lookX: kf(t, [[0, 0.1], [3, 0.3], [9.4, 0.0], [10.3, 0.55], [13.8, 0.5]]),
    headRot: kf(t, [[0, -4], [3, -2], [9.4, 0], [10.4, -8], [11.4, -5], [12.4, -8], [13.8, -6]]),
    turn: kf(t, [[0, -0.15], [10.3, 0.2]]),
  };
  const botCam = {
    x: kf(t, [[0, 540], [9.3, 545], [13.8, 560]]),
    y: kf(t, [[0, 947], [3.3, 947], [3.85, 900], [9.3, 900], [9.95, 937], [13.8, 930]]),
    z: kf(t, [[0, 1.12], [3.3, 1.15], [9.3, 1.18], [9.95, 1.5], [13.8, 1.68]]),
  };

  return (
    <g>
      <Panel y0={0} y1={split} id="top">
        <Camera cam={topCam} t={gt} shake={1.2}>
          <BedroomBack t={gt} id="s2" messy={prog(t, 4.0, 5.0)} />
          <Layer d={1}>
            <g transform="translate(520 900) scale(1.7)">
              <Person look={EL} t={gt} seed={1} pose={elPose} light={{side: 1, shadow: 0.45, shadowColor: '#0a0d26', rim: '#9fbaff', rimAmt: 0.7}} />
            </g>
          </Layer>
        </Camera>
      </Panel>
      <Panel y0={split} y1={1920} id="bot">
        <Camera cam={botCam} t={gt + 3} shake={0.9}>
          <Kitchen t={gt} />
          <Layer d={1}>
            <g transform="translate(540 1060) scale(1.55)">
              <Person look={CARMEN} t={gt} seed={2} pose={carmenPose} light={{side: -1, shadow: 0.3, shadowColor: '#2a0f18', rim: '#ffd38a', rimAmt: 0.55}} />
            </g>
          </Layer>
          <Layer d={1.15}>
            <Table t={gt} stir={stir} />
          </Layer>
        </Camera>
      </Panel>
      {/* divisor dorado con una señal que viaja */}
      {split < 1915 && (
        <g>
          <rect x={0} y={split - 3} width={W} height={6} fill="#f0b54a" filter="url(#softglow)" />
          {[0, 1, 2].map((i) => {
            const k = ((gt * 0.6 + i / 3) % 1);
            return <circle key={i} cx={k * W} cy={split} r={7} fill="#fff4d6" filter="url(#softglow)" opacity={Math.sin(Math.PI * k)} />;
          })}
        </g>
      )}
      {inOut(0) > 1 ? null : null}
    </g>
  );
};
