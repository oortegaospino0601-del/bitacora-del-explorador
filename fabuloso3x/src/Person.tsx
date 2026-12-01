import React from 'react';
import {blink, breathe, mouthOpen} from './anim';

export const INK = '#2b1710';
const SW = 5;

export type Who = 'mayo' | 'yoli' | 'miguel';
export type Expr =
  | 'neutral' | 'happy' | 'bliss' | 'tired' | 'annoyed' | 'serio' | 'smug' | 'shock' | 'deadpan' | 'sleepy' | 'proud';

type Cfg = {
  skin: string; shade: string; headY: number; rx: number; ry: number; shY: number; shX: number;
  hipY: number; hemY: number; legX: number; arm: [number, number]; seed: number;
};
const CFG: Record<Who, Cfg> = {
  mayo: {skin: '#8a5636', shade: '#6c3f26', headY: -735, rx: 98, ry: 112, shY: -585, shX: 92, hipY: -330, hemY: -205, legX: 38, arm: [148, 132], seed: 3},
  yoli: {skin: '#c78a5c', shade: '#a46c43', headY: -700, rx: 104, ry: 108, shY: -556, shX: 118, hipY: -320, hemY: -190, legX: 54, arm: [136, 122], seed: 8},
  miguel: {skin: '#9a6340', shade: '#7a4a2d', headY: -805, rx: 92, ry: 108, shY: -652, shX: 96, hipY: -380, hemY: -250, legX: 40, arm: [162, 146], seed: 5},
};

export type Arm = [number, number];
export type Hand = 'open' | 'fist' | 'one' | 'hold' | 'wave';

export type PersonProps = {
  who: Who;
  f: number;
  x: number;
  y: number;
  scale?: number;
  expr?: Expr;
  look?: number; // -1 izquierda .. 1 derecha (pupilas)
  lookY?: number;
  sitting?: boolean;
  armL?: Arm; // ángulos (hombro, codo) en grados; 0 = abajo
  armR?: Arm;
  handL?: Hand;
  handR?: Hand;
  holdL?: React.ReactNode;
  holdR?: React.ReactNode;
  sx?: number;
  sy?: number;
  tilt?: number; // inclinación de cabeza
  lean?: number; // inclinación del cuerpo
  mouth?: number; // forzar apertura
  rulos?: boolean; // rulos de dormir (Yoli)
  towel?: boolean;
  chest?: number; // inflar pecho al respirar (0..1)
  flip?: boolean;
  mouthSpeaker?: string;
};

