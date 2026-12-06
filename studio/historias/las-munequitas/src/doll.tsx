import React from 'react';
import {noise, lerp} from './kit';

// Muñeca de trapo: pelo de lana en trenzas, ojos de botón, boca cosida, vestido de retazos.
// mood: 'feliz' | 'timida' | 'aburrida' | 'inquieta' | 'preocupada' | 'llora' | 'serena'
export type Mood = 'feliz' | 'timida' | 'aburrida' | 'inquieta' | 'preocupada' | 'llora' | 'serena';

const M: Record<Mood, {smile: number; brow: number; lid: number; blush: number; tear: number; wobble: number}> = {
  feliz: {smile: 1, brow: 0.2, lid: 0, blush: 0.5, tear: 0, wobble: 0},
  timida: {smile: 0.6, brow: 0.4, lid: 0.25, blush: 1, tear: 0, wobble: 0},
  aburrida: {smile: -0.1, brow: -0.1, lid: 0.55, blush: 0.2, tear: 0, wobble: 0},
  inquieta: {smile: -0.2, brow: 0.7, lid: 0, blush: 0.2, tear: 0, wobble: 0.5},
  preocupada: {smile: -0.6, brow: -0.9, lid: 0.1, blush: 0.15, tear: 0, wobble: 0.8},
  llora: {smile: -1, brow: -1, lid: 0.35, blush: 0.4, tear: 1, wobble: 1},
  serena: {smile: 0.55, brow: 0, lid: 0.3, blush: 0.4, tear: 0, wobble: 0},
};

