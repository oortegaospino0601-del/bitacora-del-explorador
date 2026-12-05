import React from 'react';
import {Camera, Layer, kf, noise, prog, outCubic, inOut, Dust, rnd, clamp} from '../kit';
import {Person, EL, MAMA, NINO, Arm} from '../person';
import {Phone, VoiceNoteScreen} from '../props';

const CUT = 3.65; // cambio de plano: de la mamá a él

/** sala de la mamá: lámpara de pie, sillón, gato, fotos */
const LivingRoom: React.FC<{t: number}> = ({t}) => (
  <>
    <defs>
      <linearGradient id="lrwall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#4b1f2a" />
        <stop offset="1" stopColor="#2b1018" />
      </linearGradient>
      <radialGradient id="lrlamp" cx="0.5" cy="0.4" r="0.6">
        <stop offset="0" stopColor="#ffd38a" stopOpacity={0.55} />
        <stop offset="1" stopColor="#ffd38a" stopOpacity={0} />
      </radialGradient>
      <pattern id="paper" width="60" height="60" patternUnits="userSpaceOnUse">
        <path d="M 30 6 L 40 30 L 30 54 L 20 30 Z" fill="#5c2634" />
      </pattern>
    </defs>
    <Layer d={0.25}>
      <rect x={-600} y={-600} width={2300} height={3200} fill="url(#lrwall)" />
      <rect x={-600} y={-600} width={2300} height={1900} fill="url(#paper)" opacity={0.6} />
      {/* ventana con estrellas y cortina */}
      <g transform="translate(700 320)">
        <rect width={320} height={460} fill="#1c2756" />
        {Array.from({length: 16}).map((_, i) => (
          <circle key={i} cx={20 + rnd(i + 30) * 280} cy={20 + rnd(i + 50) * 300} r={2 + rnd(i) * 2} fill="#fff" opacity={0.35 + 0.6 * Math.abs(Math.sin(t * 1.3 + i))} />
        ))}
        <circle cx={240} cy={90} r={30} fill="#f4f6ff" />
        <rect x={-14} y={-14} width={348} height={488} fill="none" stroke="#7d4a36" strokeWidth={26} />
      </g>
      <path d={`M 650 280 L 800 280 C ${780 + noise(t * 0.5, 2) * 24} 500 ${800 + noise(t * 0.4, 3) * 26} 700 ${770 + noise(t * 0.45, 4) * 30} 820 L 650 820 Z`} fill="#b85a3c" opacity={0.85} />
      {/* fotos en la pared: una de ella con él de niño */}
      <g transform={`translate(240 380) rotate(${-4 + noise(t * 0.2, 1)})`}>
        <rect x={-90} y={-110} width={180} height={220} rx={6} fill="#d9a441" />
        <rect x={-74} y={-94} width={148} height={188} fill="#f0c36a" />
        <g transform="translate(-25 40) scale(0.32)"><Person look={MAMA} t={0} seed={30} pose={{smile: 0.6, blink: false}} /></g>
        <g transform="translate(32 70) scale(0.26)"><Person look={NINO} t={0} seed={31} pose={{smile: 0.8, blink: false}} /></g>
      </g>
      <g transform="translate(460 300) rotate(5)">
        <rect x={-60} y={-70} width={120} height={140} rx={6} fill="#d9a441" />
        <rect x={-48} y={-58} width={96} height={116} fill="#7a8fd1" />
        <rect x={-48} y={20} width={96} height={38} fill="#a3162b" />
      </g>
    </Layer>
    <Layer d={0.55}>
      {/* lámpara de pie */}
      <g transform="translate(120 600)">
        <circle cx={40} cy={40} r={500} fill="url(#lrlamp)" style={{mixBlendMode: 'screen'}} opacity={0.9 + 0.1 * noise(t * 4, 6)} />
        <rect x={34} y={60} width={12} height={900} fill="#2a1418" />
        <path d="M -60 60 L 140 60 L 100 -80 L -20 -80 Z" fill="#f0c36a" />
        <path d="M -60 60 L 140 60 L 100 -80 L -20 -80 Z" fill="#fff1c9" opacity={0.35} />
      </g>
      {/* sillón */}
      <g transform="translate(540 1250)">
        <rect x={-380} y={-460} width={760} height={560} rx={120} fill="#7a1f33" />
        <rect x={-380} y={-460} width={760} height={80} rx={40} fill="#923048" />
        <rect x={-470} y={-160} width={170} height={480} rx={70} fill="#6a1a2c" />
        <rect x={300} y={-160} width={170} height={480} rx={70} fill="#6a1a2c" />
      </g>
      {/* gato dormido en el brazo del sillón, con la cola viva */}
      <g transform="translate(920 1090)">
        <ellipse cx={0} cy={0} rx={90} ry={46} fill="#2b2230" />
        <circle cx={-70} cy={-22} r={36} fill="#2b2230" />
        <path d="M -96 -48 L -88 -78 L -72 -52 Z M -60 -54 L -50 -80 L -40 -50 Z" fill="#2b2230" />
        <path d="M -82 -20 Q -76 -16 -70 -20 M -64 -20 Q -58 -16 -52 -20" stroke="#f0c36a" strokeWidth={3} fill="none" />
        <path d={`M 84 10 Q ${150 + Math.sin(t * 2.4) * 30} ${-10 + Math.cos(t * 2.4) * 20} ${130 + Math.sin(t * 2.4 + 1) * 40} ${-70 + Math.cos(t * 1.7) * 14}`} stroke="#2b2230" strokeWidth={20} strokeLinecap="round" fill="none" />
        <ellipse cx={0} cy={-8 + Math.sin(t * 2) * 2} rx={70} ry={30} fill="#3a2f40" opacity={0.5} />
      </g>
    </Layer>
  </>
);

