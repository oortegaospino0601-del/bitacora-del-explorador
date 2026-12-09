import React from 'react';

// Personajes dibujados en SVG para "El negociador". Todos usan coordenadas propias:
// cada componente se coloca con un <g transform> desde la escena.

export const C = {
  out: '#241c2b',
  fur: '#f7f3ec',
  furShade: '#e3dbcf',
  muzzle: '#fffaf4',
  patch: '#a3acb8',
  earInner: '#efc9c4',
  earInnerDark: '#c3a3a8',
  browLight: '#cfc3b3',
  browDark: '#6f7884',
  eye: '#2e1d15',
  nose: '#e4889a',
  noseDark: '#b9566c',
  mouth: '#5b1a2c',
  tongue: '#f27791',
  belly: '#f6c3cc',
  blush: '#ff8fa8',
  vest: '#1c2333',
  vestLight: '#2b3550',
  stripe: '#c8ced8',
  gold: '#f4c542',
  navy: '#24427a',
  navyDark: '#162a50',
  skin1: '#eab58c',
  skin2: '#b9774e',
  skin3: '#8a5638',
  hair: '#3a2a22',
  red: '#ff2f45',
  blue: '#2f7bff',
  mask: '#17171d',
  robberSkin: '#e7b08a',
};

const S = {
  stroke: C.out,
  strokeWidth: 7,
  strokeLinejoin: 'round' as const,
  strokeLinecap: 'round' as const,
};

const star = (r: number) => {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 === 0 ? r : r * 0.45;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push(`${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`);
  }
  return pts.join(' ');
};

export const Star: React.FC<{x: number; y: number; r: number; fill?: string}> = ({x, y, r, fill = C.gold}) => (
  <polygon points={star(r)} transform={`translate(${x} ${y})`} fill={fill} stroke={C.out} strokeWidth={4} strokeLinejoin="round" />
);

// ------------------------------------------------------------------ PIBBLE

export type HeadProps = {
  id: string;
  mouth?: number; // 0-1 al hablar
  smileOpen?: number; // 0-1 boca abierta feliz
  tongue?: number; // 0-1 lengua afuera
  blink?: number; // 0-1
  brow?: number; // 1 serio, -1 tierno
  glasses?: number; // opacidad de las gafas
  glassesDrop?: number; // 0 puestas, 1 resbaladas por la nariz
  ear?: number; // aleteo de orejas
  look?: number; // mirada -1..1
  happyEyes?: boolean;
  sparkle?: number; // 0-1 ojitos de cachorro
  blush?: number; // 0-1
};

const HEAD_PATH =
  'M -175 10 C -182 -110 -110 -178 0 -178 C 110 -178 182 -110 175 10 C 170 108 108 165 0 168 C -108 165 -170 108 -175 10 Z';

const Eye: React.FC<{x: number; blink: number; look: number; happy: boolean; sparkle: number}> = ({
  x,
  blink,
  look,
  happy,
  sparkle,
}) => {
  if (happy) {
    return (
      <path
        d={`M ${x - 26} -22 Q ${x} -56 ${x + 26} -22`}
        fill="none"
        stroke={C.out}
        strokeWidth={9}
        strokeLinecap="round"
      />
    );
  }
  const rx = 25 + sparkle * 7;
  const ry = 29 + sparkle * 8;
  return (
    <g transform={`translate(${x} -30) scale(1 ${Math.max(0.08, 1 - blink)})`}>
      <ellipse rx={rx} ry={ry} fill={C.eye} />
      <circle cx={-8 + look * 7} cy={-11} r={9 + sparkle * 4} fill="#fff" />
      <circle cx={9 + look * 7} cy={9} r={4 + sparkle * 2.5} fill="#fff" opacity={0.85} />
      {sparkle > 0.05 ? <circle cx={-14 + look * 7} cy={12} r={3 * sparkle} fill="#fff" opacity={0.9} /> : null}
    </g>
  );
};

