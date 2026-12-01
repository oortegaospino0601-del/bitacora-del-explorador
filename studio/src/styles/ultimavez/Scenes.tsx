// Escenas de "Historia: La Última Vez". Cada escena recibe t (segundos locales) y d (duración).
// Cámaras y movimientos nuevos: picado cenital, enfoque selectivo, grúa, travelling hacia atrás, cámara en mano.
import React from 'react';
import {
  Avatar, Bolt, Boy, Bubble, C, City, Cloud, CouplePhoto, Door, Drops, Girl, Heart, HeartStream, Lamp, LivePill, MiniCouple,
  Notif, Rain, RainWindow, Seen, SmileMask, Sofa, Typing, U, UPhone, cam, clamp, ease, easeIn, easeOut, lerp, rnd, screenSize, seg,
} from './Lib';

type SP = {t: number; d: number};
const W = 1080;
const H = 1920;
const Svg: React.FC<{children: React.ReactNode; bg?: string}> = ({children, bg}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, background: bg}}>
    {children}
  </svg>
);
const Vig = () => <rect x={0} y={0} width={W} height={H} fill="url(#uv-vig)" />;
const Blur: React.FC<{id: string; v: number}> = ({id, v}) => (
  <defs>
    <filter id={id} x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation={Math.max(0, v)} />
    </filter>
  </defs>
);
const BIG = <rect x={-1500} y={-1500} width={4080} height={4920} fill="url(#uv-room)" />;
// pantalla de celular en coordenadas de diseño (ancho 600)
const scr = (w: number, h: number) => {
  const {sw, sh} = screenSize(w, h);
  const k = sw / 600;
  return {k, DH: sh / k};
};
const vibArcs = (t: number, w: number, h: number, on: boolean) =>
  !on ? null : (
    <g fill="none" stroke="#BFE0FF" strokeWidth={6} strokeLinecap="round" opacity={0.85}>
      {[0, 1].map((i) => {
        const g = 30 + i * 34 + ((t * 6) % 1) * 10;
        return (
          <g key={i} opacity={1 - i * 0.35}>
            <path d={`M${-w / 2 - g},${-h * 0.12} Q${-w / 2 - g - 18},0 ${-w / 2 - g},${h * 0.12}`} />
            <path d={`M${w / 2 + g},${-h * 0.12} Q${w / 2 + g + 18},0 ${w / 2 + g},${h * 0.12}`} />
          </g>
        );
      })}
    </g>
  );

// Pantalla de chat (diseño 600 x DH)
const ChatHeader: React.FC<{kind: 'her' | 'friend'}> = ({kind}) => (
  <g>
    <rect x={0} y={0} width={600} height={150} fill="#0E1A3E" />
    <path d="M40,95 L24,80 L40,65" fill="none" stroke="#C9D3F5" strokeWidth={6} strokeLinecap="round" />
    <Avatar x={110} y={82} r={42} kind={kind} />
    <rect x={170} y={62} width={190} height={18} rx={9} fill="#F1F4FF" opacity={0.8} />
    <rect x={170} y={94} width={110} height={12} rx={6} fill="#8FA0D0" opacity={0.6} />
    <circle cx={520} cy={82} r={12} fill="#8FA0D0" opacity={0.6} />
  </g>
);

// ───────────────────────── 0. Gancho: el celular vibra en la mesa; la cámara se acerca a la pantalla y sube a su rostro
export const S0: React.FC<SP> = ({t, d}) => {
  const push = ease(seg(t, 0, d * 0.5));
  const tilt = ease(seg(t, d * 0.46, d * 0.95));
  const cx = 540 + Math.sin(t * 1.3) * 12;
  const cy = lerp(lerp(1400, 1415, push), 1120, tilt);
  const s = lerp(lerp(1.45, 2.45, push), 1.8, tilt);
  const rot = lerp(lerp(-6, 0, push), 3, tilt);
  const vib = t % 0.75 < 0.48;
  const jit = vib ? Math.sin(t * 95) * 4 : 0;
  const {k, DH} = scr(240, 460);
  const notifY = lerp(-140, 24, easeOut(seg(t, 0.05, 0.4)));
  const tear = seg(t, d * 0.7, d * 1.05);
  return (
    <Svg>
      <g transform={cam(cx, cy, s, rot)}>
        {BIG}
        <RainWindow t={t} x={170} y={300} w={740} h={600} />
        <circle cx={540} cy={1250} r={520} fill="url(#uv-screenGlow)" opacity={0.25 + (vib ? 0.12 : 0)} />
        <g transform="rotate(-4 540 1320)">
          <Boy x={540} y={1470} s={1.55} sit armR={[10, -128]} armL={[25, -70]} headDown={1} glowFace={0.75} />
        </g>
        {/* lágrima */}
        {tear > 0 && tear < 1 ? <path transform={`translate(${556} ${1102 + easeIn(tear) * 60})`} d="M0,-10 Q7,0 0,7 Q-7,0 0,-10 Z" fill="#CFE6FF" opacity={Math.sin(tear * Math.PI)} /> : null}
        {/* mesa */}
        <path d="M110,1322 L970,1322 L1060,1480 L20,1480 Z" fill="#2E2A5C" />
        <path d="M110,1322 L970,1322" stroke="#4A4C8E" strokeWidth={6} />
        <rect x={20} y={1480} width={1040} height={700} fill="#1C1940" />
        <rect x={20} y={1480} width={1040} height={10} fill="#3A3A78" />
        <ellipse cx={548} cy={1418} rx={150} ry={36} fill="#000" opacity={0.45} />
        <ellipse cx={540} cy={1400} rx={300} ry={95} fill="url(#uv-screenGlow)" opacity={vib ? 0.95 : 0.7} />
        <g transform="translate(540 1400) scale(1 0.56) rotate(-8)">
          <UPhone x={0} y={0} w={240} h={460} id="hook" glow={0} jitter={jit}>
            <g transform={`scale(${k})`}>
              <ChatHeader kind="her" />
              <Bubble x={40} y={230} w={360} lines={2} side="L" />
              <Bubble x={200} y={370} w={360} lines={1} side="R" />
              <Bubble x={40} y={480} w={300} lines={2} side="L" />
              <Bubble x={170} y={630} w={390} lines={2} side="R" />
              <Seen x={520} y={760} p={1} />
              <rect x={30} y={DH - 110} width={540} height={80} rx={40} fill="#1A2652" />
              <g transform={`translate(0 ${notifY})`}>
                <rect x={14} y={-10} width={572} height={130} rx={30} fill="#2F5DB8" opacity={0.85} />
                <Notif x={24} y={0} w={552} kind="her" />
              </g>
            </g>
          </UPhone>
          {vibArcs(t, 240, 460, vib)}
        </g>
      </g>
      <Vig />
    </Svg>
  );
};

