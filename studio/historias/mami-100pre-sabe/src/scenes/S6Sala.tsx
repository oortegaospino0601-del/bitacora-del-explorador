import React from 'react';
import {Camera, Layer, kf, noise, prog, outCubic, outBack, inOut, Dust, rnd, clamp, lerp} from '../kit';
import {Person, EL, NINO, MAMA, ELLA, Arm} from '../person';
import {Seat, Beam, Curtain, Hearts} from '../props';
import {creditLines} from '../ui';

// tiempos locales (la escena empieza en 38.3 s)
const DISSOLVE0 = 6.75;
const DISSOLVE1 = 7.7;
const HOPE = 10.75; // la luz parpadea con esperanza
const LIVE = 12.45; // la pantalla se vuelve un live

const SX = 120;
const SY = 405;
const SWD = 840;
const SHT = 500;

const CREDITS = creditLines(60, 4);

/** Contenido de la pantalla de cine */
const ScreenContent: React.FC<{t: number; gt: number}> = ({t, gt}) => {
  const bonus = prog(t, 5.45, 5.8) * (1 - prog(t, DISSOLVE0, DISSOLVE1));
  const credits = 1 - bonus;
  const scroll = gt * 70;
  const hope = prog(t, HOPE, HOPE + 1.0);
  const live = prog(t, LIVE, LIVE + 0.7, inOut);
  return (
    <g>
      <defs>
        <clipPath id="scrclip">
          <rect x={SX} y={SY} width={SWD} height={SHT} />
        </clipPath>
        <linearGradient id="sunset" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff9a6a" />
          <stop offset="1" stopColor="#ffd98a" />
        </linearGradient>
        <radialGradient id="hopeglow" cx="0.5" cy="0.6" r="0.6">
          <stop offset="0" stopColor="#ffe2b0" stopOpacity={0.9} />
          <stop offset="1" stopColor="#ffe2b0" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="livescr" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5a2342" />
          <stop offset="1" stopColor="#24112e" />
        </linearGradient>
      </defs>
      <g clipPath="url(#scrclip)">
        <rect x={SX} y={SY} width={SWD} height={SHT} fill="#100c16" />
        {/* créditos que no se acaban (líneas ilegibles) */}
        <g opacity={credits * (1 - live)}>
          {CREDITS.map((c, i) => {
            const y = SY + SHT + 20 + i * 46 - (scroll % (60 * 46));
            if (y < SY - 40 || y > SY + SHT + 40) return null;
            const w = SWD * c.w * (c.h > 1 ? 0.6 : 0.8);
            return c.gap ? null : <rect key={i} x={SX + SWD / 2 - w / 2} y={y} width={w} height={10 * c.h} rx={5} fill="#f4ead5" opacity={c.h > 1 ? 0.95 : 0.7} />;
          })}
        </g>
        {/* escena extra tras los créditos (recuerdo de niño) */}
        <g opacity={bonus}>
          <rect x={SX} y={SY} width={SWD} height={SHT} fill="url(#sunset)" />
          <circle cx={SX + SWD / 2} cy={SY + SHT * 0.62} r={90} fill="#fff1c9" />
          <rect x={SX} y={SY + SHT * 0.66} width={SWD} height={SHT * 0.34} fill="#c4673f" />
          {[0, 1, 2].map((i) => {
            const bx = SX + ((gt * 120 + i * 220) % (SWD + 100)) - 50;
            const by = SY + 120 + i * 40 + Math.sin(gt * 4 + i) * 10;
            return <path key={i} d={`M ${bx - 22} ${by} Q ${bx - 11} ${by - 14 + Math.sin(gt * 12 + i) * 8} ${bx} ${by} Q ${bx + 11} ${by - 14 + Math.sin(gt * 12 + i) * 8} ${bx + 22} ${by}`} stroke="#5a2a3a" strokeWidth={5} fill="none" strokeLinecap="round" />;
          })}
        </g>
        {/* esperanza: una luz cálida y una silueta que podría ser ella */}
        <g opacity={hope * (1 - live)}>
          <rect x={SX} y={SY} width={SWD} height={SHT} fill="url(#hopeglow)" opacity={0.65 + 0.3 * noise(gt * 6, 3)} />
          <g transform={`translate(${SX + SWD / 2} ${SY + SHT - 40}) scale(0.95)`} opacity={0.68 + 0.2 * noise(gt * 4, 8)} filter="url(#blur2)">
            <Person look={ELLA} t={gt} seed={9} pose={{view: 'front', smile: 0.4, blink: false}} light={{shadow: 0}} />
          </g>
        </g>
        {/* el live en la pantalla grande */}
        <g opacity={live}>
          <rect x={SX} y={SY} width={SWD} height={SHT} fill="url(#livescr)" />
          <g transform={`translate(${SX + 40} ${SY + 34})`}>
            <rect width={150} height={56} rx={28} fill="#e5304d" />
            <circle cx={32} cy={28} r={11 + Math.sin(gt * 6) * 2.5} fill="#fff" />
            <rect x={56} y={22} width={70} height={12} rx={6} fill="#fff" />
            <rect x={166} width={110} height={56} rx={28} fill="rgba(0,0,0,0.4)" />
            <rect x={190} y={22} width={62} height={12} rx={6} fill="#fff" opacity={0.8} />
          </g>
          {Array.from({length: 6}).map((_, i) => {
            const k = ((gt * 0.4 + i / 6) % 1);
            const y = SY + SHT - 40 - k * 260;
            return (
              <g key={i} opacity={Math.sin(Math.PI * k)}>
                <circle cx={SX + 60} cy={y} r={20} fill={['#f4c542', '#7fb4e0', '#e8667a', '#8fd19e'][i % 4]} />
                <rect x={SX + 92} y={y - 12} width={200 + rnd(i) * 180} height={11} rx={5.5} fill="#fff" opacity={0.85} />
                <rect x={SX + 92} y={y + 6} width={110 + rnd(i + 3) * 120} height={9} rx={4.5} fill="#fff" opacity={0.45} />
              </g>
            );
          })}
          <Hearts t={gt} x={SX + SWD - 90} y={SY + SHT - 30} n={12} spread={120} rise={SHT - 60} scale={1.6} />
        </g>
      </g>
    </g>
  );
};