export const PibbleHead: React.FC<HeadProps> = ({
  id,
  mouth = 0,
  smileOpen = 0,
  tongue = 0,
  blink = 0,
  brow = 0,
  glasses = 0,
  glassesDrop = 0,
  ear = 0,
  look = 0,
  happyEyes = false,
  sparkle = 0,
  blush = 0,
}) => {
  const open = Math.max(mouth, smileOpen);
  const h = 8 + 78 * open;
  return (
    <g>
      <defs>
        <clipPath id={`${id}-cabeza`}>
          <path d={HEAD_PATH} />
        </clipPath>
      </defs>
      {/* orejas */}
      <g transform={`rotate(${-ear * 14} -118 -132)`}>
        <path
          d="M -112 -138 C -150 -205 -228 -200 -236 -138 C -240 -104 -212 -86 -180 -102 C -160 -112 -138 -124 -112 -138 Z"
          fill={C.fur}
          {...S}
        />
        <path d="M -140 -130 C -166 -168 -204 -166 -211 -137 C -213 -120 -200 -112 -185 -118 Z" fill={C.earInner} />
      </g>
      <g transform={`rotate(${ear * 14} 118 -132)`}>
        <path
          d="M 112 -138 C 150 -205 228 -200 236 -138 C 240 -104 212 -86 180 -102 C 160 -112 138 -124 112 -138 Z"
          fill={C.patch}
          {...S}
        />
        <path d="M 140 -130 C 166 -168 204 -166 211 -137 C 213 -120 200 -112 185 -118 Z" fill={C.earInnerDark} />
      </g>
      {/* cabeza con mancha gris y hocico */}
      <path d={HEAD_PATH} fill={C.fur} />
      <g clipPath={`url(#${id}-cabeza)`}>
        <path
          d="M 18 -112 C 70 -152 178 -124 186 -40 C 190 22 142 42 96 26 C 50 12 14 -20 11 -60 C 9 -82 12 -100 18 -112 Z"
          fill={C.patch}
        />
        <ellipse cx={0} cy={84} rx={122} ry={84} fill={C.muzzle} />
        <ellipse cx={0} cy={-150} rx={60} ry={30} fill="#fff" opacity={0.35} />
      </g>
      <path d={HEAD_PATH} fill="none" {...S} />
      {/* cachetes */}
      {blush > 0 ? (
        <>
          <ellipse cx={-112} cy={48} rx={34} ry={20} fill={C.blush} opacity={0.45 * blush} />
          <ellipse cx={112} cy={48} rx={34} ry={20} fill={C.blush} opacity={0.45 * blush} />
        </>
      ) : null}
      {/* cejas */}
      <g transform={`translate(-66 -88) rotate(${brow * 16})`}>
        <rect x={-32} y={-8} width={64} height={16} rx={8} fill={C.browLight} />
      </g>
      <g transform={`translate(66 -88) rotate(${-brow * 16})`}>
        <rect x={-32} y={-8} width={64} height={16} rx={8} fill={C.browDark} />
      </g>
      {/* ojos */}
      <Eye x={-66} blink={blink} look={look} happy={happyEyes} sparkle={sparkle} />
      <Eye x={66} blink={blink} look={look} happy={happyEyes} sparkle={sparkle} />
      {/* boca */}
      {open < 0.06 ? (
        <path
          d="M 0 64 L 0 84 M -76 76 C -54 106 -18 102 0 84 C 18 102 54 106 76 76"
          fill="none"
          stroke={C.out}
          strokeWidth={7}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <g>
          <path
            d={`M -72 78 C -46 92 -16 90 0 84 C 16 90 46 92 72 78 C 64 ${80 + h} 32 ${82 + h * 1.25} 0 ${
              82 + h * 1.3
            } C -32 ${82 + h * 1.25} -64 ${80 + h} -72 78 Z`}
            fill={C.mouth}
            {...S}
            strokeWidth={6}
          />
          <ellipse cx={0} cy={82 + h * 0.98} rx={36} ry={h * 0.3} fill={C.tongue} />
          <path d="M -44 86 L -36 102 L -28 88 Z" fill="#fff" />
          <path d="M 44 86 L 36 102 L 28 88 Z" fill="#fff" />
          <path d="M 0 64 L 0 84" stroke={C.out} strokeWidth={6} strokeLinecap="round" />
        </g>
      )}
      {tongue > 0 ? (
        <g>
          <path
            d={`M -28 ${96 + h * 0.6} C -34 ${112 + h * 0.6 + 70 * tongue} 34 ${112 + h * 0.6 + 70 * tongue} 28 ${
              96 + h * 0.6
            } Z`}
            fill={C.tongue}
            {...S}
            strokeWidth={5}
          />
          <path
            d={`M 0 ${100 + h * 0.6} L 0 ${100 + h * 0.6 + 50 * tongue}`}
            stroke={C.noseDark}
            strokeWidth={4}
            strokeLinecap="round"
          />
        </g>
      ) : null}
      {/* nariz */}
      <g transform="translate(0 30)">
        <path
          d="M -40 0 C -42 -22 42 -22 40 0 C 37 22 14 34 0 36 C -14 34 -37 22 -40 0 Z"
          fill={C.nose}
          {...S}
          strokeWidth={5}
        />
        <ellipse cx={-13} cy={-8} rx={12} ry={6} fill="#fff" opacity={0.55} />
        <ellipse cx={-14} cy={8} rx={6} ry={4} fill={C.noseDark} />
        <ellipse cx={14} cy={8} rx={6} ry={4} fill={C.noseDark} />
      </g>
      {/* gafas oscuras */}
      {glasses > 0 ? (
        <g transform={`translate(0 ${-30 + glassesDrop * 58})`} opacity={glasses}>
          <path d="M -114 -24 L -16 -24 L -24 16 C -30 30 -96 32 -106 16 Z" fill="#101219" {...S} strokeWidth={5} />
          <path d="M 114 -24 L 16 -24 L 24 16 C 30 30 96 32 106 16 Z" fill="#101219" {...S} strokeWidth={5} />
          <rect x={-22} y={-24} width={44} height={11} fill="#101219" />
          <path d="M -112 -20 L -170 -40 M 112 -20 L 170 -40" stroke="#101219" strokeWidth={9} strokeLinecap="round" />
          <path d="M -88 -16 L -68 -16 L -88 14 L -102 14 Z" fill="#fff" opacity={0.28} />
          <path d="M 42 -16 L 62 -16 L 44 14 L 30 14 Z" fill="#fff" opacity={0.28} />
        </g>
      ) : null}
    </g>
  );
};

