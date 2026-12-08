import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, CALL, Glow, clamp, easeOut, easeInOut, ev, kf, mix, nz, rnd, smooth, Svg} from './lib';
import {CallScreen, PH, PW} from './Phone';
import {ManoArriba} from './Chars';
import {Dust} from './Env';

/** vibración en ráfagas como un timbre real */
const buzz = (t: number, on: boolean) => {
  if (!on) return {x: 0, r: 0, k: 0};
  const ph = t % 1.0;
  const k = ph < 0.62 ? 1 : 0;
  return {x: k * Math.sin(t * 260) * 4.5, r: k * Math.sin(t * 190) * 1.3, k};
};

/** superficie de la mesa de noche (madera oscura) con cáusticas de lluvia */
const Tabla: React.FC<{t: number; lamp: number; moon: number}> = ({t, lamp, moon}) => (
  <Svg>
    <defs>
      <linearGradient id="wood" x1="0" y1="0" x2="1" y2="0.2">
        <stop offset="0" stopColor="#120c1c" />
        <stop offset="0.5" stopColor="#1c1428" />
        <stop offset="1" stopColor="#0e0916" />
      </linearGradient>
      <linearGradient id="moonpatch" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#7f97ff" stopOpacity={0.0} />
        <stop offset="0.3" stopColor="#7f97ff" stopOpacity={0.26} />
        <stop offset="0.8" stopColor="#6a6fe0" stopOpacity={0.14} />
        <stop offset="1" stopColor="#6a6fe0" stopOpacity={0} />
      </linearGradient>
      <clipPath id="patchclip">
        <path d="M-200,-100 L700,-100 L1300,2100 L300,2100 Z" />
      </clipPath>
    </defs>
    <rect x={-700} y={-1600} width={2480} height={1300} fill="#07081a" />
    <g style={{filter: 'blur(22px)'}}>
      <rect x={-200} y={-1500} width={700} height={900} fill="#2a2f78" opacity={0.5} />
      {Array.from({length: 14}).map((_, i) => (
        <circle key={i} cx={-300 + rnd(i) * 1700} cy={-1400 + rnd(i + 4) * 1000} r={30 + rnd(i + 8) * 60} fill={['#8fc3ff', '#b48cff', '#d2445f'][i % 3]} opacity={0.25 + 0.15 * Math.sin(t * 1.5 + i)} />
      ))}
    </g>
    <rect x={-400} y={-320} width={1880} height={2720} fill="url(#wood)" />
    <rect x={-400} y={-340} width={1880} height={26} fill="#3a2a4a" />
    <rect x={-400} y={-314} width={1880} height={10} fill="#0a0710" opacity={0.8} />
    {/* vetas de la madera */}
    {Array.from({length: 26}).map((_, i) => (
      <path
        key={i}
        d={`M${-400 + i * 75},-400 C${-380 + i * 75 + Math.sin(i) * 30},400 ${-420 + i * 75 + Math.cos(i) * 40},1400 ${-400 + i * 75},2400`}
        stroke={i % 3 === 0 ? '#3a2a48' : '#120c1a'}
        strokeWidth={i % 3 === 0 ? 3 : 2}
        fill="none"
        opacity={0.6}
      />
    ))}
    {Array.from({length: 6}).map((_, i) => (
      <line key={`j${i}`} x1={-400 + i * 360} y1={-400} x2={-400 + i * 360} y2={2400} stroke="#0a0710" strokeWidth={6} opacity={0.7} />
    ))}
    {/* luz de la ventana con sombras de gotas que escurren */}
    <g opacity={moon}>
      <path d="M-200,-100 L700,-100 L1300,2100 L300,2100 Z" fill="url(#moonpatch)" style={{mixBlendMode: 'screen'}} />
      <g clipPath="url(#patchclip)">
        {Array.from({length: 46}).map((_, i) => {
          const sp = 60 + rnd(i) * 140;
          const y = ((rnd(i + 3) * 2400 + t * sp) % 2600) - 300;
          const x = -200 + rnd(i * 7) * 1500 + y * 0.27;
          const r = 6 + rnd(i + 5) * 16;
          return (
            <g key={i}>
              <ellipse cx={x} cy={y} rx={r} ry={r * 1.4} fill="#0b0716" opacity={0.35} />
              <line x1={x} y1={y - 90 - r * 3} x2={x} y2={y - r} stroke="#0b0716" strokeWidth={r * 0.5} opacity={0.18} strokeLinecap="round" />
              <ellipse cx={x - r * 0.3} cy={y + r * 0.6} rx={r * 0.5} ry={r * 0.3} fill="#b9c8ff" opacity={0.22} />
            </g>
          );
        })}
      </g>
    </g>
    {/* luz cálida-morada de la lámpara (se apaga al final) */}
    <Glow id="lamppool" cx={1000} cy={260} r={900} color="#c07acb" o={0.38 * lamp} />
    {/* vaso de agua y posavasos */}
    <g transform="translate(860,1500)">
      <ellipse cx={14} cy={20} rx={120} ry={120} fill="#000" opacity={0.35} />
      <circle r={112} fill="#241a33" />
      <circle r={86} fill="#6f7fd0" opacity={0.18} />
      <circle r={86} fill="none" stroke="#cfe0ff" strokeOpacity={0.45} strokeWidth={5} />
      <circle r={70} fill="none" stroke="#cfe0ff" strokeOpacity={0.15} strokeWidth={2} />
      <path d="M-50,-40 A64,64 0 0 1 30,-62" stroke="#fff" strokeOpacity={0.55} strokeWidth={6} fill="none" strokeLinecap="round" />
      <circle r={60 + 4 * Math.sin(t * 2)} fill="none" stroke="#9fd2ff" strokeOpacity={0.12} strokeWidth={2} />
    </g>
    {/* cable de audífonos */}
    <path d="M-100,1720 C200,1640 260,1840 420,1780 C560,1730 600,1880 720,1980" stroke="#c9cce0" strokeWidth={6} fill="none" opacity={0.55} />
    <ellipse cx={-90} cy={1722} rx={26} ry={34} fill="#dfe2f2" opacity={0.7} />
  </Svg>
);

