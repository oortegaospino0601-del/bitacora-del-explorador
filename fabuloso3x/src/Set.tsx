import React from 'react';
import {INK} from './Person';
import {FPS} from './anim';

export type Tod = 'morning' | 'noon' | 'sunset' | 'night' | 'dawn';

export const SKY: Record<Tod, [string, string]> = {
  morning: ['#7fd3ff', '#d9f4ff'],
  noon: ['#3fb4ff', '#c4ecff'],
  sunset: ['#ff7b54', '#ffd36e'],
  night: ['#0c1440', '#28306e'],
  dawn: ['#ffa3b5', '#ffe2a8'],
};

/* ---------------------------------------------------------------- pared + piso */
export const Room: React.FC<{horizon?: number; wall?: string; band?: string; wet?: number; f: number; vpx?: number}> = ({horizon = 1180, wall = '#7fd6c4', band = '#f5b94a', wet = 0, f, vpx = 540}) => {
  const vy = horizon - 900;
  const rows: number[] = [];
  const N = 9;
  for (let k = 0; k <= N; k++) rows.push(horizon + (1920 + 200 - horizon) * Math.pow(k / N, 1.7));
  const cols: number[] = [];
  for (let i = -14; i <= 14; i++) cols.push(vpx + i * 210);
  const xAt = (bx: number, y: number) => vpx + (bx - vpx) * (y - vy) / (2120 - vy);
  const quads: React.ReactNode[] = [];
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < cols.length - 1; c++) {
      const y0 = rows[r], y1 = rows[r + 1];
      const pts = [[xAt(cols[c], y0), y0], [xAt(cols[c + 1], y0), y0], [xAt(cols[c + 1], y1), y1], [xAt(cols[c], y1), y1]];
      const odd = (r + c) % 2;
      const cx = (pts[0][0] + pts[1][0] + pts[2][0] + pts[3][0]) / 4, cy = (y0 + y1) / 2;
      const s = (y1 - y0) * 0.28;
      quads.push(
        <g key={`${r}-${c}`}>
          <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={odd ? '#c9553a' : '#f2e2c0'} stroke="#7a3a24" strokeWidth={2} />
          <polygon points={`${cx},${cy - s} ${cx + s * 1.4},${cy} ${cx},${cy + s} ${cx - s * 1.4},${cy}`} fill={odd ? '#f2e2c0' : '#2f8f83'} opacity={0.85} />
        </g>,
      );
    }
  }
  return (
    <g>
      <rect x={0} y={0} width={1080} height={horizon} fill={wall} />
      <rect x={0} y={horizon - 330} width={1080} height={330} fill={band} />
      <rect x={0} y={horizon - 336} width={1080} height={14} fill="#fff4d6" />
      <rect x={0} y={horizon - 26} width={1080} height={26} fill="#8a4b2a" />
      {quads}
      {wet > 0 && (
        <g opacity={wet}>
          {[[300, 1500, 260], [760, 1420, 200], [520, 1760, 320], [180, 1300, 140]].map(([x, y, r], i) => (
            <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.16} fill="#ffffff" opacity={0.28} />
          ))}
          {[[420, 1380], [700, 1600], [240, 1680], [880, 1300]].map(([x, y], i) => {
            const t = ((f + i * 17) % 60) / 60;
            const sc = Math.sin(t * Math.PI);
            return (
              <g key={i} transform={`translate(${x} ${y}) scale(${sc})`} opacity={0.9}>
                <path d="M 0 -26 L 6 -6 L 26 0 L 6 6 L 0 26 L -6 6 L -26 0 L -6 -6 Z" fill="#fff" />
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
};

/* ---------------------------------------------------------------- ventana con terraza y matas */
export const Window: React.FC<{x: number; y: number; w: number; h: number; tod: Tod; f: number}> = ({x, y, w, h, tod, f}) => {
  const [a, b] = SKY[tod];
  const id = `sky-${tod}-${x}`;
  const sway = Math.sin(f / FPS * 1.4) * 3;
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>
        <clipPath id={`clip-${id}`}><rect x={x} y={y} width={w} height={h} /></clipPath>
      </defs>
      <rect x={x - 18} y={y - 18} width={w + 36} height={h + 36} rx={10} fill="#ffffff" stroke={INK} strokeWidth={5} />
      <g clipPath={`url(#clip-${id})`}>
        <rect x={x} y={y} width={w} height={h} fill={`url(#${id})`} />
        {tod === 'night' && [0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={x + 30 + i * (w / 6)} cy={y + 30 + (i * 37) % (h / 2)} r={3} fill="#fff" opacity={0.8} />)}
        {tod === 'night' && <circle cx={x + w * 0.72} cy={y + h * 0.25} r={34} fill="#fff6c8" />}
        {tod !== 'night' && <circle cx={x + w * (tod === 'sunset' ? 0.3 : tod === 'dawn' ? 0.2 : 0.75)} cy={y + h * (tod === 'sunset' ? 0.62 : tod === 'dawn' ? 0.7 : 0.22)} r={44} fill={tod === 'sunset' ? '#ff5a36' : '#fff3a6'} />}
        {/* palmera */}
        <g transform={`translate(${x + w * 0.62} ${y + h}) rotate(${sway * 0.4})`}>
          <path d={`M -10 0 Q 10 ${-h * 0.4} 0 ${-h * 0.78}`} stroke={tod === 'night' ? '#1c2148' : '#8a5a2b'} strokeWidth={22} fill="none" />
          {[-150, -110, -60, -20, 30].map((ang, i) => (
            <path key={i} transform={`translate(0 ${-h * 0.78}) rotate(${ang + sway})`} d="M 0 0 Q 60 -40 140 10 Q 70 -10 0 0" fill={tod === 'night' ? '#1c2148' : '#2e9e4f'} stroke={tod === 'night' ? '#1c2148' : '#1e6b35'} strokeWidth={4} />
          ))}
        </g>
        {/* baranda de la terraza */}
        <rect x={x} y={y + h - 70} width={w} height={12} fill={tod === 'night' ? '#2a2f5a' : '#ffffff'} />
        {Array.from({length: Math.ceil(w / 34)}).map((_, i) => <rect key={i} x={x + i * 34 + 6} y={y + h - 60} width={10} height={60} fill={tod === 'night' ? '#2a2f5a' : '#ffffff'} />)}
      </g>
      {/* reja y postigos */}
      <path d={`M ${x + w / 2} ${y} V ${y + h} M ${x} ${y + h / 2} H ${x + w}`} stroke="#ffffff" strokeWidth={10} />
      <rect x={x - 70} y={y - 10} width={56} height={h + 20} fill="#2f8f83" stroke={INK} strokeWidth={4} />
      <rect x={x + w + 14} y={y - 10} width={56} height={h + 20} fill="#2f8f83" stroke={INK} strokeWidth={4} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <g key={i}>
          <line x1={x - 64} x2={x - 20} y1={y + 10 + i * (h / 7)} y2={y + 20 + i * (h / 7)} stroke="#1d5f57" strokeWidth={5} />
          <line x1={x + w + 20} x2={x + w + 64} y1={y + 10 + i * (h / 7)} y2={y + 20 + i * (h / 7)} stroke="#1d5f57" strokeWidth={5} />
        </g>
      ))}
    </g>
  );
};

/* ---------------------------------------------------------------- mata en matera */
export const Plant: React.FC<{x: number; y: number; s?: number; f: number; kind?: number}> = ({x, y, s = 1, f, kind = 0}) => {
  const sw = Math.sin(f / FPS * 1.1 + x) * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {kind === 0 ? (
        [-70, -40, -12, 14, 42, 70].map((a, i) => (
          <path key={i} transform={`rotate(${a + sw})`} d="M 0 -60 Q 40 -170 0 -260 Q -40 -170 0 -60" fill={i % 2 ? '#2fa35a' : '#3cc46c'} stroke="#1e6b35" strokeWidth={4} />
        ))
      ) : (
        [-60, -25, 10, 45].map((a, i) => (
          <g key={i} transform={`rotate(${a + sw})`}>
            <path d="M 0 -50 L 0 -200" stroke="#1e6b35" strokeWidth={6} />
            <ellipse cx={0} cy={-210} rx={46} ry={62} fill={i % 2 ? '#2fa35a' : '#58c96f'} stroke="#1e6b35" strokeWidth={4} />
          </g>
        ))
      )}
      <path d="M -70 -70 L 70 -70 L 52 40 L -52 40 Z" fill="#d9603b" stroke={INK} strokeWidth={5} />
      <rect x={-80} y={-86} width={160} height={24} rx={8} fill="#e8794f" stroke={INK} strokeWidth={5} />
    </g>
  );
};

