import React from 'react';
import {Img, staticFile} from 'remotion';
import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/800.css';
import {clamp, ev, easeOut, nz, smooth} from './lib';

export const FONT = "'Poppins', 'Helvetica Neue', Arial, sans-serif";

/** Reproductor de música: mismo diseño y posición que los videos anteriores (Andrea / End of Beginning) */
export const Player: React.FC<{t: number; total: number}> = ({t, total}) => {
  const songStart = 38; // posición de la canción al empezar el video (la canción no suena en el video)
  const songLen = 166;
  const pos = songStart + t;
  const prog = pos / songLen;
  const mm = Math.floor(pos / 60);
  const ss = Math.floor(pos % 60).toString().padStart(2, '0');
  const appear = ev(t, 0, 0.35, 0, 1, easeOut);
  const x0 = 288;
  const x1 = 770;
  const bars = [0, 1, 2, 3, 4].map((i) => {
    const v = 0.5 + 0.5 * Math.abs(Math.sin(t * (5.3 + i * 1.7) + i * 1.9) * 0.6 + nz(t * 3 + i, i) * 0.4);
    return 18 + v * 44;
  });
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', opacity: appear, transform: `translateY(${(1 - appear) * -14}px)`}}>
      <div
        style={{
          position: 'absolute',
          left: 152,
          top: 198,
          width: 776,
          height: 130,
          borderRadius: 30,
          background: 'rgba(16, 12, 26, 0.80)',
          border: '1.5px solid rgba(255,255,255,0.14)',
          boxShadow: '0 10px 30px rgba(0,0,0,0.35)',
          backdropFilter: 'blur(6px)',
        }}
      />
      {/* carátula original: madrugada con un celular que brilla */}
      <svg width={104} height={104} viewBox="0 0 104 104" style={{position: 'absolute', left: 165, top: 211, borderRadius: 16, overflow: 'hidden'}}>
        <defs>
          <linearGradient id="artbg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1b1f55" />
            <stop offset="0.6" stopColor="#5c2f86" />
            <stop offset="1" stopColor="#c43c62" />
          </linearGradient>
          <radialGradient id="artglow">
            <stop offset="0" stopColor="#bfe0ff" stopOpacity="0.9" />
            <stop offset="1" stopColor="#bfe0ff" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width={104} height={104} fill="url(#artbg)" />
        {[8, 22, 37, 55, 71, 88].map((x, i) => (
          <line key={i} x1={x} y1={-5} x2={x - 10} y2={110} stroke="#cfe0ff" strokeOpacity={0.18} strokeWidth={1.2} />
        ))}
        <rect x={0} y={78} width={104} height={26} fill="#120e24" />
        <rect x={10} y={62} width={16} height={42} fill="#120e24" />
        <rect x={74} y={56} width={20} height={48} fill="#120e24" />
        <circle cx={52} cy={60} r={30} fill="url(#artglow)" />
        <rect x={42} y={44} width={20} height={34} rx={4} fill="#0d1030" stroke="#d8ecff" strokeWidth={2} />
        <rect x={45} y={48} width={14} height={26} rx={2} fill="#9fd2ff" />
      </svg>
      <div style={{position: 'absolute', left: 288, top: 222, fontFamily: FONT, fontWeight: 700, fontSize: 37, color: '#fff', letterSpacing: -0.3, lineHeight: '40px'}}>
        Ganas
      </div>
      <div style={{position: 'absolute', left: 288, top: 262, fontFamily: FONT, fontWeight: 400, fontSize: 25, color: 'rgba(222,214,236,0.82)', lineHeight: '30px', whiteSpace: 'nowrap'}}>
        Kris R., Dímelo Magic, OGBOOY
      </div>
      <div style={{position: 'absolute', left: x0, top: 304, width: x1 - x0, height: 5, borderRadius: 3, background: 'rgba(255,255,255,0.22)'}} />
      <div
        style={{
          position: 'absolute',
          left: x0,
          top: 304,
          width: (x1 - x0) * prog,
          height: 5,
          borderRadius: 3,
          background: 'linear-gradient(90deg, #ffffff, #e6dcff)',
        }}
      />
      <div style={{position: 'absolute', left: x0 + (x1 - x0) * prog - 8, top: 298.5, width: 16, height: 16, borderRadius: 8, background: '#fff', boxShadow: '0 0 8px rgba(255,255,255,0.6)'}} />
      <div style={{position: 'absolute', left: 782, top: 292, fontFamily: FONT, fontWeight: 400, fontSize: 19, color: 'rgba(235,230,245,0.85)'}}>
        {mm}:{ss}
      </div>
      {bars.map((h, i) => (
        <div
          key={i}
          style={{position: 'absolute', left: 840 + i * 14.5, top: 268 - h / 2, width: 9, height: h, borderRadius: 5, background: '#ec4a76'}}
        />
      ))}
    </div>
  );
};

