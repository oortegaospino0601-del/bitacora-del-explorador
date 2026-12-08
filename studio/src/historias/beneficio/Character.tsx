import React from 'react';
import {random} from 'remotion';
import {mix, sway} from './lib';

/**
 * Personajes inventados y genéricos. Siempre el mismo diseño:
 *  - EL: piel canela, pelo negro ondulado, chamarra verde pino, playera crema, jeans índigo.
 *  - ELLA: piel morena clara, pelo castaño oscuro largo, cárdigan mostaza, vestido terracota, aretes dorados.
 * Origen (0,0) en el suelo entre los pies. Altura ~ 600 px a escala 1.
 */

export type Who = 'el' | 'ella';
export type Pose = {
  armL?: [number, number]; // [hombro (hacia afuera +), codo (hacia adentro +)] brazo a la izquierda de la pantalla
  armR?: [number, number];
  legL?: [number, number];
  legR?: [number, number];
  walk?: number; // fase de caminata (segundos * velocidad); undefined = de pie
  sit?: number; // 0..1
  sitSide?: boolean; // sentado de perfil (muslos hacia adelante)
  lean?: number; // grados, inclinación del torso
  headTilt?: number;
  lookX?: number; // -1..1
  lookY?: number;
  smile?: number; // -1..1
  open?: number; // boca abierta 0..1
  worry?: number; // 0..1 cejas preocupadas
  eyesClosed?: number; // 0..1 forzado
  breathe?: number; // amplitud
  hold?: 'phone' | 'letter' | null;
  holdHand?: 'L' | 'R';
  screenGlow?: number;
};

const PAL = {
  el: {
    skin: '#B97A57',
    skinD: '#94593D',
    hair: '#1C1311',
    hairL: '#3A2620',
    top: '#2E5E50',
    topD: '#1F4238',
    shirt: '#EBDDC3',
    pants: '#2A3352',
    pantsD: '#1D2440',
    shoe: '#5A3524',
    lip: '#7E4433',
  },
  ella: {
    skin: '#C98E6A',
    skinD: '#A56D4F',
    hair: '#2A1714',
    hairL: '#4A2A22',
    top: '#D6A040',
    topD: '#AE7C26',
    shirt: '#B44E2D',
    pants: '#B44E2D',
    pantsD: '#8E3A20',
    shoe: '#6B3A25',
    lip: '#9A4A3C',
  },
};

type P = [number, number];
const rot = (v: P, deg: number): P => {
  const a = (deg * Math.PI) / 180;
  return [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];
};
const add = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]];

/** tapered limb between two points */
const seg = (p0: P, p1: P, w0: number, w1: number) => {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L;
  const ny = dx / L;
  const a = [p0[0] + nx * w0, p0[1] + ny * w0];
  const b = [p1[0] + nx * w1, p1[1] + ny * w1];
  const c = [p1[0] - nx * w1, p1[1] - ny * w1];
  const d = [p0[0] - nx * w0, p0[1] - ny * w0];
  return `M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} A ${w1} ${w1} 0 0 1 ${c[0]} ${c[1]} L ${d[0]} ${d[1]} A ${w0} ${w0} 0 0 1 ${a[0]} ${a[1]} Z`;
};

/** posición de la mano derecha (pantalla) para una pose de pie sin inclinación */
export const rightHand = (who: Who, x: number, y: number, s: number, armR: [number, number]) => {
  const isHer = who === 'ella';
  const shoulderW = isHer ? 56 : 68;
  const sh: P = [shoulderW - 8, -470 + 8];
  const upper = isHer ? 112 : 120;
  const fore = isHer ? 102 : 110;
  const el = add(sh, rot([0, upper], -armR[0]));
  const hd = add(el, rot([0, fore], -armR[0] + armR[1]));
  return [x + hd[0] * s, y + hd[1] * s];
};

export const blinkAmt = (t: number, seed: number) => {
  // parpadeo natural cada 2.6-4.4 s
  const period = 2.6 + random(`blink${seed}`) * 1.8;
  const ph = (t + random(`blo${seed}`) * period) % period;
  if (ph < 0.06) return ph / 0.06;
  if (ph < 0.14) return 1 - (ph - 0.06) / 0.08;
  return 0;
};