/* ---------------------------------------------------------------- ventilador de techo */
export const Fan: React.FC<{x: number; y: number; f: number; s?: number}> = ({x, y, f, s = 1}) => {
  const ang = f * 31;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-7} y={-260} width={14} height={200} fill="#5d4037" />
      <g transform="translate(0 -40) scale(1 0.28)">
        {[0, 90, 180, 270].map((a) => {
          const aa = a + ang;
          return (
            <g key={a} transform={`rotate(${aa})`}>
              <path d="M 20 -22 L 250 -38 Q 270 0 250 38 L 20 22 Z" fill="#8d5a32" stroke={INK} strokeWidth={8} />
            </g>
          );
        })}
        {/* rastro de movimiento */}
        <circle r={250} fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth={30} />
      </g>
      <ellipse cx={0} cy={-40} rx={46} ry={26} fill="#d4a24c" stroke={INK} strokeWidth={5} />
      <ellipse cx={0} cy={-16} rx={22} ry={16} fill="#fff3b0" stroke={INK} strokeWidth={4} />
    </g>
  );
};

/* ---------------------------------------------------------------- mecedora de mimbre */
export const RockerBack: React.FC<{x: number; y: number; rock: number; s?: number}> = ({x, y, rock, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rock} 0 0)`}>
    <path d="M -150 -300 Q -170 -560 -110 -760 Q 0 -820 110 -760 Q 170 -560 150 -300 Z" fill="url(#mimbre)" stroke={INK} strokeWidth={6} />
    <path d="M -120 -330 Q -136 -540 -88 -720 Q 0 -770 88 -720 Q 136 -540 120 -330" fill="none" stroke="#7a4a1d" strokeWidth={10} />
    <rect x={-170} y={-300} width={340} height={40} rx={14} fill="#a8692c" stroke={INK} strokeWidth={6} />
  </g>
);

export const RockerFront: React.FC<{x: number; y: number; rock: number; s?: number}> = ({x, y, rock, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rock} 0 0)`}>
    {[-1, 1].map((k) => (
      <g key={k}>
        <path d={`M ${k * 170} -470 Q ${k * 230} -470 ${k * 230} -420 Q ${k * 230} -360 ${k * 170} -300`} fill="none" stroke="#a8692c" strokeWidth={26} strokeLinecap="round" />
        <path d={`M ${k * 170} -470 Q ${k * 230} -470 ${k * 230} -420 Q ${k * 230} -360 ${k * 170} -300`} fill="none" stroke={INK} strokeWidth={4} opacity={0.6} />
        <line x1={k * 160} y1={-280} x2={k * 140} y2={-20} stroke="#a8692c" strokeWidth={22} strokeLinecap="round" />
      </g>
    ))}
    <path d="M -250 -10 Q 0 40 250 -10" fill="none" stroke="#8a5320" strokeWidth={22} strokeLinecap="round" />
    <path d="M -250 -10 Q 0 40 250 -10" fill="none" stroke={INK} strokeWidth={4} opacity={0.6} />
  </g>
);

