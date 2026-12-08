import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import timings from '../../../ganas/timings.json';
import {C, FPS, Svg, clamp, easeInOut, easeOut, ev, nz, smooth} from './lib';
import {Captions, FONT, Grain, Line, Player} from './Hud';
import {CTA, SCENES, Trans} from './Scenes';

export const TOTAL = (timings as {total: number}).total;
export const LINES = (timings as {lines: Line[]}).lines;

/** estilo de entrada de cada escena (transiciones distintas, no el mismo fundido) */
const enter = (type: Trans | undefined, p: number): React.CSSProperties => {
  if (!type || type === 'none' || p >= 1) return {};
  const e = easeInOut(p);
  switch (type) {
    case 'bloom':
      return {opacity: e, filter: `brightness(${1 + (1 - e) * 0.6}) blur(${(1 - e) * 8}px)`};
    case 'blurFade':
      return {opacity: e, filter: `blur(${(1 - e) * 18}px)`, transform: `scale(${1.06 - 0.06 * e})`};
    case 'wave': {
      // cortina de lluvia: borde ondulado que baja
      const y = e * 2100 - 100;
      const pts = Array.from({length: 13}).map((_, i) => `${(i / 12) * 100}% ${y + Math.sin(i * 1.3 + p * 9) * 60}px`);
      return {clipPath: `polygon(0 0, 100% 0, ${pts.reverse().join(', ')})`};
    }
    case 'rack':
      return {opacity: e, filter: `blur(${(1 - e) * 22}px)`};
    case 'swipeUp':
      return {transform: `translateY(${(1 - easeOut(p)) * 1920}px)`};
    case 'rotateZoom':
      return {opacity: e, transform: `rotate(${(1 - e) * 24}deg) scale(${1 + (1 - e) * 0.5})`};
    case 'iris':
      return {clipPath: `circle(${e * 1250}px at 560px 1000px)`};
    case 'slideDown':
      return {transform: `translateY(${-(1 - easeOut(p)) * 700}px)`, opacity: Math.min(1, p * 3), filter: `blur(${(1 - e) * 10}px)`};
  }
  return {};
};

/** flecha animada hacia el botón LIVE (abajo a la izquierda). No se dibuja el botón. */
const Cierre: React.FC<{t: number}> = ({t}) => {
  const lt = t - CTA.start;
  if (lt < 0) return null;
  const dark = ev(lt, 0, 0.6, 0, 0.55);
  const q = ev(lt, 0.05, 0.5, 0, 1, easeOut);
  const pill = ev(t, CTA.entra - 0.1, CTA.entra + 0.35, 0, 1, easeOut);
  const draw = ev(lt, 0.2, 1.1, 0, 1, easeInOut);
  const bob = Math.sin(lt * 4.2) * 10;
  const glow = 0.6 + 0.4 * Math.sin(lt * 6);
  const L = 1200;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(5,6,20,${dark * 0.5}) 0%, rgba(5,6,20,${dark}) 45%, rgba(5,6,20,${dark * 1.2}) 100%)`}} />
      <div
        style={{
          position: 'absolute',
          left: 60,
          right: 60,
          top: 560,
          textAlign: 'center',
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 96,
          lineHeight: '104px',
          color: '#fff',
          opacity: q,
          transform: `translateY(${(1 - q) * 40}px) scale(${0.92 + 0.08 * q})`,
          textShadow: '0 6px 0 rgba(10,8,30,0.6), 0 0 40px rgba(180,140,255,0.45)',
          letterSpacing: -1,
        }}
      >
        ¿Tú <span style={{color: '#ff7d9c'}}>contestarías</span>?
      </div>
      <div
        style={{
          position: 'absolute',
          left: 90,
          right: 90,
          top: 830,
          textAlign: 'center',
          fontFamily: FONT,
          fontWeight: 700,
          fontSize: 54,
          lineHeight: '66px',
          color: '#e9e4ff',
          opacity: pill,
          transform: `translateY(${(1 - pill) * 30}px)`,
          textShadow: '0 4px 0 rgba(10,8,30,0.6), 0 0 18px rgba(10,8,30,0.9)',
        }}
      >
        Pídeme la siguiente canción<br />en mi{' '}
        <span style={{display: 'inline-block', color: '#fff', background: '#ff2d55', borderRadius: 14, padding: '0 16px', boxShadow: `0 0 ${24 * glow}px rgba(255,45,85,0.8)`}}>LIVE</span>
        <div style={{fontWeight: 500, fontSize: 40, color: 'rgba(233,228,255,0.85)', marginTop: 14, opacity: ev(t, CTA.comenta - 0.1, CTA.comenta + 0.3, 0, 1)}}>y coméntala en el chat</div>
      </div>
      <Svg>
        <defs>
          <filter id="arrowglow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="8" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <g transform={`translate(${-bob * 0.6},${bob})`} filter="url(#arrowglow)">
          <path
            d="M600,1120 C640,1380 420,1560 150,1760"
            stroke="#ffd34d"
            strokeWidth={16}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={L}
            strokeDashoffset={L * (1 - draw)}
          />
          <g opacity={ev(lt, 0.95, 1.15, 0, 1)} transform="translate(150,1760) rotate(-37)">
            <path d="M-6,0 L62,-44 M-6,0 L58,46" stroke="#ffd34d" strokeWidth={16} strokeLinecap="round" fill="none" />
          </g>
        </g>
      </Svg>
    </AbsoluteFill>
  );
};

export const Ganas: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const active = SCENES.filter((s) => t >= s.from && t < s.to);
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      {active.map((s) => (
        <AbsoluteFill key={s.id} style={{overflow: 'hidden', ...enter(s.tin, s.tdur ? (t - s.from) / s.tdur : 1)}}>
          {s.render(t)}
        </AbsoluteFill>
      ))}
      <Grain frame={frame} o={0.12} />
      <Cierre t={t} />
      <Captions t={t} lines={LINES.filter((l) => l.id !== 'cta')} y={() => 1420} />
      <Player t={t} total={TOTAL} />
      <Audio src={staticFile('ganas-voz.wav')} />
    </AbsoluteFill>
  );
};