export const Character: React.FC<{
  who: Who;
  t: number;
  x: number;
  y: number;
  s?: number;
  facing?: 1 | -1;
  pose?: Pose;
  id: string;
  wind?: number;
  rim?: string; // color de luz de borde
  shade?: number; // 0..1 oscurecer (para luz de noche)
  shadeColor?: string;
  opacity?: number;
}> = ({who, t, x, y, s = 1, facing = 1, pose = {}, id, wind = 1, rim, shade = 0, opacity = 1}) => {
  const c = PAL[who];
  const isHer = who === 'ella';
  const sit = pose.sit ?? 0;
  const breathe = (pose.breathe ?? 1) * Math.sin((t / 3.6) * Math.PI * 2);
  const walking = pose.walk !== undefined;
  const wp = (pose.walk ?? 0) * Math.PI * 2;
  const bob = walking ? -Math.abs(Math.sin(wp)) * 7 + 3 : 0;

  // --- esqueleto ---
  const legLen1 = pose.sitSide ? 132 : mix(150, 46, sit);
  const legLen2 = 132;
  const hipY = mix(-290, -176, sit) + bob;
  const shoulderW = isHer ? 56 : 68;
  const lean = pose.lean ?? 0;
  const shoulderY = hipY - 180 - breathe * 2.2;
  const sh: P = add([0, hipY], rot([0, shoulderY - hipY], lean));
  const shL: P = add(sh, rot([-shoulderW + 8, 8], lean));
  const shR: P = add(sh, rot([shoulderW - 8, 8], lean));

  // piernas
  let legL = pose.legL ?? [4, 0];
  let legR = pose.legR ?? [4, 0];
  if (pose.sitSide) {
    legL = [-84, -84];
    legR = [84, -84];
  }
  if (walking) {
    const sw = Math.sin(wp) * 24;
    legL = [-sw, -(Math.max(0, -Math.cos(wp)) * 34 + 4)];
    legR = [-(-sw), -(Math.max(0, Math.cos(wp)) * 34 + 4)];
  }
  const hipL: P = [walking || pose.sitSide ? -8 : -24, hipY];
  const hipR: P = [walking || pose.sitSide ? 8 : 24, hipY];
  const kneeL = add(hipL, rot([0, legLen1], legL[0]));
  const kneeR = add(hipR, rot([0, legLen1], -legR[0]));
  const ankL = sit > 0.5 ? ([kneeL[0] - 4, 0] as P) : add(kneeL, rot([0, legLen2], legL[0] - legL[1]));
  const ankR = sit > 0.5 ? ([kneeR[0] + 4, 0] as P) : add(kneeR, rot([0, legLen2], -legR[0] - legR[1]));

  const ground = sit > 0.5 ? 0 : -Math.max(ankL[1], ankR[1]);
  // brazos
  let armL = pose.armL ?? [8, 6];
  let armR = pose.armR ?? [8, 6];
  if (walking) {
    const sw = Math.sin(wp) * 18;
    armL = [6 + sw, 14 + Math.max(0, sw) * 0.6];
    armR = [6 - sw, 14 + Math.max(0, -sw) * 0.6];
  }
  const upper = isHer ? 112 : 120;
  const fore = isHer ? 102 : 110;
  const elL = add(shL, rot([0, upper], armL[0] + lean));
  const elR = add(shR, rot([0, upper], -armR[0] + lean));
  const hdL = add(elL, rot([0, fore], armL[0] - armL[1] + lean));
  const hdR = add(elR, rot([0, fore], -armR[0] + armR[1] + lean));

  // cabeza
  const neck: P = add(sh, rot([0, -14], lean));
  const tilt = (pose.headTilt ?? 0) + lean * 0.6 + (walking ? Math.sin(wp * 2) * 1.2 : 0);
  const hc: P = add(neck, rot([0, -78], tilt * 0.5));
  const lookX = pose.lookX ?? 0;
  const lookY = pose.lookY ?? 0;
  const fx = lookX * 13;
  const fy = lookY * 7;
  const blink = Math.max(pose.eyesClosed ?? 0, blinkAmt(t, isHer ? 7 : 3));
  const smile = pose.smile ?? 0.15;
  const open = pose.open ?? 0;
  const worry = pose.worry ?? 0;
  const w = wind * sway(t * 1.1, isHer ? 2 : 5);

  const g = (n: string) => `${id}-${n}`;

  const limbsColor = (part: 'arm' | 'leg') => (part === 'arm' ? c.top : c.pants);

  const leg = (hip: P, knee: P, ank: P, side: 'L' | 'R') => {
    const fwd = facing === 1 ? 6 : -6;
    return (
      <g key={side}>
        {isHer ? (
          <>
            <path d={seg(hip, knee, 13, 11)} fill={c.skin} />
            <circle cx={knee[0]} cy={knee[1]} r={11} fill={c.skin} />
            <path d={seg(knee, ank, 11, 8)} fill={c.skin} />
            <path d={seg(knee, ank, 11, 8)} fill={`url(#${g('legsh')})`} />
          </>
        ) : (
          <>
            <path d={seg(hip, knee, 21, 17)} fill={c.pants} />
            <path d={seg(knee, ank, 17, 14)} fill={c.pants} />
            <circle cx={knee[0]} cy={knee[1]} r={17} fill={c.pants} />
            <path d={seg(knee, ank, 17, 14)} fill={`url(#${g('legsh')})`} />
          </>
        )}
        <ellipse cx={ank[0] + fwd} cy={ank[1] - 4} rx={isHer ? 18 : 24} ry={isHer ? 8 : 11} fill={c.shoe} />
        <ellipse cx={ank[0] + fwd - 3} cy={ank[1] - 8} rx={isHer ? 9 : 12} ry={3} fill="#ffffff" opacity={0.12} />
      </g>
    );
  };

  const arm = (shp: P, el: P, hd: P, side: 'L' | 'R') => (
    <g key={side}>
      <path d={seg(shp, el, isHer ? 15 : 19, isHer ? 13 : 16)} fill={limbsColor('arm')} />
      <path d={seg(el, hd, isHer ? 13 : 16, isHer ? 11 : 13)} fill={limbsColor('arm')} />
      <circle cx={el[0]} cy={el[1]} r={isHer ? 13 : 16} fill={limbsColor('arm')} />
      <path d={seg(el, hd, isHer ? 13 : 16, isHer ? 11 : 13)} fill={`url(#${g('armsh')})`} />
      <ellipse cx={hd[0]} cy={hd[1] + 6} rx={isHer ? 11 : 13} ry={isHer ? 13 : 15} fill={c.skin} />
      <ellipse cx={hd[0] + 3} cy={hd[1] + 9} rx={isHer ? 7 : 8} ry={isHer ? 8 : 9} fill={c.skinD} opacity={0.35} />
    </g>
  );

  // torso
  const hy = hipY;
  const sy = shoulderY;
  const torsoEl = isHer ? (
    <g transform={`rotate(${lean} 0 ${hipY})`}>
      {/* falda */}
      <path
        d={`M -40 ${hy - 40} C -60 ${hy + 20}, ${-80 + w * 6} ${hy + 90}, ${-86 + w * 10} ${hy + 140}
           Q 0 ${hy + 156 + w * 3}, ${86 + w * 10} ${hy + 140}
           C ${80 + w * 6} ${hy + 90}, 60 ${hy + 20}, 40 ${hy - 40} Z`}
        fill={c.shirt}
      />
      <path
        d={`M -40 ${hy - 40} C -60 ${hy + 20}, ${-80 + w * 6} ${hy + 90}, ${-86 + w * 10} ${hy + 140}
           Q 0 ${hy + 156 + w * 3}, ${86 + w * 10} ${hy + 140}
           C ${80 + w * 6} ${hy + 90}, 60 ${hy + 20}, 40 ${hy - 40} Z`}
        fill={`url(#${g('bodysh')})`}
      />
      {/* pliegues */}
      <path d={`M -12 ${hy} Q ${-20 + w * 4} ${hy + 70}, ${-26 + w * 8} ${hy + 140}`} stroke={c.pantsD} strokeWidth={3} fill="none" opacity={0.5} />
      <path d={`M 22 ${hy} Q ${30 + w * 4} ${hy + 70}, ${40 + w * 8} ${hy + 138}`} stroke={c.pantsD} strokeWidth={3} fill="none" opacity={0.5} />
      {/* vestido torso */}
      <path d={`M -44 ${sy + 6} C -50 ${sy + 60}, -40 ${hy - 50}, -38 ${hy - 30} L 38 ${hy - 30} C 40 ${hy - 50}, 50 ${sy + 60}, 44 ${sy + 6} Z`} fill={c.shirt} />
      {/* cardigan */}
      <path
        d={`M ${-shoulderW} ${sy + 12} C -66 ${sy + 60}, -56 ${hy - 40}, -52 ${hy + 6} L -16 ${hy + 6} L -12 ${sy + 70} L -24 ${sy}
           C -40 ${sy - 2}, -52 ${sy + 2}, ${-shoulderW} ${sy + 12} Z`}
        fill={c.top}
      />
      <path
        d={`M ${shoulderW} ${sy + 12} C 66 ${sy + 60}, 56 ${hy - 40}, 52 ${hy + 6} L 16 ${hy + 6} L 12 ${sy + 70} L 24 ${sy}
           C 40 ${sy - 2}, 52 ${sy + 2}, ${shoulderW} ${sy + 12} Z`}
        fill={c.top}
      />
      <path
        d={`M ${shoulderW} ${sy + 12} C 66 ${sy + 60}, 56 ${hy - 40}, 52 ${hy + 6} L 16 ${hy + 6} L 12 ${sy + 70} L 24 ${sy}
           C 40 ${sy - 2}, 52 ${sy + 2}, ${shoulderW} ${sy + 12} Z`}
        fill={c.topD}
        opacity={0.45}
      />
      {/* botones */}
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={-18} cy={sy + 92 + i * 34} r={3.2} fill="#F6E3B4" opacity={0.85} />
      ))}
    </g>
  ) : (
    <g transform={`rotate(${lean} 0 ${hipY})`}>
      <path
        d={`M ${-shoulderW} ${sy + 12} C ${-shoulderW - 8} ${sy + 50}, -64 ${hy - 60}, -58 ${hy + 20} L 58 ${hy + 20}
           C 64 ${hy - 60}, ${shoulderW + 8} ${sy + 50}, ${shoulderW} ${sy + 12} C 44 ${sy - 8}, -44 ${sy - 8}, ${-shoulderW} ${sy + 12} Z`}
        fill={c.top}
      />
      <path d={`M -24 ${sy - 2} L 24 ${sy - 2} L 28 ${hy + 18} L -28 ${hy + 18} Z`} fill={c.shirt} />
      <path d={`M -24 ${sy - 2} L 24 ${sy - 2} L 28 ${hy + 18} L -28 ${hy + 18} Z`} fill={`url(#${g('shirtsh')})`} />
      {/* solapas */}
      <path d={`M -26 ${sy - 2} L -8 ${sy + 76} L -22 ${hy + 20} L -36 ${hy + 20} Z`} fill={c.top} />
      <path d={`M 26 ${sy - 2} L 8 ${sy + 76} L 22 ${hy + 20} L 36 ${hy + 20} Z`} fill={c.topD} />
      <path
        d={`M ${-shoulderW} ${sy + 12} C ${-shoulderW - 8} ${sy + 50}, -64 ${hy - 60}, -58 ${hy + 20} L 58 ${hy + 20}
           C 64 ${hy - 60}, ${shoulderW + 8} ${sy + 50}, ${shoulderW} ${sy + 12} C 44 ${sy - 8}, -44 ${sy - 8}, ${-shoulderW} ${sy + 12} Z`}
        fill={`url(#${g('bodysh')})`}
      />
      {/* bolsillos y costuras */}
      <path d={`M -50 ${hy - 26} L -30 ${hy - 26}`} stroke={c.topD} strokeWidth={3} strokeLinecap="round" />
      <path d={`M 50 ${hy - 26} L 30 ${hy - 26}`} stroke={c.topD} strokeWidth={3} strokeLinecap="round" />
      <path d={`M -58 ${hy + 12} L 58 ${hy + 12}`} stroke={c.topD} strokeWidth={4} opacity={0.6} />
    </g>
  );

  // cabeza
  const hx = hc[0];
  const hY = hc[1];
  const eyeY = hY + 6 + fy;
  const eye = (ex: number) =>
    blink > 0.55 ? (
      <path d={`M ${ex - 7} ${eyeY} Q ${ex} ${eyeY + 4} ${ex + 7} ${eyeY}`} stroke={c.hair} strokeWidth={3} fill="none" strokeLinecap="round" />
    ) : (
      <g>
        <ellipse cx={ex} cy={eyeY} rx={isHer ? 6.4 : 6} ry={(isHer ? 8 : 7.5) * (1 - blink * 0.8)} fill="#1A0F0C" />
        <circle cx={ex + 2 + lookX * 1.5} cy={eyeY - 2.5} r={2} fill="#fff" opacity={0.9} />
        {isHer && <path d={`M ${ex - 9} ${eyeY - 5} Q ${ex} ${eyeY - 11} ${ex + 9} ${eyeY - 6}`} stroke="#1A0F0C" strokeWidth={2.4} fill="none" />}
      </g>
    );
  const browY = hY - 14 + fy * 0.6;
  const brow = (bx: number, side: number) => (
    <path
      d={`M ${bx - 10} ${browY + (side > 0 ? -worry * 6 : worry * 3)} Q ${bx} ${browY - 5 - worry * 1} ${bx + 10} ${browY + (side > 0 ? worry * 3 : -worry * 6)}`}
      stroke={c.hair}
      strokeWidth={isHer ? 3.2 : 4.4}
      fill="none"
      strokeLinecap="round"
    />
  );
  const my = hY + 36 + fy;
  const mx = hx + fx * 1.05;
  const mouth =
    open > 0.05 ? (
      <path
        d={`M ${mx - 12} ${my} Q ${mx} ${my + smile * 8 - 2} ${mx + 12} ${my} Q ${mx} ${my + 6 + open * 12 + smile * 4} ${mx - 12} ${my} Z`}
        fill="#5A2420"
      />
    ) : (
      <path d={`M ${mx - 11} ${my} Q ${mx} ${my + smile * 10} ${mx + 11} ${my}`} stroke={c.lip} strokeWidth={3.4} fill="none" strokeLinecap="round" />
    );

  const hairBack = isHer ? (
    <path
      d={`M ${hx - 58} ${hY - 20} C ${hx - 76} ${hY + 60}, ${hx - 70 + w * 8} ${hY + 170}, ${hx - 52 + w * 16} ${hY + 236}
         Q ${hx + w * 14} ${hY + 256}, ${hx + 50 + w * 16} ${hY + 232}
         C ${hx + 70 + w * 8} ${hY + 170}, ${hx + 76} ${hY + 60}, ${hx + 58} ${hY - 20} Z`}
      fill={c.hair}
    />
  ) : null;

  const hairFront = isHer ? (
    <g>
      <path
        d={`M ${hx - 62} ${hY + 18} C ${hx - 68} ${hY - 56}, ${hx - 24} ${hY - 84}, ${hx + 8} ${hY - 80}
           C ${hx + 54} ${hY - 76}, ${hx + 70} ${hY - 36}, ${hx + 62} ${hY + 22}
           C ${hx + 56} ${hY - 14}, ${hx + 40} ${hY - 40}, ${hx + 14 + fx} ${hY - 50}
           C ${hx - 10 + fx} ${hY - 30}, ${hx - 40} ${hY - 24}, ${hx - 62} ${hY + 18} Z`}
        fill={c.hair}
      />
      {/* mechón que cae sobre el hombro, se mueve con el viento */}
      <path
        d={`M ${hx + 50} ${hY - 10} C ${hx + 66} ${hY + 60}, ${hx + 60 + w * 10} ${hY + 130}, ${hx + 44 + w * 18} ${hY + 178}
           C ${hx + 40 + w * 12} ${hY + 130}, ${hx + 44} ${hY + 50}, ${hx + 36} ${hY + 4} Z`}
        fill={c.hair}
      />
      <path d={`M ${hx - 30} ${hY - 66} C ${hx - 6} ${hY - 76}, ${hx + 30} ${hY - 70}, ${hx + 48} ${hY - 46}`} stroke={c.hairL} strokeWidth={5} fill="none" opacity={0.7} strokeLinecap="round" />
    </g>
  ) : (
    <g>
      <path
        d={`M ${hx - 60} ${hY + 8} C ${hx - 70} ${hY - 52}, ${hx - 32} ${hY - 88}, ${hx + 6} ${hY - 84}
           C ${hx + 50} ${hY - 82}, ${hx + 70} ${hY - 48}, ${hx + 60} ${hY + 6}
           C ${hx + 54} ${hY - 20}, ${hx + 34} ${hY - 36}, ${hx + 8 + fx} ${hY - 34}
           C ${hx - 16 + fx} ${hY - 32}, ${hx - 44} ${hY - 22}, ${hx - 60} ${hY + 8} Z`}
        fill={c.hair}
      />
      {/* rizos de arriba */}
      <path
        d={`M ${hx - 44} ${hY - 66} q 14 -22 30 -10 q 12 -22 32 -8 q 18 -14 30 8`}
        stroke={c.hair}
        strokeWidth={16}
        fill="none"
        strokeLinecap="round"
      />
      <path
        d={`M ${hx + 4 + fx} ${hY - 70} C ${hx + 2 + fx + w * 3} ${hY - 52}, ${hx - 8 + fx + w * 6} ${hY - 42}, ${hx - 18 + fx + w * 8} ${hY - 30}`}
        stroke={c.hair}
        strokeWidth={10}
        fill="none"
        strokeLinecap="round"
      />
      <path d={`M ${hx - 30} ${hY - 74} C ${hx - 8} ${hY - 84}, ${hx + 26} ${hY - 80}, ${hx + 44} ${hY - 60}`} stroke={c.hairL} strokeWidth={5} fill="none" opacity={0.7} strokeLinecap="round" />
    </g>
  );

  const head = (
    <g transform={`rotate(${tilt} ${neck[0]} ${neck[1]})`}>
      <path d={seg([neck[0], neck[1] + 6], [hx, hY + 40], 15, 14)} fill={c.skinD} />
      {/* orejas */}
      <ellipse cx={hx - 56 + fx * 0.4} cy={hY + 10} rx={10} ry={15} fill={c.skin} />
      <ellipse cx={hx + 56 + fx * 0.4} cy={hY + 10} rx={10} ry={15} fill={c.skin} />
      {isHer && (
        <>
          <circle cx={hx - 57 + fx * 0.4} cy={hY + 30} r={5} fill="#F2C14E" />
          <circle cx={hx + 57 + fx * 0.4} cy={hY + 30} r={5} fill="#F2C14E" />
        </>
      )}
      <path
        d={`M ${hx} ${hY - 70} C ${hx + 40} ${hY - 70}, ${hx + 58} ${hY - 36}, ${hx + 57} ${hY + 4}
           C ${hx + 56} ${hY + 42}, ${hx + 30} ${hY + 64}, ${hx} ${hY + 64}
           C ${hx - 30} ${hY + 64}, ${hx - 56} ${hY + 42}, ${hx - 57} ${hY + 4}
           C ${hx - 58} ${hY - 36}, ${hx - 40} ${hY - 70}, ${hx} ${hY - 70} Z`}
        fill={c.skin}
      />
      <path
        d={`M ${hx} ${hY - 70} C ${hx + 40} ${hY - 70}, ${hx + 58} ${hY - 36}, ${hx + 57} ${hY + 4}
           C ${hx + 56} ${hY + 42}, ${hx + 30} ${hY + 64}, ${hx} ${hY + 64}
           C ${hx - 30} ${hY + 64}, ${hx - 56} ${hY + 42}, ${hx - 57} ${hY + 4}
           C ${hx - 58} ${hY - 36}, ${hx - 40} ${hY - 70}, ${hx} ${hY - 70} Z`}
        fill={`url(#${g('facesh')})`}
      />
      {/* mejillas */}
      <ellipse cx={hx - 30 + fx} cy={hY + 24} rx={12} ry={7} fill="#E06A5A" opacity={isHer ? 0.28 : 0.14} />
      <ellipse cx={hx + 30 + fx} cy={hY + 24} rx={12} ry={7} fill="#E06A5A" opacity={isHer ? 0.28 : 0.14} />
      {eye(hx - 21 + fx)}
      {eye(hx + 21 + fx)}
      {brow(hx - 22 + fx, -1)}
      {brow(hx + 22 + fx, 1)}
      <path d={`M ${hx + fx * 1.25} ${hY + 8} Q ${hx + fx * 1.4 + 5} ${hY + 22} ${hx + fx * 1.25 - 2} ${hY + 24}`} stroke={c.skinD} strokeWidth={3} fill="none" strokeLinecap="round" />
      {mouth}
      {!isHer && <path d={`M ${hx - 30 + fx} ${hY + 44} Q ${hx + fx} ${hY + 62} ${hx + 30 + fx} ${hY + 44}`} stroke={c.hair} strokeWidth={2} opacity={0.18} fill="none" />}
      {hairFront}
    </g>
  );

  // utilería en la mano
  const hand = pose.holdHand === 'L' ? hdL : hdR;
  const prop =
    pose.hold === 'phone' ? (
      <g transform={`translate(${hand[0]} ${hand[1] - 2}) rotate(${pose.holdHand === 'L' ? 8 : -8})`}>
        <rect x={-15} y={-26} width={30} height={52} rx={6} fill="#14161E" />
        <rect x={-12.5} y={-23} width={25} height={46} rx={4} fill="#9CC4FF" opacity={0.35 + (pose.screenGlow ?? 0.6) * 0.6} />
      </g>
    ) : pose.hold === 'letter' ? (
      <g transform={`translate(${hand[0]} ${hand[1] - 6}) rotate(${pose.holdHand === 'L' ? -14 : 14 + w * 3})`}>
        <rect x={-22} y={-15} width={44} height={30} rx={2} fill="#F4E6CC" />
        <path d="M -22 -15 L 0 3 L 22 -15" stroke="#C9B38E" strokeWidth={2} fill="none" />
      </g>
    ) : null;

  const handsFront = pose.hold != null;

  return (
    <g
      transform={`translate(${x} ${y}) scale(${s * facing} ${s})`}
      opacity={opacity}
      style={{
        filter:
          [rim ? `drop-shadow(${-3 * facing}px -2px 3px ${rim})` : '', shade > 0 ? `brightness(${1 - shade * 0.55}) saturate(${1 - shade * 0.35}) hue-rotate(${shade * 8}deg)` : '']
            .join(' ')
            .trim() || undefined,
      }}
    >
      <defs>
        <linearGradient id={g('bodysh')} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity={0.08} />
          <stop offset="0.55" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.32} />
        </linearGradient>
        <linearGradient id={g('shirtsh')} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity={0.18} />
          <stop offset="0.3" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.12} />
        </linearGradient>
        <linearGradient id={g('legsh')} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.3} />
        </linearGradient>
        <linearGradient id={g('armsh')} x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity={0.06} />
          <stop offset="1" stopColor="#000" stopOpacity={0.28} />
        </linearGradient>
        <radialGradient id={g('facesh')} cx="0.38" cy="0.35" r="0.75">
          <stop offset="0.55" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#3A1A10" stopOpacity={0.35} />
        </radialGradient>
      </defs>
      {/* sombra de contacto */}
      <ellipse cx={0} cy={2} rx={isHer ? 70 : 84} ry={12} fill="#000" opacity={0.28} />
      <g transform={`translate(0 ${ground})`}>
      {hairBack}
      {leg(hipL, kneeL, ankL, 'L')}
      {leg(hipR, kneeR, ankR, 'R')}
      {!handsFront && arm(shL, elL, hdL, 'L')}
      {!handsFront && arm(shR, elR, hdR, 'R')}
      <path d={seg([neck[0], neck[1] + 20], [hc[0], hc[1] + 30], isHer ? 13 : 16, isHer ? 12 : 15)} fill={c.skinD} />
      {torsoEl}
      <path d={`M ${sh[0] - 26} ${shoulderY} Q ${sh[0]} ${shoulderY + 16} ${sh[0] + 26} ${shoulderY}`} stroke="#000" strokeOpacity={0.18} strokeWidth={6} fill="none" />
      {head}
      {handsFront && arm(shL, elL, hdL, 'L')}
      {handsFront && arm(shR, elR, hdR, 'R')}
      {prop}
      </g>
    </g>
  );
};