/* ---------------------------------------------------------------- nevera con imanes */
export const Fridge: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-170} y={-900} width={340} height={900} rx={40} fill="#f7f7f2" stroke={INK} strokeWidth={6} />
    <line x1={-170} x2={170} y1={-620} y2={-620} stroke={INK} strokeWidth={5} />
    <rect x={120} y={-860} width={18} height={180} rx={9} fill="#c9c9c0" stroke={INK} strokeWidth={3} />
    <rect x={120} y={-580} width={18} height={240} rx={9} fill="#c9c9c0" stroke={INK} strokeWidth={3} />
    {/* imanes */}
    <circle cx={-90} cy={-790} r={22} fill="#ff4f9e" stroke={INK} strokeWidth={3} />
    <rect x={-20} y={-830} width={60} height={42} rx={6} fill="#ffcc33" stroke={INK} strokeWidth={3} transform="rotate(-8 10 -810)" />
    <path d="M 40 -720 l 22 -40 l 22 40 z" fill="#4fc3f7" stroke={INK} strokeWidth={3} />
    <g transform="translate(-60 -520) rotate(6)">
      <rect x={-60} y={-40} width={120} height={90} fill="#fff" stroke={INK} strokeWidth={3} />
      <path d="M -40 -15 h 80 M -40 5 h 64 M -40 25 h 72" stroke="#6a6a6a" strokeWidth={4} />
      <circle cx={0} cy={-44} r={12} fill="#7ed957" stroke={INK} strokeWidth={3} />
    </g>
    <g transform="translate(50 -400)">
      <ellipse rx={34} ry={24} fill="#ff7043" stroke={INK} strokeWidth={3} />
      <path d="M 30 0 l 22 -14 l 0 28 z" fill="#ff7043" stroke={INK} strokeWidth={3} />
      <circle cx={-16} cy={-4} r={4} fill={INK} />
    </g>
    <circle cx={-80} cy={-300} r={20} fill="#7ed957" stroke={INK} strokeWidth={3} />
    <rect x={-150} y={-30} width={300} height={30} fill="#d0d0c8" />
  </g>
);

