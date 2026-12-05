import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame} from 'remotion';
import {Defs, W, H, FPS, prog, inOut, outCubic, inCubic, clamp, noise, rnd} from './kit';
import {Player, Captions, LiveArrow} from './ui';
import {Curtain} from './props';
import timings from './timings.json';
import {S1Llamada} from './scenes/S1Llamada';
import {S2Split, splitAt} from './scenes/S2Split';
import {S3Pantallas} from './scenes/S3Pantallas';
import {S4CineElla} from './scenes/S4CineElla';
import {S5Audio} from './scenes/S5Audio';
import {S6Sala} from './scenes/S6Sala';

export const TOTAL = Math.round((timings.voiceEnd + 1.35) * 10) / 10;
const ARROW_T0 = 50.7;

// límites de escenas (s)
const T2 = 7.15;
const T3 = 20.95;
const T4 = 26.6;
const T5 = 30.95;
const T6 = 38.3;

const sents = timings.sentences as any[];

function voiceLevel(t: number) {
  for (const s of sents) {
    if (t >= s.start && t <= s.end) return 0.75 + 0.25 * noise(t * 7, 2);
  }
  return 0.3;
}

const Grain: React.FC<{f: number; amt: number}> = ({f, amt}) => {
  const i = Math.floor(f / 2) % 4;
  const ox = Math.floor(rnd(f) * 200);
  const oy = Math.floor(rnd(f + 7) * 300);
  return (
    <AbsoluteFill style={{opacity: amt, mixBlendMode: 'overlay', pointerEvents: 'none', overflow: 'hidden'}}>
      <Img src={staticFile(`grain${i}.png`)} style={{position: 'absolute', left: -ox, top: -oy, width: W + 400, height: H + 600, imageRendering: 'auto'}} />
    </AbsoluteFill>
  );
};

