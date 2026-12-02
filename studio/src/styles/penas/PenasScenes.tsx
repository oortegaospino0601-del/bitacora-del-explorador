// Escenas de la historia (todas ilustradas con código, personajes inventados).
import React from 'react';
import {interpolate} from 'remotion';
import {C, Cam, Defs, Dust, Heart, Her, Lines, Mask, OpenBook, Phone, SceneProps, Stander, Svg, Writer, clamp01, ease, easeOut, lerp, ramp, rnd} from './kit';

// ---------- fondo de cuarto nocturno reutilizable ----------
const NightWall: React.FC<{id: string; tint?: number}> = ({id, tint = 0}) => (
  <>
    <defs>
      <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={tint ? '#2c3552' : '#1e2236'} />
        <stop offset="100%" stopColor="#3a2c24" />
      </linearGradient>
    </defs>
    <rect x={-400} y={-400} width={1880} height={2720} fill={`url(#${id}-wall)`} />
  </>
);

// ============ 1. GANCHO: la libreta se abre sola y suelta sombras ============
export const SceneHook: React.FC<SceneProps> = ({f: f0, d}) => {
  const f = f0 + 6; // arranca con la animación ya en marcha (nada estático en el fotograma 0)
  const id = 'hk';
  const cover = ramp(f, 0, 16, 0, 1, easeOut); // tapa abriéndose
  const camS = interpolate(f, [0, d + 6], [1.55, 1.02], {extrapolateRight: 'clamp', easing: easeOut});
  const camR = interpolate(f, [0, d + 6], [-9, 2], {extrapolateRight: 'clamp', easing: easeOut});
  const camY = interpolate(f, [0, d + 6], [60, -40], {extrapolateRight: 'clamp'});
  const cx = 540;
  const cy = 820;
  const W = 300;
  const H = 410;
  const pages = 9;
  const shadows = [
    {kind: 'couple', dx: -380, dy: -520, s: 1.1, delay: 6},
    {kind: 'mask', dx: 360, dy: -560, s: 1.0, delay: 10},
    {kind: 'door', dx: -330, dy: 260, s: 1.0, delay: 14},
    {kind: 'phone', dx: 380, dy: 220, s: 0.9, delay: 18},
    {kind: 'bird', dx: 40, dy: -720, s: 1.2, delay: 22},
    {kind: 'couple', dx: 420, dy: -140, s: 0.7, delay: 30},
  ];
  return (
    <Cam s={camS} r={camR} y={camY} oy={cy}>
      <Svg>
        <Defs id={id} />
        {/* escritorio de madera visto desde arriba */}
        <rect x={-500} y={-500} width={2080} height={2920} fill="#2d1f16" />
        {Array.from({length: 18}).map((_, i) => (
          <path key={i} d={`M-500,${i * 160 - 300} C200,${i * 160 - 260} 700,${i * 160 - 340} 1580,${i * 160 - 290}`} stroke="#3a2a1d" strokeWidth={6} fill="none" opacity={0.6} />
        ))}
        <ellipse cx={cx - 120} cy={cy - 220} rx={900} ry={760} fill={`url(#${id}-lamp)`} opacity={0.95} />
        {/* lápiz y taza */}
        <rect x={cx + 360} y={cy + 140} width={22} height={240} rx={8} fill={C.beanie} transform={`rotate(24 ${cx + 370} ${cy + 260})`} />
        <circle cx={cx - 430} cy={cy + 330} r={80} fill="#4a3528" />
        <circle cx={cx - 430} cy={cy + 330} r={62} fill="#20150f" />
        {/* libreta: tapa trasera + páginas */}
        <rect x={cx - W - 16} y={cy - H / 2 - 12} width={W * 2 + 32} height={H + 24} rx={14} fill="#5a3324" opacity={cover} />
        <rect x={cx} y={cy - H / 2} width={W} height={H} rx={6} fill={C.paper2} />
        <rect x={cx - W} y={cy - H / 2} width={W} height={H} rx={6} fill={C.paper} opacity={cover} />
        {/* resplandor que sale de las páginas */}
        <ellipse cx={cx} cy={cy} rx={520} ry={430} fill={`url(#${id}-halo)`} opacity={ramp(f, 4, 30, 0.2, 0.85)} />
        {/* páginas pasando rápido (giran sobre el lomo) */}
        {Array.from({length: pages}).map((_, i) => {
          const st = 6 + i * 3.2;
          const p = ramp(f, st, st + 9, 0, 1);
          if (p <= 0 || p >= 1) return null;
          const k = Math.cos(p * Math.PI);
          return (
            <g key={i} transform={`translate(${cx},0) scale(${k},1) translate(${-cx},0)`}>
              <rect x={cx} y={cy - H / 2 + 2} width={W - 4} height={H - 4} rx={6} fill={k > 0 ? C.paper : C.paperDark} />
              <Lines x={cx + 30} y={cy - H / 2 + 50} w={W - 80} n={9} gap={34} color={C.sepia} hgt={6} seed={i + 4} />
            </g>
          );
        })}
        {/* tapa delantera abriéndose */}
        {cover < 1 && (
          <g transform={`translate(${cx},0) scale(${Math.cos(cover * Math.PI)},1) translate(${-cx},0)`}>
            <rect x={cx} y={cy - H / 2 - 12} width={W + 16} height={H + 24} rx={14} fill={Math.cos(cover * Math.PI) > 0 ? '#6b3c2a' : '#4a2a1d'} />
          </g>
        )}
        {/* sombras-recuerdo que escapan y recorren la habitación */}
        {shadows.map((sh, i) => {
          const t = clamp01((f - sh.delay) / 70);
          if (t <= 0) return null;
          const e = easeOut(t);
          const x = cx + sh.dx * e + Math.sin((f + i * 30) / 12) * 26;
          const y = cy + sh.dy * e + Math.cos((f + i * 20) / 14) * 18;
          const sc = sh.s * (0.3 + 0.9 * e);
          const op = Math.min(1, t * 4) * 0.82;
          return (
            <g key={i} transform={`translate(${x},${y}) scale(${sc}) rotate(${Math.sin((f + i * 9) / 16) * 8})`} opacity={op} filter={`url(#${id}-smoke)`}>
              <ShadowShape kind={sh.kind} />
            </g>
          );
        })}
        {/* estela de humo desde el lomo */}
        {Array.from({length: 10}).map((_, i) => {
          const t = ((f * 1.6 + i * 14) % 90) / 90;
          return <circle key={i} cx={cx + Math.sin(i * 2 + f / 9) * 60 * t} cy={cy - t * 520} r={30 + t * 70} fill="#0f0b08" opacity={(1 - t) * 0.35} filter={`url(#${id}-smoke)`} />;
        })}
        <Dust f={f} n={30} color={C.lampGlow} seed={5} />
      </Svg>
    </Cam>
  );
};