const PhoneBack: React.FC = () => (
  <svg width={PW + 44} height={PH + 44} viewBox={`-22 -22 ${PW + 44} ${PH + 44}`}>
    <defs>
      <linearGradient id="pback" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#3a3566" />
        <stop offset="0.5" stopColor="#1d1a38" />
        <stop offset="1" stopColor="#2e2a55" />
      </linearGradient>
    </defs>
    <rect x={-22} y={-22} width={PW + 44} height={PH + 44} rx={76} fill="url(#pback)" />
    <rect x={PW - 210} y={20} width={180} height={180} rx={50} fill="#151230" stroke="#4a4580" strokeWidth={4} />
    <circle cx={PW - 160} cy={70} r={28} fill="#06050f" stroke="#55509a" strokeWidth={4} />
    <circle cx={PW - 80} cy={150} r={28} fill="#06050f" stroke="#55509a" strokeWidth={4} />
    <path d="M40,200 L200,40" stroke="#fff" strokeOpacity={0.08} strokeWidth={40} />
  </svg>
);

/**
 * Mesa de noche vista desde arriba en perspectiva.
 * mode 'hook': vibra bocabajo, la mano lo voltea, aparece la llamada y la mano duda.
 * mode 'final': la mano lo deja bocabajo, se apaga la lámpara, vuelve a vibrar (color cambiante).
 */
