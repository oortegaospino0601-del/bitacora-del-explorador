import React from 'react';
import {Camera, Layer, kf, noise, prog, outCubic, Dust, rnd, Bokeh} from '../kit';
import {Person, EL, ELLA, Arm} from '../person';
import {Seat, Beam} from '../props';

const Popcorn: React.FC<{t: number}> = ({t}) => (
  <g>
    <path d="M -62 -40 L 62 -40 L 48 90 L -48 90 Z" fill="#fff6e6" />
    {[-40, -10, 20].map((x) => <rect key={x} x={x} y={-40} width={16} height={130} fill="#d6283f" transform={`skewX(${x * -0.08})`} />)}
    {Array.from({length: 14}).map((_, i) => (
      <circle key={i} cx={-52 + (i % 7) * 17 + noise(t * 0.5, i) * 1.5} cy={-44 - Math.floor(i / 7) * 16 - rnd(i) * 8} r={14 + rnd(i + 3) * 4} fill={i % 3 ? '#fff4cf' : '#f7dd8f'} />
    ))}
  </g>
);

// Escena 4 (recuerdo): en el cine con ella; ella le roba las palomitas.
export const S4CineElla: React.FC<{t: number; gt: number}> = ({t, gt}) => {
  // luz de la película sobre ellos (cambia de color y parpadea)
  const fl = 0.75 + 0.25 * noise(gt * 3.2, 5);
  const hue = noise(gt * 0.7, 2);
  const filmCol = hue > 0.25 ? '#bcd3ff' : hue < -0.25 ? '#ffd2a1' : '#f4f0ff';

  const reach: Arm['h'] = kf(t, [[1.6, [-60, 330]], [2.1, [-150, 205]], [2.5, [-150, 200]], [3.05, [-8, -52]], [3.6, [-8, -52]], [4.2, [-60, 330]]]) as [number, number];
  const reachE: Arm['e'] = kf(t, [[1.6, [-150, 230]], [2.1, [-175, 260]], [2.5, [-175, 258]], [3.05, [-135, 130]], [3.6, [-135, 130]], [4.2, [-150, 230]]]) as [number, number];
  const holding = t > 2.4 && t < 3.6;
  const kernel = holding ? <circle cx={0} cy={-18} r={13} fill="#fff4cf" /> : null;

  const laugh = prog(t, 3.25, 3.6);
  const elPose = {
    turn: kf(t, [[0, 0], [2.45, 0], [2.75, 0.55, outCubic]]),
    headRot: kf(t, [[0, -2], [2.45, -2], [2.75, 9], [4.3, 7]]),
    lookX: kf(t, [[0, -0.1], [2.45, -0.1], [2.7, 1]]),
    lookY: kf(t, [[0, -0.6], [2.45, -0.5], [2.7, 0]]),
    brow: kf(t, [[0, 0], [2.6, 0], [2.85, 0.95], [3.3, 0.9], [3.6, 0.2]]),
    open: kf(t, [[2.6, 0], [2.85, 0.55], [3.3, 0.5], [3.6, 0.35], [4.3, 0.25]]) + laugh * 0.12 * Math.abs(Math.sin(gt * 14)),
    smile: kf(t, [[0, 0.45], [2.6, 0.4], [2.85, -0.3], [3.3, -0.2], [3.6, 1]]),
    eyeClose: laugh * 0.55,
    armR: {e: [150, 250], h: [95, 280]} as Arm,
    armL: {e: [-150, 240], h: [-80, 320]} as Arm,
    breath: 1 + laugh,
  };
  const ellaPose = {
    armL: {e: reachE, h: reach},
    itemL: kernel,
    armR: {e: [150, 240], h: [70, 320]} as Arm,
    lookX: kf(t, [[0, 0.1], [1.6, 0.1], [2.0, -1], [2.5, -0.2], [3.0, -1], [4.3, -0.9]]),
    lookY: kf(t, [[0, -0.5], [1.6, -0.5], [2.0, 0.4], [3.0, 0]]),
    turn: kf(t, [[0, 0], [1.7, -0.2], [3.0, -0.45]]),
    headRot: kf(t, [[0, 2], [1.8, -4], [3.0, -6], [3.6, -9]]),
    smile: kf(t, [[0, 0.5], [1.6, 0.5], [2.1, 0.75], [3.1, 0.9], [3.6, 1]]),
    open: kf(t, [[3.05, 0], [3.25, 0.45], [3.5, 0.2]]) + laugh * 0.15 * Math.abs(Math.sin(gt * 13 + 1)),
    eyeClose: kf(t, [[0, 0], [2.0, 0.15], [3.4, 0.5]]),
    brow: kf(t, [[0, 0], [2.0, 0.5], [3.0, 0.2]]),
    breath: 1 + laugh,
  };

  const cam = {
    x: kf(t, [[0, 545], [4.4, 548]]),
    y: kf(t, [[0, 1050], [4.4, 1110]]),
    z: kf(t, [[0, 0.98], [4.4, 1.32]]),
  };

  return (
    <Camera cam={cam} t={gt} shake={1.4}>
      <defs>
        <linearGradient id="s4wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a0a14" />
          <stop offset="1" stopColor="#2a0b16" />
        </linearGradient>
      </defs>
      <Layer d={0.2}>
        <rect x={-600} y={-600} width={2300} height={3200} fill="url(#s4wall)" />
        {/* ventanilla de la cabina de proyección */}
        <rect x={470} y={280} width={140} height={90} rx={10} fill="#ffe9c2" filter="url(#glow)" />
        {[0, 1].map((i) => <rect key={i} x={150 + i * 700} y={500} width={80} height={40} rx={20} fill="#d9a441" opacity={0.5 + 0.2 * Math.sin(gt * 2 + i)} filter="url(#softglow)" />)}
        {/* paneles de terciopelo en la pared */}
        {Array.from({length: 7}).map((_, i) => <rect key={i} x={-120 + i * 200} y={420} width={150} height={520} rx={20} fill="#3a0c18" opacity={0.6} />)}
      </Layer>
      <Layer d={0.45}>
        <Beam t={gt} x0={540} y0={330} x1={540} y1={1250} spread={760} id="s4" amt={0.55} flick={0.2} />
        {Array.from({length: 8}).map((_, i) => <Seat key={i} id={`r1${i}`} x={-60 + i * 170} y={860} s={0.55} light={fl * 0.4} />)}
      </Layer>
      <Layer d={0.7}>
        {Array.from({length: 7}).map((_, i) => <Seat key={i} id={`r2${i}`} x={-40 + i * 200} y={1000} s={0.78} light={fl * 0.5} />)}
      </Layer>
      <Layer d={1}>
        {[160, 400, 690, 930].map((x, i) => <Seat key={i} id={`r3${i}`} x={x} y={1400} s={1.3} light={fl * 0.6} />)}
        <g transform="translate(400 1230) scale(1.22)">
          <Person look={EL} t={gt} seed={1} pose={elPose} light={{side: 1, shadow: 0.35, shadowColor: '#1e0812', rim: '#ffe2b0', rimAmt: 0.7, glow: filmCol, glowAmt: 0.35 * fl}} />
        </g>
        <g transform="translate(690 1240) scale(1.18)">
          <Person look={ELLA} t={gt} seed={4} pose={ellaPose} light={{side: -1, shadow: 0.35, shadowColor: '#1e0812', rim: '#ffe2b0', rimAmt: 0.7, glow: filmCol, glowAmt: 0.35 * fl}} />
        </g>
        <g transform={`translate(535 1560) rotate(${noise(gt, 3) * 2})`}>
          <Popcorn t={gt} />
        </g>
        {/* palomitas que caen cuando ella roba */}
        {Array.from({length: 6}).map((_, i) => {
          const k = (t - 2.55 - i * 0.08) / 0.9;
          if (k < 0 || k > 1) return null;
          return <circle key={i} cx={540 + (rnd(i) - 0.5) * 80 + k * 40} cy={1480 + k * k * 300} r={11} fill="#fff4cf" opacity={1 - k} />;
        })}
      </Layer>
      {/* fila delantera desenfocada (espaldas de butacas) */}
      <Layer d={1.4} blur={10}>
        {[-40, 230, 500, 770, 1040].map((x, i) => <Seat key={i} id={`fg${i}`} x={x} y={1870} s={1.75} back light={0.1} />)}
      </Layer>
      {/* luz de la película sobre todo */}
      <Layer d={0}>
        <rect x={0} y={0} width={1080} height={1920} fill={filmCol} opacity={0.06 + 0.05 * fl} style={{mixBlendMode: 'screen'}} />
        <Bokeh t={gt} n={7} x={0} y={0} w={1080} h={700} colors={['#ffcf86', '#ff8f6a']} seed={9} op={0.18} rmin={60} rmax={130} />
        <Dust t={gt} n={18} x={0} y={0} w={1080} h={1920} size={2} op={0.4} seed={12} />
      </Layer>
    </Camera>
  );
};
