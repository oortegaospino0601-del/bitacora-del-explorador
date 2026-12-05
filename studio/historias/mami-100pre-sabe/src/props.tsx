import React from 'react';
import {clamp, noise, rnd, outBack, outCubic, prog, lerp, Dust} from './kit';

// ---------- teléfono genérico (sin marcas) ----------
export const Phone: React.FC<{w?: number; h?: number; id: string; children?: React.ReactNode; glow?: number; glowColor?: string; tilt?: number}> = ({w = 300, h = 620, id, children, glow = 0, glowColor = '#bcd8ff', tilt = 0}) => (
  <g transform={`rotate(${tilt})`}>
    <defs>
      <clipPath id={`scr${id}`}>
        <rect x={-w / 2 + 12} y={-h / 2 + 12} width={w - 24} height={h - 24} rx={w * 0.12} />
      </clipPath>
      <radialGradient id={`pg${id}`}>
        <stop offset="0" stopColor={glowColor} stopOpacity={0.55} />
        <stop offset="1" stopColor={glowColor} stopOpacity={0} />
      </radialGradient>
    </defs>
    {glow > 0 && <ellipse cx={0} cy={0} rx={w * 1.5} ry={h * 1.05} fill={`url(#pg${id})`} opacity={glow} />}
    <rect x={-w / 2 - 3} y={-h / 2 - 3} width={w + 6} height={h + 6} rx={w * 0.16} fill="#3a3d4e" />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w * 0.15} fill="#0d0e15" />
    <g clipPath={`url(#scr${id})`}>
      <g transform={`translate(${-w / 2 + 12} ${-h / 2 + 12})`}>{children}</g>
    </g>
    <rect x={-w * 0.14} y={-h / 2 + 22} width={w * 0.28} height={h * 0.035} rx={h * 0.0175} fill="#05060a" />
    {/* reflejo del cristal */}
    <path d={`M ${-w / 2 + 14} ${-h / 2 + 60} L ${-w / 2 + 70} ${-h / 2 + 14} L ${-w / 2 + 120} ${-h / 2 + 14} L ${-w / 2 + 14} ${-h / 2 + 140} Z`} fill="#fff" opacity={0.06} />
  </g>
);

/** dibujo de girasol para la foto de contacto de la mamá de ella */
const Sunflower: React.FC<{r: number; t: number}> = ({r, t}) => (
  <g transform={`rotate(${t * 6})`}>
    {Array.from({length: 12}).map((_, i) => (
      <ellipse key={i} cx={0} cy={-r * 0.62} rx={r * 0.2} ry={r * 0.38} fill="#f4c542" transform={`rotate(${i * 30})`} />
    ))}
    <circle r={r * 0.38} fill="#6b3d1f" />
    <circle r={r * 0.24} fill="#8a522a" />
  </g>
);

/** Pantalla de llamada entrante */
export const CallScreen: React.FC<{w: number; h: number; t: number; answer: number}> = ({w, h, t, answer}) => {
  const ring = (t * 0.9) % 1;
  return (
    <g>
      <defs>
        <linearGradient id="callbg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b2a5e" />
          <stop offset="0.6" stopColor="#1d2148" />
          <stop offset="1" stopColor="#141633" />
        </linearGradient>
      </defs>
      <rect width={w} height={h} fill="url(#callbg)" />
      {[0, 0.33, 0.66].map((o, i) => {
        const k = (ring + o) % 1;
        return <circle key={i} cx={w / 2} cy={h * 0.3} r={w * 0.17 + k * w * 0.22} fill="none" stroke="#f4c542" strokeWidth={3} opacity={(1 - k) * 0.55 * (1 - answer)} />;
      })}
      <circle cx={w / 2} cy={h * 0.3} r={w * 0.18} fill="#f7e7c4" />
      <g transform={`translate(${w / 2} ${h * 0.3})`}>
        <Sunflower r={w * 0.14} t={t} />
      </g>
      <text x={w / 2} y={h * 0.5} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={700} fontSize={w * 0.105} fill="#fff">Doña Carmen</text>
      <rect x={w / 2 - w * 0.16} y={h * 0.535} width={w * 0.32} height={h * 0.014} rx={h * 0.007} fill="#fff" opacity={0.45} />
      {/* botones: rechazar y contestar (deslizar) */}
      <circle cx={w * 0.26} cy={h * 0.84} r={w * 0.085} fill="#e5484d" opacity={1 - answer} />
      <rect x={w * 0.205} y={h * 0.835} width={w * 0.11} height={h * 0.012} rx={4} fill="#fff" opacity={1 - answer} />
      <g transform={`translate(${lerp(w * 0.74, w * 0.5, outCubic(answer))} ${h * 0.84}) scale(${1 + 0.08 * Math.sin(t * 9) * (1 - answer)})`}>
        <circle r={w * 0.085} fill="#34c759" />
        <path d={`M ${-w * 0.035} ${-w * 0.03} q ${w * 0.01} ${w * 0.06} ${w * 0.07} ${w * 0.07}`} stroke="#fff" strokeWidth={w * 0.022} strokeLinecap="round" fill="none" />
      </g>
    </g>
  );
};

