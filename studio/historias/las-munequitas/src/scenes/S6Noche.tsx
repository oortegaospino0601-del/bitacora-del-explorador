import React from 'react';
import {Camera, Layer, kf, noise, prog, outCubic, inOut, inOutSine, inCubic, rnd, clamp, lerp, outBack, Dust} from '../kit';
import {Figure, ELLA, EL, OTRA, Pose, Sparkle, seatPose, dancePose, handPos} from '../fig';
import {Palm, Moto, Gift, StringLights, Crowd, PAL} from '../env';
import {Doll} from '../doll';
import {Phone, NightNotifs, SeenChat, DropCall, LiveFrame} from '../phone';
import {RoomBack, ROOM_FLOOR} from './Room';

// Escenas 6-8 (26.44 - 41.29 s): la noche. Mensajes de madrugada, chat en visto, llamada que se
// corta, el live del barrio (él sonriendo con otra), y ella guardando los regalos y abrazando la muñeca.
export const T6 = 26.44;
export const T7 = 32.46;
export const T8 = 36.66;
export const T9 = 41.29;
const notifT = 28.82;
const chatT = 30.0;
const callT = 30.96;
const cutT = 31.85;
const seeT = 34.8;
const closeT = 39.85;
const hugT = 40.35;
const tearT = 40.55;

const NightView: React.FC<{t: number; rain: number}> = ({t, rain}) => (
  <g>
    <defs>
      <linearGradient id="nvsky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0b1030" />
        <stop offset="1" stopColor="#2a2a6a" />
      </linearGradient>
    </defs>
    <rect width={500} height={620} fill="url(#nvsky)" />
    {Array.from({length: 30}).map((_, i) => <circle key={i} cx={rnd(i) * 500} cy={rnd(i + 4) * 300} r={1.2 + rnd(i + 1) * 1.6} fill="#fff" opacity={(0.4 + 0.6 * Math.abs(Math.sin(t + i))) * (1 - rain)} />)}
    <circle cx={350} cy={150} r={44} fill="#fff3c4" opacity={1 - rain * 0.6} />
    <circle cx={350} cy={150} r={110} fill="#fff3c4" opacity={0.12} />
    <rect y={380} width={500} height={240} fill="#121a40" />
    {Array.from({length: 10}).map((_, i) => <rect key={i} x={rnd(i * 3) * 460} y={400 + i * 18} width={50} height={2} fill="#9fb4ff" opacity={0.35} />)}
    <g opacity={0.95}><Palm t={t} x={110} y={440} h={330} seed={4} lean={0.12} color="#0b1a2a" trunk="#0b1020" /></g>
    {/* luces lejanas del barrio que siguen de fiesta */}
    {Array.from({length: 9}).map((_, i) => <circle key={i} cx={230 + i * 30} cy={375 + Math.sin(i) * 4} r={4} fill={[PAL.neon, '#ffd166', '#ff4fa3'][i % 3]} opacity={0.5 + 0.5 * Math.sin(t * 3 + i)} />)}
    {/* lluvia */}
    {rain > 0 && Array.from({length: 50}).map((_, i) => {
      const k = ((t * 1.6 + rnd(i)) % 1);
      const x = rnd(i * 7) * 520 - 10;
      return <path key={i} d={`M ${x} ${k * 680 - 40} l -6 30`} stroke="#bcd4ff" strokeWidth={2} opacity={0.6 * rain} />;
    })}
    {rain > 0 && Array.from({length: 14}).map((_, i) => {
      const k = ((t * 0.25 + rnd(i + 3)) % 1);
      return <circle key={'d' + i} cx={rnd(i * 5) * 500} cy={k * 620} r={4 + rnd(i) * 4} fill="#cfe0ff" opacity={0.5 * rain} />;
    })}
  </g>
);