export const Megaphone: React.FC<{talking: number; frame: number}> = ({talking, frame}) => (
  <g>
    {talking > 0.05
      ? [0, 1, 2].map((k) => {
          const p = ((frame * 0.12 + k / 3) % 1 + 1) % 1;
          const r = 40 + p * 120;
          return (
            <path
              key={k}
              d={`M ${180 + r * 0.55} ${-r * 0.8} Q ${180 + r * 1.05} 0 ${180 + r * 0.55} ${r * 0.8}`}
              fill="none"
              stroke="#fff"
              strokeWidth={8}
              strokeLinecap="round"
              opacity={(1 - p) * Math.min(1, talking * 1.6)}
            />
          );
        })
      : null}
    <rect x={32} y={14} width={22} height={64} rx={8} fill="#2b2f3a" {...S} strokeWidth={5} />
    <path d="M 0 -16 L 170 -62 C 182 -30 182 30 170 62 L 0 16 Z" fill="#f4f4f6" {...S} strokeWidth={6} />
    <path d="M 118 -48 L 170 -62 C 182 -30 182 30 170 62 L 118 48 Z" fill="#e53945" />
    <path d="M 0 -16 L 170 -62 C 182 -30 182 30 170 62 L 0 16 Z" fill="none" {...S} strokeWidth={6} />
    <ellipse cx={172} cy={0} rx={16} ry={62} fill="#c9cdd6" {...S} strokeWidth={6} />
    <rect x={-16} y={-18} width={24} height={36} rx={6} fill="#2b2f3a" {...S} strokeWidth={5} />
  </g>
);

const Leg: React.FC<{x1: number; y1: number; x2: number; y2: number; w?: number}> = ({x1, y1, x2, y2, w = 74}) => (
  <g>
    <path d={`M ${x1} ${y1} L ${x2} ${y2}`} stroke={C.out} strokeWidth={w + 14} strokeLinecap="round" />
    <path d={`M ${x1} ${y1} L ${x2} ${y2}`} stroke={C.fur} strokeWidth={w} strokeLinecap="round" />
  </g>
);

