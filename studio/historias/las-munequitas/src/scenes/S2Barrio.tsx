import React from 'react';
import {Camera, Layer, kf, noise, prog, outCubic, inOut, inOutSine, inCubic, Dust, rnd, clamp} from '../kit';
import {Figure, ELLA, Pose} from '../fig';
import {Sky, Sea, Palafito, Palm, Boat, Bird, StringLights, Speaker, Crowd, PAL} from '../env';
import {Doll} from '../doll';

// Escena 2 (5.3 - 10.35 s): el barrio sobre el agua. La cámara baja del cielo (continúa el paneo
// vertical), recorre los palafitos llenos de música y empuja hasta el balcón de ella.
const HOUSE_X = 700;
const BASE_Y = 1500;

/** notas musicales dibujadas que salen de las ventanas */
const Notes: React.FC<{t: number; x: number; y: number; seed: number; color: string}> = ({t, x, y, seed, color}) => (
  <g>
    {[0, 1, 2].map((i) => {
      const k = ((t * 0.45 + i / 3 + rnd(seed)) % 1);
      const nx = x + Math.sin(k * 6 + seed) * 26 + k * 40;
      const ny = y - k * 180;
      return (
        <g key={i} transform={`translate(${nx} ${ny}) rotate(${Math.sin(k * 5) * 15}) scale(${0.8 + k * 0.5})`} opacity={Math.sin(k * Math.PI) * 0.9}>
          <ellipse cx={0} cy={0} rx={9} ry={7} fill={color} transform="rotate(-20)" />
          <rect x={7} y={-34} width={3.5} height={34} fill={color} />
          {i % 2 === 0 && <path d="M 10 -34 Q 26 -28 22 -14" stroke={color} strokeWidth={4} fill="none" />}
        </g>
      );
    })}
  </g>
);

