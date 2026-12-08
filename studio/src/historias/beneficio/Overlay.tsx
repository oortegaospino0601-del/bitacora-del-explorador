import React from 'react';
import {AbsoluteFill} from 'remotion';
import '@fontsource/poppins/latin-400.css';
import '@fontsource/poppins/latin-500.css';
import '@fontsource/poppins/latin-600.css';
import '@fontsource/poppins/latin-700.css';
import '@fontsource/poppins/latin-800.css';
import {EOUT, EIO, T, clamp01, tw} from './lib';

// ---------- reproductor (mismo diseño y posición que los videos anteriores) ----------
const SONG_START = 52; // segundo de la canción en el que arranca el reproductor
const SONG_LEN = 196;

const Art: React.FC = () => (
  <svg width={104} height={104} viewBox="0 0 104 104" style={{borderRadius: 16, display: 'block'}}>
    <defs>
      <linearGradient id="art-bg" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#1B2B55" />
        <stop offset="0.6" stopColor="#5A3A5A" />
        <stop offset="1" stopColor="#C0562F" />
      </linearGradient>
      <radialGradient id="art-gl">
        <stop offset="0" stopColor="#FFC56B" stopOpacity={0.9} />
        <stop offset="1" stopColor="#FFC56B" stopOpacity={0} />
      </radialGradient>
    </defs>
    <rect width={104} height={104} fill="url(#art-bg)" />
    <circle cx={52} cy={70} r={46} fill="url(#art-gl)" />
    <rect x={34} y={30} width={36} height={60} fill="#130B08" />
    <path d="M 34 30 L 50 34 L 50 86 L 34 90 Z" fill="#7A3E22" />
    <rect x={50} y={34} width={20} height={56} fill="#FFB65C" opacity={0.9} />
    <rect x={30} y={88} width={44} height={6} fill="#3A2A22" />
    <circle cx={80} cy={20} r={7} fill="#EEF3FF" />
  </svg>
);

export const Player: React.FC<{t: number; total: number}> = ({t, total}) => {
  const p = (SONG_START + t) / SONG_LEN;
  const sec = Math.floor(SONG_START + t);
  const time = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
  const barX = 288;
  const barW = 482;
  const fade = tw(t, total - 0.6, total, 1, 1);
  return (
    <div
      style={{
        position: 'absolute',
        left: 152,
        top: 198,
        width: 776,
        height: 131,
        borderRadius: 34,
        background: 'rgba(30, 16, 28, 0.82)',
        boxShadow: '0 10px 30px rgba(0,0,0,0.25)',
        opacity: fade,
        fontFamily: 'Poppins',
      }}
    >
      <div style={{position: 'absolute', left: 13, top: 13}}>
        <Art />
      </div>
      <div style={{position: 'absolute', left: 136, top: 14, color: '#fff', fontWeight: 600, fontSize: 36, lineHeight: '50px', whiteSpace: 'nowrap'}}>
        El Beneficio De La Duda
      </div>
      <div style={{position: 'absolute', left: 136, top: 62, color: 'rgba(232,214,226,0.82)', fontWeight: 400, fontSize: 28, lineHeight: '36px'}}>
        Grupo Firme
      </div>
      {/* barra */}
      <div style={{position: 'absolute', left: barX - 152, top: 105, width: barW, height: 8, borderRadius: 4, background: 'rgba(242,170,180,0.92)'}} />
      <div style={{position: 'absolute', left: barX - 152, top: 105, width: barW * p, height: 8, borderRadius: 4, background: '#F3E6EE'}} />
      <div style={{position: 'absolute', left: barX - 152 + barW * p - 13, top: 96, width: 26, height: 26, borderRadius: 13, background: '#fff'}} />
      <div style={{position: 'absolute', left: barX - 152 + barW + 16, top: 92, color: 'rgba(240,226,234,0.9)', fontSize: 23, fontWeight: 400}}>{time}</div>
      {/* ecualizador */}
      <div style={{position: 'absolute', left: 686, top: 38, width: 72, height: 56, display: 'flex', alignItems: 'center', gap: 5}}>
        {[0, 1, 2, 3, 4].map((i) => {
          const h =
            14 +
            40 *
              clamp01(
                0.5 +
                  0.32 * Math.sin(t * (7.3 + i * 1.7) + i * 1.9) +
                  0.18 * Math.sin(t * (13.1 - i * 2.3) + i) +
                  0.1 * Math.sin(t * 3.1 + i * 3),
              );
          return <div key={i} style={{width: 10, height: h, borderRadius: 5, background: '#EE537E'}} />;
        })}
      </div>
    </div>
  );
};

