import React from 'react';
import {AbsoluteFill, Easing, interpolate, random, staticFile} from 'remotion';
import timing from './timing.json';

export const FPS = 30;
export const W = 1080;
export const H = 1920;

export type Timing = typeof timing;
export const T = timing;
export const sent = (id: string) => T.sentences.find((s) => s.id === id)!;
/** start second of clause c of sentence id */
export const cl = (id: string, c = 0) => sent(id).clauses[c].start;
export const clEnd = (id: string, c = 0) => sent(id).clauses[c].end;

// ---------- easing ----------
export const EIO = Easing.bezier(0.45, 0, 0.55, 1); // smooth in-out
export const EOUT = Easing.bezier(0.16, 1, 0.3, 1); // soft landing
export const EIN = Easing.bezier(0.55, 0, 0.9, 0.4);
export const ESOFT = Easing.bezier(0.33, 0, 0.2, 1);

/** interpolate in seconds with clamp + easing */
export const tw = (
  t: number,
  t0: number,
  t1: number,
  v0: number,
  v1: number,
  e: (x: number) => number = EIO,
) =>
  interpolate(t, [t0, t1], [v0, v1], {
    easing: e,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

/** multi-key interpolation in seconds, each segment eased */
export const keys = (t: number, k: [number, number][], e: (x: number) => number = EIO) => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 0; i < k.length - 1; i++) {
    if (t <= k[i + 1][0]) return tw(t, k[i][0], k[i + 1][0], k[i][1], k[i + 1][1], e);
  }
  return k[k.length - 1][1];
};

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
export const wave = (t: number, period: number, phase = 0) =>
  Math.sin(((t / period) * 2 + phase) * Math.PI);
/** smooth organic noise from layered sines */
export const sway = (t: number, seed = 0) =>
  0.55 * Math.sin(t * 1.3 + seed * 1.7) + 0.3 * Math.sin(t * 2.9 + seed * 3.1) + 0.15 * Math.sin(t * 5.3 + seed);

export const hexMix = (a: string, b: string, p: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const c = pa.map((v, i) => Math.round(mix(v, pb[i], clamp01(p))));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
};

// ---------- palette ----------
export const C = {
  night0: '#0B1429',
  night1: '#14244A',
  night2: '#24406E',
  night3: '#3D6199',
  moon: '#C9DAF2',
  amber: '#FFB54D',
  amberL: '#FFD58C',
  gold: '#F2A93B',
  glow: '#FFC56B',
  terra: '#C0562F',
  terraD: '#8E3B20',
  terraL: '#E0855A',
  adobe: '#D2875E',
  green: '#2F6B4F',
  greenD: '#1F4A37',
  greenL: '#5E9A6A',
  leaf: '#4E8C5E',
  cream: '#F3E2C2',
  creamD: '#D9C39C',
  brown: '#3A2219',
  wood: '#7A4A2E',
  woodD: '#4F2D1B',
  magenta: '#C2407A',
  talavera: '#2E5AA8',
};

// ---------- camera / layers ----------
export type Cam = {x: number; y: number; z: number; r?: number};
/**
 * Parallax layer. World coordinates are in a canvas of size cw x ch, centred on screen.
 * depth 1 = moves with camera fully; <1 background (moves less); >1 foreground.
 */