// ───────────────────────── 1. La última noche feliz: sofá, lluvia, película a medias, ella dormida en su hombro
export const S1: React.FC<SP> = ({t, d}) => {
  const k = ease(seg(t, 0, d));
  const fl = 0.5 + 0.5 * Math.sin(t * 7) * Math.sin(t * 2.3 + 1);
  const bob = Math.sin(t * 2) * 2.5;
  return (
    <Svg>
      <g transform={cam(lerp(450, 610, k), lerp(925, 895, k), lerp(1.06, 1.22, k), lerp(-1.5, 1.5, k))}>
        {BIG}
        <RainWindow t={t} x={20} y={360} w={400} h={460} />
        <Door x={780} y={380} w={250} h={700} open={0} light="#1B2552" />
        <rect x={-1500} y={1180} width={4080} height={900} fill={U.floor} />
        <g transform="translate(150 1180) ">
          <rect x={-70} y={-150} width={140} height={150} rx={10} fill={U.wood} />
        </g>
        <Lamp x={150} y={1030} s={0.75} on={1} />
        <Sofa x={540} y={1150} w={640} />
        <Boy x={460} y={1172} s={1.2} sit armL={[15, -40]} armR={[18, -60]} />
        <g transform={`rotate(-20 610 1060) translate(0 ${bob})`}>
          <Girl x={610} y={1170} s={1.15} sit armL={[20, -50]} armR={[15, -30]} />
        </g>
        <path d="M360,1055 C450,1030 640,1030 735,1052 L760,1160 C640,1185 450,1185 340,1162 Z" fill={U.red} />
        <path d="M420,1080 C470,1110 520,1110 560,1085 M600,1090 C640,1120 680,1115 710,1095" fill="none" stroke={U.redD} strokeWidth={6} />
        {/* bol de palomitas */}
        <path d="M330,1270 L470,1270 L452,1340 L348,1340 Z" fill={U.redL} />
        {Array.from({length: 9}).map((_, i) => (
          <circle key={i} cx={345 + i * 14} cy={1262 - (i % 3) * 10} r={13} fill="#F6EBD2" />
        ))}
      </g>
      {/* luz de la tele parpadeando desde el frente */}
      <ellipse cx={540} cy={1750} rx={900} ry={700} fill="url(#uv-screenGlow)" opacity={0.3 + 0.18 * fl} />
      <rect x={0} y={0} width={W} height={H} fill="#9FC2FF" opacity={0.04 + 0.04 * fl} />
      <Vig />
    </Svg>
  );
};

// ───────────────────────── 2. Desde la calle: una sola ventana encendida bajo la lluvia (grúa hacia atrás)
export const S2: React.FC<SP> = ({t, d}) => {
  const k = ease(seg(t, 0, d * 0.95));
  const s = lerp(3.6, 1.0, k);
  const lit = 1 - 0.35 * seg(t, d * 0.75, d);
  return (
    <Svg>
      <g transform={cam(lerp(445, 540, k), lerp(875, 990, k), s, lerp(2, -2, k))}>
        <rect x={-1500} y={-1500} width={4080} height={4920} fill="url(#uv-night)" />
        <City x0={-600} x1={1700} y={1300} c="#0A1030" t={t} seed={5} />
        <rect x={140} y={280} width={800} height={1500} fill="#0D1436" />
        <rect x={120} y={260} width={840} height={30} fill="#141D48" />
        {Array.from({length: 8}).map((_, r) =>
          Array.from({length: 4}).map((_, c) => {
            const x = 200 + c * 185;
            const y = 340 + r * 160;
            const isLit = c === 1 && r === 3;
            return (
              <g key={`${r}-${c}`}>
                <rect x={x} y={y} width={120} height={110} fill={isLit ? '#F2C48A' : '#16224F'} opacity={isLit ? lit : 0.9} />
                {isLit ? (
                  <g opacity={lit}>
                    <rect x={x} y={y} width={120} height={110} fill="#FFE2B0" opacity={0.3} />
                    <rect x={x + 14} y={y + 66} width={92} height={30} rx={8} fill="#2B3670" />
                    <MiniCouple x={x + 58} y={y + 94} s={0.42} sit />
                  </g>
                ) : null}
                <rect x={x - 6} y={y + 104} width={132} height={10} fill="#1A2556" />
              </g>
            );
          }),
        )}
        <circle cx={445} cy={875} r={260} fill="url(#uv-lamp)" opacity={0.45 * lit} />
        <rect x={-1500} y={1780} width={4080} height={800} fill="#080D20" />
        {/* farola */}
        <rect x={1010} y={1300} width={14} height={480} fill="#0A0F26" />
        <path d="M960,1300 L1070,1300 L1040,1270 L990,1270 Z" fill="#20295A" />
        <path d="M990,1300 L1045,1300 L1180,1780 L860,1780 Z" fill="#D6ECFF" opacity={0.1} />
        <Rain t={t} x0={-700} y0={-300} w={2500} h={2400} n={260} o={0.4} speed={1700} />
      </g>
      <Vig />
    </Svg>
  );
};

// ───────────────────────── 3. El celular de ella vibra: notificaciones de la amiga que se acumulan (cámara holandesa)
export const S3: React.FC<SP> = ({t, d}) => {
  const k = ease(seg(t, 0, d));
  const vib = t % 0.6 < 0.4;
  const jit = vib ? Math.sin(t * 100) * 5 : 0;
  const pw = 560;
  const ph = 1060;
  const {k: sk, DH} = scr(pw, ph);
  const n = Math.min(6, Math.floor((t - 0.05) / 0.34) + 1);
  return (
    <Svg>
      <Blur id="s3b" v={9} />
      <g transform={cam(540, 900, lerp(0.95, 1.12, k), lerp(-8, 6, k))}>
        {BIG}
        <g filter="url(#s3b)">
          <RainWindow t={t} x={40} y={260} w={500} h={520} />
          <Sofa x={640} y={1320} w={720} />
          <Girl x={700} y={1270} s={1.1} sit armL={[30, -60]} armR={[20, -70]} />
          <rect x={-1500} y={1360} width={4080} height={900} fill={U.floor} />
        </g>
        <circle cx={540} cy={830} r={700} fill="url(#uv-screenGlow)" opacity={vib ? 0.55 : 0.35} />
        <UPhone x={540} y={830} w={pw} h={ph} id="ella" glow={0} jitter={jit}>
          <g transform={`scale(${sk})`}>
            <CouplePhoto x={0} y={0} w={600} h={DH} v={3} id="wall" dim={0.55} />
            <rect x={210} y={120} width={180} height={36} rx={18} fill="#E9EEFF" opacity={0.25} />
            {Array.from({length: n}).map((_, j) => {
              const age = t - 0.05 - j * 0.34;
              const pos = n - 1 - j;
              const y = 210 + pos * 128 - (1 - easeOut(seg(age, 0, 0.25))) * 90;
              return <Notif key={j} x={28} y={y} w={544} kind="friend" o={clamp(age / 0.15)} />;
            })}
          </g>
        </UPhone>
        <g transform={`translate(${540 + jit} 830)`}>{vibArcs(t, pw, ph, vib)}</g>
      </g>
      <Vig />
    </Svg>
  );
};

