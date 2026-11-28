// Historia animada de "JPN" (Álvaro Díaz, Nina). Solo voz; la canción se añade en TikTok.
// Personajes inventados y sin rostro: no se representa a los artistas.
// Reproductor, subtítulos y flecha al LIVE: mismo diseño y posición que los videos anteriores.
// Transiciones propias: boleto que se rasga, tablero de salidas, ventanilla de avión,
// pétalos, neón que parpadea, sello de pasaporte y despegue.
import '@fontsource/fraunces/latin-700.css';
import '@fontsource/fraunces/latin-800.css';
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C} from '../luciernagas/Lib';
import {Defs, P, Petals, clamp, ease, easeOut, rnd} from './Lib';
import {SCENES} from './Scenes';

type Word = {w: string; start: number; end: number};
type Timing = {start: number; end: number; sceneStart: number; sceneEnd: number; words: Word[]};
export type HistoriaProps = {
  spec: {slug: string; title: string; song: string; artists: string; sentences: {text: string}[]};
  timings: Timing[];
  totalSeconds: number;
  audioFile: string;
};

const SERIF = 'Fraunces, Georgia, serif';
const TR = 0.6;

type Kind = 'none' | 'tear' | 'board' | 'window' | 'petals' | 'neon' | 'stamp' | 'takeoff';
const TRANS: {kind: Kind; x?: number; y?: number}[] = [
  {kind: 'none'},
  {kind: 'tear'},
  {kind: 'stamp', x: 540, y: 760},
  {kind: 'board'},
  {kind: 'neon'},
  {kind: 'window'},
  {kind: 'petals'},
  {kind: 'stamp', x: 540, y: 760},
  {kind: 'window'},
  {kind: 'board'},
  {kind: 'petals'},
  {kind: 'takeoff'},
];

const sceneStyle = (k: Kind, p: number, x = 540, y = 960): React.CSSProperties => {
  if (p >= 1 || k === 'none') return {};
  const e = ease(p);
  switch (k) {
    case 'tear': {
      // borde dentado de boleto rasgado que avanza de derecha a izquierda
      const edge = 1180 - e * 1400;
      const pts = [`1080px 0px`, `1080px 1920px`];
      for (let yy = 1920; yy >= 0; yy -= 40) pts.push(`${(edge + ((yy / 40) % 2 ? 26 : -26)).toFixed(1)}px ${yy}px`);
      return {clipPath: `polygon(${pts.join(', ')})`};
    }
    case 'board': {
      // franjas que giran como placas de un tablero de salidas
      const n = 12;
      const bh = 1920 / n;
      let d = '';
      for (let i = 0; i < n; i++) {
        const k2 = clamp(e * 1.8 - i * 0.07);
        const h = bh * k2;
        d += `M0 ${bh * i} L1080 ${bh * i} L1080 ${bh * i + h + 0.5} L0 ${bh * i + h + 0.5} Z `;
      }
      return {clipPath: `path('${d}')`};
    }
    case 'window': {
      // ventanilla de avión que se abre
      const w = 120 + e * 1500;
      const h = 180 + e * 2400;
      const top = 820 - h / 2;
      const left = 540 - w / 2;
      return {clipPath: `inset(${top}px ${1080 - left - w}px ${1920 - top - h}px ${left}px round ${Math.min(w, h) / 2}px)`};
    }
    case 'petals':
      return {clipPath: `polygon(0px ${2200 - e * 4300}px, 1080px ${2900 - e * 4300}px, 1080px 1920px, 0px 1920px)`, opacity: clamp(p * 3)};
    case 'neon': {
      const steps = [0, 1, 0, 0.6, 0, 1, 0.3, 1];
      return {opacity: p > 0.8 ? 1 : steps[Math.floor(p * steps.length)], filter: `saturate(${1 + (1 - e)}) brightness(${1 + (1 - e) * 0.6})`};
    }
    case 'stamp':
      return {clipPath: `circle(${Math.max(1, e * 2100)}px at ${x}px ${y}px)`, transform: `scale(${1.25 - 0.25 * easeOut(p)}) rotate(${(1 - e) * -8}deg)`};
    case 'takeoff':
      return {transform: `translateY(${(1 - e) * -1920}px) rotate(${(1 - e) * 6}deg)`};
    default:
      return {opacity: e};
  }
};