/** miniatura de foto vieja (ilustración genérica) */
export const MiniPhoto: React.FC<{w: number; h: number; kind: number}> = ({w, h, kind}) => {
  const k = kind % 6;
  const skies = ['#f4a96a', '#7a8fd1', '#e8667a', '#f0c36a', '#5b6bb0', '#e99a7d'];
  return (
    <g>
      <rect width={w} height={h} rx={10} fill={skies[k]} />
      {k === 0 && <circle cx={w * 0.7} cy={h * 0.4} r={w * 0.16} fill="#ffe3a3" />}
      {k === 0 && <rect y={h * 0.62} width={w} height={h * 0.38} fill="#c4673f" />}
      {(k === 0 || k === 3) && (
        <g>
          <circle cx={w * 0.38} cy={h * 0.5} r={w * 0.07} fill="#2a1a20" />
          <rect x={w * 0.31} y={h * 0.56} width={w * 0.14} height={h * 0.3} rx={8} fill="#2a1a20" />
          <circle cx={w * 0.56} cy={h * 0.5} r={w * 0.07} fill="#3a2219" />
          <rect x={w * 0.49} y={h * 0.56} width={w * 0.14} height={h * 0.3} rx={8} fill="#d9534a" />
        </g>
      )}
      {k === 1 && (
        <g>
          {[0, 1, 2].map((i) => <rect key={i} x={w * 0.1 + i * w * 0.28} y={h * 0.58} width={w * 0.22} height={h * 0.3} rx={8} fill="#a3162b" />)}
          <rect x={w * 0.1} y={h * 0.12} width={w * 0.8} height={h * 0.34} rx={4} fill="#fff3d6" />
        </g>
      )}
      {k === 2 && (
        <g>
          <path d={`M ${w * 0.3} ${h * 0.35} L ${w * 0.7} ${h * 0.35} L ${w * 0.64} ${h * 0.88} L ${w * 0.36} ${h * 0.88} Z`} fill="#fff" />
          {[0.36, 0.5, 0.62].map((x, i) => <rect key={i} x={w * x} y={h * 0.35} width={w * 0.06} height={h * 0.53} fill="#e5484d" />)}
          {[0.35, 0.45, 0.55, 0.65].map((x, i) => <circle key={i} cx={w * x} cy={h * 0.32} r={w * 0.07} fill="#fff4d0" />)}
        </g>
      )}
      {k === 3 && <rect y={h * 0.8} width={w} height={h * 0.2} fill="#4d3a6e" />}
      {k === 4 && (
        <g>
          <circle cx={w * 0.5} cy={h * 0.45} r={w * 0.18} fill="#3a2219" />
          <circle cx={w * 0.5} cy={h * 0.47} r={w * 0.12} fill="#c98f6a" />
          <rect x={w * 0.3} y={h * 0.62} width={w * 0.4} height={h * 0.38} rx={14} fill="#d9534a" />
        </g>
      )}
      {k === 5 && (
        <g>
          <rect x={w * 0.2} y={h * 0.3} width={w * 0.6} height={h * 0.3} rx={6} fill="#f4c542" transform={`rotate(-8 ${w / 2} ${h / 2})`} />
          <circle cx={w * 0.35} cy={h * 0.45} r={w * 0.05} fill="#a3162b" />
        </g>
      )}
    </g>
  );
};

