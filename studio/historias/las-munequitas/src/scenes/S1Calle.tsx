import React from 'react';
import {Camera, Layer, kf, noise, prog, clamp, outCubic, inOut, inOutSine, inCubic, Dust, rnd} from '../kit';
import {Figure, ELLA, EL, walkPose, mixPose, Pose, Sparkle} from '../fig';
import {Sky, Sea, Palafito, Palm, Moto, Bird, StringLights, PAL} from '../env';
import {Phone} from '../phone';
import {Doll} from '../doll';

// Escena 1 (0 - 5.3 s): gancho. Calle de casas de colores al atardecer. La cámara sigue a ella,
// se cruza con la mirada de él (apoyado en su moto), el celular vibra, ella sonríe.
export const GROUND = 1530;
const SC = 1.45; // escala de personajes

export function herX(t: number) {
  // camina y frena suavemente al final
  const v = 150;
  const stopT = 4.1;
  const x0 = -60;
  if (t < stopT) return x0 + v * t;
  const dt = Math.min(t - stopT, 1.2);
  return x0 + v * stopT + v * (dt - (dt * dt) / 2.4);
}

export const S1Calle: React.FC<{t: number}> = ({t}) => {
  const hx = herX(t);
  const walking = 1 - prog(t, 4.0, 4.8);
  const ph = (hx + 60) / 165;
  const hipY = GROUND - 212 * SC;

  // ---- actuación de ella ----
  const lookX = kf(t, [[0, 0.5], [1.7, 0.6], [2.2, 1], [2.75, 1], [3.05, -0.2], [3.4, -0.4], [4.0, 0.3], [4.35, 1], [5.4, 1]]);
  const lookY = kf(t, [[0, 0], [3.2, 0], [3.45, 1], [4.0, 0.8], [4.3, -0.1]]);
  const turn = kf(t, [[0, 0.25], [2.1, 0.45], [2.8, 0.45], [3.1, -0.1], [4.0, 0], [4.4, 0.5]]);
  const smile = kf(t, [[0, 0.1], [2.25, 0.05], [2.6, 0.35], [3.1, 0.1], [3.6, 0.3], [4.4, 0.95], [5.4, 1]]);
  const brow = kf(t, [[0, 0], [2.2, 0.45], [2.7, 0.1], [3.4, 0.3], [4.4, 0.2]]);
  const blush = kf(t, [[0, 0], [2.4, 0.5], [3, 0.2], [4.5, 0.8]]);
  // brazo izquierdo (pantalla) sube el celular cuando vibra
  const raise = prog(t, 3.25, 3.65, outCubic) * (1 - prog(t, 4.6, 5.2, inOut) * 0.4);
  const walkP = walkPose(ph, walking, 1);
  const stand: Pose = {lean: -2, bob: 0, legL: {a: -4, b: 2}, legR: {a: 8, b: -4}, armL: {a: -10, b: 8}, armR: {a: 18, b: -14}};
  let pose = mixPose(stand, walkP, walking);
  const armPhone = {a: kf(t, [[3.2, pose.armL!.a], [3.65, 38], [4.4, 30], [5.4, 26]]), b: kf(t, [[3.2, pose.armL!.b], [3.65, 118], [4.4, 112], [5.4, 108]])};
  const armL = raise > 0 ? {a: armPhone.a, b: armPhone.b} : pose.armL;
  const buzz = t > 3.05 && t < 4.3 && (t * 1.6) % 1 < 0.55 ? 1 : 0;
  const vib = buzz * Math.sin(t * 90) * 3;
  const phone = (
    <g transform={`translate(4 -6) rotate(${-30 + raise * 40 + vib})`}>
      <Phone id="s1p" w={44} h={88} glow={buzz * 0.9 + raise * 0.4} glowColor="#ffe3b0">
        <rect width={34} height={78} fill="#2a1d5c" />
        <rect x={4} y={22} width={26} height={12} rx={4} fill="#fff" opacity={0.85 * raise} />
        <circle cx={17} cy={12} r={5} fill="#3ae0ff" opacity={raise} />
      </Phone>
    </g>
  );
  pose = {...pose, armL, itemL: phone, wind: 0.6, face: {lookX, lookY, turn, smile, brow, blush}};

  // ---- él: apoyado en la moto, seguro de sí mismo ----
  const ex = 1010;
  const hisLook = kf(t, [[0, -0.2], [1.6, -0.5], [2.1, -1], [5.4, -1]]);
  const hisSmirk = kf(t, [[0, 0.3], [2.2, 0.4], [2.5, 1], [5.4, 1]]);
  const hisBrow = kf(t, [[0, 0], [2.2, 0.6], [2.7, 0.2]]);
  const hisPose: Pose = {
    lean: -6 + noise(t * 0.5, 9) * 1.5,
    headTilt: kf(t, [[0, -3], [2.3, -7], [3, -5]]),
    legL: {a: 24, b: -6},
    legR: {a: -6, b: 4},
    armL: {a: -40, b: -60},
    armR: {a: 30, b: -20},
    face: {lookX: hisLook, smirk: hisSmirk, smile: 0.25, brow: hisBrow, turn: -0.45},
    wind: 0.3,
  };

  // ---- cámara: travelling lateral que sigue a ella y se acerca a su sonrisa ----
  const cam = {
    x: kf(t, [[0, 260], [2.3, 660, inOutSine], [3.4, herX(3.4) + 110], [4.4, herX(4.4) + 120], [5.35, herX(5.35) + 100]]),
    y: kf(t, [[0, 1120], [2.2, 1100], [3.4, 1030], [4.4, 890], [4.95, 880], [5.35, 120, inCubic]]),
    z: kf(t, [[0, 1.2], [2.3, 1.06], [3.4, 1.3], [4.5, 1.68], [5.35, 1.6]]),
    r: kf(t, [[0, -0.6], [2.2, 0.4], [4.5, -0.8]]),
  };
  const sunX = 1700;
  const sunY = 620;

  return (
    <Camera cam={cam} t={t}>
      {/* cielo */}
      <Layer d={0.08}>
        <Sky t={t} id="s1" stops={['#30418f', '#7a5bb0', '#e8576a', '#ff9f45', '#ffd166']} x={-800} y={-1600} w={3000} h={2500} sun={{x: 860, y: sunY + 40, r: 70, glow: 1.2}} clouds={7} />
        {Array.from({length: 5}).map((_, i) => <Bird key={i} t={t + i * 0.3} x={200 + i * 120 + t * 30} y={300 + (i % 2) * 50} s={0.6 + (i % 3) * 0.15} seed={i} color="#3a1f3a" />)}
      </Layer>
      {/* mar al fondo, palafitos lejanos */}
      <Layer d={0.25}>
        <Sea t={t} id="s1" y={760} top="#ff9f62" bottom="#c4577a" sunX={820} lines={20} />
        {Array.from({length: 9}).map((_, i) => (
          <g key={i} opacity={0.9}>
            <Palafito t={t} x={-300 + i * 220} y={790} w={150 + (i % 3) * 30} h={110} seed={i + 3} stilts={40} shade={0.45} laundry={false} plants={false} balcony={false} rim="#ffcf7a" />
          </g>
        ))}
      </Layer>
      {/* rayos de sol entre casas */}
      <Layer d={0.5}>
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M ${640 + i * 160} 640 L ${-200 + i * 420} 1900 L ${100 + i * 420} 1900 Z`} fill="#ffd28a" opacity={0.08 + 0.04 * Math.sin(t * 0.8 + i)} />
        ))}
      </Layer>
      {/* fila de casas de colores (plano medio) */}
      <Layer d={0.72}>
        <rect x={-1200} y={1290} width={4200} height={600} fill="#b8643e" />
        {[-520, -150, 230, 610, 990, 1370, 1750, 2130].map((x, i) => (
          <Palafito key={i} t={t} x={x} y={1300} w={330 + (i % 2) * 40} h={430 + (i % 3) * 40} seed={i} stilts={24} shade={0.24} music={i === 3 ? 1 : 0} dancers={i === 3 ? 1 : 0} rim="#ffcf7a" />
        ))}
        {[-330, 420, 1180, 1940].map((x, i) => <Palm key={i} t={t} x={x} y={1300} h={760 + (i % 2) * 80} seed={i + 2} lean={0.1 - (i % 2) * 0.2} />)}
        <StringLights t={t} x0={-400} y0={900} x1={700} y1={880} sag={70} n={12} on={0.55} />
        <StringLights t={t} x0={700} y0={880} x1={1900} y1={910} sag={80} n={13} on={0.55} seed={3} />
        {/* vecinos en los balcones (siluetas a contraluz que se mecen con la música) */}
        {[[-150, 1095], [990, 1080], [1750, 1090]].map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y + Math.abs(Math.sin(t * 5.4 + i)) * -4}) rotate(${Math.sin(t * 2.7 + i) * 4})`}>
            <path d="M -22 0 L -18 -70 C -18 -84 18 -84 18 -70 L 22 0 Z" fill="#3a1a2a" />
            <circle cx={0} cy={-98} r={17} fill="#3a1a2a" />
            <path d={`M 16 -60 L ${40 + Math.sin(t * 5.4 + i) * 8} ${-100 - Math.abs(Math.sin(t * 5.4 + i)) * 10}`} stroke="#3a1a2a" strokeWidth={10} strokeLinecap="round" />
            <circle cx={6} cy={-100} r={15} fill="none" stroke="#ffcf7a" strokeWidth={3} opacity={0.6} strokeDasharray="22 100" />
          </g>
        ))}
        {/* niño en bicicleta que cruza al fondo */}
        <g transform={`translate(${-300 + t * 260} 1290)`}>
          {[-34, 34].map((x) => <circle key={x} cx={x} cy={-24} r={24} fill="none" stroke="#3a1a2a" strokeWidth={5} />)}
          <path d="M -34 -24 L -4 -56 L 34 -24 M -4 -56 L 22 -60" stroke="#3a1a2a" strokeWidth={5} fill="none" />
          <path d={`M -6 -60 L -4 -100`} stroke="#3a1a2a" strokeWidth={14} strokeLinecap="round" />
          <circle cx={-2} cy={-116} r={13} fill="#3a1a2a" />
          <path d={`M -4 -64 L ${-14 + Math.sin(t * 9) * 10} -30`} stroke="#3a1a2a" strokeWidth={8} strokeLinecap="round" />
        </g>
        {/* contraluz: neblina cálida arriba, sombra fresca abajo */}
        <defs>
          <linearGradient id="s1haze" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffb36b" stopOpacity={0.35} />
            <stop offset="0.55" stopColor="#ffb36b" stopOpacity={0.05} />
            <stop offset="1" stopColor="#3a1a3a" stopOpacity={0.35} />
          </linearGradient>
        </defs>
        <rect x={-1200} y={600} width={4200} height={720} fill="url(#s1haze)" />
        {/* la muñeca de trapo en el alféizar de una ventana */}
        <g transform="translate(660 1035)">
          <rect x={-70} y={0} width={140} height={14} fill="#f4e3c1" />
          <Doll t={t} mood="feliz" s={1.25} seed={4} lightAmt={0.6} />
        </g>
      </Layer>
      {/* calle */}
      <Layer d={1}>
        <defs>
          <linearGradient id="s1street" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#c9744a" />
            <stop offset="1" stopColor="#7a3f2e" />
          </linearGradient>
        </defs>
        <rect x={-1400} y={GROUND - 40} width={4600} height={900} fill="url(#s1street)" />
        {/* andén con bordillo y losas */}
        <rect x={-1400} y={GROUND - 60} width={4600} height={26} fill="#d9946a" />
        <rect x={-1400} y={GROUND - 36} width={4600} height={8} fill="#8a4a34" />
        {Array.from({length: 30}).map((_, i) => <rect key={i} x={-1400 + i * 160} y={GROUND - 60} width={3} height={26} fill="#a8603f" />)}
        {Array.from({length: 6}).map((_, i) => (
          <path key={'tr' + i} d={`M -1400 ${GROUND + 150 + i * 70} Q 700 ${GROUND + 130 + i * 74} 3200 ${GROUND + 160 + i * 70}`} stroke="#6a3426" strokeWidth={3} opacity={0.25} fill="none" strokeDasharray="40 30" />
        ))}
        {/* charco con reflejo del cielo */}
        <ellipse cx={900} cy={GROUND + 120} rx={230} ry={34} fill="#ffb36b" opacity={0.55} />
        <ellipse cx={900} cy={GROUND + 120} rx={230} ry={34} fill="#fff" opacity={0.12 + 0.06 * Math.sin(t * 3)} />
        {Array.from({length: 26}).map((_, i) => (
          <ellipse key={i} cx={-400 + i * 140 + rnd(i) * 60} cy={GROUND + 40 + rnd(i + 3) * 260} rx={10 + rnd(i) * 20} ry={4} fill="#5a2e22" opacity={0.35} />
        ))}
        {/* sombras largas de atardecer */}
        <ellipse cx={hx - 120} cy={GROUND + 6} rx={200} ry={20} fill="#3a1a22" opacity={0.35} transform={`skewX(-40)`} />
        {/* moto y él */}
        <g transform={`translate(${ex + 60} ${GROUND - 64})`}>
          <Moto t={t} s={1.15} />
        </g>
        <g transform={`translate(${ex - 10} ${hipY + 12}) scale(${SC})`}>
          <Figure look={EL} t={t} seed={2} pose={hisPose} light={{side: 1, shadow: 0.45, shadowColor: '#2a0f2a', rim: '#ffcf7a', rimAmt: 0.9}} />
        </g>
        {/* destello de la cadena cuando la mira */}
        {t > 2.2 && t < 3.0 && <Sparkle x={ex - 10} y={hipY + 12 - 120 * SC} s={40 * Math.sin(((t - 2.2) / 0.8) * Math.PI)} />}
        {/* ella */}
        <g transform={`translate(${hx} ${hipY}) scale(${SC})`}>
          <Figure look={ELLA} t={t} seed={1} pose={pose} light={{side: 1, shadow: 0.4, shadowColor: '#2a0f2a', rim: '#ffd28a', rimAmt: 1, glow: '#ffe3b0', glowAmt: raise * 0.5 + buzz * 0.2}} />
        </g>
        {/* ondas de vibración del celular */}
        {buzz > 0 && (
          <g transform={`translate(${hx + 40} ${hipY - 220})`} opacity={0.85}>
            {[0, 1].map((i) => (
              <g key={i}>
                <path d={`M ${-58 - i * 22} -30 Q ${-74 - i * 22} 0 ${-58 - i * 22} 30`} stroke="#fff1c8" strokeWidth={6} strokeLinecap="round" fill="none" />
                <path d={`M ${58 + i * 22} -30 Q ${74 + i * 22} 0 ${58 + i * 22} 30`} stroke="#fff1c8" strokeWidth={6} strokeLinecap="round" fill="none" />
              </g>
            ))}
          </g>
        )}
        {/* polvo dorado en el aire */}
        <Dust t={t} n={46} x={-200} y={500} w={2400} h={1100} color="#ffe6b0" size={3.2} op={0.55} drift={0.6} seed={1} />
      </Layer>
      {/* primer plano: poste, cables y matas desenfocados */}
      <Layer d={1.55} blur={10}>
        <rect x={60} y={-600} width={46} height={2700} fill="#2a1520" />
        <path d={`M -400 120 Q 400 ${260 + noise(t, 3) * 10} 1400 140`} stroke="#1b0f18" strokeWidth={6} fill="none" />
        <path d={`M -400 180 Q 500 ${330 + noise(t, 5) * 10} 1600 200`} stroke="#1b0f18" strokeWidth={4} fill="none" />
        {Array.from({length: 7}).map((_, i) => (
          <path key={i} d={`M ${1500 + i * 30} 2000 Q ${1480 + i * 40 + noise(t + i, 2) * 30} ${1600 - i * 30} ${1420 + i * 60} ${1450 - i * 40}`} stroke={i % 2 ? PAL.green : PAL.green2} strokeWidth={34} strokeLinecap="round" fill="none" />
        ))}
      </Layer>
      {/* calidez del atardecer */}
      <Layer d={0}>
        <rect x={0} y={0} width={1080} height={1920} fill="#ff9f45" opacity={0.08} style={{mixBlendMode: 'soft-light'}} />
      </Layer>
    </Camera>
  );
};

export const s1Ease = clamp;
