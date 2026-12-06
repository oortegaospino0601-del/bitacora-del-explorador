import React from 'react';
import {Camera, Layer, kf, noise, prog, outCubic, inOut, inOutSine, rnd, clamp, lerp, Dust, Bokeh} from '../kit';
import {Figure, ELLA, Pose, walkPose, dancePose} from '../fig';
import {Sky, Sea, Palafito, Palm, Boat, Bird, StringLights, Crowd, Speaker, PAL} from '../env';
import {Doll} from '../doll';

// Escenas 9-10 (41.29 - fin): el muelle al atardecer. Ella camina de espaldas hasta el final,
// deja la muñeca en el poste, la cámara se eleva hacia atrás y revela al barrio que sigue
// bailando en la orilla. El atardecer se vuelve neón y el cierre invita al live.
export const T9 = 41.29;
const T10 = 47.41;
const T11 = 50.79;
const leaveT = 43.33;
const behindT = 45.5;
const turnT = 51.35;
const waveT = 52.85;

const HZ = 1000; // horizonte (mundo)
const f = (d: number) => 1 / (1 + 5 * d);
const pierY = (d: number) => HZ + 950 * f(d);
const pierW = (d: number) => 330 * f(d);

const PierPersp: React.FC<{t: number; dusk: number}> = ({t, dusk}) => {
  const ds = Array.from({length: 60}).map((_, i) => -0.12 + i * 0.019); // tablas
  const deck = (d0: number, d1: number) => `M ${540 - pierW(d0)} ${pierY(d0)} L ${540 + pierW(d0)} ${pierY(d0)} L ${540 + pierW(d1)} ${pierY(d1)} L ${540 - pierW(d1)} ${pierY(d1)} Z`;
  const posts = [0, 0.14, 0.3, 0.48, 0.7, 0.95];
  return (
    <g>
      {/* reflejo y sombra del muelle en el agua */}
      <path d={`M ${540 - pierW(-0.12) - 60} ${pierY(-0.12) + 140} L ${540 + pierW(-0.12) + 60} ${pierY(-0.12) + 140} L ${540 + pierW(1) + 6} ${pierY(1) + 14} L ${540 - pierW(1) - 6} ${pierY(1) + 14} Z`} fill="#1a1030" opacity={0.35} />
      {/* pilotes bajo la plataforma */}
      {posts.map((d, i) => [-1, 1].map((s) => (
        <rect key={i + '_' + s} x={540 + s * pierW(d) * 0.96 - 14 * f(d)} y={pierY(d)} width={28 * f(d)} height={220 * f(d)} fill="#2a1a22" />
      )))}
      {/* canto lateral */}
      <path d={`M ${540 - pierW(-0.12)} ${pierY(-0.12)} L ${540 - pierW(1)} ${pierY(1)} L ${540 - pierW(1)} ${pierY(1) + 16 * f(1)} L ${540 - pierW(-0.12)} ${pierY(-0.12) + 40 * f(-0.12)} Z`} fill="#3b2416" />
      <path d={`M ${540 + pierW(-0.12)} ${pierY(-0.12)} L ${540 + pierW(1)} ${pierY(1)} L ${540 + pierW(1)} ${pierY(1) + 16 * f(1)} L ${540 + pierW(-0.12)} ${pierY(-0.12) + 40 * f(-0.12)} Z`} fill="#3b2416" />
      {/* tablas */}
      {ds.slice(0, -1).map((d, i) => (
        <path key={i} d={deck(d, ds[i + 1] - 0.003)} fill={i % 2 ? '#9a6440' : '#8a5636'} />
      ))}
      {/* luz del atardecer barriendo las tablas */}
      <path d={deck(-0.12, 1)} fill="url(#pierLight)" opacity={0.85 - dusk * 0.4} style={{mixBlendMode: 'screen'}} />
      {/* postes con cuerda */}
      {posts.map((d, i) => [-1, 1].map((s) => {
        const x = 540 + s * pierW(d);
        const y = pierY(d);
        const h = 230 * f(d);
        return (
          <g key={'p' + i + s}>
            <rect x={x - 16 * f(d)} y={y - h} width={32 * f(d)} height={h} fill="#4a2c1c" />
            <rect x={x - 16 * f(d) + (s < 0 ? 22 : 0) * f(d)} y={y - h} width={10 * f(d)} height={h} fill="#ffb36b" opacity={0.5} />
            <ellipse cx={x} cy={y - h} rx={16 * f(d)} ry={6 * f(d)} fill="#6a4026" />
          </g>
        );
      }))}
      {[-1, 1].map((s) => (
        <path key={s} d={`M ${540 + s * pierW(0)} ${pierY(0) - 200 * f(0)} Q ${540 + s * pierW(0.2)} ${pierY(0.2) - 120 * f(0.2)} ${540 + s * pierW(0.48)} ${pierY(0.48) - 200 * f(0.48)} Q ${540 + s * pierW(0.65)} ${pierY(0.65) - 150 * f(0.65) + noise(t * 0.5, s) * 3} ${540 + s * pierW(0.95)} ${pierY(0.95) - 200 * f(0.95)}`} stroke="#2a1a14" strokeWidth={4} fill="none" opacity={0.8} />
      ))}
    </g>
  );
};

