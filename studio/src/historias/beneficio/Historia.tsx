import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {EIN, EIO, EOUT, FPS, Grain, T, Vignette, cl, keys, tw} from './lib';
import {Captions, Player} from './Overlay';
import {Hook} from './scenes/Hook';
import {Sala} from './scenes/Sala';
import {PhoneScene} from './scenes/Phone';
import {DeskScene} from './scenes/Desk';
import {Memory} from './scenes/Memory';
import {Live} from './scenes/Live';
import {Walk} from './scenes/Walk';
import {DoorEnd} from './scenes/DoorEnd';

export const TOTAL = T.total;

// cortes (segundos): cada escena cae sobre su frase
const B = {
  sala: 4.42,
  phone: 14.33,
  desk: 20.28,
  memory: 29.22,
  live: 32.88,
  walk: 37.1,
  door: 42.58,
};

const Cta: React.FC<{t: number}> = ({t}) => {
  const t0 = cl('cta', 0);
  const t1 = cl('cta', 1);
  if (t < t0 - 0.1) return null;
  const words = ['¿Qué', 'canción', 'cuento', 'después?'];
  const sub = tw(t, t1 - 0.1, t1 + 0.4, 0, 1, EOUT);
  const draw = tw(t, t0 + 0.45, t0 + 1.15, 0, 1, EIO);
  const head = tw(t, t0 + 1.05, t0 + 1.3, 0, 1, EOUT);
  const bob = Math.sin((t - t0) * 4.2) * 10 * head;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          top: 470,
          left: 70,
          width: 940,
          textAlign: 'center',
          fontFamily: 'Poppins',
          fontWeight: 800,
          fontSize: 84,
          lineHeight: '98px',
          color: '#FFF8EC',
          letterSpacing: -1,
          textShadow: '0 4px 0 rgba(30,14,10,0.5), 0 0 30px rgba(10,6,20,0.7)',
        }}
      >
        {words.map((w, i) => {
          const p = tw(t, t0 + i * 0.12, t0 + i * 0.12 + 0.4, 0, 1, EOUT);
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                marginRight: 22,
                opacity: p,
                transform: `translateY(${(1 - p) * 40 + Math.sin(t * 2.2 + i * 0.9) * 5 * p}px) rotate(${(1 - p) * -4}deg)`,
                filter: p < 1 ? `blur(${(1 - p) * 8}px)` : undefined,
                color: i >= 2 ? '#FFC15E' : undefined,
              }}
            >
              {w}
            </span>
          );
        })}
      </div>
      <div
        style={{
          position: 'absolute',
          top: 700,
          left: 110,
          width: 860,
          textAlign: 'center',
          fontFamily: 'Poppins',
          fontWeight: 600,
          fontSize: 46,
          lineHeight: '60px',
          color: '#F3E6EE',
          opacity: sub,
          transform: `translateY(${(1 - sub) * 20}px)`,
          textShadow: '0 2px 0 rgba(30,14,10,0.5), 0 0 20px rgba(10,6,20,0.8)',
        }}
      >
        Entra a mi <span style={{color: '#FF5A78', fontWeight: 800}}>LIVE</span> y pídemela
        <br />
        en los comentarios
      </div>
      {/* flecha hacia el botón LIVE (abajo a la izquierda) */}
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <defs>
          <filter id="cta-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="8" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <g transform={`translate(${-bob * 0.55} ${bob})`} filter="url(#cta-glow)">
          <path
            d="M 330 1040 C 300 1300, 250 1520, 168 1712"
            stroke="#FFC15E"
            strokeWidth={14}
            fill="none"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - draw}
          />
          {/* destello que recorre la flecha hacia el botón */}
          <path
            d="M 330 1040 C 300 1300, 250 1520, 168 1712"
            stroke="#FFF6DC"
            strokeWidth={8}
            fill="none"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="0.12 0.88"
            strokeDashoffset={-(((t - t0) * 0.7) % 1) + 0.12}
            opacity={head * 0.9}
          />
          <g transform={`translate(168 1712) rotate(${-20 + 180}) scale(${head * (1 + 0.08 * Math.sin((t - t0) * 4.2))})`}>
            <path d="M 0 0 L -34 -62 L 0 -44 L 34 -62 Z" fill="#FFC15E" transform="rotate(180) translate(0 -8)" />
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const Historia: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;

  // --- escenas con sus transiciones ---
  const layers: React.ReactNode[] = [];
  // 1) gancho -> sala: la carta llena la pantalla de papel
  if (t < B.sala + 0.05) layers.push(<Hook key="hook" t={t} />);
  if (t >= B.sala - 0.05 && t < B.phone + 0.25) layers.push(<Sala key="sala" t={Math.max(t, B.sala)} />);
  // 3) sala -> celular: zoom dentro de la pantalla
  if (t >= B.phone - 0.12 && t < B.desk + 0.3) {
    const o = tw(t, B.phone - 0.12, B.phone + 0.18, 0, 1, EIO);
    const out = tw(t, B.desk - 0.25, B.desk + 0.05, 0, 1, EIN);
    layers.push(
      <AbsoluteFill
        key="phone"
        style={{
          opacity: o,
          transform: `translateX(${-out * 1150}px)`,
          filter: out > 0.02 ? `blur(${out * 26}px)` : o < 1 ? `blur(${(1 - o) * 14}px)` : undefined,
        }}
      >
        <PhoneScene t={Math.max(t, B.phone)} />
      </AbsoluteFill>,
    );
  }
  // 4) celular -> escritorio: barrido rápido (whip pan)
  if (t >= B.desk - 0.15 && t < B.memory + 0.05) {
    const inn = tw(t, B.desk - 0.15, B.desk + 0.2, 0, 1, EOUT);
    layers.push(
      <AbsoluteFill key="desk" style={{transform: `translateX(${(1 - inn) * 1150}px)`, filter: inn < 0.98 ? `blur(${(1 - inn) * 26}px)` : undefined}}>
        <DeskScene t={Math.max(t, B.desk)} />
      </AbsoluteFill>,
    );
  }
  // 6) recuerdo -> live: iris que se cierra sobre el celular
  if (t >= B.live - 0.45) layers.push(t < B.walk + 0.3 ? <Live key="live" t={Math.max(t, B.live - 0.45)} /> : null);
  if (t >= B.memory - 0.1 && t < B.live + 0.05) {
    const r = keys(t, [
      [B.live - 0.45, 1500],
      [B.live + 0.02, 0],
    ], EIN);
    layers.push(
      <AbsoluteFill key="memory" style={{clipPath: `circle(${r}px at 640px 900px)`}}>
        <Memory t={Math.max(t, B.memory - 0.1)} />
      </AbsoluteFill>,
    );
    if (t > B.live - 0.45)
      layers.push(
        <svg key="iris" width={1080} height={1920} style={{position: 'absolute'}}>
          <circle cx={640} cy={900} r={r} fill="none" stroke="#FFE2B0" strokeWidth={10} opacity={0.8} style={{filter: 'blur(4px)'}} />
        </svg>,
      );
  }
  // 7) live -> caminata: barrido de luz diagonal
  if (t >= B.walk - 0.35 && t < B.door + 0.25) {
    const p = tw(t, B.walk - 0.35, B.walk + 0.15, -20, 120, EIO);
    layers.push(
      <AbsoluteFill
        key="walk"
        style={{
          WebkitMaskImage: `linear-gradient(115deg, #000 ${p - 15}%, transparent ${p}%)`,
          maskImage: `linear-gradient(115deg, #000 ${p - 15}%, transparent ${p}%)`,
        }}
      >
        <Walk t={Math.max(t, B.walk - 0.35)} />
      </AbsoluteFill>,
    );
    if (p < 118)
      layers.push(
        <AbsoluteFill
          key="streak"
          style={{
            background: `linear-gradient(115deg, rgba(255,200,120,0) ${p - 14}%, rgba(255,215,150,0.85) ${p - 6}%, rgba(255,200,120,0) ${p + 2}%)`,
            mixBlendMode: 'screen',
          }}
        />,
      );
  }
  // 8) caminata -> puerta: un poste en primer plano barre el cuadro
  if (t >= B.door - 0.3) {
    const px = tw(t, B.door - 0.3, B.door + 0.22, 1250, -420, EIO);
    layers.push(
      <AbsoluteFill key="door" style={{clipPath: px > -400 ? `inset(0 0 0 ${Math.max(0, px + 130)}px)` : undefined}}>
        <DoorEnd t={Math.max(t, B.door - 0.3)} />
      </AbsoluteFill>,
    );
  }

  // capas especiales de transición
  const paper = keys(t, [
    [B.sala - 0.3, 0],
    [B.sala, 1],
    [B.sala + 0.38, 0],
  ]);
  const phoneFlash = keys(t, [
    [B.phone - 0.15, 0],
    [B.phone + 0.02, 0.55],
    [B.phone + 0.3, 0],
  ]);
  const gold = keys(t, [
    [B.memory - 0.4, 0],
    [B.memory, 1],
    [B.memory + 0.45, 0],
  ]);
  const postX = tw(t, B.door - 0.3, B.door + 0.22, 1250, -420, EIO);

  return (
    <AbsoluteFill style={{background: '#0B1429', overflow: 'hidden'}}>
      {layers}
      {paper > 0.001 && (
        <AbsoluteFill style={{background: '#F5E8CF', opacity: paper}}>
          <AbsoluteFill style={{backgroundImage: `url(${staticFile('beneficio/paper.png')})`, backgroundSize: '1024px', opacity: 0.12, mixBlendMode: 'multiply'}} />
        </AbsoluteFill>
      )}
      {phoneFlash > 0.001 && <AbsoluteFill style={{background: '#BFD6FF', opacity: phoneFlash, mixBlendMode: 'screen'}} />}
      {gold > 0.001 && (
        <AbsoluteFill
          style={{
            background: 'radial-gradient(circle at 50% 55%, rgba(255,240,200,1) 0%, rgba(255,190,100,0.95) 45%, rgba(255,150,60,0.8) 100%)',
            opacity: gold,
          }}
        />
      )}
      {postX > -400 && postX < 1240 && (
        <div style={{position: 'absolute', left: postX, top: -100, width: 260, height: 2200, background: 'linear-gradient(90deg, #05070D, #0D1220 60%, #05070D)', filter: 'blur(6px)'}} />
      )}
      <Vignette strength={0.45} />
      <Grain frame={f} opacity={0.075} />
      <Captions t={t} />
      <Cta t={t} />
      <Player t={t} total={TOTAL} />
      <Audio src={staticFile('beneficio/voz.wav')} />
    </AbsoluteFill>
  );
};
