import React from 'react';
import {clamp, noise, outBack, outCubic, prog, rnd, inOut} from './kit';

const SERIF = 'Fraunces, Georgia, serif';

// ---------- reproductor (mismo diseño y posición de la cuenta) ----------
const fmt = (s: number) => {
  const m = Math.floor(s / 60);
  const ss = Math.floor(s % 60);
  return `${m}:${ss < 10 ? '0' : ''}${ss}`;
};

export const Player: React.FC<{t: number; total: number; level: number; song: string; artists: string; fs?: number}> = ({t, total, level, song, artists, fs = 23}) => {
  const p = clamp(t / total);
  const bars = Array.from({length: 11}).map((_, i) => {
    const base = 0.25 + 0.75 * (0.5 + 0.5 * noise(t * (2.2 + rnd(i) * 2.4) + i * 3.1, i));
    const h = 6 + 28 * clamp(base * (0.45 + 0.75 * level));
    return h;
  });
  return (
    <div
      style={{
        position: 'absolute', left: 210, top: 206, width: 660, height: 118, borderRadius: 22,
        background: 'rgba(24,17,15,0.9)', border: '2px solid rgba(214,163,72,0.72)',
        boxShadow: '0 10px 30px rgba(0,0,0,0.35)', fontFamily: SERIF,
      }}
    >
      <div style={{position: 'absolute', left: 26, top: 22, height: 36, width: 110, display: 'flex', alignItems: 'flex-end', gap: 4.4}}>
        {bars.map((h, i) => (
          <div key={i} style={{width: 6, height: h, borderRadius: 3, background: i % 3 === 1 ? '#f1e6cc' : '#e4a94a'}} />
        ))}
      </div>
      <div style={{position: 'absolute', right: 24, top: 26, whiteSpace: 'nowrap', fontSize: fs, fontWeight: 700, letterSpacing: 0.1}}>
        <span style={{color: '#f6ecd8'}}>{song}</span>
        <span style={{color: '#e4a94a'}}> · {artists}</span>
      </div>
      <div style={{position: 'absolute', left: 26, top: 74, fontSize: 19, fontWeight: 600, color: '#efe4cf'}}>{fmt(t)}</div>
      <div style={{position: 'absolute', right: 24, top: 74, fontSize: 19, fontWeight: 600, color: '#efe4cf'}}>{fmt(total)}</div>
      <div style={{position: 'absolute', left: 88, right: 88, top: 86, height: 5, borderRadius: 3, background: 'rgba(255,255,255,0.18)'}}>
        <div style={{width: `${p * 100}%`, height: '100%', borderRadius: 3, background: '#e4a94a'}} />
        <div style={{position: 'absolute', left: `calc(${p * 100}% - 8px)`, top: -5.5, width: 16, height: 16, borderRadius: 8, background: '#fffaf0', boxShadow: '0 0 8px rgba(255,220,150,0.6)'}} />
      </div>
    </div>
  );
};

// ---------- subtítulos palabra por palabra ----------
type Word = {w: string; start: number; end: number};
type Sentence = {id: string; start: number; end: number; words: Word[]};

export function chunks(sents: Sentence[]) {
  const out: {words: Word[]; start: number; end: number}[] = [];
  for (const s of sents) {
    let cur: Word[] = [];
    let len = 0;
    s.words.forEach((w, i) => {
      cur.push(w);
      len += w.w.length + 1;
      const punct = /[,;:.…?!»]$/.test(w.w);
      const next = s.words[i + 1];
      if (!next || punct || cur.length >= 3 || len + (next ? next.w.length : 0) > 17) {
        out.push({words: cur, start: cur[0].start, end: w.end});
        cur = [];
        len = 0;
      }
    });
  }
  // cada bloque se queda hasta que empieza el siguiente (máx. 0.6 s de más)
  for (let i = 0; i < out.length; i++) {
    const nx = out[i + 1];
    out[i].end = nx ? Math.min(nx.start - 0.02, out[i].end + 0.6) : out[i].end + 0.8;
  }
  return out;
}

