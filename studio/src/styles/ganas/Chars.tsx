import React from 'react';
import {C, clamp, nz, ev, smooth} from './lib';

/** parpadeo natural: rápido, irregular */
export const blinkAt = (t: number, seed = 0) => {
  const period = 3.1 + (seed % 3) * 0.4;
  const ph = (t + seed * 1.37) % period;
  const b = ph < 0.16 ? Math.sin((ph / 0.16) * Math.PI) : 0;
  return 1 - b; // 1 = abierto, 0 = cerrado
};

type SitProps = {
  t: number;
  phoneLight?: number; // intensidad de la luz del celular sobre la cara
  headTilt?: number; // grados: + mira más abajo
  headTurn?: number; // -1..1 giro leve
  lids?: number; // 0 abiertos .. 1 cerrados (además del parpadeo)
  look?: number; // dirección de la mirada vertical (+ abajo)
  thumb?: number; // 0..1 movimiento del pulgar (scroll)
  seed?: number;
  rim?: string; // color de luz de contorno (ventana)
  phoneColor?: string;
};

/**
 * Chico sentado al borde de la cama, vista 3/4, celular en las manos.
 * Origen (0,0) = cadera sobre el colchón. Alto aprox. de -600 a +340.
 */
export const ChicoSentado: React.FC<SitProps> = ({
  t,
  phoneLight = 1,
  headTilt = 14,
  headTurn = 0,
  lids = 0.35,
  look = 1,
  thumb = 0,
  seed = 1,
  rim = '#7f8cff',
  phoneColor = C.screen,
}) => {
  const br = Math.sin(t * 1.7) * 0.5 + 0.5; // respiración
  const chest = 1 + br * 0.018;
  const sway = nz(t * 0.6, seed) * 2.2;
  const blink = blinkAt(t, seed);
  const lidK = clamp(1 - (1 - lids) * blink); // 0 abierto, 1 cerrado
  const hairK = nz(t * 1.3, seed + 3);
  const tilt = headTilt + nz(t * 0.5, seed + 5) * 2.2 + br * 1.2;
  const strA = Math.sin(t * 1.9 + 0.4) * 4 + sway;
  const strB = Math.sin(t * 1.7 + 1.3) * 4 + sway;
  const th = Math.sin(thumb * Math.PI * 2) * 6;
  const id = `cs${seed}`;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}hood`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={C.hoodieLight} />
          <stop offset="0.45" stopColor={C.hoodie} />
          <stop offset="1" stopColor={C.hoodieShade} />
        </linearGradient>
        <linearGradient id={`${id}leg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#262a44" />
          <stop offset="1" stopColor={C.pants} />
        </linearGradient>
        <radialGradient id={`${id}face`} cx="0.5" cy="0.85" r="0.75">
          <stop offset="0" stopColor={C.skinLight} />
          <stop offset="0.6" stopColor={C.skin} />
          <stop offset="1" stopColor={C.skinShade} />
        </radialGradient>
        <radialGradient id={`${id}plight`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={phoneColor} stopOpacity={0.5 * phoneLight} />
          <stop offset="0.5" stopColor={phoneColor} stopOpacity={0.14 * phoneLight} />
          <stop offset="1" stopColor={phoneColor} stopOpacity={0} />
        </radialGradient>
        <clipPath id={`${id}headclip`}>
          <ellipse cx={0} cy={-470} rx={80} ry={95} />
        </clipPath>
      </defs>
      {/* sombra en el colchón */}
      <ellipse cx={10} cy={18} rx={210} ry={26} fill="#000" opacity={0.35} />
      {/* piernas (muslos hacia la cámara, espinillas hacia abajo) */}
      <g>
        <path d="M-120,-10 C-130,60 -128,120 -118,160 L-40,166 C-36,110 -30,50 -20,0 Z" fill={`url(#${id}leg)`} />
        <path d="M120,-10 C132,60 130,120 122,160 L42,166 C38,110 32,50 22,0 Z" fill={`url(#${id}leg)`} />
        <path d="M-116,150 L-112,318 L-50,318 L-44,156 Z" fill={C.pants} />
        <path d="M116,150 L114,318 L52,318 L46,156 Z" fill={C.pants} />
        {/* rodillas */}
        <ellipse cx={-80} cy={158} rx={44} ry={20} fill="#2b2f4c" />
        <ellipse cx={82} cy={158} rx={44} ry={20} fill="#2b2f4c" />
        {/* tenis */}
        <path d="M-122,312 C-130,330 -126,346 -100,348 L-30,348 C-20,344 -24,326 -44,312 Z" fill="#e7e8f2" />
        <path d="M122,312 C130,330 126,346 100,348 L30,348 C20,344 24,326 44,312 Z" fill="#d4d6e6" />
        <rect x={-128} y={344} width={104} height={8} rx={4} fill="#9aa0bd" />
        <rect x={24} y={344} width={104} height={8} rx={4} fill="#8a90ad" />
      </g>
      {/* torso con respiración */}
      <g transform={`translate(${sway * 0.4},0) translate(0,-20) scale(1,${chest}) translate(0,20)`}>
        <path
          d="M-150,-340 C-176,-300 -170,-160 -150,-40 C-140,0 -100,10 0,10 C100,10 140,0 150,-40 C170,-160 176,-300 150,-340 C110,-372 -110,-372 -150,-340 Z"
          fill={`url(#${id}hood)`}
        />
        {/* pliegues */}
        <path d="M-120,-80 C-80,-60 -40,-70 -10,-50" stroke={C.hoodieShade} strokeWidth={5} fill="none" opacity={0.6} />
        <path d="M110,-120 C80,-100 60,-104 40,-90" stroke={C.hoodieShade} strokeWidth={5} fill="none" opacity={0.5} />
        {/* bolsillo canguro */}
        <path d="M-90,-110 L90,-110 L110,-20 L-110,-20 Z" fill={C.hoodieShade} opacity={0.45} />
        {/* capucha detrás del cuello */}
        <path d="M-110,-352 C-100,-410 100,-410 110,-352 C80,-326 -80,-326 -110,-352 Z" fill={C.hoodieShade} />
        {/* cordones que se balancean */}
        <path d={`M-26,-345 Q${-28 + strA * 0.4},-300 ${-30 + strA},-250`} stroke={C.string} strokeWidth={5} strokeLinecap="round" fill="none" />
        <path d={`M26,-345 Q${28 + strB * 0.4},-300 ${30 + strB},-246`} stroke={C.string} strokeWidth={5} strokeLinecap="round" fill="none" />
        <circle cx={-30 + strA} cy={-246} r={6} fill="#b9bfd6" />
        <circle cx={30 + strB} cy={-242} r={6} fill="#b9bfd6" />
        {/* contorno de luz de ventana */}
        <path d="M-150,-340 C-176,-300 -170,-160 -150,-40" stroke={rim} strokeWidth={6} fill="none" opacity={0.55} strokeLinecap="round" />
      </g>
      {/* brazos */}
      <g>
        <path d="M-150,-320 C-200,-240 -200,-170 -170,-120 C-150,-100 -110,-110 -100,-130 C-120,-190 -110,-250 -100,-300 Z" fill={C.hoodie} />
        <path d="M150,-320 C200,-240 200,-170 170,-120 C150,-100 110,-110 100,-130 C120,-190 110,-250 100,-300 Z" fill={C.hoodieShade} />
        {/* antebrazos hacia el celular */}
        <path d="M-170,-130 C-150,-160 -90,-200 -40,-214 L-26,-176 C-70,-160 -120,-118 -150,-96 Z" fill={C.hoodieLight} />
        <path d="M170,-130 C150,-160 90,-200 40,-214 L26,-176 C70,-160 120,-118 150,-96 Z" fill={C.hoodie} />
      </g>
      {/* celular (vemos el dorso) y manos */}
      <g transform={`translate(0,-215) rotate(${-4 + nz(t * 0.8, seed + 9) * 1.5})`}>
        <rect x={-42} y={-74} width={84} height={150} rx={14} fill="#15172a" stroke="#3b4270" strokeWidth={3} />
        <rect x={-30} y={-62} width={22} height={22} rx={7} fill="#0b0c18" stroke="#2a2f52" strokeWidth={2} />
        <path d="M-40,40 C-60,30 -66,0 -50,-14 L-36,-10 Z" fill={C.skinShade} />
        <path d="M40,40 C60,30 66,0 50,-14 L36,-10 Z" fill={C.skin} />
        {/* pulgares sobre la pantalla (asoman arriba) */}
        <ellipse cx={-22 + th * 0.3} cy={-70 - Math.abs(th) * 0.4} rx={11} ry={16} fill={C.skin} />
        <ellipse cx={22 + th} cy={-72 - Math.abs(th) * 0.6} rx={11} ry={16} fill={C.skinLight} />
        <path d="M-44,8 C-58,10 -66,34 -54,52 C-40,64 -24,60 -18,46 L-30,8 Z" fill={C.skin} />
        <path d="M44,8 C58,10 66,34 54,52 C40,64 24,60 18,46 L30,8 Z" fill={C.skin} />
      </g>
      {/* luz del celular hacia arriba */}
      <ellipse cx={0} cy={-320} rx={190} ry={170} fill={`url(#${id}plight)`} style={{mixBlendMode: 'screen'}} />
      {/* cabeza */}
      <g transform={`rotate(${sway * 0.3} 0 -360) translate(${headTurn * 10},0) rotate(${tilt} 0 -380)`}>
        {/* cuello */}
        <path d="M-34,-400 L34,-400 L40,-342 L-40,-342 Z" fill={C.skinShade} />
        {/* orejas */}
        <ellipse cx={-82 + headTurn * 8} cy={-468} rx={14} ry={22} fill={C.skinShade} />
        <ellipse cx={82 + headTurn * 8} cy={-468} rx={14} ry={22} fill={C.skin} />
        <ellipse cx={0} cy={-470} rx={80} ry={95} fill={`url(#${id}face)`} />
        <g clipPath={`url(#${id}headclip)`}>
          {/* luz fría de pantalla en la parte baja de la cara */}
          <ellipse cx={headTurn * 10} cy={-370} rx={120} ry={95} fill={`url(#${id}plight)`} opacity={0.6} style={{mixBlendMode: 'screen'}} />
          {/* sombra lateral */}
          <ellipse cx={70} cy={-470} rx={40} ry={110} fill={C.skinShade} opacity={0.45} />
        </g>
        {/* rasgos */}
        <g transform={`translate(${headTurn * 16},${look * 8})`}>
          {/* cejas */}
          <path d={`M-52,${-500 + lidK * 3} Q-34,${-510 + lidK * 2} -16,${-502}`} stroke={C.hair} strokeWidth={7} strokeLinecap="round" fill="none" />
          <path d={`M52,${-500 + lidK * 3} Q34,${-510 + lidK * 2} 16,${-502}`} stroke={C.hair} strokeWidth={7} strokeLinecap="round" fill="none" />
          {/* ojos */}
          {[-34, 34].map((x, i) => (
            <g key={i}>
              <ellipse cx={x} cy={-474} rx={13} ry={10 * (1 - lidK * 0.92)} fill="#f3eee9" />
              <ellipse cx={x + headTurn * 3} cy={-472 + look * 2} rx={7.5} ry={8 * (1 - lidK * 0.92)} fill="#1b120f" />
              <circle cx={x + 2.5} cy={-475} r={2.4 * (1 - lidK)} fill={phoneColor} />
              {/* párpado */}
              <path d={`M${x - 15},-476 Q${x},${-486 + lidK * 12} ${x + 15},-476`} stroke={C.skinShade} strokeWidth={4} fill="none" strokeLinecap="round" />
            </g>
          ))}
          {/* nariz */}
          <path d="M-4,-470 Q-10,-440 -2,-432 Q6,-430 10,-436" stroke={C.skinShade} strokeWidth={4} fill="none" strokeLinecap="round" />
          {/* boca */}
          <path d="M-18,-404 Q0,-400 18,-405" stroke="#4a2420" strokeWidth={4.5} fill="none" strokeLinecap="round" />
        </g>
        {/* pelo: base + mechones que se mueven */}
        <path
          d="M-86,-470 C-96,-560 -40,-600 10,-596 C70,-594 98,-552 88,-470 C80,-520 50,-536 10,-532 C-30,-540 -70,-526 -86,-470 Z"
          fill={C.hair}
        />
        {[-60, -36, -12, 14, 38, 60].map((x, i) => {
          const k = hairK * (3 + i * 0.6) + Math.sin(t * 2.2 + i) * 1.6;
          return (
            <path
              key={i}
              d={`M${x - 16},-540 Q${x - 4 + k * 0.5},-${528 - (i % 2) * 6} ${x + 4 + k},${-506 - (i % 3) * 6} Q${x + 12},-${530} ${x + 18},-548 Z`}
              fill={C.hair}
            />
          );
        })}
        {[-70, -40, -5, 30, 62].map((x, i) => (
          <circle key={i} cx={x} cy={-574 + Math.abs(x) * 0.22} r={24 + (i % 2) * 4} fill={C.hair} />
        ))}
        {/* brillo en el pelo */}
        <path d="M-50,-584 Q-10,-600 30,-588" stroke={rim} strokeWidth={4} fill="none" opacity={0.45} strokeLinecap="round" />
      </g>
    </g>
  );
};

