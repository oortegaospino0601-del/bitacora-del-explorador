import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, CALL, Cam, Glow, Layer, Svg, clamp, easeInOut, easeOut, ev, kf, nz, rnd, smooth} from './lib';
import {AvatarElla, Bar, ChatScreen, Heart, LiveScreen, PH, PW, PhoneFront} from './Phone';
import {Pulgar} from './Chars';
import {RainLines} from './Env';

/** fondo desenfocado del cuarto: bokeh de ciudad + lluvia, con parallax */
export const BokehBg: React.FC<{t: number; cam: Cam; tint?: string; seed?: number}> = ({t, cam, tint = '#8fc3ff', seed = 0}) => (
  <>
    <Layer cam={cam} depth={0.3}>
      <Svg>
        <defs>
          <linearGradient id={`bk${seed}`} x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0" stopColor="#0b1030" />
            <stop offset="0.6" stopColor="#151140" />
            <stop offset="1" stopColor="#07081a" />
          </linearGradient>
        </defs>
        <rect x={-400} y={-400} width={1880} height={2720} fill={`url(#bk${seed})`} />
        <g style={{filter: 'blur(26px)'}}>
          {Array.from({length: 22}).map((_, i) => (
            <circle
              key={i}
              cx={-200 + rnd(i + seed * 30) * 1500 + nz(t * 0.2, i) * 30}
              cy={-200 + rnd(i * 3 + seed) * 2300}
              r={40 + rnd(i + 5) * 90}
              fill={[tint, '#b48cff', '#d2445f', '#ffc98f'][i % 4]}
              opacity={(0.18 + 0.12 * Math.sin(t * 1.2 + i)) * (i % 4 === 3 ? 0.6 : 1)}
            />
          ))}
        </g>
      </Svg>
    </Layer>
    <Layer cam={cam} depth={0.5}>
      <Svg style={{filter: 'blur(3px)'}}>
        <RainLines t={t} n={50} seed={seed + 5} o={0.18} len={90} speed={1800} />
      </Svg>
    </Layer>
  </>
);

/** celular grande en pantalla, con leve inclinación 3D */
const PhoneStage: React.FC<{cam: Cam; rx: number; ry: number; x: number; y: number; s: number; children: React.ReactNode; over?: React.ReactNode; glow?: string}> = ({
  cam,
  rx,
  ry,
  x,
  y,
  s,
  children,
  over,
  glow = C.screenMid,
}) => (
  <Layer cam={cam} depth={1}>
    <Svg>
      <Glow id="pstage" cx={x} cy={y} r={900} rx={800} ry={1100} color={glow} o={0.2} />
    </Svg>
    <div style={{position: 'absolute', inset: 0, perspective: 1800, perspectiveOrigin: `${x}px ${y}px`}}>
      <div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `rotateX(${rx}deg) rotateY(${ry}deg)`, transformOrigin: `${x}px ${y}px`}}>
        <Svg>
          <g transform={`translate(${x - (PW * s) / 2},${y - (PH * s) / 2}) scale(${s})`}>
            <rect x={-10} y={30} width={PW + 20} height={PH + 20} rx={80} fill="#000" opacity={0.5} style={{filter: 'blur(30px)'}} />
            {children}
            {over}
          </g>
        </Svg>
      </div>
    </div>
  </Layer>
);

const focus = (fx: number, fy: number, z: number, r = 0): Cam => ({x: (fx - 540) * z, y: (fy - 960) * z, z, r});

/** S3: abre el chat y sube hasta la foto del recuerdo */
export const ChatShot: React.FC<{t: number; start: number; dur: number}> = ({t, start, dur}) => {
  const lt = t - start;
  const s = 1.12;
  const px = 540;
  const py = 1000;
  // la foto (burbuja 5) en coordenadas de pantalla
  const scroll = kf(lt, [[0, 760], [0.4, 720], [2.0, 300], [2.4, 250], [dur, 240]], easeInOut);
  const z = kf(lt, [[0, 1.0], [2.3, 1.06], [3.2, 2.4], [dur, 2.55]], easeInOut);
  const photoX = px - (PW * s) / 2 + 24 * s + 150 * s;
  const photoY = py - (PH * s) / 2 + (150 - scroll + 416 + 130) * s;
  const fz = ev(lt, 2.3, 3.2, 0, 1, easeInOut);
  const cam = focus(540 + (photoX - 540) * fz, 960 + (photoY - 960) * fz, z, kf(lt, [[0, -2], [dur, 2]]));
  cam.x += nz(lt, 3) * 6;
  cam.y += nz(lt * 0.8, 4) * 6;
  const thumbY = kf(lt, [[0, 0], [0.5, 0], [1.3, -260], [1.4, 0], [2.2, -260], [2.6, -120]], easeInOut);
  return (
    <AbsoluteFill style={{background: C.night0}}>
      <BokehBg t={t} cam={cam} seed={1} />
      <PhoneStage
        cam={cam}
        rx={kf(lt, [[0, 8], [2.3, 3], [3.1, 0]])}
        ry={kf(lt, [[0, -10], [2.3, -3], [3.1, 0]])}
        x={px}
        y={py}
        s={s}
        over={
          <g transform={`translate(${PW - 30},${PH - 260 + thumbY})`}>
            <Pulgar ang={-28} ext={1.05} tintK={0.6} />
          </g>
        }
      >
        <PhoneFront id="chat1">
          <ChatScreen t={t} id="c1" scroll={scroll} keyboard={0} photoGlow={ev(lt, 2.0, 2.6, 0, 1) * (0.6 + 0.4 * Math.sin(t * 8))} />
        </PhoneFront>
      </PhoneStage>
    </AbsoluteFill>
  );
};