/** Efectos encima durante las transiciones (pétalos en el borde, aro del sello, borde de papel). */
const TransFx: React.FC<{k: Kind; p: number; t: number; x?: number; y?: number}> = ({k, p, t, x = 540, y = 960}) => {
  if (p <= 0 || p >= 1) return null;
  const e = ease(p);
  if (k === 'petals') {
    const base = 2200 - e * 4300;
    return (
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {Array.from({length: 40}).map((_, i) => {
          const xx = rnd(i, 1) * 1080;
          const yy = base + (xx / 1080) * 700 + (rnd(i, 2) - 0.5) * 260;
          return <ellipse key={i} cx={xx} cy={yy} rx={18 + rnd(i, 3) * 16} ry={10 + rnd(i, 4) * 8} fill={i % 3 ? P.sak1 : P.sak0} transform={`rotate(${t * 200 + i * 37} ${xx} ${yy})`} />;
        })}
      </svg>
    );
  }
  if (k === 'stamp') {
    const r = e * 2100;
    return (
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <circle cx={x} cy={y} r={r} fill="none" stroke={P.sak2} strokeWidth={26} opacity={1 - e} />
        <circle cx={x} cy={y} r={Math.max(0, r - 50)} fill="none" stroke={P.sak2} strokeWidth={8} strokeDasharray="20 16" opacity={1 - e} />
      </svg>
    );
  }
  if (k === 'tear') {
    const edge = 1180 - e * 1400;
    let d = `M${edge} -20`;
    for (let yy = 0; yy <= 1960; yy += 40) d += ` L${edge + ((yy / 40) % 2 ? 26 : -26)} ${yy}`;
    return (
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <path d={d} stroke={P.ticket} strokeWidth={22} fill="none" strokeLinejoin="round" />
      </svg>
    );
  }
  return null;
};

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

// Reproductor (mismo diseño y posición que los videos anteriores)
const Player: React.FC<{t: number; total: number; song: string; artists: string}> = ({t, total, song, artists}) => {
  const p = clamp(t / total);
  return (
    <div
      style={{
        position: 'absolute', left: 200, top: 206, width: 680, height: 120, boxSizing: 'border-box',
        borderRadius: 24, background: 'rgba(28,18,14,0.80)', border: '2px solid rgba(222,170,80,0.55)',
        padding: '16px 24px 0 24px', fontFamily: SERIF, color: C.cream, boxShadow: '0 8px 30px rgba(0,0,0,0.35)',
      }}
    >
      <div style={{display: 'flex', alignItems: 'flex-end', height: 46, gap: 14}}>
        <div style={{display: 'flex', alignItems: 'flex-end', gap: 4, height: 40, width: 100, flexShrink: 0}}>
          {Array.from({length: 11}).map((_, i) => {
            const h = 7 + 31 * Math.abs(Math.sin(t * (3.1 + (i % 4) * 0.9) + i * 1.3) * Math.cos(t * 1.7 + i * 0.6));
            return <div key={i} style={{width: 5, height: h, borderRadius: 3, background: i % 2 ? C.cream : C.gold}} />;
          })}
        </div>
        <div style={{flex: 1, textAlign: 'right', whiteSpace: 'nowrap', fontWeight: 800, fontSize: 24, lineHeight: '40px', overflow: 'hidden'}}>
          {song} <span style={{color: C.gold}}>· {artists}</span>
        </div>
      </div>
      <div style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 10, fontSize: 21, fontWeight: 700, color: 'rgba(255,246,230,0.85)'}}>
        <span style={{width: 50}}>{fmt(t)}</span>
        <div style={{flex: 1, height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.18)', position: 'relative'}}>
          <div style={{width: `${p * 100}%`, height: 6, borderRadius: 3, background: C.gold}} />
          <div style={{position: 'absolute', left: `calc(${p * 100}% - 9px)`, top: -6, width: 18, height: 18, borderRadius: 9, background: '#fff'}} />
        </div>
        <span style={{width: 50, textAlign: 'right'}}>{fmt(total)}</span>
      </div>
    </div>
  );
};

// Subtítulos por grupos cortos, palabra activa en dorado (como los videos anteriores)
const chunksOf = (words: Word[]) => {
  const out: Word[][] = [];
  let cur: Word[] = [];
  words.forEach((w) => {
    cur.push(w);
    if (cur.length >= 3 || /[,.:;?!…]$/.test(w.w)) {
      out.push(cur);
      cur = [];
    }
  });
  if (cur.length) out.push(cur);
  return out;
};