/** punta de la mano de un brazo levantado (para colgar la chaqueta entre las manos) */
export const armEnd = (th1: number, th2: number, hh: number, back: boolean) => {
  const r1 = (th1 * Math.PI) / 180;
  const r2 = ((th1 + th2) * Math.PI) / 180;
  const sx = back ? -6 : 6;
  const sy = -700 * hh;
  return {x: sx - Math.sin(r1) * 140 * hh - Math.sin(r2) * 136 * hh, y: sy + Math.cos(r1) * 140 * hh + Math.cos(r2) * 136 * hh};
};

/** Caminante de perfil (mira a la derecha). Origen = pies. */
export const Caminante: React.FC<{
  t: number;
  phase?: number;
  speed?: number;
  her?: boolean;
  upBack?: [number, number] | null; // ángulos del brazo de atrás levantado [hombro, codo]
  upFront?: [number, number] | null;
  walk?: number; // 0 quieto .. 1 caminando
  silhouette?: string; // si se da, pinta todo de ese color
  gesture?: number; // brazo adelante (discusión)
  smile?: number;
  lookUp?: number;
}> = ({t, phase = 0, speed = 2.6, her = false, upBack = null, upFront = null, walk = 1, silhouette, gesture = 0, smile = 0, lookUp = 0}) => {
  const p = t * speed + phase;
  const sw = Math.sin(p) * walk;
  const bob = Math.abs(Math.cos(p)) * 8 * walk;
  const S = (c: string) => silhouette ?? c;
  const skin = her ? C.herSkin : C.skin;
  const skinS = her ? C.herSkinShade : C.skinShade;
  const top = her ? C.herTop : C.hoodie;
  const topS = her ? C.herTopShade : C.hoodieShade;
  const hh = her ? 0.94 : 1; // estatura
  const leg = (s: number, back: boolean) => {
    const thigh = s * 26;
    const knee = Math.max(0, -s) * 34 + 6;
    const col = S(back ? '#151628' : C.pants);
    return (
      <g transform={`translate(${back ? -4 : 4},-${420 * hh}) rotate(${thigh})`}>
        <path d={`M-24,0 L24,0 L20,${210 * hh} L-20,${210 * hh} Z`} fill={col} />
        <g transform={`translate(0,${200 * hh}) rotate(${knee})`}>
          <path d={`M-20,0 L20,0 L17,${196 * hh} L-17,${196 * hh} Z`} fill={col} />
          <path d={`M-20,${190 * hh} L34,${190 * hh} Q58,${200 * hh} 52,${222 * hh} L-22,${222 * hh} Z`} fill={S(back ? '#bfc2d6' : '#eceef7')} />
          <rect x={-22} y={216 * hh} width={74} height={7} rx={3} fill={S('#8a8fae')} />
        </g>
      </g>
    );
  };
  const arm = (back: boolean, up: [number, number] | null) => {
    const swing = (back ? -sw : sw) * 24 - gesture * (back ? 0 : 70);
    const th1 = up ? up[0] + Math.sin(t * 5.2 + (back ? 1 : 0)) * 3 : swing;
    const th2 = up ? up[1] : -12 - gesture * 30 - Math.abs(sw) * 10;
    const col = S(back ? topS : top);
    return (
      <g transform={`translate(${back ? -6 : 6},-${700 * hh}) rotate(${th1})`}>
        <path d={`M-19,-6 L19,-6 L16,${146 * hh} L-16,${146 * hh} Z`} fill={col} />
        <circle cx={0} cy={0} r={20} fill={col} />
        <g transform={`translate(0,${140 * hh}) rotate(${th2})`}>
          <circle cx={0} cy={0} r={16} fill={col} />
          <path d={`M-16,0 L16,0 L13,${124 * hh} L-13,${124 * hh} Z`} fill={col} />
          <rect x={-15} y={116 * hh} width={30} height={12} rx={5} fill={S(back ? topS : her ? '#cdbcb0' : C.hoodieShade)} />
          <ellipse cx={0} cy={140 * hh} rx={15} ry={19} fill={S(back ? skinS : skin)} />
          <ellipse cx={8} cy={132 * hh} rx={6} ry={10} fill={S(back ? skinS : skin)} />
        </g>
      </g>
    );
  };
  const blink = blinkAt(t, her ? 4 : 2);
  return (
    <g transform={`translate(0,${-bob})`}>
      {arm(true, upBack)}
      {leg(-sw, true)}
      {leg(sw, false)}
      {/* torso */}
      <path
        d={`M-58,-${724 * hh} C-74,-${640 * hh} -66,-${520 * hh} -58,-${404 * hh} L58,-${404 * hh} C68,-${520 * hh} 74,-${640 * hh} 54,-${724 * hh} C30,-${746 * hh} -36,-${746 * hh} -58,-${724 * hh} Z`}
        fill={S(top)}
      />
      {!silhouette && (
        <path d={`M-58,-${724 * hh} C-74,-${640 * hh} -66,-${520 * hh} -58,-${404 * hh} L-20,-${404 * hh} C-34,-${520 * hh} -40,-${640 * hh} -26,-${736 * hh} Z`} fill={topS} opacity={0.6} />
      )}
      {!her && !silhouette && <path d={`M-62,-700 C-80,-750 -20,-778 14,-752 C-10,-740 -40,-730 -62,-700 Z`} fill={C.hoodieShade} />}
      {her && !silhouette && <path d={`M-58,-${430 * hh} L58,-${430 * hh} L64,-${380 * hh} L-64,-${380 * hh} Z`} fill="#3b2a4a" />}
      {/* cabeza de perfil, con nariz */}
      <g transform={`translate(10,-${792 * hh}) rotate(${sw * 1.5 - lookUp * 8})`}>
        <path d={`M-12,30 L22,30 L20,74 L-12,74 Z`} fill={S(skinS)} />
        <path d="M-56,0 C-56,-42 -30,-66 4,-66 C38,-66 58,-42 58,-14 L68,8 C70,12 66,14 60,14 L58,30 C56,50 40,64 12,64 C-30,64 -56,40 -56,0 Z" fill={S(skin)} />
        {!silhouette && (
          <>
            <ellipse cx={-6} cy={4} rx={13} ry={17} fill={skinS} opacity={0.8} />
            <ellipse cx={34} cy={-10} rx={5.5} ry={7 * blink} fill="#1b120f" />
            <path d={`M26,-24 Q36,-30 46,-24`} stroke={her ? C.herHair : C.hair} strokeWidth={4.5} fill="none" strokeLinecap="round" />
            <path d={`M34,${36} Q44,${40 + smile * 6} 52,${33}`} stroke="#5a2a26" strokeWidth={4} fill="none" strokeLinecap="round" />
            <ellipse cx={30} cy={18} rx={12} ry={7} fill="#e07a7a" opacity={0.18 + smile * 0.2} />
          </>
        )}
        {her ? (
          <>
            {/* pelo largo ondulado que se mece al caminar */}
            <path
              d={`M-62,-4 C-70,-78 30,-92 58,-30 C40,-52 10,-54 -8,-40 C-14,20 ${-50 + sw * 10},110 ${-30 + sw * 16},200 C${-80 + sw * 14},170 ${-100 + sw * 6},70 -62,-4 Z`}
              fill={S(C.herHair)}
            />
            <path d={`M-40,-50 Q10,-74 46,-44`} stroke={silhouette ? 'none' : '#6b4152'} strokeWidth={5} fill="none" opacity={0.7} />
            <path d={`M-50,20 C-60,80 ${-56 + sw * 8},130 ${-44 + sw * 12},170`} stroke={silhouette ? 'none' : '#3d2430'} strokeWidth={5} fill="none" />
          </>
        ) : (
          <>
            <path d="M-60,2 C-66,-66 -10,-90 40,-74 C64,-62 66,-40 60,-28 C40,-46 6,-50 -16,-34 C-34,-20 -50,-2 -60,2 Z" fill={S(C.hair)} />
            {[-44, -18, 10, 34].map((x, i) => (
              <circle key={i} cx={x} cy={-60 + Math.abs(x) * 0.15} r={19} fill={S(C.hair)} />
            ))}
            <ellipse cx={-18} cy={-4} rx={10} ry={14} fill={S(skinS)} />
          </>
        )}
      </g>
      {arm(false, upFront)}
    </g>
  );
};

