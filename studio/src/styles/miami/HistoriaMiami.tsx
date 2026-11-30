// Historia animada de "Otra Noche en Miami" (Bad Bunny). Solo voz; sin canción ni música.
// Personajes inventados y sin rostro: no se representa al artista.
// Reproductor, subtítulos y flecha al LIVE: mismo diseño y posición que los videos anteriores.
// Transiciones propias: puertas de ascensor, barrido de faros, bokeh, flash, aguja de reloj,
// brillo de pantalla, foto que se revela, ola, destello diagonal, puerta de luz y horizonte.
import '@fontsource/fraunces/latin-700.css';
import '@fontsource/fraunces/latin-800.css';
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C} from '../luciernagas/Lib';
import {Defs, M, clamp, ease, easeOut, rnd} from './Lib';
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

type Kind = 'none' | 'elevator' | 'beam' | 'bokeh' | 'flash' | 'hand' | 'glow' | 'develop' | 'wave' | 'shine' | 'door' | 'horizon' | 'rise';
const TRANS: {kind: Kind; x?: number; y?: number}[] = [
  {kind: 'none'},
  {kind: 'elevator'},
  {kind: 'beam'},
  {kind: 'bokeh'},
  {kind: 'flash'},
  {kind: 'hand', x: 540, y: 700},
  {kind: 'glow', x: 540, y: 760},
  {kind: 'develop'},
  {kind: 'wave'},
  {kind: 'shine'},
  {kind: 'door'},
  {kind: 'horizon', y: 900},
  {kind: 'rise'},
];

const BOKEH_DOTS = Array.from({length: 34}).map((_, i) => ({x: rnd(i, 11) * 1080, y: rnd(i, 12) * 1920, d: rnd(i, 13) * 0.45}));

const sceneStyle = (k: Kind, p: number, x = 540, y = 960): React.CSSProperties => {
  if (p >= 1 || k === 'none') return {};
  const e = ease(p);
  switch (k) {
    case 'elevator': {
      // puertas de ascensor que se abren desde el centro
      const half = e * 560;
      return {clipPath: `inset(0px ${540 - half}px 0px ${540 - half}px)`};
    }
    case 'beam': {
      // barrido diagonal de faros de izquierda a derecha
      const xx = -700 + e * 2300;
      return {clipPath: `polygon(-10px -10px, ${xx + 500}px -10px, ${xx}px 1930px, -10px 1930px)`};
    }
    case 'bokeh': {
      let d = '';
      BOKEH_DOTS.forEach((b) => {
        const r = Math.max(0, (e - b.d) / (1 - b.d)) * 520;
        if (r > 0) d += `M${b.x - r} ${b.y} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 Z `;
      });
      return {clipPath: d ? `path('${d}')` : 'inset(50%)'};
    }
    case 'flash':
      return {opacity: clamp(p * 4), transform: `scale(${1.12 - 0.12 * easeOut(p)})`};
    case 'hand': {
      // barrido circular como la aguja de un reloj
      const a = e * Math.PI * 2;
      const pts = [`${x}px ${y}px`, `${x}px -2000px`];
      for (let k2 = 0; k2 <= 24; k2++) {
        const aa = (a * k2) / 24;
        pts.push(`${x + Math.sin(aa) * 3000}px ${y - Math.cos(aa) * 3000}px`);
      }
      return {clipPath: `polygon(${pts.join(', ')})`};
    }
    case 'glow': {
      // la luz de la pantalla se expande hasta llenar el cuadro
      const w = 300 + e * 1400;
      const h = 520 + e * 2400;
      const top = y - h / 2;
      const left = x - w / 2;
      return {clipPath: `inset(${top}px ${1080 - left - w}px ${1920 - top - h}px ${left}px round ${lerpR(60, 0, e)}px)`};
    }
    case 'develop':
      // la foto se revela: de sepia lavada a color
      return {opacity: clamp(p * 2.2), filter: `sepia(${1 - e}) brightness(${1 + (1 - e) * 0.9}) contrast(${0.6 + 0.4 * e})`};
    case 'wave': {
      // una ola sube desde abajo
      const base = 2000 - e * 2300;
      const pts = ['0px 1930px'];
      for (let xx = 0; xx <= 1080; xx += 60) pts.push(`${xx}px ${base + Math.sin(xx / 90 + p * 10) * 50}px`);
      pts.push('1080px 1930px');
      return {clipPath: `polygon(${pts.join(', ')})`};
    }
    case 'shine': {
      // destello diagonal, como el brillo de una joya
      const c = -900 + e * 3000;
      return {clipPath: `polygon(${c - 600}px -10px, ${c + 600}px -10px, ${c - 200}px 1930px, ${c - 1400}px 1930px)`};
    }
    case 'door': {
      // una rendija de luz que se abre como una puerta
      const w = e * 1100;
      return {clipPath: `polygon(${540 - w / 2}px ${-80 * (1 - e)}px, ${540 + w / 2}px ${120 * (1 - e)}px, ${540 + w / 2}px ${1920 - 120 * (1 - e)}px, ${540 - w / 2}px ${1920 + 80 * (1 - e)}px)`};
    }
    case 'horizon': {
      // se abre desde la línea del horizonte, hacia arriba y hacia abajo
      const h = e * 1200;
      return {clipPath: `inset(${Math.max(0, y - h)}px 0px ${Math.max(0, 1920 - y - h)}px 0px)`};
    }
    case 'rise':
      return {opacity: e, transform: `translateY(${(1 - e) * 80}px)`};
    default:
      return {opacity: e};
  }
};

