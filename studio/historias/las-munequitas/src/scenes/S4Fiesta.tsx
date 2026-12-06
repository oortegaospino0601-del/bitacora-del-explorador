import React from 'react';
import {Camera, Layer, kf, noise, prog, outCubic, inOut, inOutSine, inCubic, rnd, clamp, lerp, Dust, Bokeh} from '../kit';
import {Figure, ELLA, EL, Pose, Sparkle, seatPose, dancePose, mixPose, handPos} from '../fig';
import {Sky, Sea, Palafito, Palm, StringLights, Speaker, Crowd, Moto, Gift, PAL} from '../env';
import {Doll} from '../doll';

// Escenas 4 y 5 (15.3 - 26.44 s): la fiesta de la calle. Él llega en moto (faro, cadena, sonrisa,
// sombra gigante en la pared). Bailan hasta que sale el sol; los regalos brillan y la amarran.
const GROUND = 1570;
export const T4 = 15.3;
export const T5 = 20.6;
export const T6 = 26.44;

function mixHex(a: string, b: string, k: number) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(lerp((pa >> s) & 255, (pb >> s) & 255, k));
  return `#${((1 << 24) + (ch(16) << 16) + (ch(8) << 8) + ch(0)).toString(16).slice(1)}`;
}
const NIGHT = ['#0b0f2e', '#1a1f5a', '#3a2a7a', '#6a3a8a'];
const DAWN = ['#3b4fa8', '#b0608a', '#ff9f62', '#ffd98a'];

