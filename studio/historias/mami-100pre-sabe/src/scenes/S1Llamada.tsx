import React from 'react';
import {Camera, Layer, kf, noise, prog, clamp, outCubic, inOut, inOutSine} from '../kit';
import {Person, EL, Arm} from '../person';
import {Phone, CallScreen} from '../props';
import {BedroomBack} from './Bedroom';

// Escena 1 (gancho): el celular vibra con el nombre de la mamá de ella; la cámara sube a su cara.
export const S1Llamada: React.FC<{t: number}> = ({t}) => {
  // tiempos locales (= globales en esta escena)
  const answer = prog(t, 6.05, 6.5, outCubic);
  const raise = prog(t, 6.45, 7.15, inOut);
  const ringing = t < 6.2;
  const burst = ringing && t % 1.0 < 0.62 ? 1 : 0;
  const vib = burst * Math.sin(t * 95) * 2.6;

  // brazo derecho (pantalla): sostiene el teléfono frente al pecho -> a la oreja
  const hold: Arm = {e: [165, 260], h: [44, 296]};
  const ear: Arm = {e: [170, 110], h: [70, -96]};
  const armR: Arm = {e: kf(t, [[6.45, hold.e], [7.15, ear.e]]) as [number, number], h: kf(t, [[6.45, hold.h], [7.15, ear.h]]) as [number, number]};
  const phoneScaleX = 1 - raise * 0.7;
  const phoneRot = vib + kf(t, [[0, -6], [6.45, -4], [7.15, -18]]);

  const phone = (
    <g transform={`translate(${-4 - raise * 10} ${-112 + raise * 60}) scale(${phoneScaleX} 1)`}>
      <Phone id="s1" w={156} h={318} tilt={phoneRot} glow={0.9 * (1 - raise)} glowColor="#ffd98a">
        <CallScreen w={132} h={294} t={t} answer={answer} />
      </Phone>
    </g>
  );

  // actuación: mira el teléfono, duda, mira al vacío, traga saliva, contesta
  const lookX = kf(t, [[0, 0.2], [2.6, 0.3], [3.4, -0.6], [4.8, -0.7], [5.4, 0.3], [6.4, 0.2], [7.0, -0.3]]);
  const lookY = kf(t, [[0, 0.9], [2.8, 0.9], [3.4, -0.1], [5.4, 0.2], [5.8, 0.9], [6.5, 0.6], [7.1, 0]]);
  const brow = kf(t, [[0, 0.2], [1.5, -0.4], [4, -0.8], [5.6, -0.6], [6.4, 0.3], [7.1, 0.1]]);
  const smile = kf(t, [[0, -0.2], [4.2, -0.45], [5.9, -0.2], [6.5, 0.25], [7.1, 0.35]]);
  const headRot = kf(t, [[0, 4], [3.4, -3], [5.2, -5], [6.4, 2], [7.1, 6]]);
  const turn = kf(t, [[0, 0.15], [3.4, -0.25], [5.2, -0.3], [6.4, 0.1], [7.1, 0.25]]);

  // cámara: arranca pegada a la pantalla (nombre visible), sube a su cara y se acerca
  const cam = {
    x: kf(t, [[0, 592], [0.5, 590, inOutSine], [3.0, 548], [5.6, 540], [6.2, 552], [7.15, 560]]),
    y: kf(t, [[0, 1225], [0.5, 1215, inOutSine], [3.0, 880], [5.6, 800], [6.2, 930], [7.15, 830]]),
    z: kf(t, [[0, 2.3], [0.5, 2.2, inOutSine], [3.0, 1.45], [5.6, 1.72], [6.2, 1.42], [7.15, 1.5]]),
  };
  const faceGlow = 0.6 * (1 - raise) + 0.15 * burst;

  return (
    <Camera cam={cam} t={t}>
      <BedroomBack t={t} id="s1" />
      <Layer d={1}>
        <g transform="translate(520 900) scale(1.7)">
          <Person
            look={EL}
            t={t}
            seed={1}
            pose={{lookX, lookY, brow, smile, headRot, turn, armR, armL: {e: [-150, 230], h: [-60, 330]}, itemR: phone, sweat: prog(t, 4.6, 5.2) * (1 - prog(t, 6.6, 7))}}
            light={{side: 1, shadow: 0.5, shadowColor: '#0a0d26', rim: '#9fbaff', rimAmt: 0.75, glow: '#ffe3b0', glowAmt: faceGlow}}
          />
        </g>
        {/* ondas de vibración */}
        {ringing && (
          <g transform="translate(600 1225)" opacity={burst}>
            {[0, 1].map((i) => (
              <g key={i}>
                <path d={`M ${-175 - i * 34} -70 Q ${-205 - i * 34} 0 ${-175 - i * 34} 70`} stroke="#ffe3b0" strokeWidth={8} strokeLinecap="round" fill="none" opacity={0.8 - i * 0.3} />
                <path d={`M ${165 + i * 34} -70 Q ${195 + i * 34} 0 ${165 + i * 34} 70`} stroke="#ffe3b0" strokeWidth={8} strokeLinecap="round" fill="none" opacity={0.8 - i * 0.3} />
              </g>
            ))}
          </g>
        )}
      </Layer>
      {/* primer plano desenfocado: sábana */}
      <Layer d={1.5} blur={16}>
        <path d={`M -200 1560 C 200 ${1460 + noise(t * 0.3, 2) * 10} 600 1520 1300 1430 L 1300 2300 L -200 2300 Z`} fill="#26306a" />
        <path d="M -200 1600 C 300 1540 700 1600 1300 1500" stroke="#3a4890" strokeWidth={14} fill="none" />
      </Layer>
      {/* luz cálida de la pantalla sobre la escena */}
      <Layer d={1}>
        <circle cx={600} cy={1225} r={380} fill="#ffcf86" opacity={0.08 * (1 - raise) + 0.05 * burst} style={{mixBlendMode: 'screen'}} />
      </Layer>
      {clamp(t) < 0 ? null : null}
    </Camera>
  );
};