// ---------- subtítulos ----------
type Word = {w: string; start: number; end: number; hi: boolean};
const HIGHLIGHT = [
  'oportunidad',
  'pedirla',
  'recuerdos',
  'bonito',
  'falló',
  'confianza',
  'silencio',
  'respuesta',
  'borraba',
  'llamar',
  'nunca',
  'envió',
  'beneficio',
  'duda',
  'igual',
  'pena',
  'felices',
  'nadie',
  'live',
  'búscala',
  'pensando',
  'tocó',
  'luz',
];

const chunks = (() => {
  const out: {words: Word[]; start: number; end: number}[] = [];
  for (const s of T.sentences) {
    if (s.id === 'cta') continue; // el cierre lleva su propio texto
    for (const c of s.clauses) {
      const ws = c.text.split(' ');
      const weights = ws.map((w) => w.replace(/[^\wáéíóúñü]/gi, '').length + 1.6 + (/[,.:;?]$/.test(w) ? 2 : 0));
      const tot = weights.reduce((a, b) => a + b, 0);
      let cur = c.start;
      const words: Word[] = ws.map((w, i) => {
        const d = ((c.end - c.start) * weights[i]) / tot;
        const o = {w, start: cur, end: cur + d, hi: HIGHLIGHT.includes(w.toLowerCase().replace(/[^\wáéíóúñü]/gi, ''))};
        cur += d;
        return o;
      });
      // trozos de máx. 4 palabras
      const per = words.length <= 5 ? words.length : Math.ceil(words.length / Math.ceil(words.length / 4));
      for (let i = 0; i < words.length; i += per) {
        const g = words.slice(i, i + per);
        out.push({words: g, start: g[0].start, end: g[g.length - 1].end});
      }
    }
  }
  // cada trozo dura hasta que empieza el siguiente (máx +0.5 s)
  for (let i = 0; i < out.length; i++) {
    const next = out[i + 1]?.start ?? out[i].end + 0.5;
    out[i].end = Math.min(next - 0.04, out[i].end + 0.55);
  }
  return out;
})();

export const Captions: React.FC<{t: number; y?: number}> = ({t, y = 1330}) => {
  const ch = chunks.find((c) => t >= c.start - 0.08 && t <= c.end + 0.12);
  if (!ch) return null;
  const inP = tw(t, ch.start - 0.08, ch.start + 0.14, 0, 1, EOUT);
  const outP = tw(t, ch.end - 0.02, ch.end + 0.12, 0, 1, EIO);
  return (
    <AbsoluteFill style={{alignItems: 'center', pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          top: y,
          width: 900,
          left: 90,
          textAlign: 'center',
          fontFamily: 'Poppins',
          fontWeight: 800,
          fontSize: 66,
          lineHeight: '80px',
          letterSpacing: -0.5,
          color: '#FFF8EC',
          opacity: inP * (1 - outP),
          transform: `translateY(${(1 - inP) * 18 - outP * 10}px) scale(${0.96 + inP * 0.04})`,
          filter: outP > 0.01 ? `blur(${outP * 6}px)` : undefined,
          textShadow: '0 3px 0 rgba(30,14,10,0.55), 0 0 22px rgba(10,6,20,0.65), 0 2px 8px rgba(0,0,0,0.5)',
        }}
      >
        {ch.words.map((w, i) => {
          const on = tw(t, w.start - 0.05, w.start + 0.12, 0, 1, EOUT);
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                marginRight: 16,
                color: w.hi ? '#FFC15E' : undefined,
                opacity: 0.35 + 0.65 * on,
                transform: `translateY(${(1 - on) * 8}px)`,
              }}
            >
              {w.w}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