/** S7+S8: escribe, borra, vuelve a escribir; del otro lado aparece "escribiendo" y se va */
export const TypingShot: React.FC<{t: number; start: number; dur: number; k: {esc: number; borra: number; vuelve: number; otro: number; arrep: number; end: number}}> = ({t, start, dur, k}) => {
  const lt = t - start;
  const s = 1.12;
  const px = 540;
  const py = 1010;
  let typing = 0;
  if (t < k.borra) typing = ev(t, k.esc - 0.1, k.borra - 0.05, 0, 0.85, easeOut);
  else if (t < k.vuelve) typing = ev(t, k.borra, k.borra + 0.45, 0.85, 0, easeInOut);
  else typing = ev(t, k.vuelve, k.otro - 0.3, 0, 1, easeOut);
  const dots = t < k.otro ? 0 : t < k.arrep ? ev(t, k.otro + 0.1, k.otro + 0.45, 0, 1, easeOut) : ev(t, k.arrep + 0.1, k.arrep + 0.45, 1, 0, easeInOut);
  // cámara: plano medio que empuja hacia los puntos del otro lado
  const inputY = PH - 400 - 92;
  const dotsW = {x: px - (PW * s) / 2 + 80 * s, y: py - (PH * s) / 2 + (inputY - 60) * s};
  const toDots = ev(t, k.otro - 0.2, k.otro + 1.0, 0, 1, easeInOut);
  const z = kf(lt, [[0, 1.12], [k.otro - start, 1.2], [k.otro - start + 1.0, 1.85], [dur, 1.95]], easeInOut);
  const cam = focus(540 + (dotsW.x - 540) * toDots, 980 + (dotsW.y - 980) * toDots, z, kf(lt, [[0, 3], [dur, -2]]));
  cam.x += nz(lt * 0.9, 7) * 7;
  cam.y += nz(lt * 0.7, 8) * 7;
  const tapping = typing > 0.02 && typing < 0.99 && t < k.otro;
  const tap = tapping ? Math.abs(Math.sin(t * 15)) : 0;
  const thumbX = tapping ? Math.sin(t * 4.3) * 120 : 0;
  return (
    <AbsoluteFill style={{background: C.night0}}>
      <BokehBg t={t} cam={cam} seed={2} />
      <PhoneStage cam={cam} rx={4} ry={kf(lt, [[0, 6], [dur, -4]])} x={px} y={py} s={s}
        over={
          <g transform={`translate(${PW - 60 + thumbX},${PH + 40 - tap * 30})`}>
            <Pulgar ang={-22} ext={1.0} press={tap} tintK={0.6} />
          </g>
        }
      >
        <PhoneFront id="type1">
          <ChatScreen t={t} id="c2" scroll={560} typing={typing} dots={dots} keyboard={1} />
        </PhoneFront>
      </PhoneStage>
    </AbsoluteFill>
  );
};