export const S4Fiesta: React.FC<{gt: number}> = ({gt}) => {
  const t = gt;
  const u4 = t - T4;
  const u5 = t - T5;
  const inDance = t >= T5;
  const dawn = prog(t, 21.0, 22.5, inOut);
  const lightsOn = 1 - dawn * 0.75;
  const sky = NIGHT.map((c, i) => mixHex(c, DAWN[i], dawn));
  const sunY = lerp(1320, 980, prog(t, 21.3, 23.2, outCubic));

  // ---------------- llegada de la moto ----------------
  const motoX = kf(u4, [[0, 1550], [1.25, 700, outCubic]]);
  const motoX2 = inDance ? kf(u5, [[0, 700], [0.01, 940]]) : motoX;
  const wheelRot = -(1550 - motoX) * 1.2;
  const beam = inDance ? 0 : kf(u4, [[0, 1], [1.3, 1], [2.0, 0.55]]);
  const MS = 1.25;
  const seatY = GROUND - 62 * MS - 128 * MS;
  const chainT = 16.84;
  const smileT = 17.97;
  const malT = 19.57;
  const shadowK = prog(t, malT - 0.3, malT + 0.4, outCubic) * (1 - prog(t, T5 - 0.15, T5 + 0.2));

  // él sentado en la moto
  const seat = seatPose(-1);
  const riding: Pose = {
    ...seat,
    lean: kf(u4, [[0, -8], [1.25, -14], [1.6, 4], [3, 6]]),
    headTilt: kf(t, [[T4, 0], [smileT - 0.2, 0], [smileT + 0.2, -8], [malT, -6], [malT + 0.3, 4]]),
    armL: {a: kf(u4, [[0, -70], [1.5, -70], [1.9, -20]]), b: kf(u4, [[0, -20], [1.9, 20]])},
    armR: {a: kf(u4, [[0, -60], [1.5, -60], [1.9, 40]]), b: kf(u4, [[0, -30], [1.9, -100]])},
    face: {
      turn: kf(u4, [[0, -0.6], [1.4, -0.6], [1.9, -0.1]]),
      lookX: kf(u4, [[0, -1], [1.6, -1], [2.0, 0], [4.2, 0], [4.4, -0.9]]),
      smirk: kf(t, [[T4, 0.3], [smileT - 0.1, 0.3], [smileT + 0.25, 1.1]]),
      smile: kf(t, [[T4, 0.1], [smileT + 0.25, 0.4]]),
      brow: kf(t, [[T4, 0], [smileT, 0], [smileT + 0.2, 0.7], [malT, 0.2], [malT + 0.3, -0.3]]),
    },
    wind: 0.9,
  };

  // ---------------- baile ----------------
  const giftT1 = 22.69;
  const giftT2 = 23.89;
  const tieT = 24.56;
  const bangles = 3 + prog(t, giftT1 + 0.4, giftT1 + 0.7) * 2 + prog(t, giftT2 + 0.4, giftT2 + 0.7) * 3;
  const giving1 = prog(t, giftT1 - 0.25, giftT1 + 0.1) * (1 - prog(t, giftT1 + 0.35, giftT1 + 0.6));
  const giving2 = prog(t, giftT2 - 0.25, giftT2 + 0.1) * (1 - prog(t, giftT2 + 0.35, giftT2 + 0.6));
  const giving = Math.max(giving1, giving2);
  const energy = 1 - giving * 0.8 - prog(t, tieT, tieT + 0.6) * 0.6;
  const hisDance = mixPose(dancePose(t, 104, 'el', energy), {armR: {a: -60, b: -30}, armL: {a: -20, b: 10}, lean: -6}, giving);
  const herDance = mixPose(dancePose(t + 0.15, 104, 'ella', energy), {armL: {a: 50, b: 60}, armR: {a: -20, b: -40}, lean: 4}, giving);
  const herTied: Pose = {armL: {a: 60, b: 50}, armR: {a: 30, b: -30}, lean: 6, legL: {a: -4, b: 2}, legR: {a: 6, b: -3}};
  const tie = prog(t, tieT, tieT + 0.5);
  const herPose: Pose = {
    ...mixPose(herDance, herTied, tie * 0.7),
    bangles,
    face: {
      turn: -0.35,
      lookX: tie > 0.5 ? kf(t, [[tieT + 0.5, -1], [25.3, 0.8]]) : -1,
      lookY: tie > 0.5 ? kf(t, [[tieT + 0.5, 0.2], [25.3, 0.9]]) : 0,
      smile: kf(t, [[T5, 0.9], [tieT, 0.9], [25.4, 0.05]]),
      brow: kf(t, [[T5, 0.3], [tieT, 0.3], [25.4, -0.4]]),
      blush: 0.6,
      eyeClose: kf(t, [[T5, 0.25], [21.6, 0.0], [22.0, 0.3], [22.6, 0.0]]),
    },
    wind: 0.6,
    itemL: giving > 0.3 ? <g transform="translate(0 10)"><Gift s={0.45} open={prog(t, (giving2 > 0 ? giftT2 : giftT1) + 0.15, (giving2 > 0 ? giftT2 : giftT1) + 0.45)} color={giving2 > 0 ? '#3ae0ff' : '#e8576a'} /></g> : undefined,
  };
  const hisPose: Pose = {
    ...hisDance,
    face: {turn: 0.4, lookX: 1, smirk: 1, smile: 0.4, brow: 0.3},
    itemR: giving > 0.05 && giving < 0.3 ? <g transform="translate(0 10)"><Gift s={0.45} color={giving2 > 0 ? '#3ae0ff' : '#e8576a'} /></g> : undefined,
    wind: 0.5,
  };
  const herX = 650;
  const hisX = 440;
  const DSC = 1.32;
  const hipY = GROUND - 212 * DSC;

  // ---------------- cámara ----------------
  const cam = inDance
    ? {
        x: kf(t, [[T5, 760], [21.6, 600, inOutSine], [giftT1 - 0.3, 560], [giftT2 + 0.6, 520], [tieT + 0.1, herX - 120, inOut], [25.4, herX - 160], [T6, 540]]),
        y: kf(t, [[T5, 1150], [21.6, 1060], [giftT1, 1080], [tieT + 0.1, 1150, inOut], [25.4, 1100], [T6, 1020]]),
        z: kf(t, [[T5, 1.55], [21.6, 1.15, inOutSine], [giftT1, 1.32], [giftT2 + 0.6, 1.4], [tieT + 0.4, 2.2, inOut], [25.4, 1.5, inOut], [T6, 1.35]]),
        r: kf(t, [[T5, 3], [21.6, -2], [tieT, 1], [T6, -1]]),
      }
    : {
        x: kf(t, [[T4, 640], [16.5, 640], [chainT - 0.1, 700, inOut], [chainT + 0.6, 690], [smileT, 670, inOut], [malT - 0.3, 660], [malT + 0.35, 620, outCubic], [T5, 700]]),
        y: kf(t, [[T4, 1200], [16.5, 1240], [chainT - 0.1, 1010, inOut], [chainT + 0.6, 990], [smileT, 860, inOut], [malT - 0.3, 860], [malT + 0.35, 1080, outCubic], [T5, 1120]]),
        z: kf(t, [[T4, 1.6], [16.5, 1.05, outCubic], [chainT - 0.1, 2.0, inOut], [chainT + 0.6, 2.2], [smileT, 2.7, inOut], [malT - 0.3, 2.8], [malT + 0.35, 1.0, outCubic], [T5, 1.1]]),
        r: kf(t, [[T4, -2], [16.5, 0], [malT - 0.3, 1], [malT + 0.35, -7, outCubic], [T5, -6]]),
      };

  const beat = (t * 104) / 60;
  const kick = Math.pow(1 - (beat % 1), 4);
  const flick = t > malT - 0.1 && t < malT + 0.5 ? (rnd(Math.floor(t * 20)) > 0.5 ? 0.4 : 1) : 1;
  const neonA = (0.6 + 0.4 * kick) * lightsOn * flick;

  return (
    <Camera cam={cam} t={t}>
      <Layer d={0.05}>
        <Sky t={t} id="s4" x={-1000} y={-1200} w={3200} h={3200} stops={sky} stars={Math.round(60 * (1 - dawn))} clouds={5} cloudColor={mixHex('#2a2060', '#c4577a', dawn)} cloudLit={mixHex('#5b6bff', '#ffcf7a', dawn)} sun={dawn > 0.05 ? {x: 560, y: sunY, r: 70, glow: dawn * 1.4} : undefined} />
      </Layer>
      <Layer d={0.2}>
        <Sea t={t} id="s4" y={1200} top={mixHex('#2a2a6a', '#ff9f62', dawn)} bottom={mixHex('#0b1030', '#3a5a9a', dawn)} sunX={dawn > 0.05 ? 560 : undefined} lines={20} />
        {/* la luna se va */}
        <circle cx={900} cy={420 + dawn * 200} r={40} fill="#fff3c4" opacity={1 - dawn} />
      </Layer>
      {/* casas de la calle de la fiesta */}
      <Layer d={0.7}>
        <rect x={-1500} y={1380} width={4500} height={600} fill={mixHex('#1a1030', '#7a3f2e', dawn)} />
        {[-640, -260, 120, 1110, 1490, 1870].map((x, i) => (
          <Palafito key={i} t={t} x={x} y={1390} w={360} h={470 + (i % 2) * 60} seed={i + 2} stilts={20} night={1 - dawn * 0.7} shade={0.55 - dawn * 0.3} lights={0.95} music={1} dancers={i % 2} rim={mixHex('#3ae0ff', '#ffcf7a', dawn)} laundry={i % 3 === 0} />
        ))}
        {[-80, 1300].map((x, i) => <Palm key={i} t={t} x={x} y={1390} h={820} seed={i + 4} lean={i ? -0.15 : 0.15} color={mixHex('#0f3a3a', PAL.green, dawn)} trunk={mixHex('#2a1a22', '#6b4a32', dawn)} />)}
        {/* sombra gigante de él en la pared (símbolo del peligro) */}
        {shadowK > 0.01 && (
          <g opacity={shadowK * 0.85} transform={`translate(${1060} ${1390}) scale(${1.6 + shadowK * 0.25})`}>
            <g transform="scale(1 1)">
              <path d="M -40 0 L -46 -150 C -60 -160 -64 -190 -50 -210 L -34 -240 C -20 -250 20 -250 34 -240 L 50 -210 C 64 -190 60 -160 46 -150 L 40 0 Z" fill="#07040c" />
              <circle cx={0} cy={-290} r={44} fill="#07040c" />
              <path d="M 40 -230 L 110 -170 L 120 -120" stroke="#07040c" strokeWidth={26} strokeLinecap="round" fill="none" />
            </g>
          </g>
        )}
      </Layer>
      {/* público y parlantes */}
      <Layer d={0.85}>
        <Crowd t={t} x={-260} y={1500} w={760} n={8} s={0.78} color={mixHex('#120a22', '#4a2a3a', dawn)} seed={1} rim={mixHex(PAL.neon, '#ffcf7a', dawn)} />
        <Crowd t={t} x={700} y={1500} w={760} n={8} s={0.78} color={mixHex('#120a22', '#4a2a3a', dawn)} seed={4} rim={mixHex('#ff4fa3', '#ffcf7a', dawn)} />
        <Speaker t={t} x={-60} y={1520} s={0.9} neon={PAL.neon} />
        <Speaker t={t} x={1260} y={1520} s={0.9} neon="#ff4fa3" />
        {/* la muñeca sentada sobre el parlante, cada vez más inquieta */}
        <g transform={`translate(1260 ${1520 - 460 * 0.9 + 4 - kick * 3})`}>
          <Doll t={t} mood={inDance ? 'feliz' : 'timida'} to="inquieta" k={prog(t, 23.0, 25.0)} s={1.1} seed={8} light={PAL.neon} lightAmt={0.5} />
        </g>
      </Layer>
      {/* guirnaldas cruzadas */}
      <Layer d={0.92}>
        <StringLights t={t} x0={-500} y0={640} x1={700} y1={760} sag={120} n={16} on={lightsOn} />
        <StringLights t={t} x0={700} y0={760} x1={1800} y1={620} sag={120} n={16} on={lightsOn} seed={3} />
        <StringLights t={t} x0={-400} y0={900} x1={1700} y1={880} sag={160} n={22} on={lightsOn} seed={5} colors={[PAL.neon, '#ffd166', '#ff4fa3', '#ffd166']} />
      </Layer>
      {/* piso de la fiesta con charcos de luz de colores */}
      <Layer d={1}>
        <rect x={-1500} y={GROUND - 60} width={4500} height={900} fill={mixHex('#1a1230', '#8a4a34', dawn)} />
        {[[200, PAL.neon], [640, '#ff4fa3'], [1050, '#ffd166']].map(([x, c], i) => (
          <ellipse key={i} cx={(x as number) + Math.sin(t * 0.7 + i) * 60} cy={GROUND + 40} rx={260} ry={50} fill={c as string} opacity={0.22 * lightsOn * (0.6 + 0.4 * kick)} />
        ))}
        {/* moto: llega, luego queda estacionada al fondo */}
        <g transform={`translate(${motoX2} ${GROUND - 62 * MS})`}>
          <Moto t={t} s={MS} light={beam} wheelRot={wheelRot} />
        </g>
        {!inDance && (
          <g transform={`translate(${motoX + 70} ${seatY + 34}) scale(1.3)`}>
            <Figure look={EL} t={t} seed={2} pose={riding} light={{side: 1, shadow: 0.55, shadowColor: '#05040f', rim: PAL.neon, rimAmt: neonA, glow: '#ff4fa3', glowAmt: 0.25 * kick}} />
          </g>
        )}
        {/* destello de la cadena de oro */}
        {!inDance && t > chainT && t < chainT + 1.1 && (
          <g>
            <Sparkle x={motoX + 82} y={seatY + 34 - 105 * 1.3} s={60 * Math.sin(((t - chainT) / 1.1) * Math.PI)} />
            <circle cx={motoX + 82} cy={seatY + 34 - 105 * 1.3} r={110 * Math.sin(((t - chainT) / 1.1) * Math.PI)} fill="#ffe08a" opacity={0.18} />
          </g>
        )}
        {inDance && (
          <g>
            {/* cadenita dorada que une sus pulseras con la mano de él */}
            <g transform={`translate(${hisX} ${hipY}) scale(${DSC})`}>
              <Figure look={EL} t={t} seed={2} pose={hisPose} light={{side: 1, shadow: 0.45 - dawn * 0.15, shadowColor: '#05040f', rim: mixHex(PAL.neon, '#ffcf7a', dawn), rimAmt: 0.8}} />
            </g>
            <g transform={`translate(${herX} ${hipY}) scale(${DSC})`}>
              <Figure look={ELLA} t={t} seed={1} pose={herPose} light={{side: -1, shadow: 0.4 - dawn * 0.15, shadowColor: '#05040f', rim: mixHex('#ff4fa3', '#ffcf7a', dawn), rimAmt: 0.9}} />
            </g>
            {tie > 0.01 && (() => {
              const hh = handPos(hisPose, 'R');
              const sh = handPos(herPose, 'L');
              const ax = hisX + hh[0] * DSC, ay = hipY + hh[1] * DSC;
              const bx = herX + sh[0] * DSC, by = hipY + sh[1] * DSC;
              return (
                <g opacity={tie}>
                  <path d={`M ${ax} ${ay} Q ${(ax + bx) / 2} ${Math.max(ay, by) + 50 * (1 - tie) + 10 + Math.sin(t * 3) * 6} ${bx} ${by}`} stroke="#c9922b" strokeWidth={6} fill="none" strokeDasharray="9 5" />
                  <path d={`M ${ax} ${ay} Q ${(ax + bx) / 2} ${Math.max(ay, by) + 50 * (1 - tie) + 10 + Math.sin(t * 3) * 6} ${bx} ${by}`} stroke="#ffe08a" strokeWidth={2.5} fill="none" strokeDasharray="9 5" />
                  <Sparkle x={(ax + bx) / 2 + Math.sin(t * 2) * 30} y={Math.max(ay, by) + 20} s={14 + 10 * Math.sin(t * 5)} />
                </g>
              );
            })()}
            {/* brillo de cada regalo */}
            {[giftT1, giftT2].map((g0, i) => {
              const k = prog(t, g0 + 0.3, g0 + 0.9);
              if (k <= 0 || k >= 1) return null;
              return (
                <g key={i}>
                  <circle cx={herX + 60} cy={hipY - 150} r={140 * k} fill="none" stroke="#ffe08a" strokeWidth={6 * (1 - k)} />
                  {[0, 1, 2, 3, 4].map((j) => <Sparkle key={j} x={herX + 60 + Math.cos(j * 1.3 + i) * 110 * k} y={hipY - 150 + Math.sin(j * 1.3 + i) * 110 * k} s={22 * (1 - k)} />)}
                </g>
              );
            })}
          </g>
        )}
        {/* haz del faro con polvo */}
        {beam > 0.05 && <Dust t={t} n={50} x={motoX - 1000} y={seatY - 400} w={1000} h={500} color="#fff6d6" size={3} op={0.7 * beam} seed={4} />}
        <Dust t={t} n={40} x={-300} y={500} w={1700} h={1100} color={mixHex('#9fe8ff', '#ffe6b0', dawn)} size={2.4} op={0.45} seed={6} />
      </Layer>
      {/* primer plano: ella de espaldas mirándolo llegar (escena 4) / público que cruza (escena 5) */}
      {!inDance && (
        <Layer d={1.3} blur={4}>
          <g transform={`translate(${120 + noise(t * 0.3, 2) * 10} ${1880}) scale(1.7)`}>
            <Figure look={ELLA} t={t} seed={1} pose={{back: true, armL: {a: -10, b: 8}, armR: {a: 14, b: -8}, headTilt: kf(t, [[T4, 0], [smileT, -6]]), wind: 0.5}} light={{side: 1, shadow: 0.6, shadowColor: '#05040f', rim: PAL.neon, rimAmt: 0.6}} />
          </g>
        </Layer>
      )}
      <Layer d={1.5} blur={10}>
        <Crowd t={t} x={inDance ? -1400 + (t - T5) * 420 : -1600} y={2300} w={900} n={3} s={2.4} color="#07040c" seed={9} />
        <Bokeh t={t} n={14} x={-300} y={300} w={1700} h={900} colors={[PAL.neon, '#ff4fa3', '#ffd166']} op={0.22 * lightsOn} rmin={20} rmax={60} seed={3} />
      </Layer>
      {/* oscuridad inicial (sale de las persianas cerradas) atravesada por el faro */}
      <Layer d={0}>
        <rect x={0} y={0} width={1080} height={1920} fill="#05040c" opacity={1 - prog(u4, 0.05, 0.6)} />
        {u4 < 1.1 && (
          <g style={{mixBlendMode: 'screen'}} opacity={1 - prog(u4, 0.45, 1.1)}>
            <defs>
              <radialGradient id="hlG">
                <stop offset="0" stopColor="#ffffff" stopOpacity={1} />
                <stop offset="0.25" stopColor="#fff1c8" stopOpacity={0.8} />
                <stop offset="1" stopColor="#ff9f45" stopOpacity={0} />
              </radialGradient>
            </defs>
            <circle cx={lerp(980, 640, prog(u4, 0, 1.1))} cy={1060} r={520 * (1 - prog(u4, 0.3, 1.1) * 0.6)} fill="url(#hlG)" />
            <rect x={-200} y={1052} width={1500} height={16} rx={8} fill="#fff6d6" opacity={0.7} />
            {[0.35, 0.6, 0.85].map((k, i) => <circle key={i} cx={lerp(980, 640, prog(u4, 0, 1.1)) * (1 - k) + 300 * k} cy={1060 - k * 300} r={18 + i * 14} fill={['#3ae0ff', '#ff9f45', '#ff4fa3'][i]} opacity={0.35} />)}
          </g>
        )}
        <rect x={0} y={0} width={1080} height={1920} fill={mixHex('#3a2aa0', '#ff9f45', dawn)} opacity={0.12} style={{mixBlendMode: 'soft-light'}} />
      </Layer>
    </Camera>
  );
};

export const s4 = inCubic;
export const s4b = clamp;