// Escena 6: el niño y su mamá esperan la escena tras los créditos; hoy él sigue esperando.
export const S6Sala: React.FC<{t: number; gt: number}> = ({t, gt}) => {
  const dis = prog(t, DISSOLVE0, DISSOLVE1, inOut);
  const hope = prog(t, HOPE, HOPE + 1.0);
  const live = prog(t, LIVE, LIVE + 0.7, inOut);
  const bonus = prog(t, 5.45, 5.8) * (1 - dis);
  // brillo de la pantalla sobre la sala
  const scrLight = 0.35 + bonus * 0.5 + hope * (1 - live) * 0.35 + live * 0.3;
  const scrCol = bonus > 0.3 ? '#ffc58a' : live > 0.3 ? '#ff7fa6' : hope > 0.3 ? '#ffe2b0' : '#c9d6ff';
  // parpadeo esperanzador del proyector
  const stutter = t > HOPE - 0.3 && t < HOPE + 0.9 ? (Math.sin(t * 38) > 0.2 ? 1 : 0.35) : 1;

  const yawn = prog(t, 3.0, 3.5) * (1 - prog(t, 5.55, 5.85, outCubic));
  const pop = outBack(prog(t, 5.55, 6.0, (x) => x), 2.4) * (1 - dis);
  const kidPose = {
    view: 'back' as const,
    headRot: yawn * 14 + noise(gt * 0.8, 3) * 3,
    lean: yawn * 7,
    headY: -pop * 26,
  };
  const point = prog(t, 4.6, 5.0, outCubic) * (1 - prog(t, 6.0, 6.4));
  const momPose = {
    view: 'back' as const,
    headRot: kf(t, [[0, 0], [3.3, -6], [4.7, -3], [5.9, 2]]),
    armL: {e: lerp(-150, -170, point) as number, h: 0} as any,
  };
  // brazo de la mamá señalando la pantalla
  const momArm: Arm = {e: kf(t, [[4.6, [-140, 210]], [5.0, [-205, 90]], [6.0, [-205, 90]], [6.4, [-140, 210]]]) as [number, number], h: kf(t, [[4.6, [-80, 320]], [5.0, [-250, -120]], [6.0, [-250, -120]], [6.4, [-80, 320]]]) as [number, number]};

  const adultPose = {
    view: 'back' as const,
    headRot: kf(t, [[DISSOLVE1, -2], [9, 2], [HOPE, -1], [HOPE + 0.6, -4], [LIVE + 1, 5], [21, 3]]),
    headY: kf(t, [[HOPE, 0], [HOPE + 0.5, -10, outCubic]]),
  };

  const cam = {
    x: kf(t, [[0, 545], [6.6, 560], [DISSOLVE1, 555], [9.0, 540], [HOPE + 1, 560], [LIVE + 0.8, 545], [21, 545]]),
    y: kf(t, [[0, 1000], [6.6, 1010], [DISSOLVE1, 1005], [9.0, 1000], [HOPE + 1, 930], [LIVE + 0.8, 995], [21, 990]]),
    z: kf(t, [[0, 1.12], [6.6, 1.24], [DISSOLVE1, 1.2], [9.0, 1.0], [HOPE + 1, 1.26], [LIVE + 0.8, 1.1], [21, 1.15]]),
  };
  const coolGrade = dis * (1 - live * 0.6);

  return (
    <Camera cam={cam} t={gt} shake={0.9}>
      <defs>
        <linearGradient id="s6wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#170812" />
          <stop offset="1" stopColor="#0d0610" />
        </linearGradient>
        <radialGradient id="scrspill" cx="0.5" cy="0.2" r="0.8">
          <stop offset="0" stopColor={scrCol} stopOpacity={0.5} />
          <stop offset="1" stopColor={scrCol} stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* fondo: pantalla, proscenio dorado, telones */}
      <Layer d={0.2}>
        <rect x={-600} y={-600} width={2300} height={3200} fill="url(#s6wall)" />
        <rect x={-600} y={-100} width={2300} height={1400} fill="url(#scrspill)" opacity={scrLight * stutter} />
        <rect x={SX - 26} y={SY - 26} width={SWD + 52} height={SHT + 52} rx={6} fill="none" stroke="#d9a441" strokeWidth={10} opacity={0.75} />
        <ScreenContent t={t} gt={gt} />
        <rect x={SX} y={SY} width={SWD} height={SHT} fill="#000" opacity={(1 - stutter) * 0.5} />
        <Curtain x={-140} w={250} h={SY + SHT + 160} t={gt} side={1} id="l" />
        <Curtain x={970} w={250} h={SY + SHT + 160} t={gt} side={2} id="r" />
        <rect x={-600} y={-600} width={2300} height={SY - 330 + 600} fill="#120610" />
        <g transform={`translate(0 ${SY - 330})`}>
        <path d={`M -200 120 L 1280 120 L 1280 200 Q 1100 ${250 + noise(gt * 0.5, 1) * 6} 900 200 Q 700 250 540 200 Q 380 250 180 200 Q 0 250 -200 200 Z`} fill="#8e1428" />
        <rect x={-200} y={110} width={1480} height={14} fill="#d9a441" />
        </g>
        {/* apliques de pared */}
        {[30, 1050].map((x, i) => (
          <g key={i} transform={`translate(${x} 1010)`}>
            <path d="M -30 0 L 30 0 L 18 -50 L -18 -50 Z" fill="#d9a441" />
            <ellipse cx={0} cy={-70} rx={70} ry={90} fill="#ffcf86" opacity={(0.2 + 0.08 * noise(gt * 5, i)) * (1 - coolGrade * 0.5) + live * 0.12} filter="url(#blur16)" />
          </g>
        ))}
      </Layer>
      {/* haz del proyector desde atrás (encima de la cámara) */}
      <Layer d={0.5}>
        <Beam t={gt} x0={540} y0={-520} x1={540} y1={SY + SHT / 2 + 60} spread={420} id="s6" amt={0.5 * stutter + hope * 0.25} flick={0.16} />
      </Layer>
      {/* filas de butacas vacías (de espaldas) */}
      <Layer d={0.45}>
        {Array.from({length: 9}).map((_, i) => <Seat key={i} id={`a${i}`} x={-60 + i * 150} y={1030} s={0.5} back light={scrLight * 0.5} />)}
      </Layer>
      <Layer d={0.62}>
        {Array.from({length: 8}).map((_, i) => <Seat key={i} id={`b${i}`} x={-80 + i * 180} y={1140} s={0.65} back light={scrLight * 0.6} />)}
      </Layer>
      <Layer d={0.8}>
        {Array.from({length: 7}).map((_, i) => <Seat key={i} id={`c${i}`} x={-60 + i * 215} y={1280} s={0.82} back light={scrLight * 0.7} />)}
      </Layer>
      {/* su fila: niño y mamá -> él adulto, solo */}
      <Layer d={1}>
        <g opacity={1 - dis}>
          <g transform="translate(610 1560) scale(1.12)">
            <Person look={NINO} t={gt} seed={5} pose={kidPose} light={{side: 1, rim: scrCol, rimAmt: 0.6}} />
          </g>
          <g transform="translate(822 1532) scale(1.08)">
            <Person look={MAMA} t={gt} seed={3} pose={{...momPose, armL: momArm}} light={{side: -1, rim: scrCol, rimAmt: 0.6}} />
          </g>
        </g>
        <g opacity={dis}>
          <g transform="translate(610 1522) scale(1.08)">
            <Person look={EL} t={gt} seed={1} pose={adultPose} light={{side: 1, rim: scrCol, rimAmt: 0.7}} />
          </g>
        </g>
        {[-20, 190, 400, 610, 820, 1030].map((x, i) => <Seat key={i} id={`d${i}`} x={x} y={1760} s={1.12} back light={scrLight * 0.8} />)}
      </Layer>
      <Layer d={1.35} blur={10}>
        {[-60, 220, 500, 780, 1060].map((x, i) => <Seat key={i} id={`e${i}`} x={x} y={2200} s={1.6} back light={0.1} />)}
      </Layer>
      <Layer d={0.9}>
        <Dust t={gt} n={22} x={0} y={300} w={1080} h={1300} size={2.2} op={0.45} seed={33} />
        {live > 0.1 && <Hearts t={gt} x={880} y={1300} n={9} spread={240} rise={520} scale={1.4} />}
      </Layer>
      {/* tono frío de la noche presente */}
      <Layer d={0}>
        <rect x={0} y={0} width={1080} height={1920} fill="#2a3a8a" opacity={coolGrade * 0.18} style={{mixBlendMode: 'multiply'}} />
        <rect x={0} y={0} width={1080} height={1920} fill="#ffcf86" opacity={bonus * 0.08 + hope * 0.05} style={{mixBlendMode: 'screen'}} />
      </Layer>
      {clamp(0) > 1 ? null : null}
    </Camera>
  );
};

export const S6_IRIS_POINT: [number, number] = [540, 700];