export type Word = {w: string; start: number; end: number};
export type Line = {id: string; text: string; start: number; end: number; words: Word[]};

const KEY = new Set(['termina', 'contestar', 'madrugada', 'pantalla', 'recuerdos', 'fácil', 'chaqueta', 'dolieron', 'silencio', 'memoria', 'ganas', 'escribe', 'borra', 'arrepiente', 'vivo', 'corazones', 'llame', 'llamar', 'volver', 'vibra', 'ella', 'contestarías', 'live', 'canción']);
const clean = (w: string) => w.toLowerCase().replace(/[^a-záéíóúñü]/gi, '');

/** Subtítulos en grupos cortos, palabra activa iluminada, entrada y salida animadas */
export const Captions: React.FC<{t: number; lines: Line[]; y?: (t: number) => number}> = ({t, lines, y}) => {
  // construir grupos de hasta 3-4 palabras cortando en puntuación
  const groups: Word[][] = [];
  for (const L of lines) {
    let g: Word[] = [];
    L.words.forEach((w, i) => {
      g.push(w);
      const punct = /[.,:;…?!]$/.test(w.w);
      const len = g.map((x) => x.w).join(' ').length;
      if (punct || g.length >= 4 || len > 17 || i === L.words.length - 1) {
        groups.push(g);
        g = [];
      }
    });
  }
  const gi = groups.findIndex((g, i) => {
    const end = i + 1 < groups.length ? Math.min(groups[i + 1][0].start, g[g.length - 1].end + 0.7) : g[g.length - 1].end + 0.9;
    return t >= g[0].start - 0.06 && t < end;
  });
  if (gi < 0) return null;
  const g = groups[gi];
  const g0 = g[0].start - 0.06;
  const nextStart = gi + 1 < groups.length ? groups[gi + 1][0].start : 1e9;
  const gEnd = Math.min(nextStart, g[g.length - 1].end + 0.7);
  const inK = ev(t, g0, g0 + 0.18, 0, 1, easeOut);
  const outK = nextStart - gEnd > 0.01 ? ev(t, gEnd - 0.2, gEnd, 1, 0, smooth) : 1;
  const yy = y ? y(t) : 1340;
  return (
    <div
      style={{
        position: 'absolute',
        left: 70,
        width: 860,
        top: yy,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: '0 18px',
        fontFamily: FONT,
        fontWeight: 800,
        fontSize: 66,
        lineHeight: '80px',
        opacity: inK * outK,
        transform: `translateY(${(1 - inK) * 22}px) scale(${0.94 + 0.06 * inK})`,
        textAlign: 'center',
      }}
    >
      {g.map((w, i) => {
        const on = t >= w.start - 0.03;
        const active = t >= w.start - 0.03 && t < w.end;
        const pop = ev(t, w.start - 0.03, w.start + 0.12, 0, 1, easeOut);
        const key = KEY.has(clean(w.w));
        const color = key ? '#ff7d9c' : '#ffffff';
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              color: on ? color : 'rgba(255,255,255,0.45)',
              transform: `scale(${active ? 1 + 0.06 * pop : 1}) translateY(${on ? 0 : 4}px)`,
              textShadow: '0 4px 0 rgba(10,8,30,0.55), 0 0 22px rgba(10,8,30,0.85), 0 0 3px rgba(10,8,30,0.9)',
              WebkitTextStroke: '1.5px rgba(14,10,34,0.55)',
              filter: key && on ? 'drop-shadow(0 0 10px rgba(255,90,130,0.45))' : undefined,
            }}
          >
            {w.w}
          </span>
        );
      })}
    </div>
  );
};

/** grano de película + viñeta (texturas pregeneradas) */
export const Grain: React.FC<{frame: number; o?: number}> = ({frame, o = 0.1}) => (
  <>
    <Img
      src={staticFile(`ganas/grain${frame % 6}.png`)}
      style={{position: 'absolute', inset: 0, width: 1080, height: 1920, opacity: o, mixBlendMode: 'overlay'}}
    />
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: 'radial-gradient(ellipse 75% 60% at 50% 48%, rgba(0,0,0,0) 55%, rgba(3,2,12,0.55) 100%)',
      }}
    />
  </>
);

export {clamp};