/* ---------------------------------------------------------------- mesa */
export const Table: React.FC<{x: number; y: number; w?: number; s?: number}> = ({x, y, w = 420, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-w / 2 + 30} y={20} width={26} height={360} fill="#7a4520" stroke={INK} strokeWidth={5} />
    <rect x={w / 2 - 56} y={20} width={26} height={360} fill="#7a4520" stroke={INK} strokeWidth={5} />
    <path d={`M ${-w / 2 - 10} 0 L ${w / 2 + 10} 0 L ${w / 2 + 30} 70 L ${-w / 2 - 30} 70 Z`} fill="#fff7e6" stroke={INK} strokeWidth={5} />
    {Array.from({length: 9}).map((_, i) => (
      <path key={i} d={`M ${-w / 2 - 30 + i * ((w + 60) / 8)} 70 q ${(w + 60) / 16} 26 ${(w + 60) / 8} 0`} fill="#fff7e6" stroke={INK} strokeWidth={4} />
    ))}
    <rect x={-w / 2 - 10} y={-14} width={w + 20} height={18} rx={6} fill="#a0612f" stroke={INK} strokeWidth={5} />
  </g>
);

/* ---------------------------------------------------------------- televisor viejo */
export const TV: React.FC<{x: number; y: number; f: number; s?: number}> = ({x, y, f, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-200} y={-300} width={400} height={300} rx={30} fill="#5d4037" stroke={INK} strokeWidth={6} />
    <rect x={-170} y={-270} width={270} height={240} rx={26} fill={`hsl(${200 + Math.sin(f * 0.3) * 30}, 70%, ${55 + Math.sin(f * 0.7) * 10}%)`} stroke={INK} strokeWidth={5} />
    <rect x={-150} y={-250} width={120} height={60} rx={10} fill="rgba(255,255,255,0.35)" />
    <circle cx={150} cy={-230} r={18} fill="#c9a26b" stroke={INK} strokeWidth={4} />
    <circle cx={150} cy={-170} r={18} fill="#c9a26b" stroke={INK} strokeWidth={4} />
    <line x1={-60} y1={-300} x2={-130} y2={-420} stroke={INK} strokeWidth={6} />
    <line x1={20} y1={-300} x2={90} y2={-430} stroke={INK} strokeWidth={6} />
    <rect x={-220} y={0} width={440} height={30} fill="#7a4520" stroke={INK} strokeWidth={5} />
  </g>
);