export const GalleryScreen: React.FC<{w: number; h: number; scroll: number}> = ({w, h, scroll}) => {
  const cw = (w - 16) / 3;
  return (
    <g>
      <rect width={w} height={h} fill="#101218" />
      <g transform={`translate(4 ${70 - scroll})`}>
        {Array.from({length: 30}).map((_, i) => (
          <g key={i} transform={`translate(${(i % 3) * (cw + 4)} ${Math.floor(i / 3) * (cw + 4)})`}>
            <MiniPhoto w={cw} h={cw} kind={(i * 7 + 3) % 6} />
          </g>
        ))}
      </g>
      <rect width={w} height={64} fill="#101218" opacity={0.92} />
      <rect x={18} y={30} width={w * 0.3} height={14} rx={7} fill="#fff" opacity={0.85} />
    </g>
  );
};

export const ChatScreen: React.FC<{w: number; h: number; t: number; typed: number}> = ({w, h, t, typed}) => {
  const bub = [
    {y: 130, wd: 0.62, l: true},
    {y: 205, wd: 0.48, l: true},
    {y: 280, wd: 0.7, l: true},
    {y: 370, wd: 0.4, l: true},
    {y: 445, wd: 0.56, l: true},
  ];
  const curOn = Math.floor(t * 2.2) % 2 === 0;
  return (
    <g>
      <rect width={w} height={h} fill="#151a2b" />
      <rect width={w} height={86} fill="#1d2440" />
      <circle cx={46} cy={50} r={22} fill="#d9534a" />
      <circle cx={46} cy={44} r={9} fill="#f3e6d0" />
      <rect x={80} y={38} width={w * 0.34} height={12} rx={6} fill="#fff" opacity={0.8} />
      <rect x={80} y={58} width={w * 0.2} height={9} rx={4.5} fill="#fff" opacity={0.35} />
      {bub.map((b, i) => (
        <g key={i} opacity={clamp((t + 0.4 - i * 0.12) * 3)}>
          <rect x={16} y={b.y} width={w * b.wd} height={56} rx={20} fill="#2c3554" />
          <rect x={34} y={b.y + 18} width={w * b.wd - 60} height={9} rx={4.5} fill="#fff" opacity={0.55} />
          <rect x={34} y={b.y + 33} width={(w * b.wd - 60) * 0.6} height={9} rx={4.5} fill="#fff" opacity={0.35} />
        </g>
      ))}
      {/* globito de no leído */}
      <circle cx={w - 40} cy={50} r={14} fill="#e5484d" />
      <rect x={w - 46} y={47} width={12} height={6} rx={3} fill="#fff" />
      {/* lo que escribe y borra */}
      <rect x={14} y={h - 92} width={w - 28} height={62} rx={31} fill="#232a44" />
      <rect x={38} y={h - 66} width={Math.max(0, (w - 120) * typed)} height={11} rx={5.5} fill="#fff" opacity={0.75} />
      {curOn && <rect x={40 + (w - 120) * typed} y={h - 74} width={3.5} height={28} fill="#f4c542" />}
    </g>
  );
};

export const LiveScreen: React.FC<{w: number; h: number; t: number}> = ({w, h, t}) => (
  <g>
    <defs>
      <linearGradient id="livebg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#5a2342" />
        <stop offset="1" stopColor="#1b1030" />
      </linearGradient>
    </defs>
    <rect width={w} height={h} fill="url(#livebg)" />
    {/* ella en el live (borrosa, de espaldas a la luz) */}
    <g transform={`translate(${w / 2} ${h * 0.62}) scale(1.05)`} filter="url(#blur4)">
      <path d="M -120 260 C -110 110 -70 70 0 70 C 70 70 110 110 120 260 Z" fill="#d9534a" />
      <path d="M -78 -20 C -100 60 -96 150 -84 200 L 84 200 C 96 150 100 60 78 -20 C 60 -110 -60 -110 -78 -20 Z" fill="#3a2219" />
      <ellipse cx={0} cy={-6} rx={56} ry={68} fill="#c98f6a" />
    </g>
    {/* pastilla roja de "en vivo" */}
    <g transform={`translate(22 34)`}>
      <rect width={86} height={34} rx={17} fill="#e5304d" />
      <circle cx={20} cy={17} r={7 + Math.sin(t * 6) * 1.5} fill="#fff" />
      <rect x={34} y={13} width={38} height={8} rx={4} fill="#fff" />
      <rect x={96} width={64} height={34} rx={17} fill="rgba(0,0,0,0.4)" />
      <rect x={110} y={13} width={36} height={8} rx={4} fill="#fff" opacity={0.8} />
    </g>
    {/* comentarios que suben */}
    {Array.from({length: 7}).map((_, i) => {
      const k = ((t * 0.45 + i / 7) % 1);
      const y = h - 120 - k * 300;
      return (
        <g key={i} opacity={Math.sin(Math.PI * k)}>
          <circle cx={36} cy={y} r={14} fill={['#f4c542', '#7fb4e0', '#e8667a', '#8fd19e'][i % 4]} />
          <rect x={58} y={y - 9} width={w * (0.25 + rnd(i) * 0.3)} height={8} rx={4} fill="#fff" opacity={0.8} />
          <rect x={58} y={y + 3} width={w * (0.15 + rnd(i + 9) * 0.2)} height={7} rx={3.5} fill="#fff" opacity={0.4} />
        </g>
      );
    })}
    <Hearts t={t} x={w - 60} y={h - 90} n={10} spread={70} rise={h * 0.55} />
  </g>
);