export const Mesa: React.FC<{t: number; mode: 'hook' | 'final'; start: number; lampAt?: number; ringAt?: number}> = ({t, mode, start, lampAt = 1.45, ringAt = 2.15}) => {
  const lt = t - start;
  const hook = mode === 'hook';
  // cámara
  const tilt = hook ? kf(lt, [[0, 52], [1.6, 38], [3.6, 30]], smooth) : kf(lt, [[0, 34], [3, 44], [10.6, 48]], smooth);
  const zoom = hook ? kf(lt, [[0, 1.0], [1.2, 1.22], [3.6, 1.5]], easeInOut) : kf(lt, [[0, 1.35], [1.5, 1.2], [3.2, 1.25], [10.6, 1.05]], smooth);
  const rotZ = hook ? kf(lt, [[0, -8], [3.6, 3]], smooth) : kf(lt, [[0, 5], [10.6, -6]], smooth);
  const camY = hook ? kf(lt, [[0, 80], [3.6, -40]], smooth) : kf(lt, [[0, -30], [10.6, 60]], smooth);
  const handheld = {x: nz(lt * 0.9, 3) * 6, y: nz(lt * 0.8, 7) * 6};

  // estado del celular
  let flip = 0; // 0 bocabajo, 1 boca arriba
  let lift = 0;
  let ringing = false;
  let lamp = 1;
  let leakColor = CALL.hook;
  let phoneY = 0;
  let phoneS = 1;
  if (hook) {
    flip = ev(lt, 1.05, 1.4, 0, 1, easeInOut);
    lift = Math.sin(clamp((lt - 1.05) / 0.35) * Math.PI) * 0.35;
    ringing = true;
  } else {
    // se deja bocabajo
    phoneY = ev(lt, 0, 0.9, -260, 0, easeOut);
    phoneS = ev(lt, 0, 0.9, 1.18, 1, easeOut);
    lamp = ev(lt, lampAt, lampAt + 0.3, 1, 0, smooth);
    ringing = lt > ringAt;
    const cyc = [CALL.hook, CALL.antes, CALL.ruptura, CALL.piense];
    const ci = Math.floor(Math.max(0, lt - ringAt) / 0.55);
    leakColor = mix(cyc[ci % 4], cyc[(ci + 1) % 4], ((Math.max(0, lt - ringAt)) % 0.55) / 0.55);
  }
  const bz = buzz(lt + 0.3, ringing && flip < 0.5);
  const bzUp = buzz(lt, ringing && flip >= 0.5);
  const leak = ringing ? (flip < 0.5 ? (hook ? 0.55 : 0.8) + 0.45 * bz.k : 0) : 0;
  const screenOn = hook ? flip : 0;
  const moon = hook ? ev(lt, 0, 1.4, 0.45, 0.9) : ev(lt, lampAt, lampAt + 0.3, 1, 0.7);

  // mano
  let handY = -1400;
  let handX = 560;
  let curl = 0.2;
  let handRot = 0;
  if (hook) {
    handY = kf(lt, [[0.6, -1500], [1.0, -380], [1.5, -520], [2.1, -360], [2.6, -470], [3.1, -330], [3.6, -420]], easeInOut);
    handX = kf(lt, [[0.6, 700], [1.0, 600], [1.6, 590], [3.6, 570]], smooth);
    curl = kf(lt, [[0.9, 0.5], [1.45, 0.1], [2.0, 0.35], [2.5, 0.05], [3.0, 0.4], [3.6, 0.15]], smooth);
    handRot = kf(lt, [[0.6, 12], [1.2, 4], [3.6, -3]], smooth);
  } else {
    handY = kf(lt, [[0, -300], [0.9, -260], [1.4, -1500], [2.8, -1500], [3.4, -720], [3.9, -640], [4.8, -1500], [10.6, -1500]], easeInOut);
    handX = kf(lt, [[0, 560], [1.4, 720], [3.6, 760], [4.4, 640], [10.6, 620]], smooth);
    curl = kf(lt, [[0, 0.55], [0.9, 0.1], [3.6, 0.2], [4.6, 0.05], [5.2, 0.45], [6, 0.15]], smooth);
    handRot = kf(lt, [[0, 0], [1.4, 14], [10.6, 6]], smooth);
  }
  const callTint = hook ? CALL.hook : leakColor;
  const phoneX = 540;
  const phoneCY = 980;
  const scl = 0.62;

  return (
    <AbsoluteFill style={{background: C.night0, overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          perspective: 1600,
          perspectiveOrigin: '540px 700px',
          transform: `translate(${handheld.x}px, ${handheld.y + camY}px) scale(${zoom}) rotate(${rotZ}deg)`,
          transformOrigin: '540px 960px',
        }}
      >
        <div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `rotateX(${tilt}deg)`, transformOrigin: '540px 1100px'}}>
          <Tabla t={t} lamp={lamp} moon={moon} />
          {/* fuga de luz de la pantalla sobre la madera */}
          <Svg>
            <Glow id={`leak${mode}`} cx={phoneX} cy={phoneCY} r={560} rx={520} ry={780} color={leakColor} o={0.6 * leak} />
            <Glow id={`scrn${mode}`} cx={phoneX} cy={phoneCY} r={560} rx={560} ry={760} color={callTint} o={0.4 * screenOn * (0.85 + 0.15 * Math.sin(t * 6))} />
            {/* sombra del celular */}
            <rect
              x={phoneX - (PW * scl) / 2 + 18 + lift * 40}
              y={phoneCY - (PH * scl) / 2 + 26 + phoneY * 0.3 + lift * 40}
              width={PW * scl}
              height={PH * scl}
              rx={44}
              fill="#000"
              opacity={0.55 - lift * 0.25}
              style={{filter: `blur(${10 + lift * 14 + (phoneS - 1) * 80}px)`}}
            />
          </Svg>
          {/* celular con dos caras (voltea en 3D) */}
          <div
            style={{
              position: 'absolute',
              left: phoneX - (PW + 44) / 2,
              top: phoneCY - (PH + 44) / 2 + phoneY,
              width: PW + 44,
              height: PH + 44,
              transformStyle: 'preserve-3d',
              transform: `translate(${bz.x + bzUp.x}px,0) translateZ(${6 + lift * 160}px) scale(${scl * phoneS}) rotateZ(${bz.r + bzUp.r - 6}deg) rotateY(${180 - flip * 180}deg)`,
            }}
          >
            <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden'}}>
              <svg width={PW + 44} height={PH + 44} viewBox={`-22 -22 ${PW + 44} ${PH + 44}`}>
                <rect x={-22} y={-22} width={PW + 44} height={PH + 44} rx={76} fill="#2b2f58" />
                <rect x={-14} y={-14} width={PW + 28} height={PH + 28} rx={68} fill="#06070d" />
                <defs>
                  <clipPath id={`mscr${mode}`}>
                    <rect x={0} y={0} width={PW} height={PH} rx={56} />
                  </clipPath>
                </defs>
                <g clipPath={`url(#mscr${mode})`} opacity={screenOn}>
                  <CallScreen t={t} color={CALL.hook} id={`mc${mode}`} />
                </g>
                <rect x={PW / 2 - 70} y={18} width={140} height={38} rx={19} fill="#06070d" />
                <path d={`M0,0 L${PW * 0.6},0 L0,${PH * 0.4} Z`} fill="#fff" opacity={0.06} />
              </svg>
            </div>
            <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)'}}>
              <PhoneBack />
            </div>
          </div>
        </div>
      </div>
      {/* mano en el aire (primer plano) */}
      <Svg>
        <g transform={`translate(${handX + nz(lt * 1.5, 11) * 5},${960 + handY + nz(lt * 1.3, 12) * 6}) rotate(${handRot}) scale(1.25)`}>
          <ManoArriba t={t} curl={curl} tint={callTint} tintK={hook ? screenOn : leak} />
        </g>
      </Svg>
      {/* polvo en la luz + vaso desenfocado en primer plano */}
      <Svg>
        <Dust t={t} n={34} x={0} y={300} w={1080} h={1500} o={0.45} />
        <Glow id={`fg${mode}`} cx={1040} cy={1780} r={260} color="#6f7fd0" o={0.22} />
      </Svg>
    </AbsoluteFill>
  );
};