// ───────────────────────── 4. Mensaje tras mensaje hablando mal de él; la confianza se parte
export const S4: React.FC<SP> = ({t, d}) => {
  const k = ease(seg(t, 0, d));
  const pw = 720;
  const ph = 1420;
  const {k: sk, DH} = scr(pw, ph);
  const msgs: {lines: number; icon: 'broken' | 'warn' | 'eye' | 'none'; w: number}[] = [
    {lines: 2, icon: 'warn', w: 470},
    {lines: 1, icon: 'none', w: 330},
    {lines: 3, icon: 'eye', w: 500},
    {lines: 2, icon: 'broken', w: 440},
    {lines: 1, icon: 'warn', w: 360},
    {lines: 2, icon: 'none', w: 480},
    {lines: 3, icon: 'broken', w: 500},
  ];
  const step = 0.36;
  let y = 200;
  const ys = msgs.map((m) => {
    const yy = y;
    y += 26 + m.lines * 26 + 46;
    return yy;
  });
  const shown = msgs.filter((_, i) => t > 0.15 + i * step).length;
  const lastY = shown > 0 ? ys[shown - 1] + 26 + msgs[shown - 1].lines * 26 : 200;
  const scroll = Math.max(0, lastY - DH * 0.7);
  const typingOn = shown < msgs.length;
  const hb = ease(seg(t, d * 0.6, d * 0.78));
  const split = easeOut(seg(t, d * 0.76, d * 0.98));
  return (
    <Svg>
      <g transform={cam(540, lerp(990, 920, k), lerp(1.0, 1.07, k), lerp(2, -2, k))}>
        {BIG}
        <circle cx={540} cy={960} r={900} fill="url(#uv-screenGlow)" opacity={0.35} />
        <UPhone x={540} y={960} w={pw} h={ph} id="chatamiga" glow={0}>
          <g transform={`scale(${sk})`}>
            <g transform={`translate(0 ${-scroll})`}>
              {msgs.map((m, i) => (
                <Bubble key={i} x={40} y={ys[i]} w={m.w} lines={m.lines} side="L" c={i % 2 ? '#3A2A55' : '#4A2E4E'} icon={m.icon} p={seg(t, 0.15 + i * step, 0.15 + i * step + 0.2)} />
              ))}
              {typingOn ? <Typing x={40} y={lastY + 40} t={t} /> : null}
            </g>
            <ChatHeader kind="friend" />
            <rect x={30} y={DH - 110} width={540} height={80} rx={40} fill="#1A2652" />
          </g>
        </UPhone>
      </g>
      {/* la confianza (corazón) se parte en dos */}
      <rect x={0} y={0} width={W} height={H} fill="#050817" opacity={0.6 * hb} />
      {hb > 0 ? (
        <g opacity={hb}>
          <defs>
            <clipPath id="hL">
              <path d="M0,-40 L-4,-24 L6,-12 L-6,0 L4,12 L-2,30 L-60,30 L-60,-40 Z" />
            </clipPath>
            <clipPath id="hR">
              <path d="M0,-40 L-4,-24 L6,-12 L-6,0 L4,12 L-2,30 L60,30 L60,-40 Z" />
            </clipPath>
          </defs>
          <g transform={`translate(540 ${760 + split * 60}) scale(${lerp(4, 8, hb)})`}>
            <g transform={`translate(${-split * 9} 0) rotate(${-split * 14})`} clipPath="url(#hL)">
              <Heart x={0} y={0} s={1.4} c={U.redL} />
            </g>
            <g transform={`translate(${split * 9} 0) rotate(${split * 14})`} clipPath="url(#hR)">
              <Heart x={0} y={0} s={1.4} c={U.redL} />
            </g>
          </g>
        </g>
      ) : null}
      <Vig />
    </Svg>
  );
};

// ───────────────────────── 5. La discusión estalla (cámara en mano, va de uno a otro; relámpagos)
const Spiky: React.FC<{x: number; y: number; r: number; p: number; c: string; seed: number}> = ({x, y, r, p, c, seed}) => {
  if (p <= 0 || p >= 1) return null;
  const n = 18;
  const g = easeOut(seg(p, 0, 0.3));
  const pts = Array.from({length: n}).map((_, i) => {
    const a = (i / n) * Math.PI * 2;
    const rr = r * g * (i % 2 ? 0.7 : 1 + rnd(i, seed) * 0.2);
    return `${x + Math.cos(a) * rr * 1.25},${y + Math.sin(a) * rr}`;
  });
  return (
    <g opacity={1 - seg(p, 0.8, 1)}>
      <polygon points={pts.join(' ')} fill={c} />
      <path d={`M${x - r * 0.6 * g},${y} l${r * 0.2 * g},${-r * 0.3 * g} l${r * 0.2 * g},${r * 0.5 * g} l${r * 0.2 * g},${-r * 0.5 * g} l${r * 0.2 * g},${r * 0.5 * g} l${r * 0.2 * g},${-r * 0.3 * g}`} fill="none" stroke={U.cream} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
    </g>
  );
};
export const S5: React.FC<SP> = ({t, d}) => {
  const fl1 = Math.exp(-Math.pow((t - d * 0.32) * 9, 2));
  const fl2 = Math.exp(-Math.pow((t - d * 0.72) * 9, 2));
  const flash = Math.max(fl1, fl2);
  const shake = flash * 14;
  const cx = 540 + Math.sin(t * 2.6 - 1.2) * 140 + Math.sin(t * 31) * shake;
  const cy = 1030 + Math.cos(t * 27) * shake;
  const g1 = 0.5 + 0.5 * Math.sin(t * 6);
  const g2 = 0.5 + 0.5 * Math.sin(t * 6 + 2.2);
  const crack = ease(seg(t, d * 0.2, d * 0.95));
  return (
    <Svg>
      <g transform={cam(cx, cy, 1.28 + 0.05 * Math.sin(t * 3), Math.sin(t * 1.7) * 2.5)}>
        {BIG}
        <RainWindow t={t} x={330} y={330} w={420} h={420} flash={flash} />
        <Bolt x={560} y={520} s={1.2} o={flash} />
        <rect x={-1500} y={1420} width={4080} height={900} fill={U.floor} />
        <rect x={-1500} y={1405} width={4080} height={18} fill="#1D2A5A" />
        {/* grieta en el piso entre los dos */}
        <polyline
          points={Array.from({length: 9}).map((_, i) => `${540 + (i % 2 ? 18 : -14) * (i ? 1 : 0)},${1425 + i * 70}`).join(' ')}
          fill="none" stroke="#04060F" strokeWidth={10} strokeLinejoin="round" strokeDasharray="700" strokeDashoffset={700 * (1 - crack)}
        />
        <Boy x={320} y={1420} s={1.45} view="side" armR={[lerp(30, 115, g1), lerp(-20, -60, g1)]} armL={[lerp(10, 40, g2), -30]} lookUp={0.3} />
        <Girl x={760} y={1420} s={1.4} view="side" flip armR={[lerp(25, 120, g2), -40]} armL={[20, -50]} hairSway={Math.sin(t * 6) * 4} />
        <Spiky x={440} y={980} r={95} p={seg(t, 0.05, 0.95)} c={U.red} seed={1} />
        <Spiky x={650} y={960} r={100} p={seg(t, 0.85, 1.8)} c={U.redL} seed={2} />
        <Spiky x={430} y={940} r={110} p={seg(t, 1.7, 2.6)} c={U.red} seed={3} />
        <Spiky x={660} y={990} r={115} p={seg(t, 2.5, 3.7)} c={U.redL} seed={4} />
      </g>
      <rect x={0} y={0} width={W} height={H} fill="#DCE8FF" opacity={flash * 0.28} />
      <rect x={0} y={0} width={W} height={H} fill="#6C2734" opacity={0.12} />
      <Vig />
    </Svg>
  );
};

