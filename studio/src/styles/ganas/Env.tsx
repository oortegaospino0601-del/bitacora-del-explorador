import React from 'react';
import {C, Glow, nz, rnd} from './lib';

/** lluvia exterior: líneas diagonales en varias capas */
export const RainLines: React.FC<{t: number; n?: number; seed?: number; w?: number; h?: number; len?: number; speed?: number; o?: number; color?: string; slant?: number; width?: number}> = ({
  t,
  n = 70,
  seed = 0,
  w = 1080,
  h = 1920,
  len = 70,
  speed = 2400,
  o = 0.35,
  color = '#b9c8ff',
  slant = 0.18,
  width = 2,
}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const x0 = rnd(i + seed * 100) * (w + 300) - 150;
      const ph = rnd(i * 3 + seed) * (h + len);
      const y = ((ph + t * speed * (0.8 + rnd(i + 7) * 0.4)) % (h + len * 2)) - len;
      const x = x0 - y * slant;
      return <line key={i} x1={x} y1={y} x2={x + len * slant} y2={y - len} stroke={color} strokeWidth={width} strokeOpacity={o * (0.5 + rnd(i + 2) * 0.5)} strokeLinecap="round" />;
    })}
  </g>
);

/** gotas en el vidrio: algunas quietas, otras escurren dejando rastro */
export const GlassDrops: React.FC<{t: number; x: number; y: number; w: number; h: number; n?: number; seed?: number; tint?: string}> = ({t, x, y, w, h, n = 60, seed = 0, tint = '#cfe0ff'}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const r = 2 + rnd(i + seed) * 6;
      const runs = rnd(i * 5 + seed) > 0.72;
      const sp = 40 + rnd(i + 11) * 160;
      const per = (h + 80) / sp;
      const ph = rnd(i * 7 + seed) * per;
      const yy = runs ? y + (((t + ph) % per) * sp) - 40 : y + rnd(i * 13 + seed) * h;
      const xx = x + rnd(i * 17 + seed) * w + (runs ? Math.sin((t + i) * 2) * 2 : 0);
      return (
        <g key={i}>
          {runs && <line x1={xx} y1={Math.max(y, yy - 120)} x2={xx} y2={yy} stroke={tint} strokeOpacity={0.12} strokeWidth={r * 0.9} strokeLinecap="round" />}
          <ellipse cx={xx} cy={yy} rx={r} ry={r * (runs ? 1.3 : 1)} fill="#0a0d20" opacity={0.25} />
          <ellipse cx={xx} cy={yy} rx={r} ry={r * (runs ? 1.3 : 1)} fill="none" stroke={tint} strokeOpacity={0.5} strokeWidth={1.3} />
          <circle cx={xx - r * 0.35} cy={yy - r * 0.35} r={r * 0.3} fill="#fff" opacity={0.7} />
        </g>
      );
    })}
  </g>
);