/** S9: el live de ella, visto de lejos; corazones que se escapan de la pantalla */
export const LiveShot: React.FC<{t: number; start: number; dur: number}> = ({t, start, dur}) => {
  const lt = t - start;
  const s = 0.86;
  const px = 560;
  const py = 1000;
  const z = kf(lt, [[0, 0.82], [dur, 1.12]], smooth);
  const cam = focus(kf(lt, [[0, 600], [dur, 540]]), kf(lt, [[0, 1040], [dur, 960]]), z, kf(lt, [[0, -4], [dur, 1]]));
  const swipe = ev(lt, 0, 0.5, 1, 0, easeOut); // entra deslizando hacia arriba
  return (
    <AbsoluteFill style={{background: C.night0}}>
      <BokehBg t={t} cam={cam} tint="#ff8fb3" seed={3} />
      <PhoneStage cam={cam} rx={6} ry={kf(lt, [[0, 14], [dur, 6]])} x={px} y={py + swipe * 300} s={s} glow="#ff8fb3"
        over={
          <g transform={`translate(${-20},${PH - 120})`}>
            <path d="M0,0 C-40,40 -60,160 -20,260 L120,260 C80,160 60,80 30,0 Z" fill={C.skin} />
            <path d="M0,0 C-40,40 -60,160 -20,260 L120,260 C80,160 60,80 30,0 Z" fill="#1a1f4a" opacity={0.35} />
          </g>
        }
      >
        <PhoneFront id="live1">
          <LiveScreen t={t} id="l1" />
        </PhoneFront>
      </PhoneStage>
      {/* corazones que salen del celular y flotan en el cuarto */}
      <Layer cam={cam} depth={1.25}>
        <Svg>
          {Array.from({length: 10}).map((_, i) => {
            const life = 2.8;
            const kk = ((lt + i * 0.31) % life) / life;
            const x = 760 + Math.sin(kk * 5 + i) * 60 + rnd(i) * 120;
            const y = 1320 - kk * 900;
            return <Heart key={i} x={x} y={y} s={1.6 + rnd(i + 2) * 1.6} c={['#ff5c8a', '#ff8fb3', '#ffd0dd'][i % 3]} o={Math.sin(kk * Math.PI) * 0.55} />;
          })}
        </Svg>
      </Layer>
    </AbsoluteFill>
  );
};

/** S11: su pulgar sobre el botón de llamar: se acerca, tiembla, se aleja */
export const DedoShot: React.FC<{t: number; start: number; dur: number}> = ({t, start, dur}) => {
  const lt = t - start;
  const s = 1.25;
  const px = 540;
  const py = 900;
  const btn = {x: PW / 2, y: 860};
  const z = kf(lt, [[0, 1.0], [dur, 1.5]], smooth);
  const bw = {x: px - (PW * s) / 2 + btn.x * s, y: py - (PH * s) / 2 + btn.y * s};
  const cam = focus(540 + (bw.x - 540) * ev(lt, 0, dur, 0.2, 0.8), 960 + (bw.y - 960) * ev(lt, 0, dur, 0.1, 0.7), z, kf(lt, [[0, -3], [dur, 2]]));
  const approach = kf(lt, [[0, 0], [0.8, 0.7], [1.3, 0.55], [1.9, 0.92], [2.3, 0.8], [dur, 0.95]], easeInOut);
  const tremble = Math.sin(t * 31) * 3 + Math.sin(t * 23) * 2;
  const tx = btn.x + 30 + (1 - approach) * 160 + tremble;
  const ty = btn.y + 210 + (1 - approach) * 200 + tremble * 0.6;
  return (
    <AbsoluteFill style={{background: C.night0}}>
      <BokehBg t={t} cam={cam} tint="#b48cff" seed={4} />
      <PhoneStage cam={cam} rx={kf(lt, [[0, 10], [dur, 4]])} ry={-6} x={px} y={py} s={s} glow="#b48cff"
        over={
          <g transform={`translate(${tx},${ty})`}>
            <Pulgar ang={-18} ext={1.1} tint="#7ee0a8" tintK={0.5 + approach * 0.5} />
          </g>
        }
      >
        <PhoneFront id="dedo1">
          <defs>
            <linearGradient id="ctbg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#1a1446" />
              <stop offset="1" stopColor="#0a0b20" />
            </linearGradient>
          </defs>
          <rect width={PW} height={PH} fill="url(#ctbg)" />
          <Glow id="ctg" cx={PW / 2} cy={330} r={300} color={CALL.piense} o={0.35} />
          <AvatarElla cx={PW / 2} cy={330} r={130} tint={CALL.piense} id="ct" />
          <Bar x={PW / 2 - 130} y={500} w={260} h={30} o={0.92} />
          <Bar x={PW / 2 - 70} y={550} w={140} h={14} o={0.4} />
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${PW / 2 - 150 + i * 150},660)`}>
              <circle r={44} fill="#262a5a" />
              <rect x={-16} y={-10} width={32} height={20} rx={6} fill="#cfd3ff" opacity={0.7} />
            </g>
          ))}
          {/* botón de llamar con halo que late */}
          <circle cx={btn.x} cy={btn.y} r={70 + 26 * ((t * 1.2) % 1)} fill="none" stroke="#7ee0a8" strokeWidth={5} opacity={1 - ((t * 1.2) % 1)} />
          <circle cx={btn.x} cy={btn.y} r={70} fill="#3cc77a" />
          <path d="M-24,-10 Q0,-30 24,-10" transform={`translate(${btn.x},${btn.y + 8}) rotate(-30)`} stroke="#fff" strokeWidth={11} fill="none" strokeLinecap="round" />
        </PhoneFront>
      </PhoneStage>
    </AbsoluteFill>
  );
};