/** cama vista desde arriba (cenital) */
const BedTop: React.FC<{t: number}> = ({t}) => {
  const sweep = (t * 18) % 400;
  return (
    <>
      <defs>
        <linearGradient id="sheet" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#24305f" />
          <stop offset="1" stopColor="#151c40" />
        </linearGradient>
      </defs>
      <Layer d={0.6}>
        <rect x={-600} y={-600} width={2300} height={3200} fill="url(#sheet)" />
        {Array.from({length: 7}).map((_, i) => (
          <path key={i} d={`M -200 ${200 + i * 260} C 200 ${160 + i * 260 + noise(t * 0.2, i) * 10} 700 ${260 + i * 260} 1300 ${200 + i * 260}`} stroke="#0f1533" strokeWidth={14} fill="none" opacity={0.5} />
        ))}
        {/* luz de persiana sobre la cama */}
        <g opacity={0.16} transform={`translate(${sweep - 200} 0) rotate(-24 540 960)`}>
          {Array.from({length: 7}).map((_, i) => <rect key={i} x={-200 + i * 90} y={-400} width={42} height={2800} fill="#a9c2ff" />)}
        </g>
      </Layer>
      <Layer d={0.85}>
        <rect x={190} y={300} width={700} height={420} rx={110} fill="#e7ecf7" />
        <path d="M 230 520 C 400 470 700 500 850 540" stroke="#c9d1e4" strokeWidth={10} fill="none" />
      </Layer>
    </>
  );
};

