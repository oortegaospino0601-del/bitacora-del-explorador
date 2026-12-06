import React from 'react';
import {Camera, Layer, kf, noise, prog, outCubic, inOut, inOutSine, rnd, clamp, outBack} from '../kit';
import {Figure, ELLA, BUENO, walkPose, mixPose, Pose, Sparkle} from '../fig';
import {Gift} from '../env';
import {Doll} from '../doll';
import {RoomBack, SlatLight, WindowView, ROOM_FLOOR} from './Room';

// Escena 3 (10.35 - 15.3 s): "desde niña le gustaba lo que brilla". Ella se prueba argollas frente
// al espejo (la cámara es el espejo); luego va a la ventana: abajo, el muchacho bueno con una flor.
// Ella pone los ojos en blanco y cierra las persianas.
const SC = 1.5;

const Flower: React.FC<{t: number}> = ({t}) => (
  <g transform={`rotate(${-20 + Math.sin(t * 6) * 10})`}>
    <path d="M 0 0 L 0 -60" stroke="#2fa36b" strokeWidth={5} />
    <g transform="translate(0 -66)">
      {[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={Math.sin((a * Math.PI) / 180) * 9} cy={-Math.cos((a * Math.PI) / 180) * 9} r={8} fill="#ff4f7a" />)}
      <circle r={6} fill="#ffd166" />
    </g>
  </g>
);