/* ---------------------------------------------------------------- hamaca colgada */
export const Hammock: React.FC<{x: number; y: number; w: number; f: number}> = ({x, y, w, f}) => {
  const sw = Math.sin(f / FPS * 1.2) * 6;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M 0 0 L 60 60 M ${w} 0 L ${w - 60} 60`} stroke="#8a5a2b" strokeWidth={6} />
      <path d={`M 60 60 Q ${w / 2} ${300 + sw} ${w - 60} 60 L ${w - 60} 90 Q ${w / 2} ${360 + sw} 60 90 Z`} fill="#ff5a5f" stroke={INK} strokeWidth={5} />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M ${70 + i * 8} ${70 + i * 6} Q ${w / 2} ${310 + sw + i * 14} ${w - 70 - i * 8} ${70 + i * 6}`} fill="none" stroke={['#ffcc33', '#2fa35a', '#4fc3f7', '#ffcc33'][i]} strokeWidth={8} />
      ))}
    </g>
  );
};

/* ---------------------------------------------------------------- cuadro en la pared */
export const Frame: React.FC<{x: number; y: number; w: number; h: number; kind?: number}> = ({x, y, w, h, kind = 0}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#fff7e6" stroke="#8a5a2b" strokeWidth={14} />
    {kind === 0 ? (
      <g>
        <circle cx={-w * 0.18} cy={-h * 0.05} r={h * 0.16} fill="#8a5636" />
        <circle cx={w * 0.18} cy={-h * 0.08} r={h * 0.16} fill="#c78a5c" />
        <rect x={-w * 0.34} y={h * 0.1} width={w * 0.32} height={h * 0.3} rx={10} fill="#3fb6e8" />
        <rect x={w * 0.02} y={h * 0.07} width={w * 0.32} height={h * 0.33} rx={10} fill="#ff4f9e" />
      </g>
    ) : (
      <g>
        <path d={`M ${-w * 0.35} ${h * 0.25} L ${-w * 0.1} ${-h * 0.15} L ${w * 0.05} ${h * 0.1} L ${w * 0.18} ${-h * 0.05} L ${w * 0.35} ${h * 0.25} Z`} fill="#2fa35a" />
        <circle cx={w * 0.2} cy={-h * 0.22} r={h * 0.1} fill="#ffcc33" />
      </g>
    )}
  </g>
);

/* ---------------------------------------------------------------- puerta abierta */
export const Door: React.FC<{x: number; y: number; open: number; tod: Tod}> = ({x, y, open, tod}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-170} y={-860} width={340} height={860} fill="#fff4d6" stroke={INK} strokeWidth={6} />
    <rect x={-150} y={-840} width={300} height={840} fill={SKY[tod][1]} />
    <rect x={-150} y={-260} width={300} height={260} fill="#9ccc65" />
    <Plant x={90} y={-20} s={0.6} f={0} kind={1} />
    <g transform={`translate(-150 0) scale(${1 - open * 0.75} 1)`}>
      <rect x={0} y={-840} width={300} height={840} fill="#b5652f" stroke={INK} strokeWidth={6} />
      <rect x={40} y={-790} width={220} height={320} rx={10} fill="#9a5222" stroke={INK} strokeWidth={4} />
      <rect x={40} y={-420} width={220} height={360} rx={10} fill="#9a5222" stroke={INK} strokeWidth={4} />
      <circle cx={262} cy={-430} r={14} fill="#ffcc33" stroke={INK} strokeWidth={4} />
    </g>
  </g>
);