// ───────────────────────── 6. Ella cierra la puerta (por encima del hombro de él, desenfocado)
export const S6: React.FC<SP> = ({t, d}) => {
  const close = easeIn(seg(t, d * 0.3, d * 0.6));
  const slam = t > d * 0.6 ? Math.exp(-(t - d * 0.6) * 9) : 0;
  const walkP = seg(t, 0, d * 0.62);
  const k = ease(seg(t, 0, d));
  const sx = Math.sin(t * 70) * slam * 16;
  const sy = Math.cos(t * 63) * slam * 12;
  const ph = t * 5.5;
  return (
    <Svg>
      <Blur id="s6b" v={5} />
      <g transform={cam(lerp(540, 560, k) + sx, lerp(880, 820, k) + sy, lerp(1.0, 1.22, k), 0)}>
        {BIG}
        <rect x={-1500} y={1100} width={4080} height={900} fill={U.floor} />
        <rect x={-1500} y={860} width={4080} height={240} fill={U.wall2} />
        <rect x={-1500} y={850} width={4080} height={14} fill="#26346A" />
        <Door x={390} y={380} w={300} h={720} open={1 - close} light="#BFD6F2" under={seg(t, d * 0.66, d * 0.9)}>
          <rect x={390} y={900} width={300} height={200} fill="#9DB6E0" />
          <g opacity={1 - seg(walkP, 0.75, 1)}>
            <Girl x={540} y={lerp(1110, 1000, walkP)} s={lerp(1.05, 0.62, walkP)} view="back" legL={Math.sin(ph) * 20} legR={-Math.sin(ph) * 20} armL={[Math.sin(ph) * 14, -6]} armR={[-Math.sin(ph) * 14, -6]} hairSway={Math.sin(ph) * 4} />
          </g>
        </Door>
        {/* polvo al cerrar */}
        {slam > 0.05
          ? Array.from({length: 14}).map((_, i) => (
              <circle key={i} cx={390 + rnd(i, 3) * 300} cy={1090 - (1 - slam) * 120 * rnd(i, 4)} r={4 + rnd(i, 5) * 5} fill="#AFC3EA" opacity={slam * 0.8} />
            ))
          : null}
        <g filter="url(#s6b)">
          <Boy x={200} y={1990} s={2.3} view="back" armL={[lerp(0, 8, close), 0]} armR={[lerp(70, 10, close), lerp(-20, 0, close)]} />
        </g>
      </g>
      <Vig />
    </Svg>
  );
};