// Escena 5: le llega un audio de su propia mamá.
export const S5Audio: React.FC<{t: number; gt: number}> = ({t, gt}) => {
  const a = t < CUT + 0.4;
  const b = t > CUT - 0.4;
  const xf = prog(t, CUT - 0.35, CUT + 0.35, inOut);
  const talkM = 0.2 + 0.45 * Math.abs(noise(gt * 8.5, 4));

  // plano A: ella graba el audio
  const camA = {x: kf(t, [[0, 530], [CUT + 0.4, 580]]), y: kf(t, [[0, 900], [CUT + 0.4, 840]]), z: kf(t, [[0, 1.18], [CUT + 0.4, 1.42]])};
  const mamaPose = {
    armR: {e: [190, 170], h: [112, 10]} as Arm,
    itemR: (
      <g transform="translate(2 -52) rotate(10)">
        <Phone id="s5a" w={66} h={132} glow={0.7} glowColor="#ffd38a">
          <rect width={42} height={108} fill="#2a2036" />
          <circle cx={21} cy={54} r={12 + Math.sin(gt * 8) * 2.5} fill="#f4c542" />
          <circle cx={21} cy={54} r={18 + ((gt * 1.5) % 1) * 14} fill="none" stroke="#f4c542" strokeWidth={2} opacity={1 - ((gt * 1.5) % 1)} />
        </Phone>
      </g>
    ),
    armL: {e: [-150, 240], h: [-40, 320]} as Arm,
    open: talkM,
    smile: 0.55,
    eyeClose: 0.3,
    brow: -0.25,
    headRot: kf(t, [[0, 6], [2, 3], [CUT, 7]]),
    turn: 0.15,
    lookX: 0.3,
    lookY: 0.4,
  };

  // plano B: él acostado escucha (vista cenital)
  const p = clamp((t - CUT) / 3.5);
  const camB = {
    x: kf(t, [[CUT - 0.4, 540], [6.2, 520], [7.35, 494]]),
    y: kf(t, [[CUT - 0.4, 1020], [5.2, 900], [6.2, 820], [7.35, 690]]),
    z: kf(t, [[CUT - 0.4, 1.15], [6.2, 1.6], [7.35, 2.6, inOut]]),
    r: kf(t, [[CUT - 0.4, -7], [7.35, 0]]),
  };
  const elPose = {
    armR: {e: [120, 300], h: [60, 320]} as Arm,
    lookY: kf(t, [[CUT, 0.9], [4.6, 0.8], [5.2, 0], [7, -0.2]]),
    lookX: kf(t, [[CUT, 0.3], [5.2, 0]]),
    brow: kf(t, [[CUT, -0.6], [5, -0.3], [6, -0.5]]),
    smile: kf(t, [[CUT, -0.1], [4.6, 0.05], [5.2, 0.4], [7.3, 0.35]]),
    eyeClose: kf(t, [[CUT, 0.1], [5.2, 0.15], [6.4, 0.4], [7.1, 1, inOut]]),
    tear: prog(t, 5.9, 7.0),
    breath: 0.6,
    blink: t < 6.2,
  };

  return (
    <g>
      {a && (
        <g opacity={1 - xf}>
          <Camera cam={camA} t={gt}>
            <LivingRoom t={gt} />
            <Layer d={1}>
              <g transform="translate(520 1000) scale(1.5)">
                <Person look={MAMA} t={gt} seed={3} pose={mamaPose} light={{side: -1, shadow: 0.3, shadowColor: '#2a0b16', rim: '#ffd38a', rimAmt: 0.6, glow: '#ffd38a', glowAmt: 0.3}} />
              </g>
            </Layer>
            {/* su voz convertida en motas doradas que se van por la ventana */}
            <Layer d={1.1}>
              {Array.from({length: 26}).map((_, i) => {
                const k = ((gt * 0.32 + rnd(i)) % 1);
                const x = 600 + k * 520 + Math.sin(k * 7 + i) * 40;
                const y = 830 - k * 420 + Math.cos(k * 5 + i) * 30;
                return <circle key={i} cx={x} cy={y} r={3 + rnd(i + 2) * 5} fill="#ffe2a0" opacity={Math.sin(Math.PI * k) * 0.9} filter="url(#softglow)" />;
              })}
            </Layer>
          </Camera>
        </g>
      )}
      {b && (
        <g opacity={xf}>
          <Camera cam={camB} t={gt} shake={0.6}>
            <BedTop t={gt} />
            <Layer d={1}>
              <g transform="translate(540 900) scale(1.9)">
                <Person look={EL} t={gt} seed={1} pose={elPose} light={{side: 1, shadow: 0.4, shadowColor: '#0a0d26', glow: '#ffd38a', glowAmt: 0.55, rim: '#a9c2ff', rimAmt: 0.4}} />
                {/* cobija sobre el cuerpo */}
                <path d={`M -260 175 C -120 ${150 + Math.sin(gt * 1.6) * 4} 120 ${150 + Math.sin(gt * 1.6) * 4} 260 175 L 300 600 L -300 600 Z`} fill="#3a4a8a" />
                <path d="M -260 175 C -120 150 120 150 260 175" stroke="#5a6bb0" strokeWidth={14} fill="none" />
                {/* el teléfono con el audio, sobre la cobija, en su mano */}
                <g transform={`translate(10 300) rotate(${-6 + Math.sin(gt * 1.6) * 0.8})`}>
                  <Phone id="s5b" w={150} h={300} glow={0.8} glowColor="#ffd38a">
                    <VoiceNoteScreen w={126} h={276} t={gt} p={p} />
                  </Phone>
                  <ellipse cx={78} cy={60} rx={24} ry={40} fill={EL.skin} stroke={EL.skinSh} strokeWidth={2} />
                  <ellipse cx={-76} cy={80} rx={20} ry={34} fill={EL.skin} stroke={EL.skinSh} strokeWidth={2} />
                </g>
              </g>
            </Layer>
            <Layer d={1.25}>
              {Array.from({length: 18}).map((_, i) => {
                const k = ((gt * 0.25 + rnd(i + 40)) % 1);
                return <circle key={i} cx={300 + rnd(i) * 500 + Math.sin(k * 6 + i) * 30} cy={1200 - k * 700} r={3 + rnd(i + 5) * 4} fill="#ffe2a0" opacity={Math.sin(Math.PI * k) * 0.7 * (1 - prog(t, 6.8, 7.3))} filter="url(#softglow)" />;
              })}
            </Layer>
          </Camera>
        </g>
      )}
      {/* destello dorado que une los dos planos */}
      <rect x={0} y={0} width={1080} height={1920} fill="#ffcf86" opacity={Math.sin(Math.PI * xf) * 0.35} style={{mixBlendMode: 'screen'}} />
      <Dust t={gt} n={40} x={0} y={0} w={1080} h={1920} color="#ffe2a0" size={5} op={Math.sin(Math.PI * xf) * 0.9} seed={21} />
      {outCubic(0) > 1 ? null : null}
    </g>
  );
};