/* ---------------------------------------------------------------- lámpara */
export const Lamp: React.FC<{x: number; y: number; on?: boolean}> = ({x, y, on}) => (
  <g transform={`translate(${x} ${y})`}>
    {on && <circle cx={0} cy={-300} r={260} fill="rgba(255,214,120,0.35)" />}
    <rect x={-8} y={-300} width={16} height={290} fill="#5d4037" />
    <ellipse cx={0} cy={-8} rx={70} ry={16} fill="#5d4037" stroke={INK} strokeWidth={4} />
    <path d="M -90 -280 L 90 -280 L 60 -400 L -60 -400 Z" fill={on ? '#ffe39a' : '#f4d58d'} stroke={INK} strokeWidth={5} />
  </g>
);

/* ---------------------------------------------------------------- líneas de aroma lila */
export const Aroma: React.FC<{f: number; x: number; y: number; w: number; h: number; n?: number; opacity?: number; seed?: number; toX?: number; toY?: number; pull?: number}> = ({f, x, y, w, h, n = 7, opacity = 0.45, seed = 1, toX, toY, pull = 0}) => {
  const items = [];
  for (let i = 0; i < n; i++) {
    const r1 = Math.abs(Math.sin(seed * 12.9898 + i * 78.233)) % 1;
    const r2 = Math.abs(Math.sin(seed * 4.1414 + i * 15.77)) % 1;
    const period = 110 + r2 * 60;
    const t = ((f + r1 * period) % period) / period;
    let px = x + r1 * w + Math.sin((f / FPS) * 1.3 + i) * 20;
    let py = y + h - t * h;
    if (pull > 0 && toX !== undefined && toY !== undefined) {
      px = px + (toX - px) * pull * t;
      py = py + (toY - py) * pull * t;
    }
    const a = Math.min(0.75, Math.sin(t * Math.PI) * opacity * 1.3);
    const len = 70 + r2 * 50;
    const ph = f * 0.12 + i;
    const d = `M 0 0 C ${12 * Math.sin(ph)} ${-len * 0.33}, ${-12 * Math.sin(ph)} ${-len * 0.66}, ${6 * Math.sin(ph + 1)} ${-len}`;
    items.push(
      <g key={i} transform={`translate(${px} ${py}) rotate(${pull > 0 && toX !== undefined ? (toX - px) * 0.04 : 0})`} opacity={a}>
        <path d={d} stroke="#a676ff" strokeWidth={11} fill="none" strokeLinecap="round" />
        <path d={d} stroke="#e6d9ff" strokeWidth={3} fill="none" strokeLinecap="round" transform="translate(-2 0)" />
      </g>,
    );
  }
  return <g>{items}</g>;
};

/* ---------------------------------------------------------------- utilería */
export const Mop: React.FC<{wipe?: number}> = ({wipe = 0}) => (
  <g transform={`rotate(${wipe})`}>
    <rect x={-8} y={-360} width={16} height={720} rx={8} fill="#e8384f" stroke={INK} strokeWidth={4} />
    <g transform="translate(0 360)">
      <rect x={-70} y={-16} width={140} height={22} rx={8} fill="#4fc3f7" stroke={INK} strokeWidth={4} />
      {[-60, -40, -20, 0, 20, 40, 60].map((x) => <path key={x} d={`M ${x} 0 q ${x * 0.2} 40 ${x * 0.35} 70`} stroke="#f4f0e6" strokeWidth={14} strokeLinecap="round" fill="none" />)}
    </g>
  </g>
);