/** muñeca sentada; origen en la base (asiento). k = mezcla entre dos estados */
export const Doll: React.FC<{t: number; mood: Mood; to?: Mood; k?: number; s?: number; seed?: number; light?: string; lightAmt?: number; sway?: number}> = ({t, mood, to, k = 0, s = 1, seed = 3, light = '#ffd28a', lightAmt = 0.25, sway = 1}) => {
  const a = M[mood];
  const b = M[to || mood];
  const m = (key: keyof typeof a) => lerp(a[key], b[key], k);
  const smile = m('smile');
  const brow = m('brow');
  const lid = m('lid');
  const blush = m('blush');
  const tear = m('tear');
  const wob = m('wobble');
  const tilt = noise(t * 0.5, seed) * 4 * sway + Math.sin(t * 9) * wob * 0.8;
  const br = Math.sin(t * 1.6 + seed) * 0.8;
  const braid = noise(t * 0.9, seed + 2) * 6 * sway;
  // tela: tonos de algodón
  const skin = '#e9c9a4';
  const skinSh = '#c9a07a';
  const stitch = '#5a2b1d';
  const lidD = 7 * (1 - lid);
  const tearY = ((t * 0.7) % 1) * 30;
  return (
    <g transform={`scale(${s})`}>
      {/* piernas de trapo con medias a rayas */}
      {[-14, 14].map((x, i) => (
        <g key={i}>
          <path d={`M ${x} -8 L ${x * 1.6} 34`} stroke="#f4efe6" strokeWidth={13} strokeLinecap="round" />
          {[0, 1, 2].map((j) => <path key={j} d={`M ${x * (1 + j * 0.2) - 6} ${4 + j * 10} L ${x * (1 + j * 0.2) + 6} ${4 + j * 10}`} stroke="#e8642c" strokeWidth={4} />)}
          <ellipse cx={x * 1.7} cy={38} rx={9} ry={6} fill="#7a3b26" />
        </g>
      ))}
      <g transform={`rotate(${tilt} 0 -10) translate(0 ${br})`}>
        {/* brazos */}
        <path d={`M -22 -54 Q -40 -34 -36 -16`} stroke={skin} strokeWidth={11} strokeLinecap="round" fill="none" />
        <path d={`M 22 -54 Q 40 -34 36 -16`} stroke={skin} strokeWidth={11} strokeLinecap="round" fill="none" />
        {/* vestido de retazos */}
        <path d="M -20 -66 L 20 -66 L 34 0 L -34 0 Z" fill="#2f9e8f" />
        <path d="M -3 -66 L 2 -66 L 12 0 L -6 0 Z" fill="#f5b82e" />
        <path d="M 14 -40 L 30 -40 L 33 -14 L 18 -14 Z" fill="#1d8fe0" />
        <path d="M -30 -20 L -14 -20 L -12 0 L -33 0 Z" fill="#e8642c" />
        {/* costuras del vestido */}
        <path d="M -20 -66 L -34 0 M 20 -66 L 34 0 M -34 0 L 34 0" stroke={stitch} strokeWidth={1.6} strokeDasharray="4 4" fill="none" />
        <path d="M -3 -66 L -6 0 M 2 -66 L 12 0" stroke={stitch} strokeWidth={1.2} strokeDasharray="3 4" fill="none" opacity={0.7} />
        {/* cabeza */}
        <g transform="translate(0 -96)">
          {/* trenzas de lana */}
          {[-1, 1].map((d) => (
            <g key={d}>
              <path d={`M ${d * 28} -6 C ${d * 40} 16 ${d * 38 + braid} 36 ${d * 34 + braid * 1.3} 56`} stroke="#c2402a" strokeWidth={12} strokeLinecap="round" fill="none" />
              {[10, 24, 38].map((y, j) => <path key={j} d={`M ${d * 30 + braid * (y / 56) - 6} ${y} l 10 6`} stroke="#8e2a1a" strokeWidth={3} strokeLinecap="round" />)}
              <path d={`M ${d * 34 + braid * 1.3 - 6} 56 l 12 0`} stroke="#f5b82e" strokeWidth={5} strokeLinecap="round" />
            </g>
          ))}
          <circle r={33} fill={skin} />
          <path d="M -33 0 A 33 33 0 0 0 33 0" fill={skinSh} opacity={0.35} />
          {/* flequillo de lana */}
          <path d="M -32 -8 C -30 -36 30 -36 32 -8 C 22 -20 12 -14 4 -24 C -4 -14 -18 -22 -32 -8 Z" fill="#c2402a" />
          {/* ojos de botón con párpados */}
          {[-12, 12].map((x, i) => (
            <g key={i}>
              <circle cx={x} cy={2} r={6.4} fill="#1d1512" />
              <circle cx={x - 1.6} cy={0.4} r={1.6} fill="#fff" opacity={0.8} />
              <circle cx={x - 2.2} cy={3} r={0.9} fill="#5a4a40" />
              <circle cx={x + 2.2} cy={3} r={0.9} fill="#5a4a40" />
              {lid > 0.02 && <path d={`M ${x - 8} ${-6} L ${x + 8} ${-6} L ${x + 8} ${2 - lidD + 3} Q ${x} ${4 - lidD + 4} ${x - 8} ${2 - lidD + 3} Z`} fill={skin} />}
              {/* ceja cosida */}
              <path d={`M ${x - 7} ${-12 - brow * 3 + (i === 0 ? -brow * 2 : brow * 2) * (brow < 0 ? -1 : 0)} L ${x + 7} ${-12 - brow * 3 + (i === 0 ? brow * 2 : -brow * 2) * (brow < 0 ? -1 : 0)}`} stroke={stitch} strokeWidth={2.4} strokeLinecap="round" />
            </g>
          ))}
          {/* mejillas */}
          <circle cx={-20} cy={12} r={5.5} fill="#e86a5a" opacity={0.25 + blush * 0.45} />
          <circle cx={20} cy={12} r={5.5} fill="#e86a5a" opacity={0.25 + blush * 0.45} />
          {/* boca cosida: hilo continuo con puntadas pequeñas */}
          {(() => {
            const pts = Array.from({length: 9}).map((_, i) => {
              const u = i / 8;
              return [lerp(-12, 12, u), 16 + smile * 7 * Math.sin(u * Math.PI) + Math.sin(u * Math.PI * 4 + t * 20) * wob * 0.6];
            });
            const d = `M ${pts.map((p) => p.join(' ')).join(' L ')}`;
            return (
              <g>
                <path d={d} stroke={stitch} strokeWidth={2.8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                {pts.filter((_, i) => i % 2 === 1).map((p, i) => <path key={i} d={`M ${p[0]} ${p[1] - 2} L ${p[0]} ${p[1] + 2}`} stroke={stitch} strokeWidth={1.4} opacity={0.6} />)}
              </g>
            );
          })()}
          {/* lágrima de hilo azul */}
          {tear > 0.05 && (
            <g opacity={tear}>
              <path d={`M -14 ${9 + tearY} q -4 7 0 10 q 4 -3 0 -10 Z`} fill="#8fd0ff" stroke="#4f9fd6" strokeWidth={1.2} opacity={1 - tearY / 34} />
              <path d={`M -14 9 L -14 ${9 + Math.min(tearY, 14)}`} stroke="#8fd0ff" strokeWidth={2} strokeDasharray="2 3" opacity={0.7} />
            </g>
          )}
          {/* luz de ambiente sobre la tela */}
          <circle r={33} fill={light} opacity={lightAmt * 0.35} style={{mixBlendMode: 'screen'}} />
          {/* costura de la cabeza */}
          <path d="M -33 4 A 33 33 0 0 0 33 4" stroke={stitch} strokeWidth={1.2} strokeDasharray="3 4" fill="none" opacity={0.6} />
        </g>
      </g>
    </g>
  );
};