/** Chico acostado visto desde arriba. Origen = pecho. Cabeza hacia arriba de la pantalla. */
export const ChicoAcostado: React.FC<{t: number; phoneGlow: number; glowColor: string; lids?: number}> = ({t, phoneGlow, glowColor, lids = 0}) => {
  const br = Math.sin(t * 1.6) * 0.5 + 0.5;
  const blink = blinkAt(t, 6);
  const lidK = clamp(1 - (1 - lids) * blink);
  return (
    <g>
      <defs>
        <radialGradient id="acg">
          <stop offset="0" stopColor={glowColor} stopOpacity={0.7 * phoneGlow} />
          <stop offset="0.5" stopColor={glowColor} stopOpacity={0.2 * phoneGlow} />
          <stop offset="1" stopColor={glowColor} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={20} cy={40} rx={230} ry={520} fill="#000" opacity={0.25} />
      {/* piernas */}
      <path d="M-110,160 C-120,360 -110,560 -96,720 L-20,720 C-12,560 -6,360 0,170 Z" fill={C.pants} />
      <path d="M110,160 C130,360 140,540 150,700 L70,712 C50,560 30,360 10,170 Z" fill="#22243a" />
      <ellipse cx={-58} cy={740} rx={46} ry={34} fill="#e8e9f2" />
      <ellipse cx={112} cy={728} rx={46} ry={34} fill="#d6d8e6" />
      {/* torso */}
      <g transform={`scale(${1 + br * 0.02},1)`}>
        <path d="M-160,-150 C-180,-40 -160,120 -130,190 L130,190 C160,120 180,-40 160,-150 C100,-190 -100,-190 -160,-150 Z" fill={C.hoodie} />
        <path d="M-90,40 L90,40 L104,130 L-104,130 Z" fill={C.hoodieShade} opacity={0.5} />
        <path d="M-24,-160 Q-30,-90 -36,-40" stroke={C.string} strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d="M24,-160 Q30,-90 32,-46" stroke={C.string} strokeWidth={5} fill="none" strokeLinecap="round" />
      </g>
      {/* brazo izquierdo detrás de la cabeza */}
      <path d="M-160,-130 C-230,-220 -200,-330 -110,-350 L-80,-310 C-150,-290 -160,-230 -120,-160 Z" fill={C.hoodieShade} />
      {/* cabeza en la almohada */}
      <g transform="translate(0,-280)">
        <ellipse cx={0} cy={0} rx={86} ry={100} fill={C.skin} />
        <ellipse cx={0} cy={40} rx={110} ry={90} fill="url(#acg)" opacity={0.5} style={{mixBlendMode: 'screen'}} />
        <path d="M-88,-10 C-100,-110 -30,-140 10,-138 C70,-136 104,-100 90,-10 C80,-70 50,-86 10,-84 C-30,-90 -76,-70 -88,-10 Z" fill={C.hair} />
        {[-62, -30, 4, 38, 64].map((x, i) => (
          <circle key={i} cx={x} cy={-112 + Math.abs(x) * 0.3} r={26} fill={C.hair} />
        ))}
        <path d="M-56,-40 Q-36,-50 -16,-42" stroke={C.hair} strokeWidth={7} fill="none" strokeLinecap="round" />
        <path d="M56,-40 Q36,-50 16,-42" stroke={C.hair} strokeWidth={7} fill="none" strokeLinecap="round" />
        {[-34, 34].map((x, i) => (
          <g key={i}>
            <ellipse cx={x} cy={-14} rx={13} ry={10 * (1 - lidK * 0.92)} fill="#f3eee9" />
            <ellipse cx={x} cy={-15} rx={7} ry={8 * (1 - lidK * 0.92)} fill="#1b120f" />
            <circle cx={x + 2} cy={-18} r={2.4 * (1 - lidK)} fill={glowColor} />
          </g>
        ))}
        <path d="M-4,-8 Q-8,18 4,22" stroke={C.skinShade} strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d="M-16,50 Q0,54 16,50" stroke="#4a2420" strokeWidth={4.5} fill="none" strokeLinecap="round" />
      </g>
      {/* brazo derecho sobre el pecho con el celular */}
      <path d="M160,-120 C210,-30 190,60 120,70 L40,40 L60,10 L120,20 C140,-20 130,-70 120,-110 Z" fill={C.hoodieLight} />
      <g transform={`translate(20,10) rotate(-12)`}>
        <rect x={-46} y={-80} width={92} height={160} rx={16} fill="#0c0e1e" stroke="#4a5288" strokeWidth={3} />
        <rect x={-38} y={-70} width={76} height={140} rx={10} fill={glowColor} opacity={0.35 + 0.65 * phoneGlow} />
        <ellipse cx={46} cy={30} rx={22} ry={30} fill={C.skin} />
      </g>
      <ellipse cx={20} cy={-40} rx={330} ry={300} fill="url(#acg)" style={{mixBlendMode: 'screen'}} />
    </g>
  );
};