export const Layer: React.FC<{
  cam: Cam;
  depth: number;
  blur?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({cam, depth, blur = 0, style, children}) => {
  const z = 1 + (cam.z - 1) * depth;
  const tx = -cam.x * depth;
  const ty = -cam.y * depth;
  return (
    <AbsoluteFill
      style={{
        transform: `translate(${tx}px, ${ty}px) scale(${z}) rotate(${(cam.r ?? 0) * depth}deg)`,
        transformOrigin: '50% 50%',
        filter: blur > 0.2 ? `blur(${blur}px)` : undefined,
        ...style,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/** svg occupying the whole frame with a viewBox in screen px (0..1080, 0..1920) */
export const Svg: React.FC<{children: React.ReactNode; style?: React.CSSProperties; vb?: string}> = ({
  children,
  style,
  vb = `0 0 ${W} ${H}`,
}) => (
  <svg viewBox={vb} width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', ...style}}>
    {children}
  </svg>
);

// ---------- textures ----------
export const Texture: React.FC<{
  src: 'plaster' | 'paper' | 'wood';
  opacity?: number;
  blend?: React.CSSProperties['mixBlendMode'];
  size?: number;
  style?: React.CSSProperties;
}> = ({src, opacity = 0.25, blend = 'multiply', size = 1024, style}) => (
  <AbsoluteFill
    style={{
      backgroundImage: `url(${staticFile(`beneficio/${src}.png`)})`,
      backgroundSize: `${size}px ${size}px`,
      opacity,
      mixBlendMode: blend,
      ...style,
    }}
  />
);

export const Grain: React.FC<{frame: number; opacity?: number}> = ({frame, opacity = 0.07}) => {
  const i = Math.floor(frame / 2) % 6;
  const ox = Math.floor(random(`gx${frame}`) * 512);
  const oy = Math.floor(random(`gy${frame}`) * 512);
  return (
    <AbsoluteFill
      style={{
        backgroundImage: `url(${staticFile(`beneficio/grain${i}.png`)})`,
        backgroundPosition: `${ox}px ${oy}px`,
        backgroundSize: '512px 512px',
        opacity,
        mixBlendMode: 'overlay',
        pointerEvents: 'none',
      }}
    />
  );
};

export const Vignette: React.FC<{strength?: number; color?: string}> = ({strength = 0.55, color = '8,6,14'}) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse 75% 62% at 50% 46%, rgba(${color},0) 55%, rgba(${color},${strength}) 100%)`,
      pointerEvents: 'none',
    }}
  />
);

/** soft round light */
export const Glow: React.FC<{
  x: number;
  y: number;
  r: number;
  color: string;
  opacity?: number;
  blend?: React.CSSProperties['mixBlendMode'];
}> = ({x, y, r, color, opacity = 1, blend = 'screen'}) => (
  <div
    style={{
      position: 'absolute',
      left: x - r,
      top: y - r,
      width: r * 2,
      height: r * 2,
      borderRadius: '50%',
      background: `radial-gradient(circle, ${color} 0%, ${color.replace(/[\d.]+\)$/, '0)')} 70%)`,
      opacity,
      mixBlendMode: blend,
      pointerEvents: 'none',
    }}
  />
);

/** floating dust / embers. deterministic. drawn in svg coordinates */
export const Dust: React.FC<{
  t: number;
  n: number;
  seed: string;
  box: [number, number, number, number];
  color: string;
  size?: [number, number];
  drift?: [number, number];
  opacity?: number;
}> = ({t, n, seed, box, color, size = [1.5, 4], drift = [8, -14], opacity = 0.8}) => {
  const [x0, y0, w, h] = box;
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const r1 = random(`${seed}a${i}`);
        const r2 = random(`${seed}b${i}`);
        const r3 = random(`${seed}c${i}`);
        const sp = 0.5 + r3;
        const x = x0 + ((r1 * w + t * drift[0] * sp + Math.sin(t * 0.7 * sp + i) * 18) % w + w) % w;
        const y = y0 + ((r2 * h + t * drift[1] * sp) % h + h) % h;
        const tw2 = 0.5 + 0.5 * Math.sin(t * (1.5 + r3 * 2) + i * 2.1);
        const s = size[0] + (size[1] - size[0]) * r3;
        return <circle key={i} cx={x} cy={y} r={s} fill={color} opacity={opacity * (0.25 + 0.75 * tw2)} />;
      })}
    </g>
  );
};

/** handwriting-like squiggle line (unreadable script) */
export const scribblePath = (x: number, y: number, len: number, seed: string, amp = 7) => {
  let d = `M ${x} ${y}`;
  let cx = x;
  let i = 0;
  while (cx < x + len) {
    const r = random(`${seed}${i}`);
    const step = 9 + r * 10;
    const up = (i % 2 === 0 ? -1 : 1) * amp * (0.5 + r);
    d += ` q ${step / 2} ${up} ${step} ${(random(`${seed}y${i}`) - 0.5) * 2}`;
    if (r > 0.86) {
      // loop like an "l" or "e"
      d += ` c 4 -${amp * 2.2} -6 -${amp * 2.2} 2 0`;
    }
    cx += step;
    i++;
  }
  return d;
};