export const Plate: React.FC = () => (
  <g>
    <ellipse cx={0} cy={0} rx={130} ry={44} fill="#ffffff" stroke={INK} strokeWidth={5} />
    <ellipse cx={0} cy={-4} rx={96} ry={28} fill="#eef3f7" />
    {/* arroz con coco (marroncito) */}
    <ellipse cx={-30} cy={-22} rx={62} ry={30} fill="#c9925a" stroke={INK} strokeWidth={4} />
    {Array.from({length: 14}).map((_, i) => <ellipse key={i} cx={-70 + (i * 37) % 80} cy={-34 + (i * 13) % 22} rx={5} ry={3} fill="#e3b47c" />)}
    {/* pescao frito */}
    <g transform="translate(46 -22) rotate(-8)">
      <ellipse rx={66} ry={26} fill="#d98b2b" stroke={INK} strokeWidth={4} />
      <path d="M 60 0 l 34 -26 l 0 52 z" fill="#d98b2b" stroke={INK} strokeWidth={4} />
      <circle cx={-40} cy={-6} r={6} fill="#fff" stroke={INK} strokeWidth={2} />
      <path d="M -10 -20 q 10 20 0 40 M 10 -20 q 10 20 0 40 M 30 -18 q 8 18 0 36" stroke="#a35f17" strokeWidth={4} fill="none" />
    </g>
    {/* patacón y tomate */}
    <ellipse cx={-80} cy={-6} rx={26} ry={12} fill="#f2c14e" stroke={INK} strokeWidth={3} />
    <ellipse cx={-10} cy={4} rx={20} ry={9} fill="#e53935" stroke={INK} strokeWidth={3} />
  </g>
);

export const Remote: React.FC = () => (
  <g transform="rotate(-20)">
    <rect x={-20} y={-90} width={40} height={120} rx={12} fill="#333" stroke={INK} strokeWidth={4} />
    <circle cx={0} cy={-70} r={8} fill="#e53935" />
    {[0, 1, 2].map((i) => <rect key={i} x={-12} y={-50 + i * 22} width={24} height={12} rx={4} fill="#777" />)}
  </g>
);

export const HandFan: React.FC<{f: number; speed?: number}> = ({f, speed = 0.7}) => {
  const a = Math.sin(f * speed) * 22;
  return (
    <g transform={`rotate(${a})`}>
      <g transform="translate(0 -10)">
        {Array.from({length: 9}).map((_, i) => {
          const ang = -64 + i * 16;
          return (
            <g key={i} transform={`rotate(${ang})`}>
              <path d="M 0 0 L -15 -150 L 15 -150 Z" fill={i % 2 ? '#ff4f9e' : '#ffd54a'} stroke={INK} strokeWidth={3} />
            </g>
          );
        })}
        <path d="M -138 -62 A 150 150 0 0 1 138 -62" fill="none" stroke={INK} strokeWidth={4} />
        <circle r={9} fill="#6a1b9a" />
      </g>
    </g>
  );
};

export const Purse: React.FC = () => (
  <g>
    <path d="M -40 0 Q 0 -90 40 0" fill="none" stroke="#6a1b9a" strokeWidth={9} />
    <rect x={-62} y={0} width={124} height={92} rx={22} fill="#ffcc33" stroke={INK} strokeWidth={5} />
    <path d="M -62 30 Q 0 66 62 30" fill="none" stroke={INK} strokeWidth={4} />
    <circle cx={0} cy={46} r={10} fill="#6a1b9a" stroke={INK} strokeWidth={3} />
  </g>
);

export const Pillow: React.FC = () => (
  <g>
    <path d="M -130 -60 Q 0 -90 130 -60 Q 150 0 130 60 Q 0 90 -130 60 Q -150 0 -130 -60 Z" fill="#ffffff" stroke={INK} strokeWidth={5} />
    <path d="M -100 -30 Q 0 -50 100 -30" fill="none" stroke="#b48cff" strokeWidth={6} />
    <path d="M -100 20 Q 0 0 100 20" fill="none" stroke="#b48cff" strokeWidth={6} />
  </g>
);