// ───────────────────────── 7. Sale a la calle y a las fiestas con la sonrisa de máscara (travelling hacia atrás)
export const S7: React.FC<SP> = ({t, d}) => {
  const k = ease(seg(t, 0, d));
  const ph = t * 6.2;
  const bx = 540 + Math.sin(t * 1.2) * 20;
  const by = lerp(1230, 1360, k) - Math.abs(Math.sin(ph)) * 6;
  const bs = lerp(1.1, 1.38, k);
  const wave = seg(t, d * 0.4, d * 0.95);
  const wv = wave > 0 && wave < 1 ? Math.sin(wave * Math.PI) : 0;
  const armR: [number, number] = [lerp(12, 150, wv), lerp(-10, -30 + Math.sin(t * 14) * 25, wv)];
  const headY = by - 304 * bs;
  const vx = 540;
  const vy = 760;
  const persp = (side: number, depth: number, hgt: number) => {
    // punto en la fachada: depth 0 (lejos) .. 1 (cerca); hgt 0 (suelo) .. 1 (techo)
    const x = lerp(vx + side * 120, vx + side * 900, depth);
    const yG = lerp(vy + 120, 1900, depth);
    const yT = lerp(vy - 160, -500, depth);
    return [x, lerp(yG, yT, hgt)];
  };
  return (
    <Svg>
      <g transform={cam(540, 960, lerp(1.0, 1.06, k), lerp(-1.5, 1.5, k))}>
        <rect x={-600} y={-600} width={2280} height={3200} fill="url(#uv-night)" />
        <City x0={300} x1={800} y={vy + 130} c="#0E1640" t={t} seed={9} />
        {/* suelo mojado */}
        <path d={`M${vx - 120},${vy + 120} L${vx + 120},${vy + 120} L1600,1920 L-520,1920 Z`} fill="url(#uv-street)" />
        {[-1, 1].map((side) => {
          const [a0, b0] = persp(side, 0, 0);
          const [a1, b1] = persp(side, 1, 0);
          const [a2, b2] = persp(side, 1, 1);
          const [a3, b3] = persp(side, 0, 1);
          return (
            <g key={side}>
              <path d={`M${a0},${b0} L${a1},${b1} L${a2},${b2} L${a3},${b3} Z`} fill={side < 0 ? '#121A44' : '#0F163C'} />
              {Array.from({length: 6}).map((_, i) =>
                [0.35, 0.6].map((hh, j) => {
                  const dd = (i + 0.5) / 6.5;
                  const [wx, wy] = persp(side, dd, hh);
                  const sz = lerp(12, 80, dd);
                  const on = rnd(i * 3 + j, side + 4) > 0.45;
                  return <rect key={`${i}-${j}`} x={wx - sz / 2} y={wy - sz * 0.6} width={sz} height={sz * 1.2} fill={on ? (j ? '#F2C48A' : '#9FC9FF') : '#1A2556'} opacity={on ? 0.55 : 0.8} />;
                }),
              )}
            </g>
          );
        })}
        {/* puerta de la fiesta (derecha) */}
        {(() => {
          const [x0, y0] = persp(1, 0.32, 0);
          const [x1, y1] = persp(1, 0.52, 0);
          const [, t1] = persp(1, 0.52, 0.42);
          const [, t0] = persp(1, 0.32, 0.42);
          const beat = 0.5 + 0.5 * Math.sin(t * 9);
          return (
            <g>
              <path d={`M${x0},${y0} L${x1},${y1} L${x1},${t1} L${x0},${t0} Z`} fill="#C2586A" opacity={0.75 + 0.25 * beat} />
              <circle cx={(x0 + x1) / 2} cy={(y0 + t1) / 2} r={260} fill="url(#uv-redGlow)" opacity={0.5 + 0.3 * beat} />
              {[0, 1, 2].map((i) => {
                const px = lerp(x0, x1, 0.25 + i * 0.25);
                const py = lerp(y0, y1, 0.25 + i * 0.25) - Math.abs(Math.sin(t * 9 + i)) * 10;
                const sc = lerp(0.6, 0.9, 0.25 + i * 0.25);
                return (
                  <g key={i} fill="#1A0E22">
                    <rect x={px - 22 * sc} y={py - 120 * sc} width={44 * sc} height={120 * sc} rx={18 * sc} />
                    <circle cx={px} cy={py - 145 * sc} r={22 * sc} />
                  </g>
                );
              })}
            </g>
          );
        })()}
        {/* guirnaldas de luces */}
        {[0.2, 0.42, 0.7].map((dd, j) => {
          const [lx, ly] = persp(-1, dd, 0.75);
          const [rx, ry] = persp(1, dd, 0.75);
          const sag = lerp(30, 160, dd);
          return (
            <g key={j}>
              <path d={`M${lx},${ly} Q${(lx + rx) / 2},${(ly + ry) / 2 + sag * 2} ${rx},${ry}`} fill="none" stroke="#0A0F26" strokeWidth={lerp(2, 5, dd)} />
              {Array.from({length: 11}).map((_, i) => {
                const u = (i + 0.5) / 11;
                const qx = (1 - u) * (1 - u) * lx + 2 * u * (1 - u) * ((lx + rx) / 2) + u * u * rx;
                const qy = (1 - u) * (1 - u) * ly + 2 * u * (1 - u) * ((ly + ry) / 2 + sag * 2) + u * u * ry;
                const tw = 0.5 + 0.5 * Math.sin(t * 5 + i * 1.7 + j);
                return <circle key={i} cx={qx} cy={qy + 6} r={lerp(4, 11, dd)} fill={i % 2 ? '#FF8FA3' : '#9FC9FF'} opacity={0.45 + 0.55 * tw} />;
              })}
            </g>
          );
        })}
        {/* charcos que reflejan */}
        <ellipse cx={380} cy={1560} rx={170} ry={30} fill="#3A4D8A" opacity={0.45} />
        <ellipse cx={760} cy={1700} rx={210} ry={36} fill="#5A3A60" opacity={0.4} />
        <ellipse cx={bx} cy={by + 4} rx={90 * bs} ry={16 * bs} fill="#000" opacity={0.35} />
        <Boy x={bx} y={by} s={bs} legL={Math.sin(ph) * 9} legR={-Math.sin(ph) * 9} armL={[10 + Math.sin(ph) * 8, -8]} armR={armR} />
        <SmileMask x={bx} y={headY + 4 * bs} s={0.74 * bs} />
        <Rain t={t} x0={-200} y0={-300} w={1500} h={2300} n={140} o={0.3} speed={1500} />
      </g>
      <Vig />
    </Svg>
  );
};

// ───────────────────────── 8. El live: en la pantalla sonríe; detrás, la realidad (enfoque selectivo)
export const S8: React.FC<SP> = ({t, d}) => {
  const f = ease(seg(t, d * 0.42, d * 0.7));
  const k = ease(seg(t, 0, d));
  const pw = 470;
  const ph = 900;
  const {k: sk, DH} = scr(pw, ph);
  return (
    <Svg>
      <Blur id="s8bg" v={(1 - f) * 8} />
      <Blur id="s8fg" v={f * 6} />
      <g transform={cam(lerp(520, 590, k), 950, lerp(1.0, 1.1, k), 0)}>
        {BIG}
        <g filter="url(#s8bg)">
          <RainWindow t={t} x={560} y={330} w={420} h={480} />
          <rect x={-1500} y={1300} width={4080} height={900} fill={U.floor} />
          <Boy x={720} y={1320} s={1.35} sit headDown={1} armL={[20, -60]} armR={[40, -50]} glowFace={0.5} />
          <circle cx={800} cy={1170} r={20} fill="#BFE0FF" opacity={0.8} />
          <SmileMask x={560} y={1290} s={0.55} rot={-70} />
        </g>
        <g filter="url(#s8fg)" opacity={lerp(1, 0.85, f)}>
          <UPhone x={420} y={780} w={pw} h={ph} rot={-6} id="live" glow={0.5}>
            <g transform={`scale(${sk})`}>
              <rect x={0} y={0} width={600} height={DH} fill="#3A1E3E" />
              {Array.from({length: 14}).map((_, i) => (
                <circle key={i} cx={rnd(i, 21) * 600} cy={rnd(i, 22) * DH * 0.6} r={30 + rnd(i, 23) * 50} fill={i % 2 ? '#FF8FA3' : '#9FC9FF'} opacity={0.12 + 0.1 * Math.sin(t * 3 + i)} />
              ))}
              <Boy x={300} y={DH + 120} s={1.9} armL={[10, 0]} armR={[lerp(12, 140, 0.5 + 0.5 * Math.sin(t * 3)), -30]} />
              <SmileMask x={300} y={DH + 120 - 304 * 1.9 + 8} s={1.37} />
              <LivePill x={80} y={70} t={t} />
              <g transform="translate(170 70)">
                <path d="M-18,0 Q0,-14 18,0 Q0,14 -18,0 Z" fill="#E6ECFF" opacity={0.8} />
                <circle cx={0} cy={0} r={5} fill="#3A1E3E" />
              </g>
              <HeartStream t={t} x={520} y={DH - 120} n={16} h={DH * 0.6} s={1.5} />
              {[0, 1, 2, 3].map((i) => {
                const yy = DH - 90 - i * 78 - ((t * 60) % 78);
                return (
                  <g key={i} opacity={0.4 + 0.6 * (1 - i / 4)}>
                    <circle cx={50} cy={yy} r={20} fill={['#6E5AA8', '#C8697C', '#4A7BC8', '#D2603A'][(i + Math.floor(t * 0.77)) % 4]} />
                    <rect x={82} y={yy - 14} width={150 + (i % 2) * 70} height={11} rx={5} fill="#F1F4FF" opacity={0.7} />
                    <rect x={82} y={yy + 5} width={90 + (i % 3) * 40} height={9} rx={4} fill="#F1F4FF" opacity={0.4} />
                  </g>
                );
              })}
            </g>
          </UPhone>
        </g>
      </g>
      <Vig />
    </Svg>
  );
};