export const S2Barrio: React.FC<{t: number; gt: number}> = ({t, gt}) => {
  // u: tiempo local (0 = 5.3 s)
  const u = t;
  const callT = 8.38 - 5.3; // "a ella la llamaban"
  const cam = {
    x: kf(u, [[0, 560], [0.9, 540, outCubic], [2.6, 600, inOutSine], [callT, 640], [4.6, HOUSE_X - 20], [5.05, HOUSE_X - 118, inCubic]]),
    y: kf(u, [[0, -600], [0.85, 1160, outCubic], [2.6, 1170], [callT, 1210], [4.6, 1150], [5.05, 1200]]),
    z: kf(u, [[0, 0.95], [0.85, 0.82, outCubic], [2.6, 0.9], [callT, 1.25, inOut], [4.6, 2.9, inOut], [5.05, 5.4, inCubic]]),
    r: kf(u, [[0, 2], [0.85, 0], [3, -0.5], [5, 0.6]]),
  };
  const night = 0.15;
  // ella en el balcón
  const lean = kf(u, [[0, 6], [callT, 6], [callT + 0.5, -4]]);
  const turnHead = kf(u, [[0, -0.4], [callT + 0.1, -0.4], [callT + 0.5, 0.5], [5, 0.4]]);
  const herPose: Pose = {
    lean,
    headTilt: kf(u, [[0, 4], [callT + 0.5, -3]]),
    legL: {a: -4, b: 2},
    legR: {a: 6, b: -3},
    armL: {a: kf(u, [[0, -40], [callT + 0.2, -40], [callT + 0.7, -150]]), b: kf(u, [[0, -60], [callT + 0.7, 10]])},
    armR: {a: 50, b: 70},
    face: {lookX: turnHead > 0 ? 1 : -0.6, turn: turnHead, smile: kf(u, [[0, 0.3], [callT + 0.4, 1]]), blush: kf(u, [[callT, 0.2], [callT + 0.6, 0.7]]), brow: 0.2},
    wind: 0.8,
  };
  const herLight = {side: -1, shadow: 0.35, shadowColor: '#2a0f2a', rim: '#ffd28a', rimAmt: 1};

  return (
    <Camera cam={cam} t={gt}>
      <Layer d={0.06}>
        <Sky t={gt} id="s2" x={-900} y={-2400} w={3200} h={3800} stops={['#1f2c78', '#30418f', '#7a5bb0', '#e8576a', '#ff9f45', '#ffd166']} sun={{x: 380, y: 1080, r: 64, glow: 1.3}} clouds={9} stars={30} />
        {Array.from({length: 6}).map((_, i) => <Bird key={i} t={gt + i * 0.37} x={-100 + i * 90 + gt * 26} y={700 + (i % 3) * 60 - i * 10} s={0.5 + (i % 2) * 0.2} seed={i} color="#3a1f3a" />)}
      </Layer>
      <Layer d={0.2}>
        <Sea t={gt} id="s2" y={1080} top="#ffad6b" bottom="#2f5f9a" sunX={420} lines={30} />
        {/* montañas lejanas de la costa */}
        <path d="M -900 1084 Q -500 1010 -200 1060 Q 100 990 400 1070 Q 800 1000 1100 1060 Q 1500 1010 2200 1084 Z" fill="#7a4a7a" opacity={0.6} />
      </Layer>
      {/* fila lejana de palafitos */}
      <Layer d={0.42}>
        {Array.from({length: 11}).map((_, i) => (
          <Palafito key={i} t={gt} x={-500 + i * 200} y={1130} w={140 + (i % 3) * 26} h={120 + (i % 2) * 30} seed={i + 5} stilts={36} shade={0.4} night={night} lights={0.8} laundry={false} plants={false} balcony={false} rim="#ffcf7a" />
        ))}
        <Boat t={gt} x={-200} y={1185} s={0.4} seed={2} />
        <Boat t={gt} x={1420} y={1190} s={0.45} seed={5} color="#3ae0ff" />
      </Layer>
      {/* fila media: casas con música, pasarelas de madera */}
      <Layer d={0.68}>
        <rect x={-1300} y={1330} width={4200} height={14} fill="#6a4026" />
        {[-700, -320, 60, 1260, 1640].map((x, i) => (
          <g key={i}>
            <Palafito t={gt} x={x} y={1330} w={300} h={300 + (i % 2) * 60} seed={i + 1} stilts={110} shade={0.22} night={night} lights={0.9} music={1} dancers={i % 2} rim="#ffcf7a" />
            <Notes t={gt} x={x + 40} y={1330 - 260} seed={i} color={i % 2 ? '#fff1c8' : PAL.neon} />
          </g>
        ))}
        {[-500, 860, 1450].map((x, i) => <Palm key={i} t={gt} x={x} y={1330} h={620} seed={i + 9} lean={i % 2 ? -0.15 : 0.12} />)}
        <Crowd t={gt} x={300} y={1325} w={520} n={7} s={0.55} color="#3a1a32" seed={2} rim="#ffcf7a" />
        <Speaker t={gt} x={860} y={1328} s={0.55} />
        <StringLights t={gt} x0={-400} y0={1010} x1={600} y1={1000} sag={60} n={12} on={0.8} />
        <StringLights t={gt} x0={600} y0={1000} x1={1700} y1={1020} sag={60} n={12} on={0.8} seed={2} />
      </Layer>
      {/* agua cercana con reflejos */}
      <Layer d={0.85}>
        <defs>
          <linearGradient id="s2near" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e08a72" />
            <stop offset="0.35" stopColor="#7a6aa0" />
            <stop offset="1" stopColor="#1d3f70" />
          </linearGradient>
        </defs>
        <rect x={-1500} y={1420} width={4600} height={1400} fill="url(#s2near)" />
        {Array.from({length: 40}).map((_, i) => {
          const y = 1440 + (i % 10) * 70 + rnd(i) * 30;
          const x = -900 + rnd(i * 3) * 3000 + Math.sin(gt * 0.8 + i) * 20;
          return <path key={i} d={`M ${x} ${y} q 40 -6 80 0`} stroke={i % 3 ? '#ffcf8a' : '#8fd0ff'} strokeWidth={3} fill="none" opacity={0.25 + 0.2 * Math.sin(gt * 2 + i)} />;
        })}
      </Layer>
      {/* casa de ella (plano principal) y vecinas */}
      <Layer d={1}>
        {/* reflejo invertido de las casas en el agua */}
        <g transform={`translate(0 ${BASE_Y * 2 + 120}) scale(1 -1)`} opacity={0.3} filter="url(#blur6)">
          <Palafito t={gt} x={HOUSE_X} y={BASE_Y} w={400} h={470} seed={3} stilts={60} shade={0.2} night={night} laundry={false} plants={false} />
          <Palafito t={gt} x={HOUSE_X - 520} y={BASE_Y} w={360} h={420} seed={6} stilts={60} shade={0.25} night={night} laundry={false} plants={false} />
        </g>
        <Palafito t={gt} x={HOUSE_X - 520} y={BASE_Y} w={360} h={420} seed={6} stilts={60} shade={0.25} night={night} lights={1} music={1} dancers={1} rim="#ffcf7a" />
        <Palafito t={gt} x={HOUSE_X + 520} y={BASE_Y} w={360} h={440} seed={4} stilts={60} shade={0.25} night={night} lights={1} music={1} rim="#ffcf7a" />
        <Palafito t={gt} x={HOUSE_X} y={BASE_Y} w={400} h={470} seed={3} stilts={60} shade={0.18} night={night} lights={1} laundry={false} rim="#ffcf7a" />
        {/* pasarela de madera que une las casas */}
        <rect x={-600} y={BASE_Y + 2} width={2600} height={18} fill="#7a4a2e" />
        {Array.from({length: 40}).map((_, i) => <rect key={i} x={-600 + i * 65} y={BASE_Y + 2} width={3} height={18} fill="#4a2a1a" />)}
        {/* lancha con pescador en el agua cercana */}
        <g transform={`translate(${-120 + u * 30} ${BASE_Y + 330})`}>
          <Boat t={gt} x={0} y={0} s={0.9} seed={7} color="#2fa36b" />
          <g transform={`translate(30 ${-40 + Math.sin(gt * 1.1 + 14) * 4})`}>
            <path d="M -18 0 L -14 -60 C -14 -74 14 -74 14 -60 L 18 0 Z" fill="#3a1a2a" />
            <circle cx={0} cy={-86} r={14} fill="#3a1a2a" />
            <path d="M -30 -92 L 30 -92 L 0 -112 Z" fill="#c9a26a" />
            <path d={`M 10 -50 L 120 ${-150 + Math.sin(gt) * 6}`} stroke="#3a1a2a" strokeWidth={4} />
            <path d={`M 120 ${-150 + Math.sin(gt) * 6} Q 150 -40 ${160 + Math.sin(gt * 0.7) * 6} 40`} stroke="#fff1c8" strokeWidth={1.5} fill="none" opacity={0.7} />
          </g>
        </g>
        {/* vecina que la llama desde el balcón de al lado */}
        <g transform={`translate(${HOUSE_X - 470} ${BASE_Y - 250})`}>
          <path d="M -26 0 L -22 -90 C -22 -108 22 -108 22 -90 L 26 0 Z" fill="#7a3b56" />
          <circle cx={0} cy={-126} r={21} fill="#5a3324" />
          <path d={`M 18 -80 L ${48 + Math.sin(gt * 9) * 10 * clamp((u - callT) * 3)} ${-150 - clamp((u - callT) * 3) * 20}`} stroke="#5a3324" strokeWidth={12} strokeLinecap="round" />
          <path d="M -24 -140 C -30 -170 30 -170 24 -140" fill="#2a1712" />
        </g>
        {/* ella en el balcón, recostada en la baranda */}
        <g transform={`translate(${HOUSE_X + 40} ${BASE_Y - 470 * 0.46 - 12}) scale(0.52)`}>
          <Figure look={ELLA} t={gt} seed={1} pose={herPose} light={herLight} />
        </g>
        {/* baranda delante de ella */}
        <rect x={HOUSE_X - 210} y={BASE_Y - 470 * 0.46} width={420} height={7} fill="#f4e3c1" />
        {Array.from({length: 19}).map((_, i) => <rect key={i} x={HOUSE_X - 206 + i * 22} y={BASE_Y - 470 * 0.46} width={4} height={74} fill="#f4e3c1" />)}
        {/* la muñeca sentada en la baranda */}
        <g transform={`translate(${HOUSE_X + 160} ${BASE_Y - 470 * 0.46})`}>
          <Doll t={gt} mood="feliz" to="timida" k={prog(u, callT + 0.4, callT + 1.0)} s={0.62} seed={5} lightAmt={0.6} />
        </g>
        <Dust t={gt} n={40} x={-200} y={700} w={1800} h={900} color="#ffe6b0" size={2.4} op={0.5} seed={2} />
      </Layer>
      {/* primer plano: pilote y cuerdas desenfocados */}
      <Layer d={1.6} blur={10}>
        <rect x={-80} y={1100} width={70} height={1400} fill="#2a1520" />
        <path d={`M -80 1300 Q 200 ${1380 + noise(gt, 2) * 14} 500 1500`} stroke="#3a2418" strokeWidth={10} fill="none" />
        {[0, 1, 2, 3].map((i) => <Bird key={i} t={gt + i} x={900 + i * 140 - u * 80} y={500 + i * 40} s={1.6} seed={i + 3} color="#2a1520" />)}
      </Layer>
      <Layer d={0}>
        <rect x={0} y={0} width={1080} height={1920} fill="#ff9f45" opacity={0.07} style={{mixBlendMode: 'soft-light'}} />
      </Layer>
    </Camera>
  );
};

export const s2 = inOut;
