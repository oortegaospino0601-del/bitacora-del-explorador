import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FPS, tl, pop, ease, clamp} from './anim';

export const LILA = '#C69CFF';
export const MORADO = '#5b1fa6';
export const FONT = "Montserrat, 'Noto Color Emoji', sans-serif";
// Zona segura TikTok: arriba 140, abajo 420, derecha 160 => caja útil x 0..920, y 140..1500
export const SAFE = {left: 40, right: 1080 - 160 - 30, top: 150, bottom: 1920 - 420 - 10};
const CX = (SAFE.left + SAFE.right) / 2;

const stroke = (px: number): React.CSSProperties => ({
  WebkitTextStroke: `${px}px #000`, paintOrder: 'stroke fill',
});

/* ---------------------------------------------------------------- reloj */
const toMin = (s: string) => {
  const m = s.match(/(\d+):(\d+)\s*([ap])/i)!;
  let h = +m[1] % 12; if (m[3].toLowerCase() === 'p') h += 12;
  return h * 60 + +m[2];
};

export const Clock: React.FC<{f: number}> = ({f}) => {
  const sc = tl.scenes;
  let i = sc.findIndex((s: any) => f < s.end * FPS);
  if (i < 0) i = sc.length - 1;
  const cur = sc[i];
  const prev = sc[Math.max(0, i - 1)];
  const s0 = cur.start * FPS;
  let m1 = toMin(cur.clock) + (cur.day2 ? 1440 : 0);
  let m0 = toMin(prev.clock) + (prev.day2 ? 1440 : 0);
  if (i === 0) m0 = m1;
  const k = ease(f, s0, s0 + 12, 0, 1);
  const mins = m0 + (m1 - m0) * k + (f - s0) / FPS * 0.5;
  const hAng = ((mins / 60) % 12) * 30;
  const mAng = (mins % 60) * 6;
  const pp = i === 0 ? pop(f, 0) : pop(f, s0 + 6, 9);
  const R = 70;
  return (
    <div style={{position: 'absolute', left: SAFE.left - 6, top: SAFE.top + 4, display: 'flex', alignItems: 'center', gap: 14}}>
      <svg width={R * 2 + 12} height={R * 2 + 12} viewBox={`${-R - 6} ${-R - 6} ${R * 2 + 12} ${R * 2 + 12}`}>
        <circle r={R} fill="#fffdf5" stroke="#2b1710" strokeWidth={8} />
        <circle r={R - 9} fill="none" stroke={LILA} strokeWidth={6} />
        {Array.from({length: 12}).map((_, j) => (
          <rect key={j} x={-3} y={-R + 14} width={6} height={j % 3 ? 9 : 16} rx={3} fill="#2b1710" transform={`rotate(${j * 30})`} />
        ))}
        <rect x={-5} y={-R * 0.48} width={10} height={R * 0.55} rx={5} fill="#2b1710" transform={`rotate(${hAng})`} />
        <rect x={-3.5} y={-R * 0.74} width={7} height={R * 0.8} rx={3.5} fill={MORADO} transform={`rotate(${mAng})`} />
        <circle r={8} fill="#2b1710" />
      </svg>
      <div style={{transform: `scale(${0.6 + 0.4 * pp})`, transformOrigin: 'left center'}}>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 58, color: '#fff', ...stroke(12), lineHeight: 1}}>{cur.clock}</div>
        {cur.day2 && <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 30, color: LILA, ...stroke(8), marginTop: 6}}>AL OTRO DÍA</div>}
      </div>
    </div>
  );
};

/* ---------------------------------------------------------------- subtítulos */
type Page = {words: any[]; lines: any[][]; start: number; end: number; key: string[]};
const norm = (w: string) => w.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();

const buildPages = () => {
  const pages: Page[] = [];
  for (const l of tl.lines) {
    const keys = l.key.map(norm);
    let cur: any[][] = [[]];
    let curLen = 0;
    const flush = () => {
      const ws = cur.flat();
      if (ws.length) pages.push({words: ws, lines: cur.filter((x) => x.length), start: l.start + ws[0].start, end: 0, key: keys});
      cur = [[]]; curLen = 0;
    };
    l.words.forEach((w: any, i: number) => {
      const len = w.w.length;
      if (curLen + len > 19 && cur[cur.length - 1].length) {
        if (cur.length === 2) flush();
        else { cur.push([]); curLen = 0; }
      }
      cur[cur.length - 1].push(w);
      curLen += len + 1;
      const endSentence = /[.!?]$/.test(w.w) && i < l.words.length - 1;
      if (endSentence) flush();
    });
    flush();
    // fin de cada página = inicio de la siguiente de la misma línea, o fin de la línea
    const mine = pages.filter((p) => p.end === 0);
    mine.forEach((p, j) => {
      p.end = j < mine.length - 1 ? mine[j + 1].start : l.start + l.dur + 0.12;
    });
  }
  return pages;
};
const PAGES = buildPages();