const ShadowShape: React.FC<{kind: string}> = ({kind}) => {
  const k = '#0d0907';
  if (kind === 'couple')
    return (
      <g fill={k}>
        <circle cx={-46} cy={-120} r={34} />
        <path d="M-90,60 C-96,-40 -80,-80 -46,-84 C-12,-80 4,-40 -6,60 Z" />
        <circle cx={46} cy={-116} r={32} />
        <path d="M8,60 C2,-40 14,-80 46,-82 C80,-80 96,-40 90,60 Z" />
        <path d="M-10,-20 C0,-10 10,-10 14,-20" stroke={k} strokeWidth={14} />
      </g>
    );
  if (kind === 'mask') return <Mask x={0} y={0} s={1.5} color={k} />;
  if (kind === 'door')
    return (
      <g fill={k}>
        <rect x={-70} y={-140} width={140} height={260} rx={10} />
      </g>
    );
  if (kind === 'phone') return <rect x={-50} y={-100} width={100} height={200} rx={18} fill={k} />;
  return <path d="M-90,0 C-50,-40 -20,-30 0,0 C20,-30 50,-40 90,0 C50,-14 20,-6 0,16 C-20,-6 -50,-14 -90,0 Z" fill={k} />;
};

// ============ 2. CUARTO DE NOCHE: abre la libreta ============
export const SceneRoom: React.FC<SceneProps> = ({f, d}) => {
  const id = 'rm';
  const t = f / d;
  // grúa lateral + acercamiento con paralaje (fondo lento, primer plano rápido)
  const bgX = lerp(30, -30, ease(t));
  const fgX = lerp(110, -90, ease(t));
  const s = lerp(1.0, 1.12, ease(t));
  const flicker = 0.9 + Math.sin(f / 3) * 0.04 + Math.sin(f / 7) * 0.03;
  return (
    <Cam s={s} oy={980}>
      <Svg>
        <Defs id={id} />
        <g transform={`translate(${bgX},0)`}>
          <NightWall id={id} />
          {/* ventana con ciudad genérica */}
          <rect x={600} y={300} width={360} height={470} rx={10} fill="#0e1424" stroke="#4a3a2c" strokeWidth={18} />
          <circle cx={860} cy={390} r={34} fill="#f1e7c9" />
          <circle cx={846} cy={380} r={32} fill="#0e1424" />
          {Array.from({length: 7}).map((_, i) => (
            <rect key={i} x={612 + i * 50} y={600 - rnd(i, 4) * 160} width={46} height={400} fill="#1a2238" />
          ))}
          {Array.from({length: 14}).map((_, i) => (
            <rect key={i} x={624 + (i % 7) * 50} y={640 - rnd(i % 7, 4) * 140 + Math.floor(i / 7) * 50} width={10} height={14} fill={C.lamp} opacity={rnd(i, 8) > 0.5 ? 0.8 : 0.15} />
          ))}
          <line x1={780} y1={300} x2={780} y2={770} stroke="#4a3a2c" strokeWidth={10} />
          {/* repisa con libros */}
          <rect x={90} y={420} width={330} height={14} fill="#4a3528" />
          {Array.from({length: 7}).map((_, i) => (
            <rect key={i} x={104 + i * 42} y={420 - 80 - rnd(i, 2) * 40} width={34} height={80 + rnd(i, 2) * 40} fill={[C.sepiaDeep, '#5a3a4a', '#40566a', C.sepia][i % 4]} />
          ))}
        </g>
        {/* cono de luz de la lámpara */}
        <path d={`M300,760 L-60,1300 L780,1300 Z`} fill={C.lampGlow} opacity={0.16 * flicker} transform={`translate(${fgX * 0.6},0)`} />
        <g transform={`translate(${fgX},0)`}>
          {/* escritorio */}
          <rect x={-200} y={1120} width={1500} height={40} fill="#5a3f2b" />
          <rect x={-200} y={1160} width={1500} height={800} fill="#2a1d15" />
          {/* lámpara */}
          <rect x={250} y={1104} width={110} height={18} rx={6} fill="#2e2a26" />
          <path d="M300,1104 L330,880 L280,800" stroke="#2e2a26" strokeWidth={12} fill="none" />
          <path d="M220,830 L330,760 L370,830 Z" fill="#c66a3c" />
          <ellipse cx={300} cy={860} rx={180} ry={140} fill={`url(#${id}-halo)`} opacity={flicker} />
          {/* libreta abierta sobre el escritorio, emite luz */}
          <ellipse cx={560} cy={1106} rx={240} ry={60} fill={C.lampGlow} opacity={0.35 + 0.25 * ramp(f, 10, 60)} filter={`url(#${id}-glow)`} />
          <path d="M440,1118 L560,1100 L680,1118 L680,1124 L440,1124 Z" fill={C.paper} />
          <Writer x={830} y={1150} s={1.05} f={f} lean={-8} flip />
        </g>
        <Dust f={f} n={22} x0={0} y0={700} w={900} h={600} seed={7} />
      </Svg>
    </Cam>
  );
};

// ============ 3. VIDEOLLAMADA QUE SE CORTA ============
export const SceneCall: React.FC<SceneProps> = ({f, d}) => {
  const id = 'cl';
  const t = f / d;
  const glitch = f > d * 0.45 && f < d * 0.62;
  const frozen = f >= d * 0.62;
  const camY = lerp(260, -40, ease(clamp01(t * 1.6)));
  const camR = lerp(6, -2, ease(t));
  const PW = 470;
  const PH = 900;
  return (
    <Cam y={camY} r={camR} s={1.02}>
      <Svg>
        <Defs id={id} />
        {/* fondo: cuarto desenfocado con bokeh */}
        <rect x={-300} y={-300} width={1680} height={2520} fill="#151a29" />
        {Array.from({length: 9}).map((_, i) => (
          <circle key={i} cx={rnd(i, 3) * 1080} cy={300 + rnd(i, 5) * 1300} r={60 + rnd(i, 6) * 90} fill={i % 3 ? C.lamp : '#6d87b8'} opacity={0.12} filter={`url(#${id}-glow)`} />
        ))}
        {/* luz azul del celular sobre su rostro (silueta arriba) */}
        <ellipse cx={540} cy={250} rx={420} ry={300} fill={`url(#${id}-blue)`} opacity={frozen ? 0.25 : 0.55} />
        <g transform="translate(540,200)">
          <ellipse cx={0} cy={0} rx={130} ry={150} fill="#2a2430" />
          <path d="M-140,-20 C-150,-140 -40,-200 30,-190 C120,-180 150,-90 140,-30 Z" fill={C.beanie} opacity={0.85} />
        </g>
        <Phone x={540 - PW / 2} y={360} w={PW} h={PH} clipId={`${id}-clip`} screen="#2b2622">
          {/* video de ella: luz de día al otro lado */}
          <rect x={0} y={0} width={PW} height={PH} fill={C.peach} />
          <rect x={40} y={80} width={260} height={360} fill="#fbe1b8" stroke="#d9a877" strokeWidth={10} />
          <circle cx={240} cy={150} r={40} fill="#fff1cf" />
          <g transform={glitch ? `translate(${(rnd(f, 3) - 0.5) * 40},0)` : undefined}>
            <Her x={PW / 2} y={PH + 40} s={1.35} f={frozen ? 0 : f} bust />
          </g>
          {glitch &&
            Array.from({length: 8}).map((_, i) => (
              <rect key={i} x={(rnd(i + f, 2) - 0.3) * 120} y={rnd(i + f, 7) * PH} width={PW} height={20 + rnd(i, f) * 60} fill={i % 2 ? '#7f9b85' : C.peach} opacity={0.75} />
            ))}
          {frozen && (
            <>
              <rect x={0} y={0} width={PW} height={PH} fill="#1b1d24" opacity={ramp(f, d * 0.62, d * 0.72, 0, 0.78)} />
              <g transform={`translate(${PW / 2},${PH / 2 - 40}) rotate(${f * 9})`}>
                {Array.from({length: 10}).map((_, i) => (
                  <circle key={i} cx={Math.cos((i / 10) * Math.PI * 2) * 46} cy={Math.sin((i / 10) * Math.PI * 2) * 46} r={8} fill={C.cream} opacity={0.15 + (i / 10) * 0.85} />
                ))}
              </g>
            </>
          )}
          {/* miniatura de él */}
          <rect x={PW - 150} y={PH - 250} width={120} height={170} rx={16} fill="#1c2540" />
          <circle cx={PW - 90} cy={PH - 175} r={28} fill={C.beanie} />
          {/* botones de llamada (sin texto) */}
          <circle cx={PW / 2} cy={PH - 70} r={36} fill={C.live} opacity={frozen ? 1 : 0.85} />
          <rect x={PW / 2 - 18} y={PH - 74} width={36} height={10} rx={5} fill="#fff" />
        </Phone>
        {/* manos sosteniendo */}
        <path d="M250,1180 C230,1260 250,1400 300,1480 L420,1480 C380,1400 340,1300 330,1220 Z" fill={C.skin} />
        <path d="M830,1180 C850,1260 830,1400 780,1480 L660,1480 C700,1400 740,1300 750,1220 Z" fill={C.skin} />
        <path d="M200,1460 L880,1460 L980,1980 L100,1980 Z" fill={C.hoodie} />
      </Svg>
    </Cam>
  );
};