const Captions: React.FC<{t: number; timings: Timing[]}> = ({t, timings}) => {
  for (let si = 0; si < timings.length; si++) {
    const tm = timings[si];
    const nextStart = si < timings.length - 1 ? timings[si + 1].start : tm.end + 0.6;
    if (t < tm.start - 0.02 || t >= nextStart) continue;
    const ch = chunksOf(tm.words);
    let idx = ch.findIndex((c, k) => t >= c[0].start - 0.02 && (k === ch.length - 1 || t < ch[k + 1][0].start));
    if (idx < 0) idx = 0;
    const c = ch[idx];
    const pop = si === 0 && idx === 0 ? 1 : easeOut((t - c[0].start) / 0.14);
    return (
      <div style={{position: 'absolute', left: 60, right: 60, top: 1150, display: 'flex', justifyContent: 'center'}}>
        <div
          style={{
            fontFamily: SERIF, fontWeight: 800, fontSize: 64, lineHeight: 1.15, color: C.cream, textAlign: 'center',
            background: 'rgba(24,16,12,0.55)', borderRadius: 18, padding: '8px 26px 12px',
            transform: `scale(${0.9 + 0.1 * pop})`, opacity: 0.4 + 0.6 * pop, textShadow: '0 3px 10px rgba(0,0,0,0.5)',
          }}
        >
          {c.map((w, k) => (
            <span key={k} style={{color: t >= w.start && t < w.end + 0.05 ? C.gold : C.cream}}>
              {w.w}
              {k < c.length - 1 ? ' ' : ''}
            </span>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

// Flecha brillante hacia el botón LIVE (abajo a la izquierda). No se dibuja el botón.
const LiveArrow: React.FC<{t: number}> = ({t}) => {
  const inP = easeOut(t / 0.45);
  const bob = Math.sin(t * 5.5) * 16;
  const dx = -0.7071;
  const dy = 0.7071;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {Array.from({length: 14}).map((_, i) => {
        const p = (t * 0.55 + i / 14) % 1;
        const x = 620 + dx * p * 520 + Math.sin(i * 3 + t * 3) * 26;
        const y = 1330 + dy * p * 520 + Math.cos(i * 2 + t * 3) * 26;
        const a = Math.sin(p * Math.PI) * inP;
        return (
          <g key={i} opacity={a}>
            <circle cx={x} cy={y} r={20} fill="url(#bk-warm)" />
            <circle cx={x} cy={y} r={4.5} fill="#FFF8E6" />
          </g>
        );
      })}
      <g transform={`translate(${300 + dx * bob} ${1610 + dy * bob}) rotate(135) scale(${1.3 * inP})`} style={{filter: 'drop-shadow(0 0 14px #F4B942) drop-shadow(0 0 30px rgba(244,185,66,0.7))'}}>
        <path d="M-150,-30 L40,-30 L40,-92 L170,0 L40,92 L40,30 L-150,30 Z" fill="#FFF8E6" stroke={C.gold} strokeWidth={10} strokeLinejoin="round" />
      </g>
    </svg>
  );
};

export const HistoriaJpn: React.FC<HistoriaProps> = ({spec, timings, totalSeconds, audioFile}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const starts = timings.map((x, i) => (i === 0 ? 0 : x.sceneStart));
  const ends = timings.map((_, i) => (i < timings.length - 1 ? starts[i + 1] + TR : totalSeconds + 1));
  const lastStart = starts[starts.length - 1];
  let fx: React.ReactNode = null;
  return (
    <AbsoluteFill style={{background: P.sky0}}>
      <Defs />
      {SCENES.map((S, i) => {
        if (i >= timings.length || t < starts[i] || t >= ends[i]) return null;
        const lt = t - starts[i];
        const dur = (i < timings.length - 1 ? starts[i + 1] : totalSeconds) - starts[i];
        const p = i === 0 ? 1 : lt / TR;
        const tr = TRANS[i];
        if (p < 1) fx = <TransFx k={tr.kind} p={p} t={t} x={tr.x} y={tr.y} />;
        const words = timings[i].words;
        const at = (w: string, fb = 0) => {
          const norm = (s: string) => s.toLowerCase().replace(/[^\wáéíóúñü]/gi, '');
          const hit = words.find((x) => norm(x.w) === norm(w));
          return hit ? hit.start - starts[i] : fb;
        };
        return (
          <AbsoluteFill key={i} style={{...sceneStyle(tr.kind, p, tr.x, tr.y), overflow: 'hidden'}}>
            <S t={lt} d={dur} at={at} />
          </AbsoluteFill>
        );
      })}
      {fx}
      <Player t={t} total={totalSeconds} song={spec.song} artists={spec.artists} />
      <Captions t={t} timings={timings} />
      {t >= lastStart ? <LiveArrow t={t - lastStart} /> : null}
      <Audio src={staticFile(audioFile)} />
    </AbsoluteFill>
  );
};
