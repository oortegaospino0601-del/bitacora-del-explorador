import React, {createContext, useContext} from 'react';

export const W = 1080;
export const H = 1920;
export const FPS = 30;

// ---------- matemáticas y easing ----------
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const inOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;
export const outCubic = (t: number) => 1 - Math.pow(1 - t, 3);
export const inCubic = (t: number) => t * t * t;
export const outQuint = (t: number) => 1 - Math.pow(1 - t, 5);
export const outBack = (t: number, s = 1.6) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
export type Ease = (t: number) => number;

/** progreso suavizado de t entre a y b */
export const prog = (t: number, a: number, b: number, e: Ease = inOut) => e(clamp((t - a) / (b - a)));

type V = number | number[];
/** keyframes [[t, valor, ease?]...] con easing por tramo (valores número o arreglo) */
export function kf<T extends V>(t: number, keys: Array<[number, T, Ease?]>): T {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i];
    const [t1, v1, e] = keys[i + 1];
    if (t <= t1) {
      const p = (e || inOut)((t - t0) / (t1 - t0 || 1));
      if (Array.isArray(v0)) return (v0 as number[]).map((x, j) => lerp(x, (v1 as number[])[j], p)) as T;
      return lerp(v0 as number, v1 as number, p) as T;
    }
  }
  return keys[keys.length - 1][1];
}

// ruido suave determinista (value noise 1D)
const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
export const rnd = hash;
export const noise = (x: number, seed = 0) => {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return lerp(hash(i + seed * 17.13), hash(i + 1 + seed * 17.13), u) * 2 - 1;
};

// ---------- cámara con parallax ----------
export type Cam = {x: number; y: number; z: number; r?: number};
const CamCtx = createContext<Cam>({x: W / 2, y: H / 2, z: 1});

/** Cámara: x,y = punto del mundo (profundidad 1) en el centro; z = zoom */
export const Camera: React.FC<{cam: Cam; t: number; shake?: number; children: React.ReactNode}> = ({cam, t, shake = 1, children}) => {
  // respiración de cámara en mano, muy sutil
  const hx = noise(t * 0.35, 1) * 5 * shake;
  const hy = noise(t * 0.3, 2) * 4 * shake;
  const hr = noise(t * 0.25, 3) * 0.25 * shake;
  return <CamCtx.Provider value={{x: cam.x + hx, y: cam.y + hy, z: cam.z, r: (cam.r || 0) + hr}}>{children}</CamCtx.Provider>;
};

/** Capa a una profundidad d (0 = infinito/fijo, 1 = plano principal, >1 primer plano) */
export const Layer: React.FC<{d: number; children: React.ReactNode; blur?: number; opacity?: number; style?: React.CSSProperties}> = ({d, children, blur, opacity, style}) => {
  const c = useContext(CamCtx);
  const z = 1 + (c.z - 1) * d;
  const ox = W / 2 + (c.x - W / 2) * d;
  const oy = H / 2 + (c.y - H / 2) * d;
  const tr = `translate(${W / 2} ${H / 2}) rotate(${(c.r || 0) * d}) scale(${z}) translate(${-ox} ${-oy})`;
  return (
    <g transform={tr} filter={blur ? `url(#blur${blur})` : undefined} opacity={opacity} style={style}>
      {children}
    </g>
  );
};

/** filtros compartidos: desenfoques de profundidad y resplandor */
export const Defs: React.FC = () => (
  <defs>
    {[2, 4, 6, 10, 16, 24].map((b) => (
      <filter key={b} id={`blur${b}`} x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation={b} />
      </filter>
    ))}
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="14" result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id="softglow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="6" result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>
);

// ---------- partículas ----------
/** polvo flotando dentro de un haz/zona */
export const Dust: React.FC<{t: number; n: number; x: number; y: number; w: number; h: number; color?: string; seed?: number; size?: number; op?: number; drift?: number}> = ({t, n, x, y, w, h, color = '#fff6dc', seed = 0, size = 3, op = 0.8, drift = 1}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const s = seed * 100 + i;
      const sp = 0.15 + hash(s) * 0.5;
      const px = x + ((hash(s + 1) * w + noise(t * 0.3 * drift + i, s) * 40 + t * 8 * drift * (hash(s + 4) - 0.5)) % w + w) % w;
      const py = y + ((hash(s + 2) * h - t * 14 * sp * drift + noise(t * 0.2 + i * 3, s + 9) * 30) % h + h) % h;
      const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (1 + hash(s + 3) * 2.5) + i));
      const r = size * (0.4 + hash(s + 5) * 1.1);
      return <circle key={i} cx={px} cy={py} r={r} fill={color} opacity={op * tw} />;
    })}
  </g>
);

/** bokeh de luces lejanas */
export const Bokeh: React.FC<{t: number; n: number; x: number; y: number; w: number; h: number; colors: string[]; seed?: number; rmin?: number; rmax?: number; op?: number}> = ({t, n, x, y, w, h, colors, seed = 0, rmin = 14, rmax = 46, op = 0.35}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const s = seed * 50 + i * 7;
      const r = rmin + hash(s) * (rmax - rmin);
      const px = x + hash(s + 1) * w + noise(t * 0.15, s) * 18;
      const py = y + hash(s + 2) * h + noise(t * 0.12, s + 3) * 14;
      const o = op * (0.5 + 0.5 * Math.sin(t * (0.6 + hash(s + 4)) + i));
      return <circle key={i} cx={px} cy={py} r={r} fill={colors[i % colors.length]} opacity={o} />;
    })}
  </g>
);

/** luces de ciudad que titilan */
export const CityLights: React.FC<{t: number; x: number; y: number; w: number; h: number; seed?: number; n?: number; color?: string}> = ({t, x, y, w, h, seed = 0, n = 60, color = '#ffd98a'}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const s = seed * 31 + i;
      const on = hash(s + Math.floor(t * 0.4 + hash(s) * 9)) > 0.25;
      return <rect key={i} x={x + hash(s + 1) * w} y={y + hash(s + 2) * h} width={6 + hash(s + 3) * 6} height={8 + hash(s + 4) * 6} rx={1.5} fill={color} opacity={on ? 0.55 + hash(s + 5) * 0.4 : 0.08} />;
    })}
  </g>
);

export const rgba = (hex: string, a: number) => {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};