// ───────────────────────── 9. La sonrisa-máscara se rompe y por dentro hay una tormenta
export const S9: React.FC<SP> = ({t, d}) => {
  const crack = seg(t, d * 0.1, d * 0.42);
  const fall = seg(t, d * 0.42, d * 0.85);
  const storm = ease(seg(t, d * 0.15, d * 0.55));
  const push = ease(seg(t, d * 0.35, d));
  const bolt = Math.exp(-Math.pow((t % 1.3) - 0.6, 2) * 60) * storm;
  const s = 2.1;
  const bx = 540;
  const by = 1500;
  const headY = by - 304 * s;
  return (
    <Svg>
      <Blur id="s9b" v={14} />
      <g transform={cam(540, lerp(1080, 1060, push), lerp(1.0, 1.32, push), lerp(0, -2, push))}>
        <rect x={-1500} y={-1500} width={4080} height={4920} fill="#070B1E" />
        <g filter="url(#s9b)">
          {Array.from({length: 20}).map((_, i) => (
            <circle key={i} cx={-200 + rnd(i, 31) * 1500} cy={300 + rnd(i, 32) * 1200} r={40 + rnd(i, 33) * 70} fill={i % 2 ? '#C2586A' : '#4A7BC8'} opacity={0.35 + 0.2 * Math.sin(t * 2 + i)} />
          ))}
        </g>
        <Boy x={bx} y={by} s={s} armL={[8, 0]} armR={[8, 0]} />
        {/* tormenta dentro del pecho */}
        <defs>
          <clipPath id="torso9">
            <path transform={`translate(${bx} ${by}) scale(${s})`} d="M-54,-238 Q-54,-258 -34,-258 L34,-258 Q54,-258 54,-238 L45.36,-136 L-45.36,-136 Z" />
          </clipPath>
        </defs>
        <g clipPath="url(#torso9)" opacity={storm}>
          <rect x={300} y={900} width={480} height={360} fill="url(#uv-storm)" />
          {[0, 1, 2].map((i) => (
            <Cloud key={i} x={400 + ((i * 140 + t * 40) % 360)} y={985 + i * 22} s={0.55} c={i % 2 ? '#24224A' : '#1A1838'} />
          ))}
          <Rain t={t} x0={420} y0={1000} w={240} h={200} n={40} o={0.7} speed={900} len={30} c="#A9BCF0" />
          <Bolt x={545} y={1080} s={0.55} o={bolt} c="#F2E6FF" />
          <circle cx={540} cy={1120} r={120} fill="url(#uv-redGlow)" opacity={0.4 + 0.3 * Math.sin(t * 5)} />
        </g>
        <rect x={0} y={0} width={0} height={0} />
        <SmileMask x={bx} y={headY + 8} s={0.74 * s} crack={crack} fall={fall} />
      </g>
      <rect x={0} y={0} width={W} height={H} fill="#DCE8FF" opacity={bolt * 0.12} />
      <Vig />
    </Svg>
  );
};

// ───────────────────────── 10. Noche en vela: picado cenital en la cama, fotos viejas y el chat en visto
export const S10: React.FC<SP> = ({t, d}) => {
  const k = ease(seg(t, 0, d * 0.6));
  const rise = ease(seg(t, d * 0.34, d * 0.52));
  const gal = seg(t, d * 0.4, d * 0.66);
  const chat = seg(t, d * 0.62, d * 0.66);
  const write = (a: number, b: number) => seg(t, d * a, d * b);
  const typed = t < d * 0.74 ? write(0.66, 0.74) : t < d * 0.82 ? 1 - write(0.74, 0.82) : t < d * 0.88 ? write(0.82, 0.88) : 0;
  const sent = seg(t, d * 0.88, d * 0.92);
  const seen = seg(t, d * 0.92, d * 0.97);
  const pw = 640;
  const ph = 1240;
  const {k: sk, DH} = scr(pw, ph);
  const gs = 190;
  return (
    <Svg>
      <g transform={cam(540, 820, lerp(1.0, 1.28, k), lerp(-14, 6, k))}>
        <rect x={-1500} y={-1500} width={4080} height={4920} fill="#0A1030" />
        {/* cama vista desde arriba */}
        <rect x={210} y={250} width={660} height={1350} rx={30} fill="#1E2B5E" />
        <rect x={270} y={300} width={540} height={210} rx={50} fill="#2B3A72" />
        {/* sombra de la lluvia de la ventana sobre la cama */}
        <g opacity={0.5}>
          <rect x={150} y={150} width={500} height={900} fill="#5A78C8" opacity={0.18} transform="skewX(-12)" />
          <Drops t={t} x0={120} y0={150} w={440} h={900} n={18} seed={14} o={0.5} />
        </g>
        {/* él acostado */}
        <rect x={430} y={560} width={220} height={380} rx={60} fill={C.jacket} />
        <path d="M250,880 C420,840 660,840 830,880 L830,1560 L250,1560 Z" fill={U.red} />
        <path d="M300,950 C420,980 520,960 600,990 M330,1120 C460,1150 600,1120 780,1160" fill="none" stroke={U.redD} strokeWidth={7} />
        <circle cx={540} cy={470} r={68} fill={C.hair} />
        <circle cx={540} cy={470} r={210} fill="url(#uv-screenGlow)" opacity={0.6 + 0.1 * Math.sin(t * 4)} />
        <line x1={450} y1={600} x2={500} y2={690} stroke={C.jacket} strokeWidth={34} strokeLinecap="round" />
        <line x1={630} y1={600} x2={580} y2={690} stroke={C.jacket} strokeWidth={34} strokeLinecap="round" />
        <rect x={470} y={620} width={140} height={250} rx={22} fill="#070A16" stroke="#3A4A7A" strokeWidth={4} transform="rotate(4 540 745)" />
        <circle cx={500} cy={700} r={16} fill={C.skin} />
        <circle cx={580} cy={700} r={16} fill={C.skin} />
      </g>
      {/* la pantalla sube y llena el cuadro */}
      {rise > 0 ? (
        <g transform={`translate(0 ${(1 - rise) * 1500}) rotate(${(1 - rise) * 12} 540 900)`}>
          <circle cx={540} cy={900} r={760} fill="url(#uv-screenGlow)" opacity={0.4} />
          <UPhone x={540} y={900} w={pw} h={ph} id="noche" glow={0}>
            <g transform={`scale(${sk})`}>
              <g opacity={1 - chat}>
                <rect x={0} y={0} width={600} height={DH} fill="#0B1430" />
                <g transform={`translate(0 ${-gal * 500})`}>
                  {Array.from({length: 15}).map((_, i) => (
                    <CouplePhoto key={i} x={12 + (i % 3) * (gs + 6)} y={140 + Math.floor(i / 3) * (gs + 6)} w={gs} h={gs} v={i} id={`gn${i}`} />
                  ))}
                </g>
                <rect x={0} y={0} width={600} height={120} fill="#0B1430" />
                <rect x={30} y={60} width={180} height={20} rx={10} fill="#8FA0D0" opacity={0.6} />
              </g>
              <g opacity={chat}>
                <rect x={0} y={0} width={600} height={DH} fill={U.screen} />
                <Bubble x={40} y={220} w={340} lines={2} side="L" c="#4A2E4E" />
                <Bubble x={210} y={360} w={350} lines={1} side="R" />
                <Bubble x={150} y={470} w={410} lines={2} side="R" />
                <Bubble x={240} y={610} w={320} lines={1} side="R" />
                <Bubble x={130} y={720} w={430} lines={2} side="R" p={sent} />
                {sent > 0.9 ? <Seen x={520} y={850} p={seen} s={1.3} /> : null}
                <ChatHeader kind="her" />
                <rect x={30} y={DH - 110} width={540} height={80} rx={40} fill="#1A2652" />
                <rect x={66} y={DH - 78} width={400 * typed} height={16} rx={8} fill="#E6ECFF" opacity={0.7} />
                {typed > 0 ? <rect x={70 + 400 * typed} y={DH - 88} width={4} height={36} fill="#8CCBFF" opacity={Math.sin(t * 12) > 0 ? 1 : 0} /> : null}
                <circle cx={520} cy={DH - 70} r={26} fill="#2F5DB8" />
                <path d={`M508,${DH - 82} L536,${DH - 70} L508,${DH - 58} Z`} fill="#E6ECFF" />
              </g>
            </g>
          </UPhone>
        </g>
      ) : null}
      <Vig />
    </Svg>
  );
};