export const S3Brillo: React.FC<{t: number; gt: number}> = ({t, gt}) => {
  const u = t;
  const shine = 11.86 - 10.35; // "brilla"
  const walk0 = 2.05;
  const walk1 = 2.85;
  const bored = 14.43 - 10.35;
  const shut = prog(u, bored + 0.25, bored + 0.85, inOut);
  // posición de ella: tocador -> ventana
  const hx = kf(u, [[0, 820], [walk0, 820], [walk1, 470, inOut]]);
  const walking = u > walk0 && u < walk1 ? Math.sin(((u - walk0) / (walk1 - walk0)) * Math.PI) : 0;
  const hipY = ROOM_FLOOR - 212 * SC;

  // pose: espejo (mano en la oreja con una argolla), caminar, ventana (apoyada, mirando abajo)
  const mirror: Pose = {
    lean: -2,
    headTilt: kf(u, [[0, -6], [1.2, 6], [shine, 2]]),
    legL: {a: -6, b: 3},
    legR: {a: 8, b: -4},
    armL: {a: -150, b: kf(u, [[0, -40], [1.2, -55]])},
    armR: {a: 30, b: 60},
    face: {lookX: kf(u, [[0, 0.4], [1.2, -0.3], [shine, 0]]), smile: kf(u, [[0, 0.3], [shine, 0.9]]), brow: kf(u, [[0, 0.1], [shine, 0.6]]), turn: kf(u, [[0, 0.3], [1.2, -0.3], [shine, 0.1]]), blush: 0.4},
    bangles: 3,
  };
  const win: Pose = {
    lean: -10,
    headTilt: kf(u, [[walk1, -6], [bored, -4], [bored + 0.3, 8]]),
    legL: {a: -6, b: 3},
    legR: {a: 10, b: -4},
    armL: {a: kf(u, [[0, -8], [bored + 0.2, -8], [bored + 0.55, -125]]), b: kf(u, [[0, 6], [bored + 0.55, -12]])},
    armR: {a: 42, b: -112},
    face: {
      lookX: -0.8,
      lookY: kf(u, [[walk1, 1], [bored - 0.1, 1], [bored + 0.15, -1], [bored + 0.6, -0.6]]),
      eyeClose: kf(u, [[0, 0], [bored, 0], [bored + 0.15, 0.45], [bored + 0.7, 0.3]]),
      smile: kf(u, [[walk1, 0.2], [walk1 + 0.6, 0.35], [bored - 0.1, 0.1], [bored + 0.2, -0.35]]),
      brow: kf(u, [[walk1, 0.4], [bored, 0.2], [bored + 0.2, 0.7]]),
      turn: -0.45,
      open: kf(u, [[bored, 0], [bored + 0.2, 0.25], [bored + 0.6, 0]]),
    },
    bangles: 3,
  };
  const wk = walkPose(u * 1.6, walking, -1);
  let pose: Pose;
  if (u < walk0) pose = mirror;
  else if (u < walk1) pose = {...mixPose(mixPose(mirror, win, prog(u, walk0, walk1)), wk, walking * 0.8), face: (u - walk0 < 0.4 ? mirror.face : win.face), bangles: 3};
  else pose = win;
  pose = {...pose, wind: 0.2};

  // argolla dorada en la mano junto a la oreja
  const hoop = u < walk0 ? (
    <g>
      <circle cx={0} cy={18} r={20} fill="none" stroke="#c9922b" strokeWidth={6} />
      <circle cx={0} cy={18} r={20} fill="none" stroke="#ffe08a" strokeWidth={2.5} strokeDasharray="14 40" strokeDashoffset={gt * 40} />
    </g>
  ) : null;
  pose.itemL = hoop;

  const cam = {
    x: kf(u, [[0, 860], [walk0, 820, inOutSine], [walk1 + 0.2, 300, inOut], [bored, 260], [4.95, 240]]),
    y: kf(u, [[0, 980], [shine, 940], [walk1, 980], [bored, 1000], [4.95, 960]]),
    z: kf(u, [[0, 1.5], [shine, 1.62], [walk0, 1.55], [walk1 + 0.2, 1.12, inOut], [bored, 1.22], [4.95, 1.3]]),
    r: kf(u, [[0, 0.6], [walk1, -0.6], [4.9, 0.4]]),
  };
  const mirrorK = 1 - prog(u, walk0 - 0.1, walk0 + 0.5);
  const goldLight = 1 - shut * 0.75;

  // el muchacho bueno en la vista de la ventana
  const buenoPose: Pose = {
    armR: {a: kf(u, [[0, 20], [2.6, 20], [3.0, 160]]), b: 10 + Math.sin(gt * 7) * 14},
    armL: {a: -15, b: 10},
    face: {lookY: -1, smile: kf(u, [[2.6, 0.4], [3.0, 1]]), brow: 0.6, lookX: 0.3},
    itemR: <Flower t={gt} />,
    headTilt: -8,
  };
  const view = (
    <WindowView t={gt}>
      <g transform={`translate(${300 + noise(gt * 0.4, 3) * 6} 470) scale(0.42)`}>
        <Figure look={BUENO} t={gt} seed={6} pose={buenoPose} light={{side: -1, rim: '#ffd28a', rimAmt: 0.8, shadow: 0.3}} />
      </g>
      {/* corazoncito que sube de la flor */}
      {u > 3.1 && u < 4.4 && (
        <path transform={`translate(${340} ${380 - (u - 3.1) * 70}) scale(${0.8 + (u - 3.1) * 0.3})`} d="M 0 8 C -16 -4 -14 -18 -4 -18 C 0 -18 0 -14 0 -12 C 0 -14 0 -18 4 -18 C 14 -18 16 -4 0 8 Z" fill="#ff4f7a" opacity={1 - clamp((u - 3.9) / 0.5)} />
      )}
    </WindowView>
  );

  const burst = Math.max(0, 1 - Math.abs(u - shine - 0.1) / 0.45);

  return (
    <Camera cam={cam} t={gt}>
      <RoomBack t={gt} night={0} shutter={shut} viewNode={view} id="s3" />
      <Layer d={1}>
        {/* cama al fondo a la derecha con colcha de retazos */}
        <g transform="translate(1180 1640)">
          <rect x={-260} y={-190} width={560} height={190} fill="#f4e3c1" />
          {Array.from({length: 7}).map((_, i) => <rect key={i} x={-260 + i * 80} y={-190} width={80} height={110} fill={['#e8642c', '#f5b82e', '#2fa36b', '#1d8fe0', '#e8576a', '#f5b82e', '#2fa36b'][i]} opacity={0.85} />)}
          <rect x={-280} y={-330} width={30} height={330} fill="#6a3a22" />
        </g>
        {/* ella */}
        <g transform={`translate(${hx} ${hipY}) scale(${SC})`}>
          <Figure look={ELLA} t={gt} seed={1} pose={pose} light={{side: -1, shadow: 0.35 + shut * 0.3, shadowColor: '#14243a', rim: '#ffd28a', rimAmt: goldLight, glow: '#ffe3b0', glowAmt: burst * 0.6}} />
        </g>
        {/* tocador con joyero (primer plano del espejo) */}
        <g transform={`translate(860 1440)`}>
          <rect x={-300} y={0} width={24} height={220} fill="#5a3320" />
          <rect x={276} y={0} width={24} height={220} fill="#5a3320" />
          <rect x={-310} y={0} width={620} height={70} fill="#6a3a22" />
          <circle cx={0} cy={36} r={8} fill="#d9a441" />
          <rect x={-330} y={-60} width={660} height={60} rx={10} fill="#7a4a2e" />
          <rect x={-330} y={-66} width={660} height={12} rx={6} fill="#9a6440" />
          <g transform="translate(-170 -66)">
            <rect x={-70} y={-60} width={140} height={60} rx={8} fill="#c2402a" />
            <rect x={-70} y={-74} width={140} height={20} rx={6} fill="#e8642c" transform={`rotate(${-18 * (1 - prog(u, 3, 3.5))} -70 -64)`} />
            {/* perlas y cadenas que brillan */}
            {Array.from({length: 9}).map((_, i) => (
              <circle key={i} cx={-50 + i * 12} cy={-62 + Math.sin(i) * 4} r={6} fill={i % 2 ? '#ffe08a' : '#f4efe6'} />
            ))}
            {Array.from({length: 4}).map((_, i) => {
              const k = ((gt * 0.8 + i * 0.27) % 1);
              return <Sparkle key={i} x={-60 + rnd(i) * 120} y={-70 - rnd(i + 3) * 30} s={12 * Math.sin(k * Math.PI) + burst * 18} />;
            })}
          </g>
          <g transform="translate(120 -66)">
            <Gift s={0.8} color="#3ae0ff" ribbon="#ffd166" t={gt} />
          </g>
          {/* la muñeca sentada en el tocador, aburrida */}
          <g transform="translate(250 -66)">
            <Doll t={gt} mood="timida" to="aburrida" k={prog(u, 3.4, 4.2)} s={1.05} seed={7} lightAmt={0.8 * goldLight} />
          </g>
        </g>
        {/* destello grande cuando "brilla" */}
        {burst > 0 && (
          <g>
            <circle cx={hx - 95} cy={hipY - 360} r={160 * burst} fill="#fff1c8" opacity={0.35 * burst} />
            {[0, 1, 2, 3, 4, 5].map((i) => <Sparkle key={i} x={hx - 95 + Math.cos(i * 1.05) * 120 * (1.3 - burst)} y={hipY - 360 + Math.sin(i * 1.05) * 120 * (1.3 - burst)} s={26 * burst} />)}
          </g>
        )}
      </Layer>
      {/* haces dorados de la persiana */}
      <Layer d={0.95}>
        <SlatLight t={gt} amt={goldLight} />
      </Layer>
      {/* marco ovalado del espejo en primer plano (la cámara es el espejo) */}
      {mirrorK > 0.01 && (
        <Layer d={0}>
          <g opacity={mirrorK}>
            <path d="M -200 -200 L 1280 -200 L 1280 2120 L -200 2120 Z M 540 330 C 1010 330 1060 760 1060 1000 C 1060 1300 960 1720 540 1720 C 120 1720 20 1300 20 1000 C 20 760 70 330 540 330 Z" fill="#5a3320" fillRule="evenodd" />
            <path d="M 540 330 C 1010 330 1060 760 1060 1000 C 1060 1300 960 1720 540 1720 C 120 1720 20 1300 20 1000 C 20 760 70 330 540 330 Z" fill="none" stroke="#d9a441" strokeWidth={22} />
            <path d="M 540 352 C 980 352 1036 770 1036 1000" fill="none" stroke="#fff1c8" strokeWidth={6} opacity={0.6} />
            {/* reflejo del vidrio */}
            <path d="M 160 600 L 360 400 L 420 400 L 160 700 Z" fill="#fff" opacity={0.07} />
          </g>
        </Layer>
      )}
      {/* oscurecer cuando cierra las persianas */}
      <Layer d={0}>
        <rect x={0} y={0} width={1080} height={1920} fill="#0d0a1a" opacity={shut * 0.85} />
      </Layer>
    </Camera>
  );
};

export const s3 = outBack;
export const s3b = outCubic;
