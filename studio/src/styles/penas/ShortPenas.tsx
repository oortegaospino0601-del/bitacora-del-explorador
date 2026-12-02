// Composición "Short-penas": historia ilustrada con narración, reproductor de música
// (mismo diseño y posición que en el video anterior), subtítulos y flecha al LIVE.
import '@fontsource/fraunces/700.css';
import '@fontsource/fraunces/800.css';
import '@fontsource/fraunces/900.css';
import React from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Props} from '../../types';
import {C, clamp01, ease, rnd} from './kit';
import {SCENES} from './PenasScenes';

const SERIF = 'Fraunces, Georgia, serif';
const TRANS = 0.42; // s de transición entre escenas

const fmt = (s: number) => {
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${m}:${r.toString().padStart(2, '0')}`;
};

// ---------- reproductor de música (discreto, arriba al centro) ----------
const Player: React.FC<{t: number; total: number; song: string; artists: string}> = ({t, total, song, artists}) => {
  const p = clamp01(t / total);
  const L = 220;
  const W = 640;
  return (
    <div
      style={{
        position: 'absolute',
        left: L,
        top: 206,
        width: W,
        height: 120,
        borderRadius: 26,
        border: '2.5px solid rgba(201,154,74,0.75)',
        background: 'rgba(28,20,14,0.82)',
        boxShadow: '0 10px 30px rgba(0,0,0,0.35)',
        fontFamily: SERIF,
        overflow: 'hidden',
      }}
    >
      {/* ecualizador */}
      <div style={{position: 'absolute', left: 28, top: 32, height: 32, width: 120, display: 'flex', alignItems: 'flex-end', gap: 4}}>
        {Array.from({length: 12}).map((_, i) => {
          const h = 6 + Math.abs(Math.sin(t * (5 + rnd(i, 3) * 6) + i * 1.7)) * 20 * (0.5 + rnd(i, 5) * 0.5);
          return <div key={i} style={{width: 6, height: h, borderRadius: 4, background: i % 3 === 1 ? C.cream : C.gold}} />;
        })}
      </div>
      {/* título · artistas */}
      <div
        style={{
          position: 'absolute',
          left: 156,
          right: 22,
          top: 22,
          height: 44,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-end',
          whiteSpace: 'nowrap',
          fontWeight: 800,
          fontSize: 24,
          color: C.cream,
          letterSpacing: -0.4,
        }}
      >
        <span>{song}</span>
        <span style={{color: C.gold}}>&nbsp;·&nbsp;{artists}</span>
      </div>
      {/* barra de progreso */}
      <div style={{position: 'absolute', left: 28, right: 28, top: 78, height: 24, display: 'flex', alignItems: 'center', gap: 16, fontSize: 19, fontWeight: 700, color: 'rgba(246,234,210,0.8)'}}>
        <span style={{width: 48}}>{fmt(t)}</span>
        <div style={{flex: 1, height: 5, borderRadius: 3, background: 'rgba(246,234,210,0.22)', position: 'relative'}}>
          <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${p * 100}%`, borderRadius: 3, background: C.gold}} />
          <div style={{position: 'absolute', left: `calc(${p * 100}% - 8px)`, top: -6, width: 17, height: 17, borderRadius: 9, background: '#fff'}} />
        </div>
        <span style={{width: 48, textAlign: 'right'}}>{fmt(total)}</span>
      </div>
    </div>
  );
};

// ---------- subtítulos (palabra activa en dorado) ----------
const Captions: React.FC<{t: number; props: Props}> = ({t, props}) => {
  const {timings} = props;
  const idx = timings.findIndex((x) => t >= x.start - 0.05 && t <= x.end + 0.2);
  if (idx < 0) return null;
  const words = timings[idx].words;
  let wi = words.findIndex((w) => t >= w.start && t < w.end);
  if (wi < 0) wi = t < words[0].start ? 0 : words.length - 1;
  // trozos de hasta 4 palabras, cortando en puntuación
  const chunks: number[][] = [];
  let cur: number[] = [];
  words.forEach((w, i) => {
    cur.push(i);
    if (cur.length >= 4 || /[.,;:?!]$/.test(w.w)) {
      chunks.push(cur);
      cur = [];
    }
  });
  if (cur.length) chunks.push(cur);
  const chunk = chunks.find((c) => c.includes(wi)) ?? chunks[0];
  const cStart = words[chunk[0]].start;
  const pop = cStart < 0.2 ? 1 : clamp01((t - cStart) / 0.12);
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 1150, display: 'flex', justifyContent: 'center'}}>
      <div
        style={{
          fontFamily: SERIF,
          fontWeight: 800,
          fontSize: 60,
          lineHeight: 1.18,
          textAlign: 'center',
          color: C.cream,
          padding: '10px 26px 16px',
          borderRadius: 18,
          background: 'rgba(24,17,12,0.55)',
          textShadow: '0 4px 14px rgba(0,0,0,0.7)',
          transform: `translateY(${(1 - pop) * 14}px) scale(${0.96 + 0.04 * pop})`,
          opacity: 0.4 + 0.6 * pop,
        }}
      >
        {chunk.map((i, k) => (
          <span key={i} style={{color: i === wi ? C.gold : C.cream}}>
            {words[i].w.replace(/^¿/, '¿')}
            {k < chunk.length - 1 ? ' ' : ''}
          </span>
        ))}
      </div>
    </div>
  );
};