const Eye: React.FC<{x: number; y: number; r: number; look: number; lookY: number; lid: number; expr: Expr; side: number}> = ({x, y, r, look, lookY, lid, expr, side}) => {
  if (expr === 'bliss' || (expr === 'happy' && lid > 0.95) || expr === 'proud') {
    // ojos cerrados felices ^ ^
    return <path d={`M ${x - r} ${y + 4} Q ${x} ${y - r * 0.9} ${x + r} ${y + 4}`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />;
  }
  if (lid >= 0.95) {
    return <path d={`M ${x - r} ${y} Q ${x} ${y + r * 0.45} ${x + r} ${y}`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />;
  }
  const big = expr === 'shock' ? 1.25 : 1;
  const R = r * big;
  const pr = R * (expr === 'shock' ? 0.38 : 0.5);
  const clipId = `eye-${Math.round(x)}-${Math.round(y)}-${side}`;
  return (
    <g>
      <clipPath id={clipId}><ellipse cx={x} cy={y} rx={R} ry={R * 1.12} /></clipPath>
      <ellipse cx={x} cy={y} rx={R} ry={R * 1.12} fill="#fff" stroke={INK} strokeWidth={4} />
      <g clipPath={`url(#${clipId})`}>
        <circle cx={x + look * R * 0.42} cy={y + lookY * R * 0.4 + 2} r={pr} fill={INK} />
        <circle cx={x + look * R * 0.42 + pr * 0.35} cy={y + lookY * R * 0.4 - pr * 0.3} r={pr * 0.32} fill="#fff" />
        {lid > 0 && <rect x={x - R - 2} y={y - R * 1.2} width={R * 2 + 4} height={R * 2.3 * lid} fill={undefined} className="lid" style={{fill: 'var(--lid)'}} />}
      </g>
      {lid > 0.05 && <path d={`M ${x - R} ${y - R * 1.12 + R * 2.3 * lid} L ${x + R} ${y - R * 1.12 + R * 2.3 * lid}`} stroke={INK} strokeWidth={4} />}
    </g>
  );
};

const Brow: React.FC<{x: number; y: number; side: number; expr: Expr; hair: string}> = ({x, y, side, expr, hair}) => {
  // side: -1 izquierda, 1 derecha (en pantalla)
  let ang = 0, dy = 0;
  switch (expr) {
    case 'annoyed': ang = 14; dy = 6; break;
    case 'serio': ang = side < 0 ? 16 : -12; dy = side < 0 ? 8 : -14; break; // una ceja arriba
    case 'tired': ang = -14; dy = 4; break;
    case 'shock': ang = -6; dy = -22; break;
    case 'bliss': ang = -10; dy = -10; break;
    case 'happy': case 'proud': ang = -6; dy = -8; break;
    case 'smug': ang = side < 0 ? -4 : 8; dy = -4; break;
    case 'deadpan': ang = 0; dy = 4; break;
    case 'sleepy': ang = -8; dy = 2; break;
  }
  return (
    <g transform={`translate(${x} ${y + dy}) rotate(${ang * side})`}>
      <rect x={-24} y={-6} width={48} height={12} rx={6} fill={hair} />
    </g>
  );
};

const Mouth: React.FC<{y: number; o: number; expr: Expr; lips?: string; w?: number}> = ({y, o, expr, lips, w = 34}) => {
  if (o < 0.07) {
    let c = 10;
    if (expr === 'happy' || expr === 'bliss' || expr === 'proud') c = 20;
    if (expr === 'smug') return <path d={`M ${-w} ${y + 2} Q 0 ${y + 10} ${w} ${y - 10}`} stroke={lips ?? INK} strokeWidth={8} fill="none" strokeLinecap="round" />;
    if (expr === 'annoyed' || expr === 'tired') c = -6;
    if (expr === 'serio' || expr === 'deadpan') c = 0;
    if (expr === 'shock') return <ellipse cx={0} cy={y + 6} rx={16} ry={20} fill="#5a1414" stroke={INK} strokeWidth={4} />;
    if (expr === 'sleepy') c = 4;
    return <path d={`M ${-w} ${y} Q 0 ${y + c} ${w} ${y}`} stroke={lips ?? INK} strokeWidth={8} fill="none" strokeLinecap="round" />;
  }
  const h = 10 + o * 52;
  const ww = w + 6 + o * 8;
  const top = y - 6;
  const smile = expr === 'happy' || expr === 'bliss' || expr === 'proud' ? 10 : 0;
  const d = `M ${-ww} ${top} Q 0 ${top - 4 + smile * 0.3} ${ww} ${top} Q ${ww * 0.8} ${top + h + smile} 0 ${top + h + smile} Q ${-ww * 0.8} ${top + h + smile} ${-ww} ${top} Z`;
  return (
    <g>
      <clipPath id={`m${Math.round(y)}`}><path d={d} /></clipPath>
      <path d={d} fill="#5a1414" />
      <g clipPath={`url(#m${Math.round(y)})`}>
        {o > 0.25 && <rect x={-ww} y={top - 2} width={ww * 2} height={9} fill="#fff" />}
        <ellipse cx={0} cy={top + h + smile + 6} rx={ww * 0.6} ry={h * 0.42} fill="#e0566b" />
      </g>
      <path d={d} fill="none" stroke={lips ?? INK} strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
};

const HandShape: React.FC<{hand: Hand; skin: string; nails?: string; side: number}> = ({hand, skin, nails, side}) => {
  const r = 27;
  return (
    <g>
      {hand === 'one' && (
        <g>
          <rect x={-8} y={12} width={17} height={60} rx={8.5} fill={skin} stroke={INK} strokeWidth={4} />
          {nails && <ellipse cx={0.5} cy={64} rx={6} ry={7} fill={nails} />}
        </g>
      )}
      {hand === 'open' || hand === 'wave' ? (
        <g>
          {[-34, -12, 10, 32].map((a, i) => (
            <g key={i} transform={`rotate(${a + 180})`}>
              <rect x={-7.5} y={10} width={15} height={34} rx={7.5} fill={skin} stroke={INK} strokeWidth={4} />
              {nails && <ellipse cx={0} cy={38} rx={5.5} ry={6.5} fill={nails} />}
            </g>
          ))}
          <g transform={`rotate(${side * 70 + 180})`}>
            <rect x={-8} y={8} width={16} height={30} rx={8} fill={skin} stroke={INK} strokeWidth={4} />
          </g>
        </g>
      ) : null}
      <circle cx={0} cy={0} r={r} fill={skin} stroke={INK} strokeWidth={SW} />
      {(hand === 'fist' || hand === 'hold' || hand === 'one') && (
        <g>
          <path d={`M ${-r + 6} ${-6} Q 0 ${-2} ${r - 6} ${-6}`} stroke={INK} strokeWidth={3} fill="none" opacity={0.5} />
          {nails && hand !== 'one' && [-14, -2, 10].map((x) => <ellipse key={x} cx={x} cy={-12} rx={5} ry={4} fill={nails} />)}
        </g>
      )}
    </g>
  );
};

const ArmG: React.FC<{
  sx: number; sy: number; a: Arm; len: [number, number]; skin: string; sleeve: string; hand: Hand; hold?: React.ReactNode; nails?: string; side: number; thick?: number; sleeveLen?: number;
}> = ({sx, sy, a, len, skin, sleeve, hand, hold, nails, side, thick = 40, sleeveLen = 70}) => {
  const [u, l] = len;
  return (
    <g transform={`translate(${sx} ${sy}) rotate(${a[0]})`}>
      <rect x={-thick / 2} y={-10} width={thick} height={u + 22} rx={thick / 2} fill={skin} stroke={INK} strokeWidth={SW} />
      <g transform={`translate(0 ${u}) rotate(${a[1]})`}>
        <rect x={-thick / 2 + 2} y={-18} width={thick - 4} height={l + 22} rx={(thick - 4) / 2} fill={skin} stroke={INK} strokeWidth={SW} />
        <g transform={`translate(0 ${l + 14})`}>
          <g transform={`rotate(${-(a[0] + a[1])})`}>
            {hold && <g>{hold}</g>}
          </g>
          <HandShape hand={hand} skin={skin} nails={nails} side={side} />
        </g>
      </g>
      <rect x={-thick / 2 - 6} y={-24} width={thick + 12} height={sleeveLen} rx={18} fill={sleeve} stroke={INK} strokeWidth={SW} />
    </g>
  );
};

/* ----------------------------------------------------------------- patrones de tela */
export const Patterns: React.FC = () => (
  <defs>
    <pattern id="flores" width="90" height="90" patternUnits="userSpaceOnUse" patternTransform="rotate(12)">
      <rect width="90" height="90" fill="#3fb6e8" />
      {[[22, 24, '#ff6fa5'], [68, 66, '#ffd54a']].map(([x, y, c], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={0} cy={-9} rx={6.5} ry={9} fill={c as string} transform={`rotate(${a})`} />)}
          <circle r={5} fill="#fff6d6" />
        </g>
      ))}
      <path d="M 50 20 q 8 -6 14 2" stroke="#2e8b57" strokeWidth="4" fill="none" />
      <path d="M 12 70 q 8 -6 14 2" stroke="#2e8b57" strokeWidth="4" fill="none" />
    </pattern>
    <pattern id="topos" width="46" height="46" patternUnits="userSpaceOnUse">
      <rect width="46" height="46" fill="#ff4f9e" />
      <circle cx="12" cy="12" r="6" fill="#ffe3f0" />
      <circle cx="35" cy="35" r="6" fill="#ffe3f0" />
    </pattern>
    <pattern id="panoleta" width="40" height="40" patternUnits="userSpaceOnUse">
      <rect width="40" height="40" fill="#e8384f" />
      <circle cx="10" cy="10" r="5" fill="#ffd23f" />
      <circle cx="30" cy="30" r="5" fill="#ffd23f" />
    </pattern>
    <pattern id="mimbre" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="22" height="22" fill="#c98a43" />
      <rect width="22" height="6" fill="#a8692c" />
      <rect width="6" height="22" fill="#dca35f" />
    </pattern>
    <pattern id="rayas" width="30" height="30" patternUnits="userSpaceOnUse">
      <rect width="30" height="30" fill="#f7f3e8" />
      <rect width="30" height="10" fill="#4a90d9" />
    </pattern>
  </defs>
);

/* ----------------------------------------------------------------- personaje */
export const Person: React.FC<PersonProps> = (p) => {
  const c = CFG[p.who];
  const f = p.f;
  const expr: Expr = p.expr ?? 'neutral';
  const br = breathe(f, c.seed);
  const blk = blink(f, c.seed);
  const look = p.look ?? 0;
  const lookY = p.lookY ?? 0;
  const o = p.mouth ?? mouthOpen(p.mouthSpeaker ?? p.who, f);
  const dy = p.sitting ? 95 : 0;
  const chest = p.chest ?? 0;
  const S = p.scale ?? 1;

  let lid = blk;
  if (expr === 'tired' || expr === 'sleepy') lid = Math.max(lid, expr === 'sleepy' ? 0.62 : 0.45);
  if (expr === 'annoyed' || expr === 'deadpan') lid = Math.max(lid, 0.35);
  if (expr === 'serio') lid = Math.max(lid, 0.28);
  if (expr === 'smug') lid = Math.max(lid, 0.3);
  if (expr === 'shock') lid = 0;
  if (expr === 'happy' && o > 0.1) lid = Math.min(lid, 0.2);

  const hy = c.headY + dy;
  const bob = br * 3 + (o > 0.1 ? Math.sin(f * 0.9) * 1.5 : 0);

  const sleeve = p.who === 'mayo' ? 'url(#flores)' : p.who === 'yoli' ? 'url(#topos)' : '#13a89e';
  const nails = p.who === 'yoli' ? '#e0115f' : undefined;
  const armL: Arm = p.armL ?? [12, -6];
  const armR: Arm = p.armR ?? [-12, 6];

  const legs = () => {
    if (p.sitting) {
      const kneeY = -205; const sp = c.legX + 18;
      return (
        <g>
          {[-1, 1].map((s) => (
            <g key={s}>
              <rect x={s * sp - 21} y={kneeY - 10} width={42} height={-kneeY - 6} rx={20} fill={c.skin} stroke={INK} strokeWidth={SW} />
              <ellipse cx={s * (sp + 8)} cy={-12} rx={44} ry={16} fill={p.who === 'miguel' ? '#fff' : '#ffcc33'} stroke={INK} strokeWidth={SW} />
              <path d={`M ${s * sp - 18} -22 Q ${s * sp} -40 ${s * sp + 18} -22`} stroke={p.who === 'yoli' ? '#ff4f9e' : '#e8384f'} strokeWidth={9} fill="none" />
            </g>
          ))}
          {/* muslos en escorzo */}
          <ellipse cx={0} cy={kneeY - 30} rx={c.legX + 70} ry={52} fill={p.who === 'yoli' ? '#3b3f8f' : p.who === 'miguel' ? '#2f4fa0' : 'url(#flores)'} stroke={INK} strokeWidth={SW} />
        </g>
      );
    }
    return (
      <g>
        {[-1, 1].map((s) => (
          <g key={s}>
            <rect x={s * c.legX - 21} y={c.hipY + 40} width={42} height={-c.hipY - 52} rx={20} fill={c.skin} stroke={INK} strokeWidth={SW} />
            <ellipse cx={s * (c.legX + 10)} cy={-10} rx={46} ry={15} fill={p.who === 'miguel' ? '#fff' : '#ffcc33'} stroke={INK} strokeWidth={SW} />
            <path d={`M ${s * c.legX - 18} -18 Q ${s * c.legX} -38 ${s * c.legX + 18} -18`} stroke={p.who === 'yoli' ? '#ff4f9e' : '#e8384f'} strokeWidth={9} fill="none" />
          </g>
        ))}
      </g>
    );
  };

  const torso = () => {
    const y0 = c.shY + dy;
    const hem = (p.sitting ? -210 : c.hemY);
    const cw = chest * 14;
    if (p.who === 'mayo') {
      const d = `M ${-c.shX + 10} ${y0} Q 0 ${y0 - 22} ${c.shX - 10} ${y0} Q ${c.shX + 12 + cw} ${y0 + 160} ${c.shX + 30} ${hem} Q 0 ${hem + 18} ${-c.shX - 30} ${hem} Q ${-c.shX - 12 - cw} ${y0 + 160} ${-c.shX + 10} ${y0} Z`;
      return (
        <g>
          <path d={d} fill="url(#flores)" stroke={INK} strokeWidth={SW} />
          {/* cuello en V y cinturón de la bata */}
          <path d={`M -34 ${y0 - 8} L 0 ${y0 + 52} L 34 ${y0 - 8}`} fill={c.skin} stroke={INK} strokeWidth={4} />
          <path d={`M ${-c.shX - 4} ${y0 + 175} Q 0 ${y0 + 190} ${c.shX + 4} ${y0 + 175}`} stroke="#ff6fa5" strokeWidth={14} fill="none" />
          <path d={`M 20 ${y0 + 184} q 10 40 -6 70 M 20 ${y0 + 184} q 26 30 26 64`} stroke="#ff6fa5" strokeWidth={10} fill="none" strokeLinecap="round" />
          <rect x={30} y={y0 + 214} width={56} height={46} rx={8} fill="#36a3d3" stroke={INK} strokeWidth={4} opacity={0.9} />
        </g>
      );
    }
    if (p.who === 'yoli') {
      const w = c.shX + 26 + cw;
      const d = `M ${-c.shX + 14} ${y0} Q 0 ${y0 - 24} ${c.shX - 14} ${y0} Q ${w + 30} ${y0 + 90} ${w + 14} ${y0 + 230} Q 0 ${y0 + 262} ${-w - 14} ${y0 + 230} Q ${-w - 30} ${y0 + 90} ${-c.shX + 14} ${y0} Z`;
      const sk = `M ${-w + 4} ${y0 + 215} Q 0 ${y0 + 245} ${w - 4} ${y0 + 215} L ${w + 14} ${hem} Q 0 ${hem + 16} ${-w - 14} ${hem} Z`;
      return (
        <g>
          <path d={sk} fill="#3b3f8f" stroke={INK} strokeWidth={SW} />
          <path d={d} fill="url(#topos)" stroke={INK} strokeWidth={SW} />
          <path d={`M -40 ${y0 - 10} Q 0 ${y0 + 40} 40 ${y0 - 10}`} fill={c.skin} stroke={INK} strokeWidth={4} />
          {/* collar de perlas */}
          {[-36, -24, -12, 0, 12, 24, 36].map((x, i) => <circle key={i} cx={x} cy={y0 + 8 + 16 * Math.cos((x / 40) * 1.3)} r={6} fill="#fff8e8" stroke="#c9b48a" strokeWidth={2} />)}
          {p.towel && (
            <path d={`M ${c.shX - 70} ${y0 - 16} q 40 -20 90 10 l 10 190 q -30 12 -54 0 z`} fill="url(#rayas)" stroke={INK} strokeWidth={SW} />
          )}
        </g>
      );
    }
    // miguel
    const d = `M ${-c.shX + 6} ${y0} Q 0 ${y0 - 18} ${c.shX - 6} ${y0} L ${c.shX + 4} ${y0 + 260} Q 0 ${y0 + 272} ${-c.shX - 4} ${y0 + 260} Z`;
    return (
      <g>
        {!p.sitting && <path d={`M ${-c.shX - 2} ${y0 + 250} L ${c.shX + 2} ${y0 + 250} L ${c.shX + 8} ${hem} L 6 ${hem} L 0 ${y0 + 300} L -6 ${hem} L ${-c.shX - 8} ${hem} Z`} fill="#2f4fa0" stroke={INK} strokeWidth={SW} />}
        <path d={d} fill="#13a89e" stroke={INK} strokeWidth={SW} />
        <path d={`M -30 ${y0 - 10} Q 0 ${y0 + 24} 30 ${y0 - 10}`} fill={c.skin} stroke={INK} strokeWidth={4} />
        <text x={0} y={y0 + 150} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={54} fill="#fff7d6">CTG</text>
      </g>
    );
  };

  const hairBack = () => {
    if (p.who === 'mayo') return null;
    if (p.who === 'yoli') {
      return (
        <g>
          {[[-110, -40], [-120, 20], [-96, -96], [-50, -128], [10, -138], [64, -124], [104, -84], [122, -20], [112, 34]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={hy + y} r={48} fill="#5b1a2e" stroke={INK} strokeWidth={SW} />
          ))}
        </g>
      );
    }
    return null;
  };

  const hairFront = () => {
    if (p.who === 'mayo') {
      // pañoleta sobre los rulos
      return (
        <g>
          {[-96, -60, 60, 96].map((x, i) => <circle key={i} cx={x} cy={hy - 40 + Math.abs(x) * 0.25} r={26} fill="#1c0f0b" stroke={INK} strokeWidth={4} />)}
          <path d={`M ${-c.rx - 12} ${hy - 30} Q ${-c.rx} ${hy - c.ry - 50} 0 ${hy - c.ry - 46} Q ${c.rx} ${hy - c.ry - 50} ${c.rx + 12} ${hy - 30} Q 0 ${hy - 80} ${-c.rx - 12} ${hy - 30} Z`} fill="url(#panoleta)" stroke={INK} strokeWidth={SW} />
          <g transform={`translate(${c.rx - 6} ${hy - 96}) rotate(${Math.sin(f * 0.15) * 4})`}>
            <path d="M 0 0 q 50 -40 70 -6 q -30 6 -70 6 z" fill="#e8384f" stroke={INK} strokeWidth={4} />
            <path d="M 0 0 q 54 10 58 46 q -34 -16 -58 -46 z" fill="#e8384f" stroke={INK} strokeWidth={4} />
            <circle r={14} fill="#e8384f" stroke={INK} strokeWidth={4} />
          </g>
          {/* aretes */}
          <circle cx={-c.rx + 4} cy={hy + 30} r={11} fill="none" stroke="#ffcc33" strokeWidth={5} />
          <circle cx={c.rx - 4} cy={hy + 30} r={11} fill="none" stroke="#ffcc33" strokeWidth={5} />
        </g>
      );
    }
    if (p.who === 'yoli') {
      return (
        <g>
          {!p.rulos && [[-80, -100], [-30, -122], [24, -124], [76, -104]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={hy + y} r={36} fill="#5b1a2e" stroke={INK} strokeWidth={4} />
          ))}
          {p.rulos && (
            <g>
              <path d={`M ${-c.rx - 20} ${hy - 20} Q 0 ${hy - c.ry - 90} ${c.rx + 20} ${hy - 20} Q 0 ${hy - 90} ${-c.rx - 20} ${hy - 20} Z`} fill="#5b1a2e" stroke={INK} strokeWidth={SW} />
              {[[-96, -60, '#ff6fa5'], [-54, -112, '#4fc3f7'], [0, -128, '#ffcc33'], [54, -112, '#7ed957'], [96, -60, '#ff6fa5'], [-22, -80, '#4fc3f7'], [28, -82, '#ff6fa5']].map(([x, y, col], i) => (
                <g key={i} transform={`translate(${x} ${hy + (y as number)}) rotate(${(x as number) * 0.4})`}>
                  <rect x={-30} y={-17} width={60} height={34} rx={14} fill={col as string} stroke={INK} strokeWidth={4} />
                  <path d="M -16 -17 v 34 M 0 -17 v 34 M 16 -17 v 34" stroke={INK} strokeWidth={2} opacity={0.4} />
                </g>
              ))}
            </g>
          )}
          <circle cx={-c.rx + 2} cy={hy + 34} r={18} fill="none" stroke="#ffcc33" strokeWidth={6} />
          <circle cx={c.rx - 2} cy={hy + 34} r={18} fill="none" stroke="#ffcc33" strokeWidth={6} />
        </g>
      );
    }
    // miguel: cachucha
    return (
      <g>
        <path d={`M ${-c.rx - 4} ${hy - 30} Q ${-c.rx + 4} ${hy - c.ry - 40} 0 ${hy - c.ry - 34} Q ${c.rx - 4} ${hy - c.ry - 40} ${c.rx + 4} ${hy - 30} Z`} fill="#e53935" stroke={INK} strokeWidth={SW} />
        <path d={`M ${-c.rx + 6} ${hy - 34} Q ${-20} ${hy - 62} ${c.rx + 70} ${hy - 40} Q ${c.rx + 60} ${hy - 22} ${-c.rx + 6} ${hy - 26} Z`} fill="#b71c1c" stroke={INK} strokeWidth={SW} />
        <circle cx={0} cy={hy - c.ry - 30} r={9} fill="#b71c1c" stroke={INK} strokeWidth={3} />
        <rect x={-c.rx - 4} y={hy - 30} width={20} height={56} rx={8} fill="#1a0f0a" />
        <rect x={c.rx - 16} y={hy - 30} width={20} height={56} rx={8} fill="#1a0f0a" />
      </g>
    );
  };

  const face = () => {
    const ey = hy - 12;
    const ex = p.who === 'yoli' ? 40 : 38;
    const er = p.who === 'yoli' ? 21 : 22;
    const hair = p.who === 'yoli' ? '#3a1020' : '#1a0f0a';
    return (
      <g style={{['--lid' as any]: c.skin}}>
        {/* orejas */}
        <ellipse cx={-c.rx + 2} cy={hy + 4} rx={18} ry={26} fill={c.skin} stroke={INK} strokeWidth={SW} />
        <ellipse cx={c.rx - 2} cy={hy + 4} rx={18} ry={26} fill={c.skin} stroke={INK} strokeWidth={SW} />
        <ellipse cx={0} cy={hy} rx={c.rx} ry={c.ry} fill={c.skin} stroke={INK} strokeWidth={SW} />
        {p.who === 'yoli' && <ellipse cx={0} cy={hy + 70} rx={60} ry={30} fill={c.shade} opacity={0.35} />}
        <ellipse cx={-62} cy={hy + 30} rx={20} ry={11} fill="#e0566b" opacity={0.35} />
        <ellipse cx={62} cy={hy + 30} rx={20} ry={11} fill="#e0566b" opacity={0.35} />
        <Eye x={-ex} y={ey} r={er} look={look} lookY={lookY} lid={lid} expr={expr} side={-1} />
        <Eye x={ex} y={ey} r={er} look={look} lookY={lookY} lid={lid} expr={expr} side={1} />
        <Brow x={-ex} y={ey - 44} side={-1} expr={expr} hair={hair} />
        <Brow x={ex} y={ey - 44} side={1} expr={expr} hair={hair} />
        {p.who === 'yoli' && (
          <g fill="none" stroke="#6a1b9a" strokeWidth={8}>
            <rect x={-ex - 38} y={ey - 34} width={76} height={68} rx={22} fill="rgba(200,230,255,0.18)" />
            <rect x={ex - 38} y={ey - 34} width={76} height={68} rx={22} fill="rgba(200,230,255,0.18)" />
            <path d={`M ${-ex + 38} ${ey - 6} Q 0 ${ey - 20} ${ex - 38} ${ey - 6}`} />
            <path d={`M ${-ex - 38} ${ey - 10} L ${-c.rx + 6} ${ey - 18} M ${ex + 38} ${ey - 10} L ${c.rx - 6} ${ey - 18}`} />
          </g>
        )}
        {/* nariz */}
        <path d={`M -8 ${hy + 18} Q -16 ${hy + 42} 0 ${hy + 44} Q 16 ${hy + 42} 8 ${hy + 18}`} fill={c.shade} stroke={INK} strokeWidth={3.5} />
        {p.who === 'miguel' && <path d={`M -26 ${hy + 92} q 26 10 52 0`} stroke={INK} strokeWidth={3} opacity={0.35} fill="none" />}
        <g transform={`translate(0 ${hy + 66})`}>
          <Mouth y={0} o={o} expr={expr} lips={p.who === 'yoli' ? '#b0103f' : undefined} />
        </g>
        {expr === 'tired' && (
          <g opacity={0.5}>
            <path d={`M ${-ex - 18} ${ey + 30} q 18 10 36 0 M ${ex - 18} ${ey + 30} q 18 10 36 0`} stroke="#4a2a5a" strokeWidth={4} fill="none" />
          </g>
        )}
      </g>
    );
  };

  const yBody = bob * 0.5;
  const shoulderY = c.shY + dy + 26;
  const sx = p.sx ?? 1;
  const sy = (p.sy ?? 1) * (1 + br * 0.006 + chest * 0.025);
  return (
    <g transform={`translate(${p.x} ${p.y}) scale(${S * (p.flip ? -1 : 1)} ${S})`}>
      {/* sombra */}
      <ellipse cx={0} cy={4} rx={150 * (p.who === 'yoli' ? 1.2 : 1)} ry={22} fill="rgba(40,20,10,0.25)" />
      <g transform={`rotate(${p.lean ?? 0} 0 0) scale(${sx} ${sy})`}>
        {legs()}
        <g transform={`translate(0 ${yBody})`}>
          <ArmG sx={-c.shX + 8} sy={shoulderY} a={armL} len={c.arm} skin={c.skin} sleeve={sleeve} hand={p.handL ?? 'fist'} hold={p.holdL} nails={nails} side={-1} thick={p.who === 'yoli' ? 48 : 40} sleeveLen={p.who === 'miguel' ? 86 : 74} />
          {torso()}
          <ArmG sx={c.shX - 8} sy={shoulderY} a={armR} len={c.arm} skin={c.skin} sleeve={sleeve} hand={p.handR ?? 'fist'} hold={p.holdR} nails={nails} side={1} thick={p.who === 'yoli' ? 48 : 40} sleeveLen={p.who === 'miguel' ? 86 : 74} />
          {/* cuello */}
          <rect x={-26} y={hy + c.ry - 30} width={52} height={c.shY + dy - (hy + c.ry - 30) + 10} fill={c.skin} stroke={INK} strokeWidth={SW} />
          <g transform={`translate(0 ${bob * 0.6}) rotate(${p.tilt ?? 0} 0 ${hy + c.ry})`}>
            {hairBack()}
            {face()}
            {hairFront()}
          </g>
        </g>
      </g>
    </g>
  );
};