const Paw: React.FC<{x: number; y: number; r?: number; rot?: number}> = ({x, y, r = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${r})`}>
    <ellipse rx={50} ry={30} fill={C.fur} {...S} />
    <path d="M -16 -6 L -16 14 M 0 -8 L 0 16 M 16 -6 L 16 14" stroke={C.furShade} strokeWidth={5} strokeLinecap="round" />
  </g>
);

const Vest: React.FC<{bottom: number}> = ({bottom}) => (
  <g>
    <path
      d={`M -172 250 C -192 360 -198 ${bottom - 120} -188 ${bottom} L 188 ${bottom} C 198 ${bottom - 120} 192 360 172 250 C 120 286 60 297 0 299 C -60 297 -120 286 -172 250 Z`}
      fill={C.vest}
      {...S}
    />
    <rect x={-190} y={bottom - 150} width={380} height={34} fill={C.stripe} opacity={0.85} />
    <path d={`M 0 300 L 0 ${bottom}`} stroke={C.vestLight} strokeWidth={6} />
    <rect x={50} y={360} width={86} height={62} rx={10} fill={C.vestLight} stroke={C.out} strokeWidth={4} />
    <Star x={-84} y={372} r={34} />
  </g>
);

const VestWide: React.FC<{bottom: number}> = ({bottom}) => (
  <g>
    <path
      d={`M -226 216 C -268 300 -278 420 -272 560 L -264 ${bottom} L 264 ${bottom} L 272 560 C 278 420 268 300 226 216 C 160 258 80 276 0 278 C -80 276 -160 258 -226 216 Z`}
      fill={C.vest}
      {...S}
    />
    <rect x={-274} y={590} width={548} height={42} fill={C.stripe} opacity={0.85} />
    <path d={`M 0 279 L 0 ${bottom}`} stroke={C.vestLight} strokeWidth={6} />
    <rect x={64} y={340} width={112} height={78} rx={12} fill={C.vestLight} stroke={C.out} strokeWidth={4} />
    <Star x={-112} y={372} r={44} />
  </g>
);

const MEGA = 1.35;

/** Pibble de frente, de la cintura para arriba, con megáfono opcional. Origen: centro de la cabeza. */
export const PibbleUpper: React.FC<{
  head: HeadProps;
  megaphone?: {x: number; y: number; rot: number; talking: number; frame: number} | null;
  bottom?: number;
}> = ({head, megaphone, bottom = 640}) => {
  let pawX = 0;
  let pawY = 0;
  if (megaphone) {
    const a = (megaphone.rot * Math.PI) / 180;
    pawX = megaphone.x + MEGA * (43 * Math.cos(a) - 50 * Math.sin(a));
    pawY = megaphone.y + MEGA * (43 * Math.sin(a) + 50 * Math.cos(a));
  }
  return (
    <g>
      {/* cuerpo ancho de pitbull */}
      <path
        d={`M -128 96 C -232 150 -288 262 -284 420 C -281 560 -264 ${bottom - 100} -258 ${bottom} L 258 ${bottom} C 264 ${
          bottom - 100
        } 281 560 284 420 C 288 262 232 150 128 96 Z`}
        fill={C.fur}
        {...S}
      />
      <VestWide bottom={bottom} />
      {/* pata izquierda abajo */}
      <Leg x1={-206} y1={320} x2={-214} y2={600} w={82} />
      <Paw x={-214} y={612} />
      {megaphone ? (
        <>
          <g transform={`translate(${megaphone.x} ${megaphone.y}) rotate(${megaphone.rot}) scale(${MEGA})`}>
            <Megaphone talking={megaphone.talking} frame={megaphone.frame} />
          </g>
          <Leg x1={206} y1={320} x2={pawX} y2={pawY} w={82} />
          <Paw x={pawX} y={pawY} r={0.9} rot={megaphone.rot - 20} />
        </>
      ) : (
        <>
          <Leg x1={206} y1={320} x2={214} y2={600} w={82} />
          <Paw x={214} y={612} />
        </>
      )}
      <PibbleHead {...head} />
    </g>
  );
};

/** Pibble de frente, de cuerpo entero, caminando hacia la cámara. Origen: centro de la cabeza. */
export const PibbleWalk: React.FC<{head: HeadProps; phase: number}> = ({head, phase}) => {
  const liftL = Math.max(0, Math.sin(phase)) * 46;
  const liftR = Math.max(0, Math.sin(phase + Math.PI)) * 46;
  return (
    <g>
      <ellipse cx={0} cy={668} rx={230} ry={34} fill="#000" opacity={0.35} />
      <Paw x={-170} y={640 - liftR * 0.4} r={0.8} />
      <Paw x={170} y={640 - liftL * 0.4} r={0.8} />
      <path d="M -150 110 C -205 240 -212 420 -186 560 L 186 560 C 212 420 205 240 150 110 Z" fill={C.fur} {...S} />
      <Vest bottom={560} />
      <Leg x1={-82} y1={470} x2={-86} y2={630 - liftL} />
      <Paw x={-86} y={638 - liftL} />
      <Leg x1={82} y1={470} x2={86} y2={630 - liftR} />
      <Paw x={86} y={638 - liftR} />
      <PibbleHead {...head} />
    </g>
  );
};

/** Pibble panza arriba. Origen: centro del cuerpo. */
export const PibbleBellyUp: React.FC<{
  id: string;
  wag: number;
  kick: number;
  frame: number;
}> = ({id, wag, kick, frame}) => {
  const legs: Array<[number, number, number]> = [
    [-150, -112, -24],
    [-86, -134, -8],
    [104, -132, 12],
  ];
  return (
    <g>
      <ellipse cx={0} cy={132} rx={300} ry={36} fill="#000" opacity={0.35} />
      {/* cola */}
      <g transform={`rotate(${wag} 222 20)`}>
        <path d="M 222 20 C 282 6 318 -32 330 -78" stroke={C.out} strokeWidth={42} strokeLinecap="round" fill="none" />
        <path d="M 222 20 C 282 6 318 -32 330 -78" stroke={C.fur} strokeWidth={30} strokeLinecap="round" fill="none" />
      </g>
      {/* patas traseras y delanteras (detrás del cuerpo) */}
      {legs.map(([x, y, a], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}>
          <rect x={-26} y={-122} width={52} height={136} rx={26} fill={C.fur} {...S} />
          <ellipse cx={0} cy={-124} rx={34} ry={22} fill={C.fur} {...S} />
          <ellipse cx={0} cy={-130} rx={16} ry={8} fill={C.belly} />
        </g>
      ))}
      <g transform={`translate(176 -112) rotate(${24 + kick})`}>
        <rect x={-26} y={-122} width={52} height={136} rx={26} fill={C.fur} {...S} />
        <ellipse cx={0} cy={-124} rx={34} ry={22} fill={C.fur} {...S} />
        <ellipse cx={0} cy={-130} rx={16} ry={8} fill={C.belly} />
      </g>
      {/* cuerpo y panza */}
      <path
        d="M -232 0 C -232 -112 -120 -152 0 -152 C 132 -152 242 -112 242 0 C 242 92 140 132 0 132 C -132 132 -232 92 -232 0 Z"
        fill={C.fur}
        {...S}
      />
      <ellipse cx={14} cy={-46} rx={156} ry={76} fill={C.belly} />
      <circle cx={-30} cy={-60} r={6} fill="#eaa3b2" />
      <circle cx={40} cy={-36} r={5} fill="#eaa3b2" />
      <circle cx={90} cy={-70} r={4} fill="#eaa3b2" />
      <path d="M 120 40 C 150 60 190 50 210 30" stroke={C.furShade} strokeWidth={8} fill="none" strokeLinecap="round" />
      {/* cabeza ladeada, feliz */}
      <g transform={`translate(-318 -18) rotate(${-28 + Math.sin(frame * 0.25) * 3}) scale(0.86)`}>
        <PibbleHead id={id} happyEyes smileOpen={0.45} tongue={0.9} blush={1} ear={Math.sin(frame * 0.5) * 0.4} />
      </g>
    </g>
  );
};

// ------------------------------------------------------------------ POLICÍAS

export type OfficerProps = {
  view?: 'front' | 'back';
  skin?: string;
  shield?: boolean;
  clapPhase?: number | null;
  look?: number;
  mouthO?: number;
  mustache?: boolean;
  blink?: number;
  sweat?: number; // 0-1 posición de la gota de sudor, <0 sin gota
};

const OfficerHeadFront: React.FC<{
  skin: string;
  look: number;
  mouthO: number;
  mustache: boolean;
  blink: number;
  sweat: number;
}> = ({skin, look, mouthO, mustache, blink, sweat}) => (
  <g>
    <ellipse cx={-70} cy={6} rx={14} ry={20} fill={skin} {...S} strokeWidth={5} />
    <ellipse cx={70} cy={6} rx={14} ry={20} fill={skin} {...S} strokeWidth={5} />
    <ellipse cx={0} cy={0} rx={70} ry={78} fill={skin} {...S} />
    {/* ojos */}
    {[-25, 25].map((x) => (
      <g key={x} transform={`translate(${x} 2) scale(1 ${Math.max(0.1, 1 - blink)})`}>
        <ellipse rx={15} ry={17} fill="#fff" stroke={C.out} strokeWidth={4} />
        <circle cx={look * 7} cy={2} r={8} fill={C.out} />
        <circle cx={look * 7 - 3} cy={-1} r={2.5} fill="#fff" />
      </g>
    ))}
    <path d="M -40 -24 L -12 -20 M 40 -24 L 12 -20" stroke={C.hair} strokeWidth={7} strokeLinecap="round" />
    <ellipse cx={0} cy={26} rx={11} ry={9} fill="#000" opacity={0.14} />
    {mustache ? (
      <path d="M -36 44 C -20 30 -6 34 0 40 C 6 34 20 30 36 44 C 22 50 8 48 0 44 C -8 48 -22 50 -36 44 Z" fill={C.hair} />
    ) : null}
    {mouthO > 0.05 ? (
      <ellipse cx={0} cy={56} rx={9 + 5 * mouthO} ry={6 + 10 * mouthO} fill={C.mouth} stroke={C.out} strokeWidth={3} />
    ) : (
      <path d="M -16 58 L 16 58" stroke={C.out} strokeWidth={5} strokeLinecap="round" />
    )}
    {sweat >= 0 ? (
      <path
        d={`M 58 ${-30 + sweat * 50} C 50 ${-12 + sweat * 50} 52 ${-2 + sweat * 50} 60 ${-2 + sweat * 50} C 68 ${
          -2 + sweat * 50
        } 70 ${-12 + sweat * 50} 58 ${-30 + sweat * 50} Z`}
        fill="#9fd4ff"
        stroke={C.out}
        strokeWidth={3}
        opacity={sweat < 0.9 ? 1 : (1 - sweat) * 10}
      />
    ) : null}
    {/* gorra */}
    <path d="M -76 -34 C -82 -112 82 -112 76 -34 Z" fill={C.navy} {...S} />
    <path d="M -86 -36 L 86 -36 L 100 -16 L -100 -16 Z" fill="#111" {...S} strokeWidth={5} />
    <circle cx={0} cy={-62} r={13} fill={C.gold} stroke={C.out} strokeWidth={4} />
  </g>
);

/** Policía de pie. Origen: entre los pies, en el piso. Alto aproximado: 630. */
export const Officer: React.FC<OfficerProps> = ({
  view = 'front',
  skin = C.skin1,
  shield = true,
  clapPhase = null,
  look = 0,
  mouthO = 0,
  mustache = false,
  blink = 0,
  sweat = -1,
}) => {
  const legs = (
    <g>
      <rect x={-54} y={-240} width={46} height={226} fill={C.navyDark} {...S} strokeWidth={5} />
      <rect x={8} y={-240} width={46} height={226} fill={C.navyDark} {...S} strokeWidth={5} />
      <ellipse cx={-34} cy={-12} rx={36} ry={16} fill="#111" />
      <ellipse cx={34} cy={-12} rx={36} ry={16} fill="#111" />
    </g>
  );
  const torso = (
    <g>
      <path d="M -98 -472 C -110 -470 -112 -450 -110 -430 L -100 -232 L 100 -232 L 110 -430 C 112 -450 110 -470 98 -472 Z" fill={C.navy} {...S} />
      <rect x={-102} y={-262} width={204} height={26} fill="#111" />
      <rect x={-16} y={-264} width={32} height={30} rx={4} fill={C.gold} stroke={C.out} strokeWidth={3} />
    </g>
  );
  if (view === 'back') {
    return (
      <g>
        <ellipse cx={0} cy={0} rx={130} ry={22} fill="#000" opacity={0.35} />
        {shield ? (
          <rect x={-132} y={-540} width={264} height={440} rx={22} fill="rgba(175,215,255,0.22)" stroke="rgba(235,245,255,0.75)" strokeWidth={6} />
        ) : null}
        {legs}
        {torso}
        <rect x={-70} y={-450} width={140} height={20} rx={8} fill={C.navyDark} opacity={0.6} />
        <g transform="translate(0 -548)">
          <ellipse cx={0} cy={0} rx={70} ry={78} fill={C.hair} {...S} />
          <path d="M -76 -34 C -82 -112 82 -112 76 -34 Z" fill={C.navy} {...S} />
          <rect x={-60} y={-40} width={120} height={14} rx={6} fill="#111" />
        </g>
      </g>
    );
  }
  const clapping = clapPhase !== null && clapPhase !== undefined;
  const open = clapping ? (Math.sin(clapPhase as number) + 1) / 2 : 0;
  return (
    <g>
      <ellipse cx={0} cy={0} rx={130} ry={22} fill="#000" opacity={0.35} />
      {legs}
      {torso}
      <path d="M -32 -472 L 0 -430 L 32 -472 Z" fill="#cfe1ff" stroke={C.out} strokeWidth={4} />
      <Star x={-50} y={-410} r={22} />
      {clapping ? (
        <g>
          {[-1, 1].map((sgn) => {
            const hx = sgn * (16 + 44 * open);
            return (
              <g key={sgn}>
                <path d={`M ${sgn * 92} -452 L ${sgn * 112} -350 L ${hx} -392`} stroke={C.out} strokeWidth={50} strokeLinecap="round" strokeLinejoin="round" fill="none" />
                <path d={`M ${sgn * 92} -452 L ${sgn * 112} -350 L ${hx} -392`} stroke={C.navy} strokeWidth={38} strokeLinecap="round" strokeLinejoin="round" fill="none" />
                <circle cx={hx} cy={-392} r={23} fill={skin} {...S} strokeWidth={5} />
              </g>
            );
          })}
        </g>
      ) : null}
      {!clapping && !shield ? (
        <g>
          {[-1, 1].map((sgn) => (
            <g key={sgn}>
              <path d={`M ${sgn * 94} -452 L ${sgn * 124} -350 L ${sgn * 118} -262`} stroke={C.out} strokeWidth={50} strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <path d={`M ${sgn * 94} -452 L ${sgn * 124} -350 L ${sgn * 118} -262`} stroke={C.navy} strokeWidth={38} strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <circle cx={sgn * 118} cy={-250} r={23} fill={skin} {...S} strokeWidth={5} />
            </g>
          ))}
        </g>
      ) : null}
      {shield ? (
        <g>
          <rect x={-128} y={-520} width={256} height={430} rx={22} fill="rgba(175,215,255,0.28)" stroke="rgba(235,245,255,0.9)" strokeWidth={6} />
          <rect x={-128} y={-356} width={256} height={46} fill="rgba(24,48,96,0.55)" />
          <path d="M -100 -500 L -60 -500 L -120 -380 L -120 -440 Z" fill="#fff" opacity={0.18} />
          <circle cx={-128} cy={-300} r={24} fill={skin} {...S} strokeWidth={5} />
          <circle cx={128} cy={-300} r={24} fill={skin} {...S} strokeWidth={5} />
        </g>
      ) : null}
      <g transform="translate(0 -548)">
        <OfficerHeadFront skin={skin} look={look} mouthO={mouthO} mustache={mustache} blink={blink} sweat={sweat} />
      </g>
    </g>
  );
};

/** Escudo antimotines tirado en el piso. */
export const ShieldOnFloor: React.FC = () => (
  <g transform="scale(1 0.32)">
    <rect x={-128} y={-215} width={256} height={430} rx={22} fill="rgba(175,215,255,0.3)" stroke="rgba(235,245,255,0.85)" strokeWidth={8} />
  </g>
);

// ------------------------------------------------------------------ ATRACADOR

export const Bucket: React.FC<{foam?: number}> = ({foam = 1}) => (
  <g>
    <path d="M -64 0 L 64 0 L 50 116 C 48 124 -48 124 -50 116 Z" fill="#ffcc2e" {...S} />
    <rect x={-70} y={-8} width={140} height={20} rx={8} fill="#ffdb5c" {...S} strokeWidth={5} />
    <path d="M -40 30 L -34 100" stroke="#fff" strokeWidth={8} opacity={0.35} strokeLinecap="round" />
    {foam > 0 ? (
      <g fill="#fff" stroke={C.out} strokeWidth={4}>
        <circle cx={-44} cy={-12} r={22 * foam} />
        <circle cx={-12} cy={-24} r={28 * foam} />
        <circle cx={22} cy={-16} r={25 * foam} />
        <circle cx={48} cy={-6} r={18 * foam} />
      </g>
    ) : null}
  </g>
);

export const Sponge: React.FC = () => (
  <g>
    <rect x={-50} y={-32} width={100} height={64} rx={18} fill="#ff9cc4" {...S} strokeWidth={5} />
    <circle cx={-22} cy={-8} r={6} fill="#e8749f" />
    <circle cx={6} cy={10} r={7} fill="#e8749f" />
    <circle cx={26} cy={-12} r={5} fill="#e8749f" />
    <circle cx={-30} cy={16} r={4} fill="#e8749f" />
  </g>
);

const StripedArm: React.FC<{d: string}> = ({d}) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke={C.out} strokeWidth={56} />
    <path d={d} stroke="#f2f2f2" strokeWidth={44} />
    <path d={d} stroke="#1b1b22" strokeWidth={44} strokeDasharray="17 17" strokeLinecap="butt" />
  </g>
);

const RobberHead: React.FC<{look: number}> = ({look}) => (
  <g>
    <circle cx={0} cy={0} r={80} fill={C.mask} {...S} />
    <circle cx={0} cy={-86} r={22} fill={C.mask} {...S} strokeWidth={5} />
    <path d="M -76 -26 C -30 -40 30 -40 76 -26" stroke="#2c2c36" strokeWidth={8} fill="none" />
    <rect x={-60} y={-14} width={120} height={50} rx={24} fill={C.robberSkin} stroke={C.out} strokeWidth={4} />
    {[-26, 26].map((x) => (
      <g key={x} transform={`translate(${x} 11)`}>
        <ellipse rx={16} ry={17} fill="#fff" stroke={C.out} strokeWidth={4} />
        <circle cx={look * 6} cy={2} r={8} fill={C.out} />
        <circle cx={look * 6 - 3} cy={-1} r={2.5} fill="#fff" />
      </g>
    ))}
    <path d="M -44 -8 L -12 -2 M 44 -8 L 12 -2" stroke="#7a4a33" strokeWidth={5} strokeLinecap="round" />
    <ellipse cx={0} cy={52} rx={24} ry={16} fill={C.robberSkin} stroke={C.out} strokeWidth={4} />
    <ellipse cx={0} cy={54} rx={9} ry={8} fill={C.mouth} />
  </g>
);

const StripedTorso: React.FC<{id: string; top: number; bottom: number}> = ({id, top, bottom}) => {
  const d = `M -98 ${top} C -112 ${top + 2} -114 ${top + 22} -112 ${top + 42} L -102 ${bottom} L 102 ${bottom} L 112 ${top + 42} C 114 ${top + 22} 112 ${top + 2} 98 ${top} Z`;
  const stripes: number[] = [];
  for (let y = top; y < bottom; y += 36) {
    stripes.push(y);
  }
  return (
    <g>
      <defs>
        <clipPath id={`${id}-torso`}>
          <path d={d} />
        </clipPath>
      </defs>
      <path d={d} fill="#f2f2f2" />
      <g clipPath={`url(#${id}-torso)`}>
        {stripes.map((y) => (
          <rect key={y} x={-130} y={y + 18} width={260} height={18} fill="#1b1b22" />
        ))}
      </g>
      <path d={d} fill="none" {...S} />
    </g>
  );
};