export const Hearts: React.FC<{t: number; x: number; y: number; n: number; spread: number; rise: number; scale?: number}> = ({t, x, y, n, spread, rise, scale = 1}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const k = (t * 0.55 + rnd(i * 5) ) % 1;
      const px = x + Math.sin(k * 6 + i) * spread * 0.4 + (rnd(i) - 0.5) * spread * 0.5;
      const py = y - k * rise;
      const s = scale * (0.7 + rnd(i + 2) * 0.6) * (0.6 + 0.4 * outBack(clamp(k * 5)));
      const col = ['#ff5a7a', '#ff8fa8', '#ffc0cf', '#f4c542'][i % 4];
      return (
        <path key={i} d="M 0 8 C -14 -2 -14 -14 -6 -16 C -2 -17 0 -13 0 -11 C 0 -13 2 -17 6 -16 C 14 -14 14 -2 0 8 Z" fill={col} opacity={(1 - k) * 0.95} transform={`translate(${px} ${py}) scale(${s * 1.6})`} />
      );
    })}
  </g>
);

export const VoiceNoteScreen: React.FC<{w: number; h: number; t: number; p: number}> = ({w, h, t, p}) => (
  <g>
    <rect width={w} height={h} fill="#1a1624" />
    <rect width={w} height={86} fill="#2a2036" />
    <circle cx={46} cy={50} r={22} fill="#b85a3c" />
    <circle cx={46} cy={46} r={10} fill="#a9714f" />
    <circle cx={46} cy={32} r={7} fill="#2b1d18" />
    <rect x={80} y={42} width={w * 0.3} height={12} rx={6} fill="#fff" opacity={0.8} />
    <g transform={`translate(18 ${h * 0.55})`}>
      <rect width={w - 36} height={96} rx={30} fill="#3a2d4c" />
      <circle cx={48} cy={48} r={26} fill="#f4c542" />
      {p > 0 && p < 1 ? (
        <g fill="#3a2d4c">
          <rect x={39} y={36} width={7} height={24} rx={2} />
          <rect x={51} y={36} width={7} height={24} rx={2} />
        </g>
      ) : (
        <path d="M 40 34 L 62 48 L 40 62 Z" fill="#3a2d4c" />
      )}
      {Array.from({length: 22}).map((_, i) => {
        const done = i / 22 < p;
        const amp = 10 + 26 * Math.abs(Math.sin(i * 1.7) * 0.6 + noise(i * 0.7, 3) * 0.5);
        const live = done && i / 22 > p - 0.12 ? 1 + 0.25 * Math.sin(t * 14 + i) : 1;
        return <rect key={i} x={92 + i * ((w - 150) / 22)} y={48 - (amp * live) / 2} width={6} height={amp * live} rx={3} fill={done ? '#f4c542' : '#8b7da3'} />;
      })}
    </g>
  </g>
);