const Heart: React.FC<{x: number; y: number; s: number; color: string; op: number}> = ({x, y, s, color, op}) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M 0 12 C -26 -6 -22 -30 -8 -30 C -2 -30 0 -24 0 -20 C 0 -24 2 -30 8 -30 C 22 -30 26 -6 0 12 Z" fill={color} opacity={op} />
);

export const S9Mar: React.FC<{gt: number}> = ({gt}) => {
  const t = gt;
  const dusk = prog(t, T10 - 0.3, T11 + 0.6, inOutSine);
  // ---------- ella ----------
  const walkK = prog(t, T9 - 0.4, 43.05, (x) => 1 - Math.pow(1 - x, 1.6));
  const herD = lerp(0.12, 0.86, walkK);
  const walking = t < 43.1;
  const ph = (t - T9) * 1.55;
  const wp = walkPose(ph, walking ? 0.45 * (1 - prog(t, 42.8, 43.1)) : 0, 1);
  const turn = prog(t, turnT - 0.18, turnT + 0.18, inOut);
  const front = turn > 0.5;
  const herPose: Pose = {
    ...wp,
    back: !front,
    lean: 0,
    bob: (wp.bob || 0) + (walking ? 0 : Math.sin(t * 1.6) * 1.5),
    headTilt: front ? kf(t, [[turnT, -6], [T11 + 2.5, 4], [56, -3]]) : kf(t, [[T9, 0], [43.0, 4], [leaveT, -8], [44.4, 3], [behindT, 0]]),
    armL: walking ? wp.armL : front
      ? {a: kf(t, [[turnT, -10], [waveT - 0.2, -10], [waveT + 0.2, -150]]), b: kf(t, [[waveT, -10], [waveT + 0.25, -30 + Math.sin(t * 9) * 25]])}
      : {a: kf(t, [[43.05, 8], [leaveT - 0.35, -70, inOut], [leaveT + 0.25, -70], [leaveT + 0.8, 8, inOut]]), b: kf(t, [[43.05, 14], [leaveT - 0.35, -20], [leaveT + 0.8, 14]])},
    armR: walking ? wp.armR : {a: -8, b: -14},
    face: {smile: kf(t, [[turnT, 0.4], [T11 + 1.4, 1]]), lookX: 0, lookY: -0.1, blush: 0.5, turn: 0},
    wind: 1.4,
    bangles: 0,
  };
  const herX = 540 + noise(t * 0.3, 8) * 4;
  const herY = pierY(herD);
  const herS = 1.25 * f(herD);
  const squash = 1 - Math.sin(turn * Math.PI) * 0.85;

  // la muñeca: en su mano, luego sentada en el último poste
  const postD = 0.95;
  const postX = 540 - pierW(postD);
  const postTop = pierY(postD) - 230 * f(postD);
  const give = prog(t, leaveT - 0.45, leaveT, inOut);
  const dollX = lerp(herX - 52 * herS, postX, give);
  const dollY = lerp(herY - 110 * herS, postTop, give) - Math.sin(give * Math.PI) * 40 * herS;
  const dollS = lerp(0.42 * herS * 1.0, 1.3 * f(postD), give);

  // ---------- cámara ----------
  const cam = {
    x: kf(t, [[T9, 540], [43.3, 520, inOut], [behindT, 515], [T10, 540, inOut], [56.6, 540]]),
    y: kf(t, [[T9, 1430], [43.1, 1180, inOut], [behindT - 0.1, 1165], [T10 - 0.2, 1500, inOut], [T11, 1460, inOutSine], [56.6, 1420, inOutSine]]),
    z: kf(t, [[T9, 1.05], [43.1, 2.15, inOut], [behindT - 0.1, 2.35], [T10 - 0.2, 0.62, inOut], [T11, 0.74, inOutSine], [56.6, 0.86, inOutSine]]),
    r: kf(t, [[T9, -1.5], [43.1, 0.5], [behindT, 0], [T10, -1], [56.6, 0.6]]),
  };

  const sunY = 990 + (t - T9) * 3.2;
  return (
    <g>
      <defs>
        <linearGradient id="pierLight" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#ff9f45" stopOpacity={0} />
          <stop offset="0.7" stopColor="#ffb36b" stopOpacity={0.25} />
          <stop offset="1" stopColor="#ffe39a" stopOpacity={0.7} />
        </linearGradient>
        <radialGradient id="neonHalo">
          <stop offset="0" stopColor={PAL.neon} stopOpacity={0.6} />
          <stop offset="1" stopColor={PAL.neon} stopOpacity={0} />
        </radialGradient>
      </defs>
      <Camera cam={cam} t={t}>
        {/* cielo y mar en el mismo plano del horizonte del muelle */}
        <Layer d={1}>
          <Sky t={t} id="s9a" x={-2200} y={-1600} w={5400} h={2610} stops={['#2a2f7a', '#7a4aa0', '#e8576a', '#ff8a3c', '#ffc35a', '#ffe08a']} sun={{x: 560, y: sunY, r: 64, glow: 1.5}} clouds={0} />
          <g opacity={dusk}>
            <Sky t={t} id="s9b" x={-2200} y={-1600} w={5400} h={2610} stops={['#090a2e', '#1d1a5e', '#4a2a8a', '#b0357a', '#ff6a5a', '#ff9f6a']} clouds={0} stars={70} />
            <circle cx={560} cy={sunY} r={60} fill="#ffcf8a" opacity={0.6} />
          </g>
        </Layer>
        <Layer d={0.55}>
          {/* nubes encendidas por el sol que se va */}
          {Array.from({length: 7}).map((_, i) => {
            const cx = -300 + rnd(i * 3) * 1700 + t * 4 * (1 + rnd(i));
            const cy = 300 + rnd(i * 5) * 520;
            const cw = 260 + rnd(i + 2) * 320;
            return (
              <g key={i} transform={`translate(${cx} ${cy})`} opacity={0.9}>
                <path d={`M ${-cw / 2} 0 C ${-cw / 2} -30 ${-cw / 4} -46 ${-cw / 8} -34 C ${-cw / 16} -70 ${cw / 6} -66 ${cw / 5} -40 C ${cw / 3} -60 ${cw / 2} -36 ${cw / 2} 0 Z`} fill={dusk > 0.5 ? '#3a2470' : '#b8457a'} />
                <path d={`M ${-cw / 2} 0 C ${-cw / 4} 10 ${cw / 4} 10 ${cw / 2} 0 C ${cw / 3} -10 ${-cw / 3} -10 ${-cw / 2} 0 Z`} fill={dusk > 0.5 ? '#ff6ab0' : '#ffcf7a'} opacity={0.9} />
              </g>
            );
          })}
          {Array.from({length: 5}).map((_, i) => <Bird key={i} t={t + i * 0.31} x={200 + i * 80 + (t - T9) * 40} y={620 + (i % 2) * 50 - i * 14} s={0.6} seed={i + 3} color="#2a1830" />)}
        </Layer>
        <Layer d={1}>
          <Sea t={t} id="s9" x={-2200} y={HZ} w={5400} h={2600} top={dusk > 0.5 ? '#c0507a' : '#ffad6b'} bottom={dusk > 0.5 ? '#151a4a' : '#2a4f8a'} sunX={560} lines={72} glitter={dusk > 0.5 ? '#ff9fd0' : '#ffe39a'} />
          <rect x={-2200} y={HZ} width={5400} height={2600} fill="#151a4a" opacity={dusk * 0.35} />
          {/* lanchas lejanas y costa */}
          <path d={`M -2200 ${HZ + 4} Q -1300 ${HZ - 60} -700 ${HZ - 8} Q -400 ${HZ - 40} -100 ${HZ + 4} Z`} fill="#5a2f5a" opacity={0.8} />
          <path d={`M 1300 ${HZ + 4} Q 1800 ${HZ - 50} 3200 ${HZ + 4} Z`} fill="#5a2f5a" opacity={0.8} />
          <Boat t={t} x={180} y={HZ + 40} s={0.22} seed={3} color="#2fa36b" />
          <Boat t={t} x={900 - (t - T9) * 6} y={HZ + 70} s={0.3} seed={6} color="#1d8fe0" />
          <PierPersp t={t} dusk={dusk} />
          {/* sombra de ella sobre las tablas, larga hacia la cámara */}
          <ellipse cx={herX} cy={herY + 2} rx={60 * herS} ry={10 * herS} fill="#2a1022" opacity={0.45} />
          <path d={`M ${herX - 18 * herS} ${herY} L ${herX + 18 * herS} ${herY} L ${herX + 50 * herS} ${herY + 260 * herS} L ${herX - 50 * herS} ${herY + 260 * herS} Z`} fill="#2a1022" opacity={0.18} />
          {/* ella */}
          <g transform={`translate(${herX} ${herY - 214 * herS}) scale(${herS * squash} ${herS})`}>
            <Figure look={ELLA} t={t} seed={1} pose={herPose} light={{side: front ? 1 : -1, shadow: front ? 0.6 : 0.2, shadowColor: '#2a0f2a', rim: dusk > 0.5 ? '#ff7ad0' : '#ffd28a', rimAmt: 1.2}} />
          </g>
          {/* la muñeca */}
          <g transform={`translate(${dollX} ${dollY})`}>
            <Doll t={t} mood="llora" to="serena" k={prog(t, T9, 42.4)} s={dollS} seed={11} light={dusk > 0.5 ? '#ff9fd0' : '#ffd28a'} lightAmt={0.6} />
          </g>
          {t > leaveT && t < leaveT + 0.7 && (
            <circle cx={postX} cy={postTop - 40 * f(postD)} r={lerp(10, 90, prog(t, leaveT, leaveT + 0.7)) * f(postD) * 2} fill="none" stroke="#fff1c8" strokeWidth={4 * f(postD) * 2} opacity={1 - prog(t, leaveT, leaveT + 0.7)} />
          )}
          <Dust t={t} n={36} x={200} y={900} w={700} h={500} color="#ffe6b0" size={1.6} op={0.6} seed={5} />
        </Layer>
        {/* la orilla: el barrio que sigue bailando detrás de ella */}
        <Layer d={1.1}>
          {[-860, -520, -180].map((x, i) => (
            <Palafito key={i} t={t} x={x} y={2380} w={320} h={380 + (i % 2) * 50} seed={i + 12} stilts={60} shade={0.55} night={0.3 + dusk * 0.6} lights={1} music={1} dancers={1} rim={dusk > 0.5 ? '#ff7ad0' : '#ffcf7a'} />
          ))}
          {[1260, 1600, 1940].map((x, i) => (
            <Palafito key={i} t={t} x={x} y={2380} w={320} h={400 - (i % 2) * 40} seed={i + 21} stilts={60} shade={0.55} night={0.3 + dusk * 0.6} lights={1} music={1} dancers={i % 2} rim={dusk > 0.5 ? PAL.neon : '#ffcf7a'} />
          ))}
          <Palm t={t} x={-60} y={2390} h={720} seed={4} lean={0.18} color="#1e4a3a" trunk="#3a2418" />
          <Palm t={t} x={1150} y={2390} h={680} seed={7} lean={-0.16} color="#1e4a3a" trunk="#3a2418" />
          <rect x={-1600} y={2380} width={4200} height={900} fill="#3a2030" />
          <rect x={-1600} y={2380} width={4200} height={10} fill="#ffb36b" opacity={0.4} />
          <Speaker t={t} x={1000} y={2385} s={0.9} neon={dusk > 0.5 ? '#ff4fa3' : PAL.neon} />
        </Layer>
        <Layer d={1.22}>
          <Crowd t={t} x={-620} y={2760} w={2300} n={15} s={1.25} color="#160a1e" seed={4} rim={dusk > 0.5 ? '#ff7ad0' : '#ffb36b'} />
          <Bokeh t={t} n={18} x={-500} y={2200} w={2100} h={500} colors={['#ffd166', '#ff4fa3', PAL.neon]} seed={3} op={0.35} />
        </Layer>
        <Layer d={1.35}>
          <StringLights t={t} x0={-900} y0={360} x1={540} y1={420} sag={120} n={14} r={12} on={0.75 + dusk * 0.25} />
          <StringLights t={t} x0={540} y0={420} x1={2000} y1={360} sag={120} n={14} r={12} seed={2} on={0.75 + dusk * 0.25} colors={['#ffd166', '#ff4fa3', PAL.neon, '#ff9f45']} />
          <rect x={-910} y={300} width={22} height={2800} fill="#140a14" />
          <rect x={1990} y={300} width={22} height={2800} fill="#140a14" />
        </Layer>
      </Camera>
      {/* corazones que suben desde abajo a la izquierda (cierre del live) */}
      {t > T11 + 0.1 && Array.from({length: 14}).map((_, i) => {
        const st = T11 + 0.1 + i * 0.38;
        const k = (t - st) / 2.6;
        if (k <= 0 || k >= 1) return null;
        const x = 150 + rnd(i) * 160 + Math.sin(k * 7 + i) * 26 + k * 60;
        const y = 1760 - k * 820;
        const c = ['#ff4f7a', '#ff9f45', '#ffd166', '#ff6ad0'][i % 4];
        return <Heart key={i} x={x} y={y} s={0.9 + rnd(i + 2) * 0.8} color={c} op={Math.sin(k * Math.PI) * 0.9} />;
      })}
    </g>
  );
};

export const s9u = [outCubic, dancePose, clamp];