/** ciudad nocturna en capas: edificios con ventanas que titilan + letrero de neón rojo apagado */
export const City: React.FC<{t: number; x?: number; y?: number; w?: number; layer: 0 | 1 | 2; neon?: number}> = ({t, x = 0, y = 0, w = 1400, layer, neon = 1}) => {
  const cfg = [
    {n: 14, hmin: 300, hmax: 700, col: '#1a1d48', win: '#7f86d6', wo: 0.25, bw: 120},
    {n: 9, hmin: 380, hmax: 900, col: '#12143a', win: '#9fb0ff', wo: 0.45, bw: 170},
    {n: 5, hmin: 500, hmax: 1100, col: '#0b0c26', win: '#ffd6a0', wo: 0.55, bw: 260},
  ][layer];
  const out: React.ReactNode[] = [];
  let bx = x - 60;
  for (let i = 0; i < cfg.n && bx < x + w; i++) {
    const bw = cfg.bw * (0.7 + rnd(i * 3 + layer * 50) * 0.6);
    const bh = cfg.hmin + rnd(i * 7 + layer * 31) * (cfg.hmax - cfg.hmin);
    const top = y - bh;
    out.push(<rect key={`b${i}`} x={bx} y={top} width={bw} height={bh + 400} fill={cfg.col} />);
    if (rnd(i + layer) > 0.6) out.push(<rect key={`a${i}`} x={bx + bw * 0.4} y={top - 40} width={4} height={40} fill={cfg.col} />);
    // ventanas
    const cols = Math.max(2, Math.floor(bw / 34));
    const rows = Math.floor(bh / 46);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const s = i * 1000 + r * 37 + c * 11 + layer * 7;
        if (rnd(s) < 0.55) continue;
        const flick = rnd(s + 1) > 0.94 ? 0.5 + 0.5 * Math.sin(t * (1 + rnd(s + 2) * 3) + s) : 1;
        const warm = rnd(s + 3) > 0.8;
        out.push(
          <rect
            key={`w${i}-${r}-${c}`}
            x={bx + 10 + c * ((bw - 20) / cols)}
            y={top + 20 + r * 46}
            width={(bw - 20) / cols - 10}
            height={22}
            fill={warm ? '#ffc98f' : cfg.win}
            opacity={cfg.wo * flick * (0.4 + rnd(s + 4) * 0.6)}
          />,
        );
      }
    }
    // letrero de neón rojo apagado en la capa media
    if (layer === 1 && i === 3) {
      const fl = neon * (0.55 + 0.45 * (rnd(Math.floor(t * 12)) > 0.08 ? 1 : 0.2)) * (0.85 + 0.15 * Math.sin(t * 3));
      out.push(
        <g key="neon" opacity={fl}>
          <Glow id={`neong${layer}`} cx={bx + bw / 2} cy={top + 120} r={180} color={C.neonRed} o={0.5} />
          <rect x={bx + bw / 2 - 70} y={top + 70} width={140} height={100} rx={16} fill="none" stroke="#ff6b84" strokeWidth={6} />
          <path d={`M${bx + bw / 2 - 40},${top + 120} q20,-30 40,0 q20,30 40,0`} stroke="#ff6b84" strokeWidth={6} fill="none" />
        </g>,
      );
    }
    bx += bw + 6 + rnd(i * 13 + layer) * 20;
  }
  return <g>{out}</g>;
};

/** cielo de madrugada con bruma */
export const Sky: React.FC<{t: number; w?: number; h?: number; x?: number; y?: number; id: string}> = ({t, w = 1080, h = 1920, x = 0, y = 0, id}) => (
  <g>
    <defs>
      <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#070a1c" />
        <stop offset="0.5" stopColor="#1a1846" />
        <stop offset="0.85" stopColor="#3b2563" />
        <stop offset="1" stopColor="#5a2c63" />
      </linearGradient>
    </defs>
    <rect x={x} y={y} width={w} height={h} fill={`url(#${id}sky)`} />
    {[0, 1, 2].map((i) => (
      <ellipse key={i} cx={x + ((i * 420 + t * 12) % (w + 400)) - 200} cy={y + h * (0.35 + i * 0.12)} rx={360} ry={50} fill="#6b5aa8" opacity={0.07} />
    ))}
  </g>
);

/** partículas de polvo flotando en la luz */
export const Dust: React.FC<{t: number; n?: number; x: number; y: number; w: number; h: number; color?: string; seed?: number; o?: number}> = ({t, n = 30, x, y, w, h, color = '#cfe0ff', seed = 0, o = 0.5}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const px = x + ((rnd(i + seed) * w + nz(t * 0.3, i + seed) * 40 + t * 6) % w);
      const py = y + ((rnd(i * 3 + seed) * h - t * (6 + rnd(i) * 10) + h * 10) % h);
      const tw = 0.5 + 0.5 * Math.sin(t * (1 + rnd(i + 5) * 2) + i);
      return <circle key={i} cx={px} cy={py} r={1.2 + rnd(i + 9) * 2.6} fill={color} opacity={o * tw} />;
    })}
  </g>
);

/** charcos/reflejos en suelo mojado: franjas verticales temblorosas */
export const WetReflection: React.FC<{t: number; x: number; y: number; w: number; h: number; colors: string[]; seed?: number}> = ({t, x, y, w, h, colors, seed = 0}) => (
  <g>
    {colors.map((c, i) => {
      const cx = x + (rnd(i + seed) * 0.9 + 0.05) * w;
      return Array.from({length: 7}).map((_, k) => (
        <rect
          key={`${i}-${k}`}
          x={cx - 18 + Math.sin(t * 3 + k + i) * 6}
          y={y + k * (h / 7)}
          width={36 - k * 3}
          height={h / 7 - 6}
          rx={6}
          fill={c}
          opacity={0.32 - k * 0.04}
        />
      ));
    })}
  </g>
);
