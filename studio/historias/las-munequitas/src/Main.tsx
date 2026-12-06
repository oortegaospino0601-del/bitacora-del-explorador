import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame} from 'remotion';
import {Defs, W, H, FPS, noise, rnd, prog, inOut, outCubic, inCubic, clamp} from './kit';
import {Player, Captions, LiveArrow} from './ui';
import timings from './timings.json';
import {S1Calle} from './scenes/S1Calle';
import {S2Barrio} from './scenes/S2Barrio';
import {S3Brillo} from './scenes/S3Brillo';
import {S4Fiesta, T6} from './scenes/S4Fiesta';
import {S6Noche, T9} from './scenes/S6Noche';
import {S9Mar} from './scenes/S9Mar';

export const TOTAL = Math.round((timings.voiceEnd + 1.35) * 10) / 10;
const sents = timings.sentences as any[];

function voiceLevel(t: number) {
  for (const s of sents) if (t >= s.start && t <= s.end) return 0.75 + 0.25 * noise(t * 7, 2);
  return 0.3;
}

const Grain: React.FC<{f: number; amt: number}> = ({f, amt}) => {
  const i = Math.floor(f / 2) % 4;
  const ox = Math.floor(rnd(f) * 200);
  const oy = Math.floor(rnd(f + 7) * 300);
  return (
    <AbsoluteFill style={{opacity: amt, mixBlendMode: 'overlay', pointerEvents: 'none', overflow: 'hidden'}}>
      <Img src={staticFile(`grain${i}.png`)} style={{position: 'absolute', left: -ox, top: -oy, width: W + 400, height: H + 600}} />
    </AbsoluteFill>
  );
};

// límites de escena (s)
const T2 = 5.32;
const T3 = 10.35;
const T4 = 15.3;

export const Main: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  // paneo vertical en latigazo entre escena 1 y 2
  const whip = 70 * Math.max(0, 1 - Math.abs(t - T2) / 0.32);
  return (
    <AbsoluteFill style={{background: '#120a1c'}}>
      <Audio src={staticFile('narration.wav')} />
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
        <Defs />
        <defs>
          <radialGradient id="vign" cx="0.5" cy="0.48" r="0.75">
            <stop offset="0.55" stopColor="#000" stopOpacity={0} />
            <stop offset="1" stopColor="#000" stopOpacity={0.5} />
          </radialGradient>
        </defs>
        <defs>
          <filter id="screenBlur" filterUnits="userSpaceOnUse" x={-40} y={-40} width={1160} height={2000}>
            <feGaussianBlur stdDeviation={10} />
          </filter>
        </defs>
        <defs>
          <filter id="whip" filterUnits="userSpaceOnUse" x={-40} y={-40} width={1160} height={2000}>
            <feGaussianBlur stdDeviation={`0 ${whip}`} />
          </filter>
        </defs>
        <g filter={whip > 0.5 ? 'url(#whip)' : undefined}>
          {t < T2 && <S1Calle t={t} />}
          {t >= T2 && t < T3 + 0.05 && <S2Barrio t={t - T2} gt={t} />}
          {t >= T3 - 0.25 && t < T4 + 0.05 && (
            <g opacity={prog(t, T3 - 0.25, T3 + 0.05)} transform={`translate(540 960) scale(${1 + 0.25 * (1 - prog(t, T3 - 0.25, T3 + 0.4, outCubic))}) translate(-540 -960)`}>
              <S3Brillo t={Math.max(0, t - T3)} gt={t} />
            </g>
          )}
          {t >= T4 && t < T6 + 0.4 && <S4Fiesta gt={t} />}
          {t >= T6 && t < T9 + 0.6 && (
            <g opacity={prog(t, T6, T6 + 0.35)}>
              <S6Noche gt={t} />
            </g>
          )}
          {t >= T9 - 0.02 && (() => {
            // la lágrima toca el suelo y su onda abre el mar
            const k = prog(t, T9 - 0.02, T9 + 0.55, inOut);
            const r = 20 + k * 1400;
            return (
              <g>
                <defs>
                  <clipPath id="tearClip">
                    <circle cx={540} cy={1080} r={r} />
                  </clipPath>
                </defs>
                <g clipPath={k < 1 ? 'url(#tearClip)' : undefined}>
                  <S9Mar gt={t} />
                </g>
                {k < 1 && <circle cx={540} cy={1080} r={r} fill="none" stroke="#dff3ff" strokeWidth={18 * (1 - k) + 2} opacity={0.9 * (1 - k)} />}
                {k < 1 && <circle cx={540} cy={1080} r={r * 0.78} fill="none" stroke="#dff3ff" strokeWidth={6} opacity={0.5 * (1 - k)} />}
              </g>
            );
          })()}
        </g>
        {/* el sol del amanecer se vuelve la luz fría del celular */}
        {Math.abs(t - T6 - 0.15) < 0.35 && <rect x={0} y={0} width={W} height={H} fill={t < T6 + 0.15 ? '#fff1c8' : '#cfe0ff'} opacity={0.75 * (1 - Math.abs(t - T6 - 0.15) / 0.35)} style={{mixBlendMode: 'screen'}} />}
        {/* destello de paso en el latigazo */}
        {whip > 0.5 && <rect x={0} y={0} width={W} height={H} fill="#ffd7a0" opacity={whip / 160} style={{mixBlendMode: 'screen'}} />}
        <rect x={0} y={0} width={W} height={H} fill="url(#vign)" />
      </svg>
      <Grain f={f} amt={0.08} />
      <Captions t={t} sents={sents} y={1215} />
      <LiveArrow t={t} t0={50.9} />
      <Player t={t} total={TOTAL} level={voiceLevel(t)} song="Las Muñequitas" artists="Mr Plata & El Americano 4KT" fs={20} />
    </AbsoluteFill>
  );
};