/** Mano vista desde arriba (dorso), con manga de la sudadera. Origen = punta de dedos medios. Apunta hacia abajo. */
export const ManoArriba: React.FC<{t: number; curl?: number; tint?: string; tintK?: number; amb?: number}> = ({t, curl = 0, tint = C.screen, tintK = 0, amb = 0.35}) => {
  const f = (i: number) => clamp(curl + nz(t * 2.2, i) * 0.1);
  const fingers = [
    {x: -62, len: 118, w: 33, a: 7},
    {x: -22, len: 146, w: 35, a: 2},
    {x: 18, len: 138, w: 34, a: -2},
    {x: 54, len: 108, w: 30, a: -8},
  ];
  return (
    <g>
      <defs>
        <linearGradient id="manoG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.skinShade} />
          <stop offset="0.6" stopColor={C.skin} />
          <stop offset="1" stopColor={C.skinLight} />
        </linearGradient>
        <linearGradient id="dedoG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.skin} />
          <stop offset="1" stopColor={C.skinLight} />
        </linearGradient>
      </defs>
      {/* sombra proyectada */}
      <path d="M-110,-250 C-130,-120 -90,40 0,60 C90,40 130,-120 110,-250 Z" fill="#000" opacity={0.28} transform="translate(30,60)" style={{filter: 'blur(18px)'}} />
      {/* manga */}
      <path d="M-128,-620 L128,-620 L118,-300 C60,-286 -60,-286 -118,-300 Z" fill={C.hoodie} />
      <path d="M-128,-620 L-60,-620 L-70,-300 L-118,-300 Z" fill={C.hoodieShade} opacity={0.6} />
      <path d="M-120,-320 C-60,-300 60,-300 120,-320 L116,-268 C60,-250 -60,-250 -116,-268 Z" fill={C.hoodieShade} />
      {/* dorso de la mano */}
      <path d="M-96,-282 C-112,-220 -104,-160 -86,-118 C-40,-96 40,-96 84,-114 C102,-160 104,-220 92,-282 C40,-296 -40,-296 -96,-282 Z" fill="url(#manoG)" />
      {/* tendones sutiles */}
      {[-48, -16, 16, 46].map((x, i) => (
        <path key={i} d={`M${x * 0.6},-270 Q${x * 0.9},-190 ${x},-126`} stroke={C.skinShade} strokeWidth={4} fill="none" opacity={0.35} strokeLinecap="round" />
      ))}
      {/* dedos */}
      {fingers.map((d, i) => {
        const k = f(i);
        const L = d.len * (1 - k * 0.5);
        const w = d.w;
        return (
          <g key={i} transform={`translate(${d.x},-128) rotate(${d.a + k * 4})`}>
            <path d={`M${-w / 2},0 C${-w / 2},${L * 0.6} ${-w / 2 + 3},${L} 0,${L + 6} C${w / 2 - 3},${L} ${w / 2},${L * 0.6} ${w / 2},0 Z`} fill="url(#dedoG)" />
            {/* nudillo y pliegue */}
            <ellipse cx={0} cy={6} rx={w / 2 - 4} ry={10} fill={C.skinLight} opacity={0.35} />
            <path d={`M${-w / 4},${L * 0.48} q${w / 4},5 ${w / 2},0`} stroke={C.skinShade} strokeWidth={3} fill="none" opacity={0.6} strokeLinecap="round" />
            {/* uña */}
            <path d={`M${-w / 3},${L - 22} C${-w / 3},${L - 2} ${w / 3},${L - 2} ${w / 3},${L - 22} C${w / 4},${L - 30} ${-w / 4},${L - 30} ${-w / 3},${L - 22} Z`} fill="#c9978a" opacity={0.85} />
            {/* separación entre dedos */}
            <path d={`M${w / 2},4 L${w / 2},${L * 0.7}`} stroke={C.skinShade} strokeWidth={2.5} opacity={0.45} />
          </g>
        );
      })}
      {/* pulgar */}
      <path d={`M-88,-240 C-138,-214 ${-152 + curl * 20},-150 ${-136 + curl * 34},-98 C-126,-78 -104,-82 -100,-100 C-102,-140 -86,-176 -66,-196 Z`} fill={C.skin} />
      <path d={`M${-140 + curl * 34},-108 C${-138 + curl * 34},-92 -112,-86 -104,-100`} stroke="#c9978a" strokeWidth={8} fill="none" opacity={0.8} strokeLinecap="round" />
      {/* luz ambiente fría y luz de pantalla en las yemas */}
      <path d="M-128,-620 L128,-620 L120,0 L-120,0 Z" fill="#1a1f4a" opacity={amb} style={{mixBlendMode: 'multiply'}} />
      <defs>
        <radialGradient id="manoTint">
          <stop offset="0" stopColor={tint} stopOpacity={0.4 * tintK} />
          <stop offset="1" stopColor={tint} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={0} cy={-10} rx={150} ry={130} fill="url(#manoTint)" style={{mixBlendMode: 'screen'}} />
    </g>
  );
};