const lerpR = (a: number, b: number, t: number) => a + (b - a) * t;

/** Efectos encima durante las transiciones. */
const TransFx: React.FC<{k: Kind; p: number; t: number; x?: number; y?: number}> = ({k, p, t, x = 540, y = 960}) => {
  if (p <= 0 || p >= 1) return null;
  const e = ease(p);
  if (k === 'elevator') {
    const half = e * 560;
    return (
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <rect x={540 - half - 560} y={0} width={560} height={1920} fill="#2A1C5E" />
        <rect x={540 - half - 14} y={0} width={14} height={1920} fill={M.lilac} opacity={0.7} />
        <rect x={540 + half} y={0} width={560} height={1920} fill="#2A1C5E" />
        <rect x={540 + half} y={0} width={14} height={1920} fill={M.lilac} opacity={0.7} />
        <rect x={540 - half - 300} y={0} width={4} height={1920} fill="#FFFFFF" opacity={0.15} />
        <rect x={540 + half + 300} y={0} width={4} height={1920} fill="#FFFFFF" opacity={0.15} />
      </svg>
    );
  }
  if (k === 'beam') {
    const xx = -700 + e * 2300;
    return (
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <path d={`M${xx + 500} -10 L${xx + 700} -10 L${xx + 200} 1930 L${xx} 1930 Z`} fill="#FFF3D6" opacity={0.75 * (1 - p * 0.5)} style={{filter: 'blur(18px)'}} />
        <path d={`M${xx + 500} -10 L${xx + 540} -10 L${xx + 40} 1930 L${xx} 1930 Z`} fill="#FFFFFF" opacity={0.9} />
      </svg>
    );
  }
  if (k === 'bokeh') {
    return (
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {BOKEH_DOTS.map((b, i) => {
          const r = Math.max(0, (e - b.d) / (1 - b.d)) * 520;
          return r > 0 ? <circle key={i} cx={b.x} cy={b.y} r={r} fill="none" stroke={[M.pink, M.cyan, M.warm][i % 3]} strokeWidth={10} opacity={0.6 * (1 - e)} /> : null;
        })}
      </svg>
    );
  }
  if (k === 'flash') {
    return <AbsoluteFill style={{background: '#FFF4FB', opacity: (1 - easeOut(p)) * 0.9}} />;
  }
  if (k === 'hand') {
    const a = e * Math.PI * 2;
    return (
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <line x1={x} y1={y} x2={x + Math.sin(a) * 2200} y2={y - Math.cos(a) * 2200} stroke={M.gold} strokeWidth={14} style={{filter: `drop-shadow(0 0 12px ${M.gold})`}} />
        <circle cx={x} cy={y} r={22} fill={M.gold} />
      </svg>
    );
  }
  if (k === 'glow') {
    const w = 300 + e * 1400;
    const h = 520 + e * 2400;
    return (
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={lerpR(60, 0, e)} fill="none" stroke={M.lilac} strokeWidth={30} opacity={0.8 * (1 - e)} style={{filter: 'blur(10px)'}} />
      </svg>
    );
  }
  if (k === 'wave') {
    const base = 2000 - e * 2300;
    let d = `M0 ${base + Math.sin(p * 10) * 50}`;
    for (let xx = 0; xx <= 1080; xx += 30) d += ` L${xx} ${base + Math.sin(xx / 90 + p * 10) * 50}`;
    return (
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <path d={d} stroke="#F6E8FF" strokeWidth={18} fill="none" opacity={0.85} />
        <path d={d} stroke={M.cyan} strokeWidth={40} fill="none" opacity={0.25} transform="translate(0 30)" />
      </svg>
    );
  }
  if (k === 'shine') {
    const c = -900 + e * 3000;
    return (
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <path d={`M${c + 600} -10 L${c + 680} -10 L${c - 120} 1930 L${c - 200} 1930 Z`} fill="#FFFFFF" opacity={0.85} style={{filter: 'blur(6px)'}} />
      </svg>
    );
  }
  if (k === 'door') {
    const w = e * 1100;
    return (
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <rect x={540 - w / 2 - 20} y={0} width={40} height={1920} fill="#FFD79A" opacity={0.8 * (1 - e)} style={{filter: 'blur(12px)'}} />
        <rect x={540 + w / 2 - 20} y={0} width={40} height={1920} fill="#FFD79A" opacity={0.8 * (1 - e)} style={{filter: 'blur(12px)'}} />
      </svg>
    );
  }
  if (k === 'horizon') {
    const h = e * 1200;
    return (
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <rect x={0} y={y - h - 6} width={1080} height={12} fill="#FFE1A8" opacity={1 - e} style={{filter: 'blur(4px)'}} />
        <rect x={0} y={y + h - 6} width={1080} height={12} fill="#FFE1A8" opacity={1 - e} style={{filter: 'blur(4px)'}} />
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

export const HistoriaMiami: React.FC<HistoriaProps> = ({spec, timings, totalSeconds, audioFile}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const starts = timings.map((x, i) => (i === 0 ? 0 : x.sceneStart));
  const ends = timings.map((_, i) => (i < timings.length - 1 ? starts[i + 1] + TR : totalSeconds + 1));
  const lastStart = starts[starts.length - 1];
  let fx: React.ReactNode = null;
  return (
    <AbsoluteFill style={{background: M.n0}}>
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