export const Main: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;

  // ---- transición 2 -> 3: zoom a través de la pantalla del celular ----
  const z3 = prog(t, T3 - 0.05, T3 + 0.55, outCubic);
  const flash3 = Math.max(0, 1 - Math.abs(t - T3) / 0.28);
  // ---- transición 3 -> 4: la luz del live se vuelve luz de proyector ----
  const bloom4 = Math.max(0, 1 - Math.abs(t - T4) / 0.42);
  const x4 = prog(t, T4 - 0.2, T4 + 0.25);
  // ---- transición 4 -> 5: telones de terciopelo ----
  const curt = t < T5 ? prog(t, T5 - 0.5, T5, inCubic) : 1 - prog(t, T5 + 0.05, T5 + 0.65, outCubic);
  // ---- transición 5 -> 6: iris (ojo que se cierra -> lente que se abre) ----
  const irisClose = prog(t, T6 - 0.5, T6, inOut);
  const irisOpen = prog(t, T6, T6 + 0.7, outCubic);

  const memory = (t > T4 - 0.2 && t < T5) ? prog(t, T4 - 0.2, T4 + 0.3) : 0;
  const childMem = t > T6 ? (1 - prog(t, T6 + 6.75, T6 + 7.7)) : 0;
  const grainAmt = 0.09 + memory * 0.1 + childMem * 0.07;

  return (
    <AbsoluteFill style={{background: '#07060d'}}>
      <Audio src={staticFile('narration.wav')} />
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
        <Defs />
        <defs>
          <linearGradient id="curtainShade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#000" stopOpacity={0.5} />
            <stop offset="0.3" stopColor="#000" stopOpacity={0} />
            <stop offset="1" stopColor="#000" stopOpacity={0.35} />
          </linearGradient>
          <radialGradient id="vign" cx="0.5" cy="0.48" r="0.75">
            <stop offset="0.55" stopColor="#000" stopOpacity={0} />
            <stop offset="1" stopColor="#000" stopOpacity={0.62} />
          </radialGradient>
          <radialGradient id="bloom" cx="0.5" cy="0.5" r="0.6">
            <stop offset="0" stopColor="#fff6e0" stopOpacity={1} />
            <stop offset="1" stopColor="#ffcf86" stopOpacity={0} />
          </radialGradient>
          <clipPath id="irisA">
            <circle cx={540} cy={960} r={Math.max(0.1, 1250 * (1 - irisClose))} />
          </clipPath>
          <clipPath id="irisB">
            <circle cx={540} cy={650} r={Math.max(0.1, 1500 * irisOpen)} />
          </clipPath>
        </defs>

        {t < T2 + 0.02 && <S1Llamada t={t} />}
        {t >= T2 && t < T3 + 0.35 && (
          <g opacity={1 - prog(t, T3, T3 + 0.3)} transform={`translate(540 960) scale(${1 + prog(t, T3 - 0.1, T3 + 0.35, inCubic) * 0.9}) translate(-540 -960)`}>
            <S2Split t={t - T2} gt={t} />
          </g>
        )}
        {t >= T3 && t < T4 + 0.3 && (
          <g opacity={clamp((t - T3) / 0.22) * (1 - x4 * 0)} transform={`translate(640 1060) scale(${2.6 - 1.6 * z3}) translate(-640 -1060)`}>
            <S3Pantallas t={t - T3} gt={t} />
          </g>
        )}
        {t >= T4 - 0.2 && t < T5 + 0.05 && (
          <g opacity={x4}>
            <S4CineElla t={t - T4} gt={t} />
          </g>
        )}
        {t >= T5 && t < T6 + 0.02 && (
          <g clipPath="url(#irisA)">
            <S5Audio t={t - T5} gt={t} />
          </g>
        )}
        {t >= T6 && (
          <g clipPath={irisOpen < 1 ? 'url(#irisB)' : undefined}>
            <S6Sala t={t - T6} gt={t} />
          </g>
        )}

        {/* destellos de transición */}
        {flash3 > 0 && <rect x={0} y={0} width={W} height={H} fill="#d9e6ff" opacity={flash3 * 0.55} style={{mixBlendMode: 'screen'}} />}
        {bloom4 > 0 && <ellipse cx={540} cy={900} rx={900 * (0.4 + bloom4)} ry={1300 * (0.4 + bloom4)} fill="url(#bloom)" opacity={bloom4 * 0.95} />}

        {/* grado de recuerdo: cálido, sepia */}
        {memory > 0 && <rect x={0} y={0} width={W} height={H} fill="#e8b27a" opacity={memory * 0.16} style={{mixBlendMode: 'multiply'}} />}
        {childMem > 0 && <rect x={0} y={0} width={W} height={H} fill="#f0c08a" opacity={childMem * 0.14} style={{mixBlendMode: 'multiply'}} />}
        {(memory > 0 || childMem > 0) && (
          <g style={{mixBlendMode: 'screen'}} opacity={Math.max(memory, childMem) * 0.5}>
            <circle cx={-80 + noise(t * 0.3, 1) * 80} cy={500 + noise(t * 0.2, 2) * 200} r={260} fill="#ff8a3c" filter="url(#blur24)" opacity={0.35 + 0.2 * noise(t, 3)} />
            <circle cx={1160 + noise(t * 0.3, 4) * 80} cy={1400 + noise(t * 0.2, 5) * 200} r={300} fill="#ff6a5a" filter="url(#blur24)" opacity={0.25 + 0.2 * noise(t, 6)} />
          </g>
        )}

        {/* telones que cierran y abren */}
        {curt > 0.001 && (
          <g>
            <g transform={`translate(${-560 + curt * 560} 0)`}>
              <Curtain x={0} w={560} h={1960} t={t} side={1} id="tl" />
            </g>
            <g transform={`translate(${1080 - curt * 560} 0)`}>
              <Curtain x={0} w={560} h={1960} t={t} side={2} id="tr" />
            </g>
            <rect x={0} y={0} width={W} height={150 * Math.min(1, curt * 1.6)} fill="#8e1428" />
            <rect x={0} y={150 * Math.min(1, curt * 1.6) - 12} width={W} height={12} fill="#d9a441" opacity={curt} />
          </g>
        )}

        <rect x={0} y={0} width={W} height={H} fill="url(#vign)" />
      </svg>
      <Grain f={f} amt={grainAmt} />
      <Captions t={t} sents={sents} y={t >= T2 + 0.6 && t < T3 ? Math.min(1215, splitAt(t - T2) - 48) : 1215} />
      <LiveArrow t={t} t0={ARROW_T0} />
      <Player t={t} total={TOTAL} level={voiceLevel(t)} />
    </AbsoluteFill>
  );
};