/** Pulgar de una mano que sostiene el celular desde abajo a la derecha (vista frontal). Origen = base del pulgar. */
export const Pulgar: React.FC<{ang: number; ext?: number; press?: number; tint?: string; tintK?: number}> = ({ang, ext = 1, press = 0, tint = C.screen, tintK = 0.4}) => (
  <g transform={`rotate(${ang})`}>
    <path d={`M-40,30 C-50,-40 -40,-${190 * ext} -6,-${220 * ext} C26,-${236 * ext} 46,-${200 * ext} 40,-${150 * ext} C34,-60 50,0 40,40 Z`} fill={C.skin} />
    <path d={`M-14,-${200 * ext} C-4,-${222 * ext} 22,-${222 * ext} 28,-${196 * ext} C20,-${178 * ext} -4,-${176 * ext} -14,-${200 * ext} Z`} fill="#c99a88" opacity={0.85} />
    <defs>
      <radialGradient id={`pt${Math.round(ang)}`} cx="0.5" cy="0.1" r="0.9">
        <stop offset="0" stopColor={tint} stopOpacity={0.45 * tintK} />
        <stop offset="1" stopColor={tint} stopOpacity={0} />
      </radialGradient>
    </defs>
    <path d={`M-40,30 C-50,-40 -40,-${190 * ext} -6,-${220 * ext} C26,-${236 * ext} 46,-${200 * ext} 40,-${150 * ext} C34,-60 50,0 40,40 Z`} fill={`url(#pt${Math.round(ang)})`} style={{mixBlendMode: 'screen'}} />
    <path d={`M-40,30 C-44,-20 -40,-120 -30,-170`} stroke={C.skinShade} strokeWidth={10} fill="none" opacity={0.5} strokeLinecap="round" />
    {press > 0 && <ellipse cx={8} cy={-212 * ext} rx={30} ry={16} fill="#000" opacity={press * 0.2} />}
  </g>
);