/** Atracador con las manos arriba (balde y esponja). Origen: entre los pies. */
export const RobberHandsUp: React.FC<{id: string; walk: number; frame: number; look?: number}> = ({
  id,
  walk,
  frame,
  look = 0,
}) => {
  const shake = Math.sin(frame * 1.9) * 3;
  const legA = Math.sin(walk) * 14;
  return (
    <g>
      <ellipse cx={0} cy={0} rx={130} ry={22} fill="#000" opacity={0.35} />
      <g transform={`rotate(${legA} -30 -235)`}>
        <rect x={-56} y={-240} width={48} height={226} fill="#22232b" {...S} strokeWidth={5} />
        <ellipse cx={-36} cy={-12} rx={38} ry={17} fill="#111" />
      </g>
      <g transform={`rotate(${-legA} 30 -235)`}>
        <rect x={8} y={-240} width={48} height={226} fill="#22232b" {...S} strokeWidth={5} />
        <ellipse cx={36} cy={-12} rx={38} ry={17} fill="#111" />
      </g>
      <g transform={`translate(${shake} 0)`}>
        <StripedArm d="M -86 -452 L -150 -650" />
        <StripedArm d="M 86 -452 L 150 -650" />
        <StripedTorso id={id} top={-474} bottom={-232} />
        <rect x={-104} y={-262} width={208} height={24} fill="#111" />
        {/* balde colgando de la mano derecha */}
        <g transform="translate(160 -640)">
          <path d="M -60 18 C -52 -40 52 -40 60 18" stroke="#444" strokeWidth={7} fill="none" />
          <g transform="translate(0 20) scale(0.82)">
            <Bucket />
          </g>
        </g>
        <circle cx={150} cy={-668} r={27} fill="#3a3a44" {...S} strokeWidth={5} />
        {/* esponja en la mano izquierda */}
        <g transform="translate(-160 -700) rotate(-12)">
          <Sponge />
        </g>
        <circle cx={-150} cy={-662} r={27} fill="#3a3a44" {...S} strokeWidth={5} />
        <g transform="translate(0 -552)">
          <RobberHead look={look} />
        </g>
      </g>
    </g>
  );
};