// ───────────────────────── 11. La videollamada se corta, la lámpara se apaga y él se sienta en el suelo
export const S11: React.FC<SP> = ({t, d}) => {
  const phoneOut = ease(seg(t, d * 0.36, d * 0.5));
  const glitch = seg(t, d * 0.24, d * 0.32);
  const dead = t > d * 0.31;
  const off = 1 - seg(t, d * 0.56, d * 0.7) + (t > d * 0.56 && t < d * 0.7 ? (Math.sin(t * 60) > 0.3 ? 0.35 : 0) : 0);
  const slide = ease(seg(t, d * 0.6, d * 0.88));
  const k = ease(seg(t, d * 0.4, d));
  const pw = 600;
  const ph = 1160;
  const {k: sk, DH} = scr(pw, ph);
  const by = 1500 + slide * 8;
  return (
    <Svg>
      <g transform={cam(560, lerp(1000, 1190, k), lerp(1.12, 1.3, k), 0)}>
        {BIG}
        <RainWindow t={t} x={330} y={420} w={420} h={430} />
        <rect x={-1500} y={1500} width={4080} height={900} fill={U.floor} />
        <rect x={-1500} y={1490} width={4080} height={14} fill="#1D2A5A" />
        {/* cama */}
        <rect x={560} y={1180} width={640} height={150} rx={22} fill="#2B3A72" />
        <rect x={560} y={1150} width={640} height={50} rx={22} fill="#3A4C8E" />
        <rect x={580} y={1330} width={600} height={170} fill="#1A2350" />
        {/* mesita y lámpara */}
        <rect x={110} y={1260} width={190} height={240} rx={10} fill={U.wood} />
        <Lamp x={205} y={1260} s={0.9} on={clamp(off)} />
        <Boy x={720} y={by} s={1.3} view="side" flip sit headDown={0.4 + slide * 0.6} armL={[lerp(30, 70, slide), lerp(-40, -90, slide)]} armR={[lerp(40, 75, slide), lerp(-50, -95, slide)]} glowFace={0.3 * clamp(off)} />
        {/* el celular en el suelo, apagado */}
        <rect x={430} y={1484} width={90} height={18} rx={6} fill="#070A16" opacity={0.4 + 0.6 * slide} />
      </g>
      {/* oscurece la habitación cuando se apaga la luz */}
      <rect x={0} y={0} width={W} height={H} fill="#03050F" opacity={(1 - clamp(off)) * 0.45} />
      {/* la pantalla de la llamada */}
      {phoneOut < 1 ? (
        <g transform={`translate(0 ${phoneOut * 1400}) rotate(${phoneOut * -10} 540 900)`} opacity={1 - phoneOut * 0.3}>
          <UPhone x={540} y={880} w={pw} h={ph} id="llamada" glow={dead ? 0.1 : 0.45}>
            <g transform={`scale(${sk})`}>
              {!dead ? (
                <g transform={`translate(${glitch > 0 ? (rnd(Math.floor(t * 30), 3) - 0.5) * 60 : 0} 0)`}>
                  <rect x={0} y={0} width={600} height={DH} fill="#2A1E48" />
                  <circle cx={300} cy={DH * 0.38} r={250} fill="url(#uv-redGlow)" opacity={0.5} />
                  {[0, 1, 2].map((i) => {
                    const p = ((t * 0.9 + i / 3) % 1);
                    return <circle key={i} cx={300} cy={DH * 0.38} r={110 + p * 170} fill="none" stroke="#E6ECFF" strokeWidth={4} opacity={(1 - p) * 0.6} />;
                  })}
                  <Avatar x={300} y={DH * 0.38} r={110} kind="her" />
                  <rect x={200} y={DH * 0.38 + 150} width={200} height={20} rx={10} fill="#F1F4FF" opacity={0.75} />
                  <circle cx={170} cy={DH - 170} r={52} fill="#3A4A7A" />
                  <circle cx={430} cy={DH - 170} r={52} fill="#E0314B" />
                  <path d={`M400,${DH - 168} Q430,${DH - 190} 460,${DH - 168}`} fill="none" stroke="#FFF" strokeWidth={12} strokeLinecap="round" />
                  {glitch > 0
                    ? Array.from({length: 6}).map((_, i) => (
                        <rect key={i} x={0} y={rnd(i + Math.floor(t * 25), 7) * DH} width={600} height={20 + rnd(i, 8) * 40} fill={i % 2 ? '#8CCBFF' : '#C2586A'} opacity={0.5} />
                      ))
                    : null}
                </g>
              ) : (
                <g>
                  <rect x={0} y={0} width={600} height={DH} fill="#020308" />
                  <g opacity={Math.max(0, 1 - (t - d * 0.31) * 2.5)}>
                    <circle cx={300} cy={DH * 0.45} r={70} fill="#E0314B" />
                    <path d={`M262,${DH * 0.45 + 4} Q300,${DH * 0.45 - 24} 338,${DH * 0.45 + 4}`} fill="none" stroke="#FFF" strokeWidth={14} strokeLinecap="round" />
                  </g>
                </g>
              )}
            </g>
          </UPhone>
        </g>
      ) : null}
      <Vig />
    </Svg>
  );
};