export const Subtitles: React.FC<{f: number}> = ({f}) => {
  const t = f / FPS;
  const lineOf = (pg: Page) => tl.lines.find((l: any) => pg.start >= l.start && pg.start <= l.start + l.dur + 0.01);
  const pg = PAGES.find((p) => t >= p.start - 0.04 && t < p.end);
  if (!pg) return null;
  const ln = lineOf(pg);
  const p0 = Math.round((pg.start - 0.04) * FPS);
  const ap = pop(f, p0, 12);
  return (
    <div style={{position: 'absolute', left: SAFE.left, width: SAFE.right - SAFE.left, bottom: 1920 - SAFE.bottom + 6, textAlign: 'center',
      transform: `scale(${0.85 + 0.15 * ap})`, transformOrigin: '50% 100%'}}>
      {pg.lines.map((ws, li) => (
        <div key={li} style={{fontFamily: FONT, fontWeight: 800, fontSize: 68, lineHeight: 1.12, color: '#fff', ...stroke(13), whiteSpace: 'nowrap'}}>
          {ws.map((w: any, wi: number) => {
            const ws0 = ln.start + w.start;
            const active = t >= ws0 && t < ln.start + w.end + 0.05;
            const isKey = pg.key.includes(norm(w.w));
            return (
              <span key={wi} style={{display: 'inline-block', margin: '0 9px', color: isKey ? LILA : '#fff',
                transform: active ? 'scale(1.1) translateY(-3px)' : 'none', transition: 'none'}}>{w.w}</span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/* ---------------------------------------------------------------- hook */
export const Hook: React.FC<{f: number}> = ({f}) => {
  const end = tl.scenes[0].end * FPS;
  if (f > end) return null;
  const p = pop(f, 0, 10);
  const out = ease(f, end - 5, end, 1, 0);
  const wob = Math.sin(f * 0.25) * 1.2;
  return (
    <div style={{position: 'absolute', left: SAFE.left, width: SAFE.right - SAFE.left, top: 262, textAlign: 'center', opacity: out,
      transform: `scale(${0.5 + 0.5 * p}) rotate(${-2 + wob * 0.3}deg)`, transformOrigin: '50% 30%'}}>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 64, lineHeight: 1.12, color: '#fff', ...stroke(13), whiteSpace: 'nowrap'}}>
        <span style={{display: 'inline-block', background: MORADO, padding: '0px 16px 4px', borderRadius: 16, border: '5px solid #000', transform: `rotate(-3deg) scale(${1 + 0.05 * Math.sin(f * 0.5)})`, WebkitTextStroke: '0px', marginRight: 10}}>NUNCA</span>trapees con
        <br /><span style={{color: LILA}}>Fabuloso 3X</span> si viene<br />visita costeña <span style={{WebkitTextStroke: '0px'}}>😭</span>
      </div>
    </div>
  );
};

/* ---------------------------------------------------------------- claim + disclaimer */
export const CLAIM = 'Nuevo Fabuloso 3X: 3X activos de fragancia intensa y aroma hasta por 24 horas';
export const DISCLAIMER = '*Basado en estudio en ambiente controlado. Percepción de aroma en panel de consumidores hasta 24 horas.';

export const Claim: React.FC<{f: number; from: number; to: number}> = ({f, from, to}) => {
  if (f < from || f > to) return null;
  const p = pop(f, from, 12);
  const [head, rest] = [CLAIM.slice(0, CLAIM.indexOf(':') + 1), CLAIM.slice(CLAIM.indexOf(':') + 1)];
  return (
    <div style={{position: 'absolute', left: SAFE.left, width: SAFE.right - SAFE.left, top: 318, transform: `translateY(${(1 - p) * -60}px) scale(${0.8 + 0.2 * p})`, opacity: clamp(p * 2), transformOrigin: '50% 0%'}}>
      <div style={{background: '#ffffff', border: `8px solid ${MORADO}`, borderRadius: 34, padding: '22px 30px 20px', boxShadow: '0 16px 0 rgba(43,23,16,0.9)', textAlign: 'center'}}>
        <div style={{fontFamily: FONT, color: MORADO, lineHeight: 1.08}}>
          <span style={{fontWeight: 900, fontSize: 62}}>{head}</span>
          <span style={{fontWeight: 800, fontSize: 48, color: '#2b1240'}}>{rest}*</span>
        </div>
        <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 27, lineHeight: 1.22, color: '#3d3148', marginTop: 14}}>{DISCLAIMER}</div>
      </div>
    </div>
  );
};

/* ---------------------------------------------------------------- texto final */
export const EndText: React.FC<{f: number; from: number}> = ({f, from}) => {
  if (f < from) return null;
  const p = pop(f, from, 9);
  return (
    <div style={{position: 'absolute', left: SAFE.left, width: SAFE.right - SAFE.left, top: 330, textAlign: 'center', transform: `scale(${0.4 + 0.6 * p}) rotate(-3deg)`, transformOrigin: '50% 50%'}}>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 84, lineHeight: 1.08, color: '#fff', ...stroke(15)}}>
        ¿Tú también<br />tienes una <span style={{color: LILA}}>tía así?</span> <span style={{WebkitTextStroke: '0px'}}>👀</span>
      </div>
    </div>
  );
};

/* ---------------------------------------------------------------- luz del momento del día */
export const Light: React.FC<{tod: string}> = ({tod}) => {
  const m: Record<string, React.CSSProperties> = {
    morning: {background: 'radial-gradient(circle at 80% 10%, rgba(255,226,140,0.45), rgba(255,200,120,0.12) 60%)', mixBlendMode: 'soft-light'},
    noon: {background: 'linear-gradient(rgba(255,244,200,0.25), rgba(255,240,200,0.05))', mixBlendMode: 'soft-light'},
    sunset: {background: 'linear-gradient(160deg, rgba(255,140,60,0.45), rgba(255,90,80,0.25))', mixBlendMode: 'multiply'},
    night: {background: 'radial-gradient(circle at 30% 60%, rgba(255,200,120,0.0), rgba(20,30,90,0.55) 70%)', mixBlendMode: 'multiply'},
    dawn: {background: 'linear-gradient(180deg, rgba(255,160,190,0.35), rgba(255,220,150,0.2))', mixBlendMode: 'soft-light'},
  };
  return <AbsoluteFill style={{...m[tod], pointerEvents: 'none'}} />;
};