/** Atracador de rodillas, frotando con la esponja. Origen: cintura, al nivel de la panza del pibble. */
export const RobberScrub: React.FC<{id: string; scrubX: number; look?: number; layer: 'back' | 'front'}> = ({
  id,
  scrubX,
  look = 0,
  layer,
}) =>
  layer === 'back' ? (
    <g>
      <StripedTorso id={id} top={-260} bottom={-20} />
      <g transform="translate(0 -338)">
        <RobberHead look={look} />
      </g>
    </g>
  ) : (
  <g>
    <StripedArm d={`M -86 -238 L -120 -120 L ${scrubX - 34} -30`} />
    <StripedArm d={`M 86 -238 L 120 -120 L ${scrubX + 34} -30`} />
    <g transform={`translate(${scrubX} -26)`}>
      <Sponge />
    </g>
    <circle cx={scrubX - 34} cy={-34} r={26} fill="#3a3a44" {...S} strokeWidth={5} />
    <circle cx={scrubX + 34} cy={-34} r={26} fill="#3a3a44" {...S} strokeWidth={5} />
  </g>
);

// ------------------------------------------------------------------ PATRULLA Y BANCO

/** Patrulla de lado, mirando a la derecha. Origen: centro, a nivel del piso. */
export const PoliceCar: React.FC<{redOn: boolean; flip?: boolean}> = ({redOn, flip = false}) => {
  const body =
    'M -320 -70 C -322 -120 -300 -150 -250 -158 L -170 -162 L -110 -228 C -100 -238 -90 -240 -78 -240 L 120 -240 C 138 -240 150 -234 160 -222 L 215 -162 L 280 -156 C 315 -150 330 -120 328 -80 L 326 -60 C 326 -45 315 -38 300 -38 L -300 -38 C -315 -38 -320 -50 -320 -70 Z';
  return (
    <g transform={flip ? 'scale(-1 1)' : undefined}>
      <ellipse cx={0} cy={0} rx={340} ry={26} fill="#000" opacity={0.45} />
      <circle cx={-40} cy={-252} r={redOn ? 150 : 60} fill={C.red} opacity={redOn ? 0.55 : 0.12} filter="url(#desenfoque40)" />
      <circle cx={40} cy={-252} r={!redOn ? 150 : 60} fill={C.blue} opacity={!redOn ? 0.55 : 0.12} filter="url(#desenfoque40)" />
      <path d={body} fill="#14161e" />
      <path d="M -176 -160 L 214 -160 L 226 -62 L -182 -62 Z" fill="#eef1f6" />
      <path d="M -166 -162 L -106 -226 L 118 -226 L 206 -162 Z" fill="#eef1f6" />
      <path d="M -140 -168 L -98 -214 L 0 -214 L 0 -168 Z" fill="#26324d" />
      <path d="M 14 -168 L 14 -214 L 112 -214 L 178 -168 Z" fill="#26324d" />
      <path d="M -120 -172 L -96 -204 L -78 -204 L -102 -172 Z" fill="#fff" opacity={0.25} />
      <rect x={-300} y={-112} width={622} height={14} fill={C.blue} />
      <Star x={20} y={-128} r={22} />
      <path d={body} fill="none" {...S} />
      <path d="M 18 -160 L 22 -62" stroke={C.out} strokeWidth={4} />
      <circle cx={-205} cy={-44} r={50} fill="#0d0e12" {...S} />
      <circle cx={-205} cy={-44} r={22} fill="#9aa2b1" />
      <circle cx={215} cy={-44} r={50} fill="#0d0e12" {...S} />
      <circle cx={215} cy={-44} r={22} fill="#9aa2b1" />
      <ellipse cx={322} cy={-112} rx={10} ry={16} fill="#ffe9a6" />
      <ellipse cx={360} cy={-112} rx={60} ry={30} fill="#ffe9a6" opacity={0.35} filter="url(#desenfoque20)" />
      <rect x={-328} y={-130} width={12} height={28} fill={C.red} />
      <rect x={-80} y={-260} width={80} height={22} rx={6} fill={redOn ? '#ff5a6b' : '#7a1520'} stroke={C.out} strokeWidth={4} />
      <rect x={0} y={-260} width={80} height={22} rx={6} fill={!redOn ? '#6aa2ff' : '#14306b'} stroke={C.out} strokeWidth={4} />
    </g>
  );
};