// ───────────────────────── 12. Final abierto: la puerta, una rendija de luz, y él espera
export const S12: React.FC<SP> = ({t, d}) => {
  const k = ease(seg(t, 0, d));
  const open = lerp(0, 0.2, ease(seg(t, d * 0.3, d * 0.95)));
  const under = 0.4 + 0.6 * seg(t, 0, d * 0.3);
  const look = ease(seg(t, d * 0.45, d * 0.9));
  return (
    <Svg>
      <g transform={cam(540, lerp(980, 900, k), lerp(1.0, 1.16, k), 0)}>
        {BIG}
        <RainWindow t={t} x={-60} y={420} w={330} h={420} sky="url(#uv-dawn)" rain={lerp(1, 0.25, k)} />
        <rect x={-1500} y={1120} width={4080} height={1200} fill={U.floor} />
        {Array.from({length: 9}).map((_, i) => (
          <line key={i} x1={540 + (i - 4) * 80} y1={1120} x2={540 + (i - 4) * 420} y2={2200} stroke="#141B40" strokeWidth={5} />
        ))}
        <Door x={390} y={360} w={300} h={760} open={open} light="#F6E3C0" under={under} />
        {/* haz de luz en el suelo que se abre hacia él */}
        <path d={`M${690 - 300 * open * 4},1120 L690,1120 L${760 + open * 900},2000 L${380 - open * 600},2000 Z`} fill="#F6E3C0" opacity={0.08 + open * 0.9} />
        <Boy x={360} y={1930} s={1.8} view="back" sit lookUp={look} armL={[20, -40]} armR={[20, -40]} />
        {Array.from({length: 10}).map((_, i) => {
          const p = (t * 0.15 + rnd(i, 41)) % 1;
          return <circle key={i} cx={500 + rnd(i, 42) * 260} cy={1100 - p * 600} r={3 + rnd(i, 43) * 3} fill="#FFF3D6" opacity={Math.sin(p * Math.PI) * open * 4} />;
        })}
      </g>
      <Vig />
    </Svg>
  );
};

// ───────────────────────── 13. Cierre: el celular vuelve a vibrar, ahora en vivo (la flecha al LIVE va encima)
export const S13: React.FC<SP> = ({t, d}) => {
  const k = ease(seg(t, 0, d));
  const vib = t % 1.1 < 0.35;
  const jit = vib ? Math.sin(t * 90) * 3 : 0;
  const pw = 400;
  const ph = 760;
  const {k: sk, DH} = scr(pw, ph);
  return (
    <Svg>
      <g transform={cam(540 + Math.sin(t * 0.7) * 26, 905, lerp(1.04, 1.14, k), Math.sin(t * 0.5) * 2)}>
        {BIG}
        <RainWindow t={t} x={60} y={330} w={620} h={560} />
        <Door x={800} y={380} w={260} h={720} open={0.22} light="#F6E3C0" under={0.8} />
        <rect x={-1500} y={1100} width={4080} height={900} fill={U.floor} />
        <path d="M60,1180 L1020,1180 L1100,1320 L-20,1320 Z" fill={U.wood} />
        <rect x={-20} y={1320} width={1120} height={800} fill={U.wood2} />
        <circle cx={540} cy={760} r={560} fill="url(#uv-screenGlow)" opacity={0.45} />
        <path d="M470,1180 L610,1180 L580,1130 L500,1130 Z" fill="#20295A" />
        <UPhone x={540} y={760} w={pw} h={ph} id="cierre" glow={0} jitter={jit}>
          <g transform={`scale(${sk})`}>
            <rect x={0} y={0} width={600} height={DH} fill="#2A1E48" />
            {Array.from({length: 12}).map((_, i) => (
              <circle key={i} cx={rnd(i, 51) * 600} cy={rnd(i, 52) * DH * 0.7} r={30 + rnd(i, 53) * 50} fill={i % 2 ? '#FF8FA3' : '#9FC9FF'} opacity={0.12 + 0.08 * Math.sin(t * 3 + i)} />
            ))}
            <Avatar x={300} y={DH * 0.36} r={120} kind="him" />
            <circle cx={300} cy={DH * 0.36} r={140 + Math.sin(t * 5) * 8} fill="none" stroke="#E0314B" strokeWidth={10} />
            <LivePill x={300} y={DH * 0.36 + 150} t={t} s={1.2} />
            <HeartStream t={t} x={510} y={DH - 140} n={18} h={DH * 0.65} s={1.6} />
            {[0, 1, 2, 3].map((i) => {
              const yy = DH - 100 - i * 82 - ((t * 70) % 82);
              return (
                <g key={i} opacity={0.4 + 0.6 * (1 - i / 4)}>
                  <circle cx={50} cy={yy} r={22} fill={['#6E5AA8', '#C8697C', '#4A7BC8', '#5FB89A'][(i + Math.floor(t * 0.85)) % 4]} />
                  <rect x={84} y={yy - 14} width={170 + (i % 2) * 80} height={12} rx={6} fill="#F1F4FF" opacity={0.75} />
                  <rect x={84} y={yy + 6} width={100 + (i % 3) * 40} height={10} rx={5} fill="#F1F4FF" opacity={0.4} />
                </g>
              );
            })}
          </g>
        </UPhone>
        <g transform={`translate(${540 + jit} 760)`}>{vibArcs(t, pw, ph, vib)}</g>
      </g>
      <Vig />
    </Svg>
  );
};

export const SCENES: React.FC<SP>[] = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13];