/** escena del live: él en la moto en la fiesta, con otra a su lado */
const LiveContent: React.FC<{t: number; w: number; h: number; zoom: number}> = ({t, w, h, zoom}) => {
  const hp: Pose = {...seatPose(-1), lean: -4, armL: {a: -60, b: -30}, armR: {a: 70, b: -90}, face: {turn: 0.2, smirk: 1, smile: 0.7, lookX: 0.6}, headTilt: -4};
  const op: Pose = {...dancePose(t, 104, 'ella', 0.6), armL: {a: -40, b: -90}, face: {turn: -0.3, smile: 1, lookX: -0.8, blush: 0.6}};
  return (
    <g transform={`translate(${w * 0.68} ${h * 0.5}) scale(${zoom}) translate(${-w * 0.68} ${-h * 0.5})`}>
      <rect width={w} height={h} fill="#1a1240" />
      <rect y={h * 0.62} width={w} height={h * 0.38} fill="#2a1a3a" />
      <StringLights t={t} x0={-40} y0={h * 0.12} x1={w + 40} y1={h * 0.14} sag={40} n={9} r={6} />
      <StringLights t={t} x0={-40} y0={h * 0.24} x1={w + 40} y1={h * 0.22} sag={50} n={9} r={6} seed={2} colors={[PAL.neon, '#ff4fa3', '#ffd166']} />
      <Crowd t={t} x={-20} y={h * 0.6} w={w + 40} n={7} s={0.6} color="#120a22" seed={7} rim={PAL.neon} />
      <g transform={`translate(${w * 0.6} ${h * 0.93})`}>
        <Moto t={t} s={1.05} />
      </g>
      <g transform={`translate(${w * 0.66} ${h * 0.93 - 62 * 1.05 - 128 * 1.05 + 34}) scale(1.05)`}>
        <Figure look={EL} t={t} seed={2} pose={hp} light={{side: 1, rim: PAL.neon, rimAmt: 0.8, shadow: 0.4, shadowColor: '#05040f'}} />
      </g>
      <g transform={`translate(${w * 0.26} ${h * 0.93 - 212 * 1.0 + 60}) scale(1.0)`}>
        <Figure look={OTRA} t={t} seed={9} pose={op} light={{side: -1, rim: '#ff4fa3', rimAmt: 0.8, shadow: 0.35, shadowColor: '#05040f'}} />
      </g>
    </g>
  );
};