/** Fachada del banco. Origen: centro, al pie de las escaleras. `open` abre las puertas (0-1). */
export const Bank: React.FC<{open?: number}> = ({open = 0}) => {
  const columns = [-232, -112, 112, 232];
  const doorW = 72;
  return (
    <g>
      {/* escalones */}
      <rect x={-370} y={-32} width={740} height={32} fill="#56627f" {...S} strokeWidth={5} />
      <rect x={-340} y={-62} width={680} height={30} fill="#606d8c" {...S} strokeWidth={5} />
      <rect x={-310} y={-92} width={620} height={30} fill="#6a7899" {...S} strokeWidth={5} />
      {/* fachada */}
      <rect x={-296} y={-566} width={592} height={474} fill="#46557a" {...S} />
      {/* interior iluminado detrás de las puertas */}
      <rect x={-doorW} y={-346} width={doorW * 2} height={254} fill="#ffe0a0" />
      <rect x={-doorW} y={-346} width={doorW * 2} height={254} fill="#fff4d6" opacity={open} />
      {/* puertas */}
      <g transform={`translate(${-doorW} 0) scale(${1 - 0.82 * open} 1)`}>
        <rect x={0} y={-346} width={doorW} height={254} fill="#3b2a2f" {...S} strokeWidth={5} />
        <rect x={14} y={-326} width={doorW - 28} height={120} rx={6} fill="#ffd98a" opacity={0.55} />
        <circle cx={doorW - 14} cy={-200} r={7} fill={C.gold} />
      </g>
      <g transform={`translate(${doorW} 0) scale(${-(1 - 0.82 * open)} 1)`}>
        <rect x={0} y={-346} width={doorW} height={254} fill="#3b2a2f" {...S} strokeWidth={5} />
        <rect x={14} y={-326} width={doorW - 28} height={120} rx={6} fill="#ffd98a" opacity={0.55} />
        <circle cx={doorW - 14} cy={-200} r={7} fill={C.gold} />
      </g>
      <path d={`M ${-doorW - 14} -346 L ${doorW + 14} -346 L ${doorW + 14} -370 L ${-doorW - 14} -370 Z`} fill="#5d6c92" {...S} strokeWidth={5} />
      {/* ventanas */}
      {[-172, 172].map((x) => (
        <g key={x}>
          <path d={`M ${x - 34} -330 L ${x - 34} -430 C ${x - 34} -470 ${x + 34} -470 ${x + 34} -430 L ${x + 34} -330 Z`} fill="#ffd47a" {...S} strokeWidth={5} />
          <path d={`M ${x} -330 L ${x} -462 M ${x - 34} -400 L ${x + 34} -400`} stroke={C.out} strokeWidth={4} />
        </g>
      ))}
      {/* columnas */}
      {columns.map((x) => (
        <g key={x}>
          <rect x={x - 28} y={-520} width={56} height={428} fill="#8494b6" {...S} strokeWidth={5} />
          <rect x={x - 12} y={-520} width={10} height={428} fill="#9fb0d2" />
          <rect x={x - 38} y={-540} width={76} height={22} fill="#97a7c8" {...S} strokeWidth={5} />
          <rect x={x - 38} y={-110} width={76} height={20} fill="#97a7c8" {...S} strokeWidth={5} />
        </g>
      ))}
      {/* frontón y letrero */}
      <rect x={-326} y={-600} width={652} height={40} fill="#5b6a8f" {...S} />
      <path d="M -330 -600 L 0 -740 L 330 -600 Z" fill="#53628a" {...S} />
      <rect x={-130} y={-690} width={260} height={64} rx={8} fill="#1d2440" stroke={C.gold} strokeWidth={5} />
      <text x={0} y={-642} textAnchor="middle" fontFamily="Playfair Display" fontWeight={900} fontSize={50} letterSpacing={8} fill={C.gold}>
        BANCO
      </text>
    </g>
  );
};