export const Captions: React.FC<{t: number; sents: Sentence[]; y?: number}> = ({t, sents, y = 1215}) => {
  const cs = React.useMemo(() => chunks(sents), [sents]);
  const c = cs.find((k) => t >= k.start - 0.08 && t < k.end);
  if (!c) return null;
  const ein = outCubic(clamp((t - (c.start - 0.08)) / 0.16));
  const eout = clamp((c.end - t) / 0.1);
  const op = Math.min(ein, eout);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', opacity: op}}>
      <div
        style={{
          transform: `translateY(${(1 - ein) * 22}px) scale(${0.94 + 0.06 * ein})`,
          padding: '6px 22px 12px', borderRadius: 18, background: 'rgba(18,10,16,0.52)',
          fontFamily: SERIF, fontWeight: 800, fontSize: 66, lineHeight: 1.12, color: '#fff6e6',
          textShadow: '0 3px 14px rgba(0,0,0,0.55)', whiteSpace: 'nowrap', letterSpacing: -0.5,
        }}
      >
        {c.words.map((w, i) => {
          const active = t >= w.start - 0.03 && t < w.end + 0.05;
          const pop = active ? outBack(clamp((t - w.start + 0.03) / 0.18), 2.2) : 1;
          const sc = active ? 1 + 0.045 * Math.sin(Math.PI * clamp((t - w.start) / 0.25)) : 1;
          return (
            <span key={i} style={{display: 'inline-block', marginRight: i < c.words.length - 1 ? 20 : 0, transformOrigin: '50% 60%', color: active ? '#f4b74a' : '#fff6e6', transform: `scale(${sc * (active ? Math.min(1.04, pop) : 1)})`}}>
              {w.w.replace(/[«»]/g, '')}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ---------- flecha hacia el botón LIVE (abajo a la izquierda) ----------
export const LiveArrow: React.FC<{t: number; t0: number}> = ({t, t0}) => {
  const lt = t - t0;
  if (lt < 0) return null;
  const pin = outBack(clamp(lt / 0.55), 1.8);
  const bob = Math.sin(lt * 5.2) * 16 * clamp(lt / 0.6);
  const glow = 0.65 + 0.35 * Math.sin(lt * 6.4);
  const dx = -bob * 0.707;
  const dy = bob * 0.707;
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
      <defs>
        <filter id="arrowGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="16" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {/* estela de chispas */}
      {Array.from({length: 9}).map((_, i) => {
        const k = ((lt * 0.9 + i / 9) % 1);
        const x = 470 - k * 260 + Math.sin(i * 3 + lt * 2) * 14;
        const y = 1420 + k * 260 + Math.cos(i * 2 + lt * 2) * 14;
        return <circle key={i} cx={x} cy={y} r={3 + (1 - k) * 4} fill="#ffe2a6" opacity={(1 - k) * 0.85 * pin} />;
      })}
      <g transform={`translate(${290 + dx} ${1620 + dy}) rotate(45) scale(${pin})`} filter="url(#arrowGlow)" opacity={clamp(lt / 0.25)}>
        <path d="M -42 -150 L 42 -150 L 42 30 L 104 30 L 0 160 L -104 30 L -42 30 Z" fill="#fff4dc" stroke="#f0ae3c" strokeWidth={14} strokeLinejoin="round" opacity={0.75 + 0.25 * glow} />
      </g>
    </svg>
  );
};

/** Tarjeta de pantalla de cine con textura (créditos ilegibles) */
export const creditLines = (n: number, seed: number) =>
  Array.from({length: n}).map((_, i) => ({w: 0.25 + rnd(seed + i) * 0.5, h: rnd(seed + i * 3) > 0.82 ? 1.6 : 1, gap: rnd(seed + i * 7) > 0.86}));

export const ease = inOut;
export const pr = prog;