export const S6Noche: React.FC<{gt: number}> = ({gt}) => {
  const t = gt;
  const rain = prog(t, T8 - 0.5, T8 + 1.0);
  // ---------- actuación de ella ----------
  const phoneUp = t < T8;
  const seat = seatPose(-1);
  const sheet = t < T8;
  const bangles = t < T8 ? 8 : Math.round(lerp(8, 0, prog(t, 37.2, 39.4)));
  const hug = prog(t, hugT - 0.25, hugT + 0.25, inOut);
  const herPhonePose: Pose = {
    ...seat,
    lean: 6,
    headTilt: kf(t, [[T6, 8], [27.2, -6], [27.9, 8], [T7, 10], [seeT, 14], [T8, 10]]),
    armL: {a: -40, b: -110},
    armR: {a: -20, b: -120},
    face: {
      turn: -0.3,
      lookX: kf(t, [[T6, -0.4], [27.1, -0.4], [27.4, -1], [27.9, -0.4]]),
      lookY: kf(t, [[T6, 1], [27.1, 1], [27.4, -0.6], [27.9, 1]]),
      brow: kf(t, [[T6, -0.2], [29.5, -0.5], [cutT, -0.9], [seeT, -1]]),
      smile: kf(t, [[T6, 0], [28.6, -0.2], [cutT, -0.5], [seeT, -0.8]]),
      tear: kf(t, [[T7, 0], [seeT + 0.6, 0], [T8 - 0.2, 0.6]]),
      open: kf(t, [[seeT, 0], [seeT + 0.25, 0.3], [seeT + 0.9, 0.1]]),
    },
    bangles,
    wind: 0.1,
  };
  const herBoxPose: Pose = {
    ...seat,
    lean: kf(t, [[T8, 10], [hugT, 2]]),
    headTilt: kf(t, [[T8, 12], [closeT, 6], [hugT, -4], [T9, 6]]),
    armL: {a: kf(t, [[T8, -30], [hugT - 0.2, -30], [hugT + 0.2, 20]]), b: kf(t, [[T8, -60 + Math.sin(t * 5) * 10], [hugT - 0.2, -60], [hugT + 0.2, -100]])},
    armR: {a: kf(t, [[T8, -10], [hugT - 0.2, -10], [hugT + 0.2, -30]]), b: kf(t, [[T8, -90], [hugT - 0.2, -90], [hugT + 0.2, 100]])},
    face: {
      turn: kf(t, [[T8, -0.3], [hugT, 0]]),
      lookX: kf(t, [[T8, -0.6], [closeT, -0.6], [hugT, 0]]),
      lookY: kf(t, [[T8, 1], [closeT, 1], [hugT, 0.4]]),
      brow: kf(t, [[T8, -1], [closeT, -0.7], [hugT, -0.4]]),
      smile: kf(t, [[T8, -0.7], [closeT, -0.4], [hugT + 0.4, 0.1]]),
      eyeClose: kf(t, [[T8, 0.2], [hugT, 0.2], [hugT + 0.3, 0.85]]),
      tear: kf(t, [[T8, 0.7], [hugT, 0.9], [T9, 1]]),
    },
    bangles,
    wind: 0.1,
  };
  const herPose = phoneUp ? herPhonePose : herBoxPose;
  const HX = 720;
  const HY = 1405;
  const SC = 1.5;

  // celular en sus manos (en el plano)
  const glowCol = t < T7 ? '#bfd0ff' : '#ff8ab0';
  const handPhone = phoneUp ? (
    <g transform="translate(-6 -18) rotate(-12)">
      <Phone id="s6h" w={58} h={112} glow={0.9} glowColor={glowCol}>
        <rect width={46} height={100} fill={t < T7 ? '#2a3a7a' : '#5a1a4a'} />
      </Phone>
    </g>
  ) : undefined;

  // ---------- cámara ----------
  const cam = {
    x: kf(t, [[T6, HX - 150], [27.0, HX - 150], [28.6, HX - 210, inOut], [T7, HX - 230], [T8, HX - 200], [T8 + 0.01, HX - 120], [hugT, HX - 160, inOut], [T9, HX - 160]]),
    y: kf(t, [[T6, 1090], [27.0, 1070], [28.6, 1000, inOut], [T7, 980], [T8, 960], [T8 + 0.01, 1180], [closeT, 1120, inOut], [hugT, 1120, inOut], [tearT + 0.1, 1100], [T9, 1300, inCubic]]),
    z: kf(t, [[T6, 3.4], [27.0, 1.25, outCubic], [28.6, 1.6, inOut], [T7, 1.8], [T8, 2.1], [T8 + 0.01, 1.4], [closeT, 1.7, inOut], [hugT, 1.85, inOut], [tearT + 0.1, 1.95], [T9, 2.6, inCubic]]),
    r: kf(t, [[T6, 0], [T7, 1], [T8, 0], [T8 + 0.01, -5], [T9, 3]]),
  };

  // ---------- celular grande en primer plano (inserto) ----------
  const ins = prog(t, notifT - 0.35, notifT, outCubic) * (1 - prog(t, T8 - 0.45, T8 - 0.05, inCubic));
  const liveZoom = kf(t, [[T7, 1], [seeT - 0.2, 1.05], [seeT + 0.4, 1.9, inOut], [T8 - 0.6, 2.0]]);
  const pullOut = prog(t, 35.75, T8 - 0.05, inOut);
  const PW = 640;
  const PH = 1240;
  let screen: React.ReactNode = null;
  if (t < chatT) screen = <NightNotifs w={PW - 20} h={PH - 20} t={t - notifT} n={4} />;
  else if (t < callT) screen = <SeenChat w={PW - 20} h={PH - 20} t={t - chatT} avatarK={prog(t, chatT + 0.45, chatT + 0.8)} />;
  else if (t < T7) screen = (
    <DropCall w={PW - 20} h={PH - 20} t={t} cut={cutT} face={
      <g>
        <rect width={PW} height={PH} fill="#1a1a3a" />
        <g transform={`translate(${PW / 2} ${PH * 0.62}) scale(2.3)`}>
          <Figure look={EL} t={t} seed={2} pose={{face: {smirk: 0.8, smile: 0.3, lookX: 0.2}, armL: {a: -10, b: 6}, armR: {a: 10, b: -6}}} light={{side: 1, rim: PAL.neon, rimAmt: 0.6, shadow: 0.3}} />
        </g>
      </g>
    } />
  );
  else screen = (
    <LiveFrame w={PW - 20} h={PH - 20} t={t} hearts={1 + prog(t, seeT, seeT + 0.4) * 0.6}>
      <LiveContent t={t} w={PW - 20} h={PH - 20} zoom={liveZoom} />
    </LiveFrame>
  );
  const insScale = lerp(0.6, 1, ins) * lerp(1, 0.55, pullOut);
  const insX = 540 + noise(t * 0.4, 3) * 10;
  const insY = lerp(1500, 1000, ins) + noise(t * 0.35, 5) * 8 + pullOut * 120;
  const insRot = lerp(14, -3, ins) + noise(t * 0.3, 7) * 1.2;

  const sweep = prog(t, 27.05, 28.3, inOut);
  const boxOpen = t >= T8 ? 1 - prog(t, closeT - 0.25, closeT + 0.05, inCubic) : 0;
  const dollPos: [number, number] = [lerp(925, HX + 45, hug), lerp(1392, HY - 140, hug)];
  const backBlur = ins > 0.05 && ins * (1 - pullOut) > 0.3;

  return (
    <g>
      <g filter={backBlur ? 'url(#screenBlur)' : undefined}>
        <Camera cam={cam} t={t}>
          <RoomBack t={t} night={1} shutter={0.15} viewNode={<NightView t={t} rain={rain} />} id="s6" fanLight={0} />
          {/* luz de luna desde la ventana */}
          <Layer d={0.9}>
            <path d="M -200 330 L 320 330 L 1100 1800 L 300 1800 Z" fill="#9fb4ff" opacity={0.07} style={{mixBlendMode: 'screen'}} />
            {/* faro de una moto que pasa afuera y barre la pared */}
            {sweep > 0 && sweep < 1 && (
              <path d={`M ${lerp(-300, 1500, sweep)} 200 L ${lerp(-100, 1700, sweep)} 200 L ${lerp(100, 1900, sweep)} 1500 L ${lerp(-500, 1300, sweep)} 1500 Z`} fill="#fff1c8" opacity={0.16 * Math.sin(sweep * Math.PI)} style={{mixBlendMode: 'screen'}} />
            )}
            {rain > 0 && Array.from({length: 24}).map((_, i) => {
              const k = ((t * 0.5 + rnd(i)) % 1);
              return <path key={i} d={`M ${-150 + rnd(i * 3) * 1300} ${300 + k * 1300} q 6 30 0 60`} stroke="#9fb4ff" strokeWidth={3} fill="none" opacity={0.12 * rain} />;
            })}
          </Layer>
          <Layer d={1}>
            {/* cama con colcha de retazos y almohada */}
            <g transform={`translate(${HX + 160} ${ROOM_FLOOR})`}>
              <rect x={-420} y={-250} width={760} height={250} fill="#2a2440" />
              <rect x={-420} y={-250} width={760} height={30} fill="#3a3460" />
              {Array.from({length: 9}).map((_, i) => <rect key={i} x={-420 + i * 84} y={-220} width={84} height={140} fill={['#e8642c', '#f5b82e', '#2fa36b', '#1d8fe0', '#e8576a', '#f5b82e', '#2fa36b', '#8a5cc4', '#e8642c'][i]} opacity={0.45} />)}
              <rect x={340} y={-480} width={34} height={480} fill="#3a2418" />
              <ellipse cx={55} cy={-262} rx={110} ry={40} fill="#c9c4e0" />
              <rect x={-420} y={-250} width={760} height={250} fill="#0b1030" opacity={0.35} />
            </g>
            {/* ella sentada en la cama */}
            <g transform={`translate(${HX} ${HY}) scale(${SC})`}>
              <Figure look={ELLA} t={t} seed={1} pose={{...herPose, itemL: handPhone}} light={{side: -1, shadow: 0.55, shadowColor: '#070a20', rim: '#9fb4ff', rimAmt: 0.7, glow: glowCol, glowAmt: phoneUp ? 0.55 : 0.1}} />
            </g>
            {/* caja de regalos en su regazo (escena 8) */}
            {t >= T8 && (
              <g transform={`translate(${HX - 120} ${HY + 4})`}>
                <g transform="scale(1.4)">
                  <rect x={-60} y={-46} width={120} height={46} rx={4} fill="#c2402a" />
                  <rect x={-60} y={-46} width={120} height={46} rx={4} fill="#0b1030" opacity={0.3} />
                  {boxOpen > 0.05 && <ellipse cx={0} cy={-46} rx={56} ry={10} fill="#ffe08a" opacity={0.5 * boxOpen} />}
                  <g transform={`translate(${-6 * boxOpen} ${-52 * boxOpen}) rotate(${-14 * boxOpen})`}>
                    <rect x={-66} y={-60} width={132} height={18} rx={4} fill="#e8642c" />
                    <rect x={-8} y={-60} width={16} height={18} fill="#ffd166" />
                  </g>
                  <rect x={-8} y={-46} width={16} height={46} fill="#ffd166" opacity={0.9} />
                </g>
                {/* pulseras que caen dentro */}
                {Array.from({length: 8}).map((_, i) => {
                  const ti = 37.2 + i * 0.27;
                  const k = prog(t, ti, ti + 0.28, inCubic);
                  if (k <= 0 || k >= 1) return null;
                  return <circle key={i} cx={-10 + rnd(i) * 30} cy={-160 + k * 120} r={14} fill="none" stroke="#f2c54b" strokeWidth={5} />;
                })}
                {t > 37.2 && t < closeT && <Sparkle x={0} y={-80} s={16 + 8 * Math.sin(t * 9)} />}
                {/* destello final al cerrar: "los regalos brillan" */}
                {Math.abs(t - closeT) < 0.3 && <circle cx={0} cy={-70} r={160 * (1 - Math.abs(t - closeT) / 0.3)} fill="#ffe08a" opacity={0.3} />}
              </g>
            )}
            {/* la muñeca: preocupada en la almohada -> llora -> abrazada */}
            <g transform={`translate(${dollPos[0]} ${dollPos[1]}) rotate(${hug * -10})`}>
              <Doll t={t} mood={t < T7 ? 'inquieta' : t < T8 ? 'preocupada' : 'llora'} to={t < T8 ? (t < T7 ? 'preocupada' : 'llora') : 'serena'} k={t < T7 ? prog(t, 28, 31) : t < T8 ? prog(t, seeT, seeT + 0.6) : prog(t, hugT, hugT + 0.5)} s={1.05} seed={11} light="#9fb4ff" lightAmt={0.5} />
            </g>
            {/* manos de ella alrededor de la muñeca (abrazo) */}
            {hug > 0.6 && (
              <g opacity={prog(hug, 0.6, 1)}>
                <circle cx={dollPos[0] - 46} cy={dollPos[1] - 50} r={18} fill={ELLA.skin} />
                <circle cx={dollPos[0] + 40} cy={dollPos[1] - 70} r={18} fill={ELLA.skin} />
                <circle cx={dollPos[0] + 40} cy={dollPos[1] - 70} r={10.5 * 1.5} fill="none" stroke="#f2c54b" strokeWidth={0} />
              </g>
            )}
          </Layer>
          <Layer d={1.4} blur={10}>
            <rect x={-300} y={1700} width={1800} height={600} fill="#0b0f26" />
          </Layer>
        </Camera>
      </g>
      {/* inserto del celular grande */}
      {ins > 0.01 && (
        <g transform={`translate(${insX} ${insY}) rotate(${insRot}) scale(${insScale})`} opacity={clamp(ins * 1.4)}>
          <Phone id="s6big" w={PW} h={PH} glow={0.5} glowColor={glowCol} body="#2c2a3a">
            {screen}
          </Phone>
          {/* pulgar de ella */}
          {t < T7 && <ellipse cx={PW * 0.28 + Math.sin(t * 3) * 10} cy={PH * 0.48} rx={44} ry={70} fill={ELLA.skin} transform={`rotate(-30 ${PW * 0.28} ${PH * 0.48})`} opacity={0.95} />}
        </g>
      )}
      {/* lágrima que cae y se vuelve mar (transición a la escena 9) */}
      {t > tearT && (() => {
        const k = prog(t, tearT, T9, inCubic);
        const x = 540 + noise(t, 3) * 4;
        const y = lerp(820, 1080, k);
        const r = lerp(10, 120, Math.pow(k, 2.2));
        return (
          <g opacity={1 - prog(t, T9 - 0.04, T9 + 0.05)}>
            <path d={`M ${x} ${y - r * 1.9} C ${x + r * 0.5} ${y - r * 0.9} ${x + r} ${y - r * 0.2} ${x + r} ${y + r * 0.25} C ${x + r} ${y + r * 0.85} ${x + r * 0.5} ${y + r * 1.1} ${x} ${y + r * 1.1} C ${x - r * 0.5} ${y + r * 1.1} ${x - r} ${y + r * 0.85} ${x - r} ${y + r * 0.25} C ${x - r} ${y - r * 0.2} ${x - r * 0.5} ${y - r * 0.9} ${x} ${y - r * 1.9} Z`} fill="#dff3ff" opacity={0.85} stroke="#8cc4ee" strokeWidth={3} />
            <ellipse cx={x - r * 0.35} cy={y} rx={r * 0.18} ry={r * 0.32} fill="#fff" opacity={0.8} />
          </g>
        );
      })()}
    </g>
  );
};

export const s6 = outBack;
export const s6b = handPos;