// ---------- flecha hacia el botón LIVE (abajo a la izquierda; el botón no se dibuja) ----------
const LiveArrow: React.FC<{f: number; fps: number}> = ({f, fps}) => {
  const a = clamp01(f / 8);
  const bob = Math.sin((f / fps) * Math.PI * 2 * 1.3) * 16;
  const glow = 0.6 + 0.4 * Math.abs(Math.sin(f / 7));
  return (
    <div style={{position: 'absolute', left: 70 - bob, top: 1440 + bob, width: 300, height: 300, opacity: a, transform: `scale(${0.6 + 0.4 * a})`, transformOrigin: '0% 100%'}}>
      <svg width={300} height={300} viewBox="0 0 300 300" style={{overflow: 'visible', filter: `drop-shadow(0 0 ${18 * glow}px rgba(242,180,90,0.95)) drop-shadow(0 0 6px rgba(242,180,90,0.9))`}}>
        <path d="M262,52 L110,204 L110,128 L62,128 L62,262 L196,262 L196,214 L120,214 L272,62 Z" fill="#f6ead2" stroke={C.gold} strokeWidth={9} strokeLinejoin="round" />
      </svg>
    </div>
  );
};

// ---------- transiciones de entrada ----------
const Enter: React.FC<{kind: string; p: number; children: React.ReactNode}> = ({kind, p, children}) => {
  if (p >= 1) return <AbsoluteFill>{children}</AbsoluteFill>;
  const e = ease(p);
  if (kind === 'page') {
    // página que se pasa: barrido diagonal con borde de papel y sombra
    const x = 1500 - e * 2300;
    const clip = `polygon(${x}px 0, 1600px 0, 1600px 1920px, ${x - 500}px 1920px)`;
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{clipPath: clip}}>{children}</AbsoluteFill>
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <path d={`M${x},0 L${x - 500},1920 L${x - 560},1920 L${x - 60},0 Z`} fill={C.paper} opacity={0.95} />
          <path d={`M${x - 60},0 L${x - 560},1920 L${x - 640},1920 L${x - 140},0 Z`} fill="#000" opacity={0.25} />
        </svg>
      </AbsoluteFill>
    );
  }
  if (kind === 'ink') {
    // mancha de tinta que se expande con borde orgánico
    const r = e * 1300;
    const pts = Array.from({length: 28})
      .map((_, i) => {
        const a = (i / 28) * Math.PI * 2;
        const rr = r * (0.82 + 0.18 * Math.sin(i * 2.7 + p * 6));
        return `${540 + Math.cos(a) * rr}px ${900 + Math.sin(a) * rr}px`;
      })
      .join(',');
    return <AbsoluteFill style={{clipPath: `polygon(${pts})`}}>{children}</AbsoluteFill>;
  }
  if (kind === 'slide') {
    return <AbsoluteFill style={{transform: `translateY(${(1 - e) * 1920}px)`}}>{children}</AbsoluteFill>;
  }
  if (kind === 'leak') {
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{opacity: e}}>{children}</AbsoluteFill>
        <AbsoluteFill style={{background: `radial-gradient(circle at 70% 30%, rgba(255,216,146,${Math.sin(p * Math.PI) * 0.95}), rgba(242,180,90,${Math.sin(p * Math.PI) * 0.4}) 45%, rgba(0,0,0,0) 80%)`}} />
      </AbsoluteFill>
    );
  }
  // blur: fundido con desenfoque
  return <AbsoluteFill style={{opacity: e, filter: `blur(${(1 - e) * 24}px)`}}>{children}</AbsoluteFill>;
};

export const ShortPenas: React.FC<Props> = (props) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const spec = props.spec as Props['spec'] & {song?: string; artists?: string};
  const [handle] = React.useState(() => delayRender('fonts'));
  React.useEffect(() => {
    Promise.all([document.fonts.load('800 60px "Fraunces"'), document.fonts.load('700 20px "Fraunces"')]).then(() => continueRender(handle));
  }, [handle]);

  const n = props.timings.length;
  const layers: React.ReactNode[] = [];
  props.timings.forEach((tm, i) => {
    const sc = (spec.sentences[i].scene as unknown as {type: string; transition?: string}) ?? {type: 'room'};
    const start = i === 0 ? 0 : tm.sceneStart - TRANS / 2;
    const end = i === n - 1 ? props.totalSeconds + 0.1 : props.timings[i + 1].sceneStart + TRANS / 2;
    if (t < start || t > end) return;
    const Comp = SCENES[sc.type] ?? SCENES.room;
    const lf = Math.round((t - start) * fps);
    const d = Math.round((end - start) * fps);
    const p = i === 0 ? 1 : clamp01((t - start) / TRANS);
    layers.push(
      <Enter key={i} kind={sc.transition ?? 'blur'} p={p}>
        <Comp f={lf} d={d} fps={fps} />
      </Enter>,
    );
  });

  const ctaStart = props.timings[n - 1].start - 0.15;
  return (
    <AbsoluteFill style={{background: '#1a130e', overflow: 'hidden'}}>
      {layers}
      {/* grano de papel y viñeta, unifican el estilo */}
      <AbsoluteFill style={{pointerEvents: 'none'}}>
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 0.16, mixBlendMode: 'overlay'}}>
          <filter id="grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 6} />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width={1080} height={1920} filter="url(#grain)" />
        </svg>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(20,12,6,0.55) 100%)'}} />
        <AbsoluteFill style={{background: 'rgba(185,143,90,0.06)', mixBlendMode: 'multiply'}} />
      </AbsoluteFill>
      <Player t={t} total={props.totalSeconds} song={spec.song ?? spec.title} artists={spec.artists ?? ''} />
      <Captions t={t} props={props} />
      {t >= ctaStart && <LiveArrow f={Math.round((t - ctaStart) * fps)} fps={fps} />}
      <Audio src={staticFile(props.audioFile)} />
    </AbsoluteFill>
  );
};