// ---------- cine ----------
/** butaca de terciopelo vista de frente o de espaldas */
export const Seat: React.FC<{x: number; y: number; s?: number; back?: boolean; light?: number; id: string}> = ({x, y, s = 1, back = false, light = 0, id}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <defs>
      <linearGradient id={`sv${id}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={back ? '#8a1426' : '#b51d33'} />
        <stop offset="1" stopColor={back ? '#3e0510' : '#5c0a18'} />
      </linearGradient>
    </defs>
    <rect x={-74} y={-120} width={148} height={190} rx={40} fill={`url(#sv${id})`} />
    {!back && (
      <g>
        {[-36, 0, 36].map((dx) => <path key={dx} d={`M ${dx} -100 L ${dx} 40`} stroke="#4a0712" strokeWidth={3} opacity={0.5} />)}
        <rect x={-66} y={40} width={132} height={50} rx={20} fill="#7d1022" />
      </g>
    )}
    {back && <rect x={-60} y={-104} width={120} height={12} rx={6} fill="#c23a4e" opacity={0.35 + light * 0.4} />}
    <rect x={-74} y={-120} width={148} height={30} rx={15} fill="#ffd9a0" opacity={0.08 + light * 0.25} />
    <rect x={-88} y={-10} width={20} height={110} rx={9} fill="#2a0810" />
    <rect x={68} y={-10} width={20} height={110} rx={9} fill="#2a0810" />
    <rect x={-90} y={-14} width={24} height={10} rx={5} fill="#d9a441" opacity={0.7} />
    <rect x={66} y={-14} width={24} height={10} rx={5} fill="#d9a441" opacity={0.7} />
  </g>
);

/** haz del proyector con parpadeo y polvo */
export const Beam: React.FC<{t: number; x0: number; y0: number; x1: number; y1: number; spread: number; id: string; amt?: number; flick?: number; color?: string}> = ({t, x0, y0, x1, y1, spread, id, amt = 1, flick = 0.12, color = '#fff3d6'}) => {
  const fl = 1 - flick * (0.5 + 0.5 * noise(t * 9, 4)) - (noise(t * 2.3, 9) > 0.7 ? flick : 0);
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  const nx = (-dy / len) * spread;
  const ny = (dx / len) * spread;
  return (
    <g opacity={amt * fl} style={{mixBlendMode: 'screen'}}>
      <defs>
        <linearGradient id={`bm${id}`} x1={x0} y1={y0} x2={x1} y2={y1} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={color} stopOpacity={0.75} />
          <stop offset="1" stopColor={color} stopOpacity={0.04} />
        </linearGradient>
        <clipPath id={`bc${id}`}>
          <path d={`M ${x0} ${y0} L ${x1 + nx} ${y1 + ny} L ${x1 - nx} ${y1 - ny} Z`} />
        </clipPath>
      </defs>
      <path d={`M ${x0} ${y0} L ${x1 + nx} ${y1 + ny} L ${x1 - nx} ${y1 - ny} Z`} fill={`url(#bm${id})`} filter="url(#blur10)" />
      <g clipPath={`url(#bc${id})`}>
        <Dust t={t} n={70} x={Math.min(x0, x1) - spread} y={Math.min(y0, y1) - spread} w={Math.abs(dx) + spread * 2} h={Math.abs(dy) + spread * 2} size={3.2} op={0.9} seed={7} />
      </g>
      <circle cx={x0} cy={y0} r={22} fill={color} filter="url(#blur6)" />
    </g>
  );
};

export const Curtain: React.FC<{x: number; w: number; h: number; t: number; side: number; id: string}> = ({x, w, h, t, side, id}) => {
  const folds = 7;
  return (
    <g transform={`translate(${x} 0)`}>
      <defs>
        <linearGradient id={`cf${id}`} x1="0" y1="0" x2="1" y2="0">
          {Array.from({length: folds * 2 + 1}).map((_, i) => (
            <stop key={i} offset={i / (folds * 2)} stopColor={i % 2 ? '#c0213a' : '#5e0716'} />
          ))}
        </linearGradient>
      </defs>
      <path
        d={`M 0 0 L ${w} 0 L ${w + noise(t * 0.5, side) * 8} ${h} Q ${w / 2} ${h + 20 + noise(t * 0.7, side + 2) * 8} ${noise(t * 0.6, side + 4) * 8} ${h} Z`}
        fill={`url(#cf${id})`}
      />
      <rect x={0} y={0} width={w} height={h} fill="url(#curtainShade)" opacity={0.5} />
    </g>
  );
};

export const prg = prog;