// ============ 4. HUSOS HORARIOS: noche él / amanecer ella ============
export const SceneZones: React.FC<SceneProps> = ({f, d}) => {
  const id = 'zn';
  const t = f / d;
  const truck = lerp(70, -70, ease(t));
  const split = 540 + Math.sin(f / 30) * 30;
  const lightOff = ramp(f, d * 0.15, d * 0.3);
  const sunUp = ramp(f, 0, d, 0, 1, easeOut);
  return (
    <Cam x={truck} s={1.08}>
      <Svg>
        <Defs id={id} />
        <defs>
          <clipPath id={`${id}-L`}>
            <path d={`M-300,-300 L${split + 80},-300 L${split - 80},2300 L-300,2300 Z`} />
          </clipPath>
          <clipPath id={`${id}-R`}>
            <path d={`M${split + 80},-300 L1500,-300 L1500,2300 L${split - 80},2300 Z`} />
          </clipPath>
          <linearGradient id={`${id}-day`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7f9bc4" />
            <stop offset="60%" stopColor={C.peach} />
            <stop offset="100%" stopColor={C.gold} />
          </linearGradient>
        </defs>
        {/* lado de él: noche */}
        <g clipPath={`url(#${id}-L)`}>
          <rect x={-300} y={-300} width={1600} height={2600} fill={C.night} />
          {Array.from({length: 40}).map((_, i) => (
            <circle key={i} cx={-200 + rnd(i, 2) * 900} cy={rnd(i, 3) * 1100} r={1.5 + rnd(i, 4) * 2.5} fill="#fff" opacity={0.3 + 0.5 * Math.abs(Math.sin((f + i * 10) / 15))} />
          ))}
          <circle cx={200} cy={430} r={70} fill="#f1e7c9" />
          <circle cx={174} cy={410} r={66} fill={C.night} />
          <rect x={-100} y={820} width={800} height={1300} fill="#1a1f30" />
          <rect x={60} y={900} width={320} height={300} fill={lightOff < 1 ? C.lamp : '#0f1422'} opacity={1 - lightOff * 0.85} />
          <g transform="translate(220,1200)">
            <Stander x={0} y={0} s={0.55} f={f} pose="phone" tone={C.hoodieDark} />
          </g>
          {/* burbuja enviada que sale de su lado */}
        </g>
        {/* lado de ella: amanecer */}
        <g clipPath={`url(#${id}-R)`}>
          <rect x={300} y={-300} width={1300} height={2600} fill={`url(#${id}-day)`} />
          <circle cx={880} cy={lerp(1000, 520, sunUp)} r={110} fill="#fff1c9" />
          <circle cx={880} cy={lerp(1000, 520, sunUp)} r={220} fill={`url(#${id}-halo)`} />
          <rect x={480} y={820} width={900} height={1300} fill="#c98f6a" />
          <rect x={660} y={900} width={320} height={300} fill="#fff4dc" opacity={0.9} />
          <g transform="translate(820,1200)">
            <Her x={0} y={0} s={0.55} f={f} />
          </g>
        </g>
        {/* línea divisoria luminosa */}
        <path d={`M${split + 80},-300 L${split - 80},2300`} stroke={C.cream} strokeWidth={6} opacity={0.7} />
        {/* mensajes (burbujas sin texto) que cruzan de un lado al otro */}
        {[0, 1, 2].map((i) => {
          const p = clamp01((f - i * (d / 3.4)) / (d / 2.6));
          if (p <= 0 || p >= 1) return null;
          const fromLeft = i % 2 === 0;
          const x = fromLeft ? lerp(260, 820, p) : lerp(820, 260, p);
          const y = 760 - Math.sin(p * Math.PI) * 220;
          return (
            <g key={i} transform={`translate(${x},${y}) scale(${0.8 + Math.sin(p * Math.PI) * 0.3})`} opacity={Math.sin(p * Math.PI)}>
              <rect x={-90} y={-40} width={180} height={80} rx={30} fill={fromLeft ? '#3e5a8a' : C.cream} />
              <rect x={-60} y={-12} width={120} height={10} rx={5} fill={fromLeft ? C.cream : C.sepiaDeep} opacity={0.8} />
              <rect x={-60} y={8} width={80} height={10} rx={5} fill={fromLeft ? C.cream : C.sepiaDeep} opacity={0.6} />
            </g>
          );
        })}
      </Svg>
    </Cam>
  );
};

// ============ 5. GALERÍA DE FOTOS VIEJAS → deseo de calma ============
export const SceneGallery: React.FC<SceneProps> = ({f, d}) => {
  const id = 'gl';
  const t = f / d;
  const scroll = lerp(0, 560, ease(clamp01(t * 1.7)));
  const zoomT = ease(ramp(f, d * 0.5, d * 0.85));
  const PW = 560;
  const PH = 1080;
  const tile = 170;
  const target = {x: 15 + tile + 15, y: 15 + 4 * (tile + 15) - 560};
  return (
    <Cam s={lerp(1, 1.06, t)} r={lerp(-3, 2, t)}>
      <Svg>
        <Defs id={id} />
        <rect x={-300} y={-300} width={1680} height={2520} fill="#1a1622" />
        <ellipse cx={540} cy={900} rx={600} ry={700} fill={`url(#${id}-blue)`} opacity={0.25} />
        <Phone x={540 - PW / 2} y={300} w={PW} h={PH} clipId={`${id}-clip`} screen="#16131a">
          <g transform={`translate(0,${-scroll})`}>
            {Array.from({length: 27}).map((_, i) => {
              const col = i % 3;
              const row = Math.floor(i / 3);
              const x = 15 + col * (tile + 15);
              const y = 15 + row * (tile + 15);
              return <OldPhoto key={i} x={x} y={y} w={tile} h={tile} seed={i} f={f} />;
            })}
          </g>
          {/* una foto se agranda: los dos frente al mar, y de ella sale un pájaro de luz */}
          {zoomT > 0 && (
            <g>
              <rect x={0} y={0} width={PW} height={PH} fill="#000" opacity={zoomT * 0.6} />
              <g transform={`translate(${lerp(target.x, 0, zoomT)},${lerp(target.y, 220, zoomT)}) scale(${lerp(1, PW / tile, zoomT)})`}>
                <OldPhoto x={0} y={0} w={tile} h={tile} seed={13} f={f} sea />
              </g>
            </g>
          )}
        </Phone>
        {/* pájaro de luz que vuela hacia el horizonte */}
        {(() => {
          const p = ramp(f, d * 0.68, d, 0, 1, ease);
          if (p <= 0) return null;
          const x = lerp(540, 900, p);
          const y = lerp(820, 420, p) - Math.sin(p * Math.PI) * 120;
          const flap = Math.sin(f / 2.5) * 18;
          return (
            <g transform={`translate(${x},${y}) scale(${1.4 - p * 0.6})`}>
              <circle r={70} fill={`url(#${id}-halo)`} />
              <path d={`M-60,${flap} C-30,-20 -10,-10 0,4 C10,-10 30,-20 60,${flap} C30,0 12,8 0,22 C-12,8 -30,0 -60,${flap} Z`} fill={C.cream} />
            </g>
          );
        })()}
        {/* dedo que desliza */}
        <g transform={`translate(${760 + Math.sin(f / 10) * 10},${lerp(1300, 900, clamp01(((f % 40) / 40)))})`} opacity={1 - zoomT}>
          <path d="M0,0 C-30,10 -40,80 -30,200 L40,200 C40,120 30,20 0,0 Z" fill={C.skin} />
        </g>
      </Svg>
    </Cam>
  );
};

const OldPhoto: React.FC<{x: number; y: number; w: number; h: number; seed: number; f: number; sea?: boolean}> = ({x, y, w, h, seed, f, sea}) => {
  const kind = sea ? 0 : seed % 5;
  const tone = ['#c9a77a', '#b8936a', '#d3b689', '#a88660', '#c19d71'][seed % 5];
  return (
    <g transform={`translate(${x},${y})`}>
      <rect x={0} y={0} width={w} height={h} rx={10} fill={tone} />
      {kind === 0 && (
        <>
          <rect x={0} y={h * 0.55} width={w} height={h * 0.45} fill="#8e6f52" />
          <path d={`M0,${h * 0.58} Q${w / 4},${h * 0.55 + Math.sin(f / 10) * 3} ${w / 2},${h * 0.58} T${w},${h * 0.58}`} stroke="#e8d3ae" strokeWidth={2} fill="none" />
          <circle cx={w * 0.75} cy={h * 0.3} r={w * 0.1} fill="#f2dfb8" />
          <g fill="#3a2a1e">
            <circle cx={w * 0.42} cy={h * 0.46} r={w * 0.05} />
            <rect x={w * 0.37} y={h * 0.5} width={w * 0.1} height={h * 0.22} rx={4} />
            <circle cx={w * 0.56} cy={h * 0.46} r={w * 0.05} />
            <rect x={w * 0.51} y={h * 0.5} width={w * 0.1} height={h * 0.22} rx={4} />
          </g>
        </>
      )}
      {kind === 1 && (
        <g fill="#5a4030">
          <rect x={w * 0.2} y={h * 0.5} width={w * 0.6} height={h * 0.3} rx={6} />
          <circle cx={w * 0.5} cy={h * 0.4} r={w * 0.12} fill="#efe2c6" />
        </g>
      )}
      {kind === 2 && (
        <g fill="#6b4f39">
          {Array.from({length: 5}).map((_, i) => (
            <rect key={i} x={i * (w / 5)} y={h * (0.4 + rnd(i, seed) * 0.3)} width={w / 5 - 4} height={h} />
          ))}
        </g>
      )}
      {kind === 3 && (
        <g>
          <path d={`M${w * 0.3},${h * 0.8} C${w * 0.3},${h * 0.4} ${w * 0.7},${h * 0.4} ${w * 0.7},${h * 0.8} Z`} fill="#6a3a2a" />
          <circle cx={w * 0.5} cy={h * 0.42} r={w * 0.13} fill="#6a3a2a" />
        </g>
      )}
      {kind === 4 && (
        <g>
          <circle cx={w * 0.5} cy={h * 0.55} r={w * 0.22} fill="#efe2c6" />
          <circle cx={w * 0.5} cy={h * 0.55} r={w * 0.15} fill="#6b4a33" />
        </g>
      )}
      <rect x={0} y={0} width={w} height={h} rx={10} fill="#3a2416" opacity={0.15} />
    </g>
  );
};

// ============ 6. ERRORES: pasillo de puertas cerradas, máscaras ============
export const SceneMistakes: React.FC<SceneProps> = ({f, d}) => {
  const id = 'ms';
  const t = f / d;
  const push = lerp(1.0, 1.18, ease(t));
  const dutch = Math.sin(f / 22) * 3.2;
  const shadowGrow = lerp(0.9, 1.35, ease(t));
  return (
    <Cam s={push} r={dutch} oy={1000}>
      <Svg>
        <Defs id={id} />
        <rect x={-300} y={-300} width={1680} height={2520} fill="#17131a" />
        {/* pasillo en perspectiva */}
        <path d="M-300,1700 L380,1160 L700,1160 L1380,1700 Z" fill="#2a2018" />
        <path d="M-300,200 L380,560 L380,1160 L-300,1700 Z" fill="#221b20" />
        <path d="M1380,200 L700,560 L700,1160 L1380,1700 Z" fill="#1d171c" />
        <rect x={380} y={560} width={320} height={600} fill="#2b2328" />
        {/* puertas cerradas a los lados, con luz por debajo */}
        {[0, 1, 2].map((i) => {
          const k = 1 - i * 0.28;
          const lx = 60 + i * 110;
          const rx = 1020 - i * 110;
          const top = 520 + i * 90;
          const bot = 1360 - i * 70;
          return (
            <g key={i}>
              <path d={`M${lx},${top} L${lx + 70 * k},${top + 40 * k} L${lx + 70 * k},${bot - 30 * k} L${lx},${bot} Z`} fill="#3b2a22" stroke="#120e0c" strokeWidth={4} />
              <path d={`M${rx},${top} L${rx - 70 * k},${top + 40 * k} L${rx - 70 * k},${bot - 30 * k} L${rx},${bot} Z`} fill="#33251e" stroke="#120e0c" strokeWidth={4} />
              <path d={`M${lx},${bot} L${lx + 70 * k},${bot - 30 * k}`} stroke={C.lamp} strokeWidth={4} opacity={0.4 + 0.3 * Math.sin((f + i * 20) / 9)} />
            </g>
          );
        })}
        {/* su sombra enorme en la pared del fondo */}
        <g transform={`translate(540,1160) scale(${shadowGrow}) `} opacity={0.75} filter={`url(#${id}-soft)`}>
          <path d="M-120,0 C-140,-260 -110,-420 0,-440 C110,-420 140,-260 120,0 Z" fill="#070506" />
          <circle cx={0} cy={-500} r={80} fill="#070506" />
        </g>
        <Stander x={540} y={1300} s={0.62} f={f} tone={C.hoodieDark} />
        {/* máscaras flotando alrededor */}
        {Array.from({length: 6}).map((_, i) => {
          const a = (i / 6) * Math.PI * 2 + f / 45;
          const r = 300 + Math.sin(f / 20 + i) * 30;
          const op = ramp(f, i * 4, i * 4 + 16) * 0.9;
          return <Mask key={i} x={540 + Math.cos(a) * r} y={900 + Math.sin(a) * r * 0.6} s={0.6 + rnd(i, 3) * 0.4} r={Math.sin(f / 15 + i) * 14} op={op} color={i % 2 ? C.paper : C.paperDark} />;
        })}
        <rect x={-400} y={1690} width={1880} height={700} fill="#2a2018" />
        {/* niebla oscura a ras de suelo */}
        {Array.from({length: 8}).map((_, i) => (
          <ellipse key={i} cx={((i * 180 + f * 2) % 1400) - 160} cy={1420 + rnd(i, 2) * 160} rx={300} ry={60} fill="#0b0809" opacity={0.18} filter={`url(#${id}-glow)`} />
        ))}
      </Svg>
    </Cam>
  );
};

// ============ 7. VACÍOS: marcos que ya no están, una puerta que se cierra ============
export const SceneVoids: React.FC<SceneProps> = ({f, d}) => {
  const id = 'vd';
  const t = f / d;
  const s = lerp(1.5, 1.0, ease(t)); // se aleja desde un marco vacío
  const door = ramp(f, d * 0.25, d * 0.95, 0, 1, ease);
  return (
    <Cam s={s} ox={380} oy={700}>
      <Svg>
        <Defs id={id} />
        <rect x={-300} y={-300} width={1680} height={2520} fill="#3a2d26" />
        <rect x={-300} y={-300} width={1680} height={2520} fill="#1d2338" opacity={0.45} />
        {/* huellas de cuadros que ya no están */}
        {[
          [250, 560, 220, 280],
          [520, 520, 170, 220],
          [260, 900, 160, 160],
          [480, 820, 240, 180],
        ].map(([x, y, w, h], i) => (
          <g key={i}>
            <rect x={x} y={y} width={w} height={h} fill="#4d3d33" stroke="#5e4b3e" strokeWidth={3} strokeDasharray="10 10" />
            <line x1={x + w / 2} y1={y - 50} x2={x + w / 2} y2={y - 10} stroke="#6a5546" strokeWidth={3} opacity={0.6} />
            <circle cx={x + w / 2} cy={y - 54} r={6} fill="#6a5546" />
          </g>
        ))}
        {/* puerta a la derecha que se cierra despacio: la franja de luz se estrecha */}
        <rect x={800} y={460} width={220} height={760} fill="#0f0c0b" />
        <rect x={800} y={460} width={220 * (1 - door) + 6} height={760} fill={C.lampGlow} opacity={0.85} />
        <path d={`M800,1220 L${800 + 220 * (1 - door)},1220 L${400 + 620 * (1 - door)},1700 L-100,1700 Z`} fill={C.lampGlow} opacity={0.18 * (1 - door)} />
        <rect x={800 + 220 * (1 - door)} y={460} width={220 * door} height={760} fill="#4a3428" />
        <rect x={790} y={450} width={240} height={780} fill="none" stroke="#2a1f19" strokeWidth={18} />
        {/* suelo y silla vacía */}
        <rect x={-300} y={1220} width={1680} height={1000} fill="#2a1f19" />
        <g transform="translate(330,1360)">
          <rect x={-80} y={-20} width={170} height={18} rx={6} fill="#5a3f2b" />
          <rect x={-80} y={-220} width={18} height={200} rx={6} fill="#5a3f2b" />
          <rect x={-70} y={-2} width={14} height={150} fill="#5a3f2b" />
          <rect x={70} y={-2} width={14} height={150} fill="#5a3f2b" />
        </g>
        <Dust f={f} n={40} x0={600} y0={500} w={500} h={1100} seed={11} op={0.5 * (1 - door * 0.7)} />
      </Svg>
    </Cam>
  );
};

// ============ 8. ESCRIBIR: libreta y notas del celular se llenan de luz ============
export const SceneWriting: React.FC<SceneProps> = ({f, d}) => {
  const id = 'wr';
  const t = f / d;
  const fill = ramp(f, 4, d - 8);
  // travelling lateral siguiendo la pluma
  const penRow = Math.floor(fill * 11);
  const rowT = fill * 11 - penRow;
  const camX = lerp(160, -160, rowT) * 0.4;
  const camY = lerp(-120, 120, fill);
  return (
    <Cam x={camX} y={-camY * 0.5} s={1.18} r={-4}>
      <Svg>
        <Defs id={id} />
        <rect x={-300} y={-300} width={1680} height={2520} fill="#2a1d15" />
        <ellipse cx={540} cy={760} rx={800} ry={700} fill={`url(#${id}-lamp)`} />
        <OpenBook cx={480} cy={780} w={330} h={460} glow={fill} lines={fill} id={id} />
        {/* pluma */}
        {(() => {
          const left = fill * 22 < 11;
          const row = Math.floor(fill * 22) % 11;
          const rt = (fill * 22) % 1;
          const x = (left ? 480 - 330 + 34 : 480 + 28) + (330 - 70) * 0.8 * rt;
          const y = 780 - 230 + 40 + row * 32 + Math.sin(f / 1.8) * 4;
          return (
            <g transform={`translate(${x},${y}) rotate(-35)`}>
              <circle r={14} fill={C.lampGlow} filter={`url(#${id}-soft)`} />
              <rect x={-6} y={-200} width={14} height={200} rx={6} fill={C.ink} />
              <path d="M-6,0 L8,0 L1,14 Z" fill={C.gold} />
            </g>
          );
        })()}
        {/* chispas de luz que suben de las páginas */}
        {Array.from({length: 18}).map((_, i) => {
          const p = ((f * 1.4 + i * 17) % 80) / 80;
          return <circle key={i} cx={200 + rnd(i, 4) * 600} cy={780 - p * 520} r={3 + rnd(i, 5) * 4} fill={C.lampGlow} opacity={(1 - p) * fill} />;
        })}
        {/* celular con notas */}
        <Phone x={700} y={1100} w={300} h={560} r={8} clipId={`${id}-clip`} screen="#f3ead6">
          <rect x={0} y={0} width={300} height={70} fill="#e8dcc3" />
          <Lines x={30} y={110} w={240} n={12} gap={34} color={C.sepiaDeep} t={ramp(f, 10, d - 4)} seed={6} />
          <rect x={30 + (rnd(Math.floor(f / 15), 2) * 200)} y={110 + Math.floor(ramp(f, 10, d - 4) * 12) * 34} width={4} height={18} fill={C.gold} opacity={Math.floor(f / 8) % 2} />
        </Phone>
        <path d="M980,1600 C1010,1560 1060,1580 1080,1700 L1080,1900 L960,1900 Z" fill={C.skin} />
      </Svg>
    </Cam>
  );
};

// ============ 9. EN VIVO: corazones mientras escribe ============
export const SceneLive: React.FC<SceneProps> = ({f, d}) => {
  const id = 'lv';
  const t = f / d;
  const rotY = lerp(28, -6, easeOut(clamp01(t * 2.2)));
  const PW = 560;
  const PH = 1080;
  return (
    <div style={{position: 'absolute', inset: 0, perspective: 1400}}>
      <div style={{position: 'absolute', inset: 0, transform: `rotateY(${rotY}deg) rotateX(${lerp(8, 0, clamp01(t * 2))}deg) scale(${lerp(0.94, 1.04, t)})`, transformOrigin: '540px 960px'}}>
        <Svg>
          <Defs id={id} />
          <rect x={-300} y={-300} width={1680} height={2520} fill="#141827" />
          <ellipse cx={540} cy={900} rx={700} ry={800} fill={`url(#${id}-blue)`} opacity={0.3} />
          <Phone x={540 - PW / 2} y={280} w={PW} h={PH} clipId={`${id}-clip`} screen="#1c1a24">
            {/* transmisión: él escribiendo bajo la lámpara */}
            <rect x={0} y={0} width={PW} height={PH} fill="#231b16" />
            <ellipse cx={180} cy={300} rx={420} ry={420} fill={`url(#${id}-lamp)`} />
            <rect x={0} y={760} width={PW} height={40} fill="#5a3f2b" />
            <path d="M200,762 L300,750 L400,762 Z" fill={C.paper} />
            <ellipse cx={300} cy={756} rx={130} ry={30} fill={C.lampGlow} opacity={0.4} filter={`url(#${id}-soft)`} />
            <Writer x={420} y={790} s={0.75} f={f} lean={-6} />
            {/* círculo rojo de en vivo, pulsando (sin texto) */}
            <circle cx={58} cy={80} r={22 + Math.sin(f / 5) * 4} fill={C.live} opacity={0.35} />
            <circle cx={58} cy={80} r={14} fill={C.live} />
            <rect x={90} y={68} width={90} height={24} rx={12} fill="#000" opacity={0.4} />
            <circle cx={104} cy={80} r={6} fill="#fff" opacity={0.7} />
            <rect x={116} y={76} width={50} height={8} rx={4} fill="#fff" opacity={0.6} />
            {/* comentarios subiendo (avatares + barras ilegibles) */}
            {Array.from({length: 7}).map((_, i) => {
              const y = PH - 140 - (((f * 1.3 + i * 52) % 360));
              const op = clamp01((y - (PH - 520)) / 60) * clamp01((PH - 120 - y) / 30);
              return (
                <g key={i} opacity={op}>
                  <circle cx={44} cy={y} r={18} fill={['#e0a96d', '#86a3c3', '#c98a86', '#9fb38a'][i % 4]} />
                  <rect x={72} y={y - 14} width={120 + rnd(i, 3) * 140} height={28} rx={14} fill="#000" opacity={0.45} />
                  <rect x={86} y={y - 4} width={80 + rnd(i, 4) * 100} height={8} rx={4} fill="#fff" opacity={0.75} />
                </g>
              );
            })}
            {/* corazones flotando */}
            {Array.from({length: 16}).map((_, i) => {
              const p = ((f * 1.1 + i * 23) % 110) / 110;
              const x = PW - 80 + Math.sin(p * 7 + i) * 40 - rnd(i, 2) * 40;
              const y = PH - 100 - p * 700;
              return <Heart key={i} x={x} y={y} s={1.1 + rnd(i, 6) * 0.9} color={[C.live, '#f08aa0', C.gold][i % 3]} op={(1 - p) * clamp01(f / 10)} />;
            })}
          </Phone>
          {/* rostro iluminado por la pantalla en la oscuridad (silueta, de espaldas al espectador) */}
        </Svg>
      </div>
    </div>
  );
};

// ============ 10. FIESTA VACÍA vs CREAR FRENTE AL MICRÓFONO ============
export const SceneParty: React.FC<SceneProps> = ({f, d}) => {
  const id = 'pt';
  const swap = ramp(f, d * 0.46, d * 0.56, 0, 1, ease); // barrido rápido (latigazo) de la fiesta al estudio
  const panX = -swap * 1080;
  const blur = Math.sin(swap * Math.PI) * 40;
  return (
    <Cam x={panX} s={1.02}>
      <Svg>
        <Defs id={id} />
        <defs>
          <filter id={`${id}-whip`} x="-20%" y="0%" width="140%" height="100%">
            <feGaussianBlur stdDeviation={`${blur.toFixed(2)} 0`} />
          </filter>
        </defs>
        <g filter={blur > 0.3 ? `url(#${id}-whip)` : undefined}>
        {/* FIESTA (gris, fría) */}
        <rect x={-300} y={-300} width={1380} height={2520} fill="#2a2a33" />
        {Array.from({length: 10}).map((_, i) => (
          <circle key={i} cx={rnd(i, 2) * 1080} cy={200 + rnd(i, 3) * 700} r={70} fill={['#6a6a8a', '#7a6a7a', '#5a6a7a'][i % 3]} opacity={0.18 + 0.12 * Math.sin((f + i * 7) / 4)} filter={`url(#${id}-glow)`} />
        ))}
        {Array.from({length: 9}).map((_, i) => {
          const x = 60 + i * 120;
          const bob = Math.abs(Math.sin((f + i * 5) / 5)) * 20;
          return (
            <g key={i} transform={`translate(${x},${1240 - bob})`} fill="#16161c">
              <circle cx={0} cy={-260} r={42} />
              <path d="M-60,0 C-70,-150 -50,-210 0,-215 C50,-210 70,-150 60,0 Z" />
            </g>
          );
        })}
        <Stander x={540} y={1440} s={0.8} f={0} pose="cup" tone="#4f5f68" faded={0.3} />
        <rect x={-300} y={1440} width={1380} height={800} fill="#1c1c22" />
        {/* ESTUDIO EN CASA (cálido) a la derecha */}
        <g transform="translate(1080,0)">
          <rect x={0} y={-300} width={1380} height={2520} fill="#3b2617" />
          <ellipse cx={540} cy={800} rx={700} ry={700} fill={`url(#${id}-halo)`} opacity={0.75} />
          {/* paneles de espuma */}
          {Array.from({length: 6}).map((_, i) => (
            <rect key={i} x={90 + (i % 3) * 320} y={300 + Math.floor(i / 3) * 260} width={260} height={210} rx={10} fill="#4d3221" opacity={0.7} />
          ))}
          {/* micrófono con filtro */}
          <line x1={640} y1={1480} x2={640} y2={1150} stroke="#1b1512" strokeWidth={12} />
          <line x1={640} y1={1150} x2={530} y2={1090} stroke="#1b1512" strokeWidth={10} />
          <rect x={496} y={1010} width={56} height={116} rx={28} fill="#2b2622" />
          <circle cx={470} cy={1062} r={58} fill="none" stroke="#2b2622" strokeWidth={6} opacity={0.7} />
          {/* ondas de sonido doradas */}
          {[0, 1, 2, 3].map((i) => {
            const p = ((f + i * 12) % 48) / 48;
            return <circle key={i} cx={460} cy={1060} r={60 + p * 260} fill="none" stroke={C.gold} strokeWidth={6} opacity={(1 - p) * 0.8 * swap} />;
          })}
          <Stander x={330} y={1480} s={0.95} f={f} pose="mic" />
          <rect x={0} y={1480} width={1380} height={700} fill="#2a1a10" />
          {/* libreta abierta brillando en el atril */}
          <rect x={860} y={1180} width={200} height={130} rx={6} fill={C.paper} transform="rotate(-12 960 1245)" />
          <ellipse cx={960} cy={1245} rx={170} ry={110} fill={C.lampGlow} opacity={0.45} filter={`url(#${id}-glow)`} />
          <Dust f={f} n={24} x0={0} y0={400} w={1080} h={1000} seed={13} />
        </g>
        </g>
      </Svg>
    </Cam>
  );
};

// ============ 11. ACEPTA, APRENDE, SE LEVANTA: las máscaras se vuelven luz ============
export const SceneRise: React.FC<SceneProps> = ({f, d}) => {
  const id = 'rs';
  const t = f / d;
  const craneY = lerp(-180, 120, ease(t));
  const stand = ramp(f, d * 0.4, d * 0.85, 0, 1, ease);
  return (
    <Cam y={craneY} s={lerp(1.15, 1.0, t)} oy={1300}>
      <Svg>
        <Defs id={id} />
        <rect x={-300} y={-500} width={1680} height={2720} fill="#202638" />
        <ellipse cx={540} cy={1250} rx={700} ry={500} fill={`url(#${id}-halo)`} opacity={0.4 + 0.5 * t} />
        <rect x={-300} y={1340} width={1680} height={900} fill="#2c2119" />
        {/* libreta en el suelo, abierta, absorbe las máscaras */}
        <g transform="translate(0,560) scale(1,0.45) translate(0,0)">
          <OpenBook cx={760} cy={1720} w={150} h={210} glow={0.6 + 0.4 * t} lines={1} id={id} />
        </g>
        {Array.from({length: 5}).map((_, i) => {
          const p = ramp(f, i * 6, i * 6 + d * 0.55, 0, 1, ease);
          const sx = [160, 900, 260, 820, 520][i];
          const sy = [500, 420, 860, 760, 360][i];
          const x = lerp(sx, 760, p);
          const y = lerp(sy, 1330, p);
          return (
            <g key={i}>
              <Mask x={x} y={y} s={(1 - p) * 0.9 + 0.05} r={p * 180} op={1 - p} color={C.paperDark} />
              <circle cx={x} cy={y} r={20 + p * 30} fill={C.lampGlow} opacity={p * (1 - p) * 2} filter={`url(#${id}-soft)`} />
            </g>
          );
        })}
        {/* él: de rodillas a de pie */}
        <g transform={`translate(420,${1360 + (1 - stand) * 130}) scale(${lerp(0.82, 1, stand)},${lerp(0.62, 1, stand)})`}>
          <Stander x={0} y={0} s={0.9} f={f} />
        </g>
        <Dust f={f} n={30} seed={21} />
      </Svg>
    </Cam>
  );
};

// ============ 12. AMANECER: última línea, ventana, grita que lo logró ============
export const SceneDawn: React.FC<SceneProps> = ({f, d}) => {
  const id = 'dw';
  const t = f / d;
  const sky = ramp(f, 0, d * 0.9);
  const open = ramp(f, d * 0.4, d * 0.62, 0, 1, ease);
  const arms = ramp(f, d * 0.62, d * 0.78, 0, 1, easeOut);
  const lastLine = ramp(f, 0, d * 0.35);
  const push = lerp(1.0, 1.22, ease(ramp(f, d * 0.35, d)));
  return (
    <Cam s={push} oy={820}>
      <Svg>
        <Defs id={id} />
        <defs>
          <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={sky < 0.5 ? C.midnight : C.dawnBlue} />
            <stop offset="55%" stopColor={sky < 0.4 ? C.dawnBlue : C.dawnRose} />
            <stop offset="100%" stopColor={C.peach} />
          </linearGradient>
        </defs>
        {/* cielo detrás de la ventana */}
        <rect x={140} y={260} width={800} height={1040} fill={`url(#${id}-sky)`} />
        <circle cx={540} cy={lerp(1250, 900, sky)} r={120} fill="#fff0c4" />
        <circle cx={540} cy={lerp(1250, 900, sky)} r={320} fill={`url(#${id}-halo)`} opacity={sky} />
        {Array.from({length: 8}).map((_, i) => (
          <rect key={i} x={140 + i * 100} y={1060 - rnd(i, 6) * 160} width={96} height={400} fill={C.dawnBlue} opacity={0.75} />
        ))}
        {/* pared con hueco de ventana */}
        <path d="M-300,-300 L1380,-300 L1380,2220 L-300,2220 Z M140,260 L140,1300 L940,1300 L940,260 Z" fill={sky < 0.5 ? '#2b2b3d' : '#4a3a3a'} fillRule="evenodd" />
        <rect x={-300} y={-300} width={1680} height={2520} fill={C.peach} opacity={sky * 0.12} />
        {/* hojas de la ventana que se abren */}
        <g transform={`translate(140,0) scale(${1 - open * 0.92},1) translate(-140,0)`}>
          <rect x={140} y={260} width={400} height={1040} fill="#a9bfd8" opacity={0.18} stroke="#5a4636" strokeWidth={16} />
        </g>
        <g transform={`translate(940,0) scale(${1 - open * 0.92},1) translate(-940,0)`}>
          <rect x={540} y={260} width={400} height={1040} fill="#a9bfd8" opacity={0.18} stroke="#5a4636" strokeWidth={16} />
        </g>
        <rect x={110} y={1290} width={860} height={40} fill="#5a4636" />
        {/* escritorio con la libreta: la última línea se ilumina */}
        <rect x={-300} y={1500} width={1680} height={700} fill="#3a2a1e" />
        <g transform="translate(0,1060) scale(1,0.38)">
          <OpenBook cx={760} cy={1200} w={170} h={230} glow={0.5 + lastLine * 0.5} lines={0.6 + lastLine * 0.4} id={id} />
        </g>
        {/* él de espaldas frente a la ventana: brazos arriba */}
        <Stander x={540} y={1560} s={1.02} f={f} pose="armsUp" armsT={arms} />
        {/* grito: ondas de alivio */}
        {arms > 0 &&
          [0, 1, 2].map((i) => {
            const p = ((f + i * 10) % 30) / 30;
            return <circle key={i} cx={540} cy={1200} r={120 + p * 420} fill="none" stroke={C.cream} strokeWidth={8} opacity={(1 - p) * 0.6 * arms} />;
          })}
        {/* hojas que vuelan como pájaros hacia afuera */}
        {Array.from({length: 10}).map((_, i) => {
          const p = ramp(f, d * 0.55 + i * 2, d * 0.55 + i * 2 + 40);
          if (p <= 0) return null;
          const x = lerp(540, 200 + rnd(i, 3) * 700, p);
          const y = lerp(1250, 300 + rnd(i, 4) * 300, p);
          const flap = Math.sin(f / 3 + i) * 0.6;
          return (
            <g key={i} transform={`translate(${x},${y}) rotate(${(rnd(i, 5) - 0.5) * 60}) scale(${1},${0.5 + Math.abs(flap)})`} opacity={1 - p * 0.3}>
              <rect x={-30} y={-22} width={60} height={44} rx={4} fill={C.paper} />
            </g>
          );
        })}
        <Dust f={f} n={26} color={C.cream} seed={31} op={0.5} />
      </Svg>
    </Cam>
  );
};

// ============ 13. REFLEXIÓN: la libreta cerrada en el alféizar, luz de mañana ============
export const SceneReflect: React.FC<SceneProps> = ({f, d}) => {
  const id = 'rf';
  const t = f / d;
  const orbit = Math.sin(t * Math.PI * 0.9);
  return (
    <div style={{position: 'absolute', inset: 0, perspective: 1600}}>
      <div style={{position: 'absolute', inset: 0, transform: `rotateY(${lerp(-14, 10, t)}deg) scale(${lerp(1.12, 1.0, t)})`, transformOrigin: '540px 1000px'}}>
        <Svg>
          <Defs id={id} />
          <defs>
            <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8fa8c8" />
              <stop offset="70%" stopColor={C.peach} />
              <stop offset="100%" stopColor={C.gold} />
            </linearGradient>
          </defs>
          <rect x={-400} y={-300} width={1880} height={1600} fill={`url(#${id}-sky)`} />
          <circle cx={760 + orbit * 40} cy={620} r={110} fill="#fff3d0" />
          <circle cx={760 + orbit * 40} cy={620} r={330} fill={`url(#${id}-halo)`} />
          {Array.from({length: 5}).map((_, i) => {
            const x = ((f * (1.2 + i * 0.3) + i * 220) % 1400) - 160;
            const y = 360 + i * 70 + Math.sin(f / 9 + i) * 10;
            const flap = Math.sin(f / 3 + i) * 10;
            return <path key={i} d={`M${x - 20},${y + flap} Q${x - 8},${y - 6} ${x},${y} Q${x + 8},${y - 6} ${x + 20},${y + flap}`} stroke={C.brown} strokeWidth={4} fill="none" />;
          })}
          <rect x={-400} y={1000} width={1880} height={600} fill="#c88e6a" />
          {/* alféizar */}
          <rect x={-400} y={1180} width={1880} height={70} fill="#7a5634" />
          <rect x={-400} y={1250} width={1880} height={900} fill="#4a3426" />
          {/* libreta cerrada con resplandor y una planta */}
          <ellipse cx={500} cy={1170} rx={300} ry={90} fill={C.lampGlow} opacity={0.6} filter={`url(#${id}-glow)`} />
          <rect x={330} y={1120} width={340} height={64} rx={10} fill="#6b3c2a" />
          <rect x={340} y={1112} width={320} height={14} rx={6} fill={C.paper} />
          <rect x={612} y={1110} width={16} height={74} fill={C.gold} />
          <rect x={800} y={1080} width={100} height={104} rx={10} fill="#a5603c" />
          {[0, 1, 2, 3].map((i) => (
            <ellipse key={i} cx={850 + (i - 1.5) * 26} cy={1040 - i * 6} rx={18} ry={52} fill="#6f8f6a" transform={`rotate(${(i - 1.5) * 22 + Math.sin(f / 18) * 4} ${850} 1080)`} />
          ))}
          {/* marco de la ventana */}
          <path d="M-400,-300 L1480,-300 L1480,1250 L-400,1250 Z M60,140 L60,1180 L1020,1180 L1020,140 Z" fill="#5a4636" fillRule="evenodd" />
          <Dust f={f} n={24} color="#fff4d6" seed={41} op={0.6} />
        </Svg>
      </div>
    </div>
  );
};

// ============ 14. CIERRE: invitación al LIVE ============
export const SceneCta: React.FC<SceneProps> = ({f, d}) => {
  const id = 'ct';
  const t = f / d;
  return (
    <Cam s={lerp(1.0, 1.08, t)} y={Math.sin(f / 30) * 10} r={lerp(1.5, -1.5, t)}>
      <Svg>
        <Defs id={id} />
        <rect x={-300} y={-300} width={1680} height={2520} fill="#3a2717" />
        <ellipse cx={540} cy={760} rx={760} ry={700} fill={`url(#${id}-halo)`} opacity={0.7} />
        <OpenBook cx={540} cy={760} w={300} h={420} glow={0.85 + Math.sin(f / 10) * 0.1} lines={1} id={id} />
        {/* celular sobre el escritorio con el punto rojo de en vivo */}
        <Phone x={790} y={1000} w={170} h={330} r={14} clipId={`${id}-clip`} screen="#1c1a24">
          <circle cx={36} cy={46} r={18 + Math.sin(f / 5) * 4} fill={C.live} opacity={0.35} />
          <circle cx={36} cy={46} r={11} fill={C.live} />
          {Array.from({length: 5}).map((_, i) => {
            const p = ((f + i * 18) % 70) / 70;
            return <Heart key={i} x={120 + Math.sin(p * 6 + i) * 14} y={300 - p * 220} s={0.9} op={1 - p} color={[C.live, C.gold][i % 2]} />;
          })}
        </Phone>
        {Array.from({length: 14}).map((_, i) => {
          const p = ((f * 1.2 + i * 19) % 90) / 90;
          return <circle key={i} cx={260 + rnd(i, 7) * 560} cy={760 - p * 560} r={3 + rnd(i, 8) * 4} fill={C.lampGlow} opacity={1 - p} />;
        })}
      </Svg>
    </Cam>
  );
};

export const SCENES: Record<string, React.FC<SceneProps>> = {
  hook: SceneHook,
  room: SceneRoom,
  call: SceneCall,
  zones: SceneZones,
  gallery: SceneGallery,
  mistakes: SceneMistakes,
  voids: SceneVoids,
  writing: SceneWriting,
  live: SceneLive,
  party: SceneParty,
  rise: SceneRise,
  dawn: SceneDawn,
  reflect: SceneReflect,
  cta: SceneCta,
};
