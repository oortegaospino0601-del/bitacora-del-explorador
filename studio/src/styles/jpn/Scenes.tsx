// Escenas de "Historia: JPN". Cada escena recibe t (segundos locales), d (duración) y at(palabra).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {
  Blossom, Bottle, Bubble, CherryTree, Hand, HeartShape, LiveDot, P, Person, Petals, Phone, Plane, Stars, Ticket, World,
  camT, clamp, ease, easeOut, lerp, rnd, seg,
} from './Lib';

export type SP = {t: number; d: number; at: (w: string, fb?: number) => number};

const BG: React.FC<{fill: string}> = ({fill}) => <rect x={-800} y={-800} width={2680} height={3520} fill={fill} />;

/** Ventanal de aeropuerto con pista, luces y avión. */
const Runway: React.FC<{t: number; y?: number; plane?: number; planeY?: number}> = ({t, y = 1000, plane = 0, planeY = 0}) => (
  <g>
    <BG fill="url(#jp-dawn)" />
    <circle cx={760} cy={y - 40} r={260} fill="url(#jp-pinkglow)" opacity={0.55} />
    <circle cx={760} cy={y - 10} r={70} fill="#FFE9DA" opacity={0.95} />
    {/* ciudad lejana */}
    {Array.from({length: 22}).map((_, i) => (
      <rect key={i} x={-300 + i * 80} y={y - 40 - rnd(i, 5) * 110} width={70} height={200} fill="#41538A" opacity={0.75} />
    ))}
    <rect x={-800} y={y} width={2680} height={1200} fill={P.floor2} />
    <path d={`M-800 ${y + 120} L1880 ${y + 60} L1880 ${y + 170} L-800 ${y + 260} Z`} fill="#33477A" />
    {Array.from({length: 18}).map((_, i) => (
      <rect key={i} x={-300 + i * 110 - ((t * 90) % 110)} y={y + 160 - i * 3.4} width={50} height={7} rx={3} fill="#F2F4FF" opacity={0.7} />
    ))}
    {Array.from({length: 24}).map((_, i) => (
      <circle key={i} cx={-300 + i * 80} cy={y + 110 - i * 2.2} r={5} fill={i % 2 ? P.gold : P.nCyan} opacity={0.5 + 0.5 * Math.abs(Math.sin(t * 3 + i))} />
    ))}
    <Plane x={lerp(-260, 1500, plane)} y={y + 40 - planeY} s={1.1} rot={-planeY / 30} c="#E3ECFA" />
  </g>
);

const Mullions: React.FC<{y0?: number; y1?: number}> = ({y0 = 300, y1 = 1400}) => (
  <g>
    {[-260, 120, 500, 880, 1260].map((x) => (
      <rect key={x} x={x} y={y0 - 600} width={34} height={y1 - y0 + 1200} fill="#16244A" />
    ))}
    <rect x={-800} y={y0 + 280} width={2680} height={22} fill="#16244A" opacity={0.85} />
  </g>
);

const WindLines: React.FC<{t: number; o?: number}> = ({t, o = 1}) => (
  <g opacity={o}>
    {Array.from({length: 14}).map((_, i) => {
      const p = (t * 0.9 + rnd(i, 7)) % 1;
      const x = lerp(1300, -400, p);
      const y = 300 + rnd(i, 8) * 1300;
      return <path key={i} d={`M${x} ${y} q 90 -24 220 0`} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" fill="none" opacity={Math.sin(p * Math.PI) * 0.55} />;
    })}
  </g>
);

// 0 — Gancho: mano con los boletos, el viento se lleva uno.
export const S0: React.FC<SP> = ({t}) => {
  const fly = seg(t, 0.75, 3.6);
  const fe = easeOut(fly);
  const cy = lerp(760, 620, ease(seg(t, 0.6, 3.4)));
  const cam = camT(lerp(600, 560, seg(t, 0, 4)) + Math.sin(t * 7) * 3, cy + Math.cos(t * 6) * 3, lerp(1.32, 1.06, ease(seg(t, 0, 3.6))), lerp(-5, 2, ease(seg(t, 0, 4))));
  const flutter = Math.sin(t * 17) * 4;
  const tx = lerp(600, 120, fe) + Math.sin(fly * 9) * 60 * fly;
  const ty = lerp(580, 200, fe) - Math.sin(fly * Math.PI) * 120;
  return (
    <AbsoluteFill>
      <World cam={cam}>
        <Runway t={t} y={1040} plane={0.25 + t * 0.06} planeY={t * 8} />
        <Mullions y0={260} y1={1500} />
        <rect x={-800} y={1300} width={2680} height={1400} fill="#0F1A3A" opacity={0.6} />
        <WindLines t={t} />
        {/* boleto que se queda */}
        <Ticket x={640} y={640} w={420} rot={-12 + flutter * 0.4} bend={flutter * 0.3} band={P.sky2} />
        {/* mano */}
        <Hand x={690} y={790} s={1.05} rot={-22 + Math.sin(t * 2) * 2} />
        {/* boleto que se escapa */}
        <Ticket x={tx} y={ty} w={lerp(420, 300, fe)} rot={-4 + fly * 380 + flutter} bend={Math.sin(t * 13) * 10 * (fly > 0 ? 1 : 0.3)} band={P.sak2} />
        <Petals t={t + 3} n={14} y0={200} y1={1500} wind={160} />
      </World>
    </AbsoluteFill>
  );
};

// 1 — Chat sin respuesta, de noche (botella junto a él en la mesita).
export const S1: React.FC<SP> = ({t, d}) => {
  const cam = camT(lerp(500, 590, ease(seg(t, 0, d))), lerp(980, 940, seg(t, 0, d)), lerp(1.04, 1.12, ease(seg(t, 0, d))), 0);
  const n = Math.min(4, Math.floor(t / 0.55) + 1);
  const typing = t > 2.6 && t < 4.0 && Math.floor(t * 3) % 4 !== 3;
  return (
    <AbsoluteFill>
      <World
        cam={cam}
        html={<Bottle x={150} y={1585} h={180} tint={0.2} />}
      >
        <BG fill="url(#jp-night)" />
        {/* ventana con luna */}
        <rect x={40} y={380} width={360} height={520} rx={18} fill="#1D2C66" stroke="#2C3B78" strokeWidth={18} />
        <Stars t={t} n={20} w={340} h={500} x0={50} y0={390} />
        <circle cx={250} cy={520} r={56} fill="#F2EEDC" />
        <rect x={210} y={380} width={14} height={520} fill="#2C3B78" />
        {/* cama y mesita */}
        <rect x={-300} y={1440} width={1600} height={600} fill="#121838" />
        <rect x={260} y={1480} width={900} height={120} rx={30} fill="#2B3570" />
        <rect x={40} y={1585} width={230} height={22} rx={6} fill="#3A2C52" />
        <rect x={60} y={1605} width={190} height={160} fill="#2A2040" />
        <path d="M80 1585 L120 1470 L190 1470 L230 1585 Z" fill="#F7C98A" opacity={0.85} />
        <circle cx={155} cy={1520} r={170} fill="url(#bk-warm)" opacity={0.35} />
        {/* él sentado mirando el celular */}
        <Person x={470} y={1560} s={1.3} look="him" sit t={t} armL={70} armR={-70} lean={6} />
        <rect x={520} y={1290} width={40} height={70} rx={8} fill="#0E1330" transform="rotate(10 540 1325)" />
        <circle cx={540} cy={1310} r={120} fill="url(#jp-glow)" opacity={0.45} />
        {/* pantalla en grande */}
        <Phone x={760} y={720} w={380} h={720} rot={4} id="ph1" glow={0.8}>
          <rect x={-190} y={-360} width={380} height={110} fill="#DDE6FA" />
          <circle cx={-110} cy={-300} r={26} fill={P.her} />
          <rect x={-70} y={-312} width={120} height={14} rx={7} fill="#9AA9C9" />
          {Array.from({length: n}).map((_, i) => (
            <Bubble key={i} x={150} y={-210 + i * 86} w={150 + (i % 2) * 60} mine o={easeOut((t - i * 0.55) / 0.25)} />
          ))}
          {Array.from({length: n}).map((_, i) => (
            <path key={i} d={`M${130} ${-150 + i * 86} l6 6 l12 -12 M${142} ${-150 + i * 86} l6 6 l12 -12`} stroke="#8DA0C4" strokeWidth={3} fill="none" opacity={easeOut((t - i * 0.55 - 0.3) / 0.2)} />
          ))}
          {typing && (
            <g transform="translate(-140 170)">
              <rect x={0} y={0} width={110} height={50} rx={25} fill="#FFFFFF" />
              {[0, 1, 2].map((k) => <circle key={k} cx={28 + k * 27} cy={25} r={8} fill="#9AA9C9" opacity={0.4 + 0.6 * Math.abs(Math.sin(t * 6 + k))} />)}
            </g>
          )}
        </Phone>
      </World>
    </AbsoluteFill>
  );
};

// 2 — La invitación de boda ilumina la pantalla.
export const S2: React.FC<SP> = ({t, d}) => {
  const on = seg(t, 0.25, 0.7);
  const open = ease(seg(t, 0.7, 1.6));
  const cam = camT(540, 760, lerp(0.98, 1.16, ease(seg(t, 0, d))), lerp(3, -2, ease(seg(t, 0, d))));
  return (
    <AbsoluteFill>
      <World cam={cam}>
        <BG fill="#070A1E" />
        {/* rayos de luz desde la pantalla */}
        <g opacity={on * 0.9}>
          {Array.from({length: 10}).map((_, i) => {
            const a = -90 + (i - 4.5) * 14 + Math.sin(t + i) * 2;
            return <path key={i} d="M0 0 L-60 -1400 L60 -1400 Z" fill="#DDE8FF" opacity={0.08 + 0.05 * (i % 3)} transform={`translate(540 760) rotate(${a + 90})`} />;
          })}
        </g>
        <circle cx={540} cy={760} r={700} fill="url(#jp-glow)" opacity={on * 0.55} />
        <Phone x={540} y={760} w={440} h={780} id="ph2" glow={on} bg={on > 0.5 ? '#FFF1F4' : '#10142E'}>
          <rect x={-220} y={-390} width={440} height={780} fill="#FFF1F4" opacity={on} />
          {/* sobre */}
          <g transform={`translate(0 ${lerp(160, 70, open)})`} opacity={on}>
            <rect x={-150} y={0} width={300} height={190} rx={14} fill={P.sak1} />
            <path d={`M-150 0 L0 ${lerp(110, -130, open)} L150 0 Z`} fill={P.sak2} />
          </g>
          {/* tarjeta */}
          <g transform={`translate(0 ${lerp(120, -130, open)})`} opacity={open}>
            <rect x={-130} y={-110} width={260} height={290} rx={12} fill="#FFFFFF" stroke={P.gold} strokeWidth={4} />
            <circle cx={-22} cy={-20} r={34} fill="none" stroke={P.gold} strokeWidth={9} />
            <circle cx={22} cy={-20} r={34} fill="none" stroke={P.gold} strokeWidth={9} />
            <path d="M-80 60 q40 -26 80 0 q40 26 80 0" stroke={P.sak2} strokeWidth={4} fill="none" />
            {[90, 115, 140].map((y, i) => <rect key={i} x={-80 + i * 12} y={y} width={160 - i * 24} height={9} rx={4.5} fill="#D7C6CC" />)}
          </g>
          {Array.from({length: 7}).map((_, i) => {
            const p = (t * 0.5 + i / 7) % 1;
            return <HeartShape key={i} x={-160 + i * 55} y={300 - p * 600} s={0.6} c={P.sak2} o={open * Math.sin(p * Math.PI) * 0.8} />;
          })}
        </Phone>
      </World>
    </AbsoluteFill>
  );
};

// 3 — Aeropuerto al amanecer: imprime un boleto para él y otro para ella (botella en una mesa del fondo).
export const S3: React.FC<SP> = ({t, d, at}) => {
  const t2 = at('otro', 3.2);
  const cam = camT(540, lerp(760, 960, ease(seg(t, 0, 2.2))), lerp(1.18, 1.02, ease(seg(t, 0, 2.4))), 0);
  const p1 = easeOut(seg(t, 1.0, 1.8));
  const p2 = easeOut(seg(t, t2 - 0.1, t2 + 0.7));
  return (
    <AbsoluteFill>
      <World cam={cam} html={<Bottle x={118} y={1488} h={200} />}>
        <Runway t={t + 4} y={960} plane={0.55 + t * 0.03} />
        {/* estructura del techo */}
        <rect x={-800} y={-400} width={2680} height={760} fill="#14214A" />
        {Array.from({length: 9}).map((_, i) => <path key={i} d={`M${-200 + i * 180} 360 L${-80 + i * 180} -200`} stroke="#1E2E60" strokeWidth={10} />)}
        <Mullions y0={360} y1={1300} />
        {/* tablero de salidas: placas que giran, sin texto */}
        <g transform="translate(140 400)">
          <rect x={0} y={0} width={800} height={250} rx={14} fill="#0B1230" />
          {Array.from({length: 4}).map((_, r) =>
            Array.from({length: 8}).map((_, c) => {
              const k = Math.abs(Math.sin(t * 6 + r * 1.7 + c * 0.9));
              const flip = t < 2 ? k : 1;
              return (
                <g key={`${r}-${c}`}>
                  <rect x={24 + c * 96} y={22 + r * 56} width={84} height={44} rx={5} fill="#1C2A5E" />
                  <rect x={36 + c * 96} y={36 + r * 56 + (1 - flip) * 8} width={r === 1 ? 60 : 30 + ((r * 3 + c) % 4) * 12} height={16 * flip} rx={4} fill={r === 1 ? P.sak1 : '#E8EEFC'} opacity={0.85} />
                </g>
              );
            }),
          )}
        </g>
        {/* piso brillante */}
        <rect x={-800} y={1300} width={2680} height={900} fill={P.floor} />
        <path d="M-800 1300 L1880 1300 L1880 1330 L-800 1330 Z" fill="#2B4078" />
        {/* mesa de café al fondo */}
        <rect x={40} y={1488} width={200} height={16} rx={6} fill="#2E3E70" />
        <rect x={130} y={1500} width={16} height={150} fill="#2E3E70" />
        <rect x={160} y={1452} width={36} height={36} rx={6} fill="#E8EEFC" />
        {/* quiosco */}
        <rect x={700} y={940} width={240} height={560} rx={24} fill="#C8D6F2" />
        <rect x={730} y={980} width={180} height={140} rx={12} fill={P.sky2} />
        <rect x={760} y={1170} width={120} height={14} rx={7} fill="#0B1230" />
        <Person x={520} y={1560} s={1.25} look="him" t={t} armR={-60 - Math.sin(t * 3) * 6} armL={6} />
        {/* boletos que salen */}
        <Ticket x={lerp(820, 380, p1)} y={lerp(1180, 820, p1) - Math.sin(t * 2) * 6} w={lerp(80, 330, p1)} rot={lerp(0, -10, p1)} band={P.sky2} o={seg(t, 1.0, 1.1)} />
        <Ticket x={lerp(820, 720, p2)} y={lerp(1180, 860, p2) + Math.sin(t * 2) * 6} w={lerp(80, 330, p2)} rot={lerp(0, 9, p2)} band={P.sak2} o={seg(t, t2 - 0.1, t2)} />
        {t > t2 + 0.6 && <circle cx={720} cy={860} r={220} fill="url(#jp-pinkglow)" opacity={0.25 + 0.1 * Math.sin(t * 5)} />}
      </World>
    </AbsoluteFill>
  );
};

// 4 — Empezó pequeñito y se volvió un incendio (tienda de la esquina, botella en la vitrina).
export const S4: React.FC<SP> = ({t, d, at}) => {
  const fire = at('incendio', 3.6);
  const f = ease(seg(t, fire - 0.5, fire + 0.6));
  const spark = easeOut(seg(t, 0.3, fire));
  const shake = f > 0 && f < 1 ? Math.sin(t * 40) * 6 * (1 - f) : 0;
  const cam = camT(600 + shake, lerp(900, 930, f), lerp(1.0, 1.15, ease(seg(t, 0, fire))) - f * 0.1, 0);
  const neonOn = Math.floor(t * 9) % 7 === 3 ? 0.4 : 1;
  return (
    <AbsoluteFill>
      <World cam={cam} html={<Bottle x={1005} y={878} h={130} />}>
        <BG fill="url(#jp-night)" />
        {/* edificios con neón */}
        <rect x={-300} y={300} width={500} height={900} fill="#1A1A46" />
        <rect x={640} y={380} width={700} height={820} fill="#211C4E" />
        {Array.from({length: 12}).map((_, i) => <rect key={i} x={-260 + (i % 4) * 110} y={360 + Math.floor(i / 4) * 140} width={60} height={80} fill={i % 3 ? '#2F2F6A' : P.nViolet} opacity={0.8} />)}
        {/* tienda */}
        <rect x={740} y={620} width={320} height={300} rx={8} fill="#FFE7C2" opacity={0.9} />
        {[700, 790, 880].map((y) => <rect key={y} x={750} y={y} width={300} height={8} fill="#B68A60" />)}
        {Array.from({length: 10}).map((_, i) => (
          <rect key={i} x={760 + (i % 5) * 34} y={i < 5 ? 652 : 742} width={22} height={46} rx={6} fill={[P.nCyan, '#F6B26B', '#8FD18A', P.sky3, '#F7E07A'][i % 5]} opacity={0.85} />
        ))}
        <rect x={740} y={620} width={320} height={300} rx={8} fill="none" stroke="#3A2C52" strokeWidth={14} />
        {/* letrero de neón: flor */}
        <g opacity={neonOn} style={{filter: `drop-shadow(0 0 12px ${P.nPink})`}}>
          <Blossom x={900} y={530} r={56} c="none" />
          {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={900} cy={499} rx={21} ry={31} fill="none" stroke={P.nPink} strokeWidth={6} transform={`rotate(${a} 900 530)`} />)}
        </g>
        <rect x={-800} y={1030} width={2680} height={900} fill="#0D0F2A" />
        <rect x={-800} y={990} width={2680} height={46} fill="#2A2D5C" />
        {/* los dos sentados en el borde */}
        <Person x={430} y={1010} s={0.9} look="him" sit t={t} armR={-18 + spark * 10} />
        <Person x={650} y={1010} s={0.9} look="her" sit flip t={t} armR={-18 + spark * 10} />
        {/* la chispa que crece */}
        <circle cx={540} cy={880} r={10 + spark * 60} fill="url(#jp-fire)" />
        <circle cx={540} cy={880} r={4 + spark * 6} fill="#FFF8E6" />
        {/* incendio */}
        <g opacity={f}>
          <circle cx={540} cy={880} r={1500 * f} fill="url(#jp-fire)" />
          {Array.from({length: 18}).map((_, i) => {
            const x = -100 + i * 75;
            const h = 380 + rnd(i, 2) * 500 + Math.sin(t * 9 + i) * 80;
            return <path key={i} d={`M${x - 70} 1300 Q${x - 30} ${1300 - h * 0.6} ${x + Math.sin(t * 7 + i) * 30} ${1300 - h} Q${x + 30} ${1300 - h * 0.6} ${x + 70} 1300 Z`} fill={i % 2 ? '#FF6F91' : '#FFB36B'} opacity={0.75} />;
          })}
          {Array.from({length: 10}).map((_, i) => {
            const p = (t * 0.6 + i / 10) % 1;
            return <HeartShape key={i} x={100 + rnd(i, 6) * 880} y={1200 - p * 900} s={1 + rnd(i, 1)} c="#FFE1EC" o={Math.sin(p * Math.PI)} />;
          })}
        </g>
      </World>
    </AbsoluteFill>
  );
};

// 5 — Por ella cambió; las fotos viejas en la galería.
export const S5: React.FC<SP> = ({t, d}) => {
  const ch = ease(seg(t, 0.25, 1.2));
  const gal = ease(seg(t, 1.35, 2.0));
  const scroll = ease(seg(t, 1.8, 3.4));
  const pick = ease(seg(t, 3.0, 3.8));
  const cam = camT(540, 900, lerp(1.0, 1.06, seg(t, 0, d)), 0);
  const tile = (i: number) => {
    const c = i % 3;
    const r = Math.floor(i / 3);
    return {x: -175 + c * 117, y: -300 + r * 130 - scroll * 260};
  };
  return (
    <AbsoluteFill>
      <World cam={cam}>
        <BG fill="#1B2552" />
        <rect x={-800} y={1300} width={2680} height={800} fill="#121A3E" />
        {/* espejo: antes y después */}
        <g opacity={1 - gal}>
          <rect x={300} y={430} width={480} height={860} rx={240} fill="#2E3E78" stroke="#C7B48A" strokeWidth={14} />
          <Person x={540} y={1250} s={1.45} look="him" t={t} lean={lerp(-8, 0, ch)} o={ch} />
          <g opacity={1 - ch}>
            <Person x={540} y={1250} s={1.45} look="him" t={t} lean={-8} dim={1} />
          </g>
          <rect x={300 + ch * 480 - 20} y={430} width={40} height={860} fill="#FFFFFF" opacity={Math.sin(ch * Math.PI) * 0.5} />
        </g>
        {/* galería */}
        <g transform={`translate(540 ${lerp(1500, 790, gal)})`} opacity={gal}>
          <Phone x={0} y={0} w={420} h={780} id="ph5" glow={0.5} bg="#0F1430">
            {Array.from({length: 18}).map((_, i) => {
              const {x, y} = tile(i);
              const hue = [P.sak1, P.sky3, '#F6C1B4', P.nViolet, '#8FD18A', P.sak2][i % 6];
              return (
                <g key={i} transform={`translate(${x} ${y})`}>
                  <rect x={-55} y={-60} width={110} height={120} fill={hue} opacity={0.9} />
                  <circle cx={-14} cy={10} r={13} fill={P.hair} />
                  <rect x={-24} y={20} width={20} height={40} fill={P.him} />
                  <circle cx={14} cy={10} r={13} fill={P.hair} />
                  <rect x={4} y={20} width={20} height={40} fill={P.her} />
                  {i % 4 === 0 && <Blossom x={30} y={-36} r={14} c="#FFFFFF" />}
                </g>
              );
            })}
          </Phone>
          {/* foto vieja que se agranda */}
          <g transform={`translate(${lerp(-60, 0, pick)} ${lerp(-40, -20, pick)}) scale(${lerp(0.3, 1, pick)}) rotate(${lerp(0, -5, pick)})`} opacity={pick}>
            <rect x={-200} y={-230} width={400} height={470} rx={8} fill="#FBF3E6" />
            <rect x={-170} y={-200} width={340} height={340} fill={P.sky3} />
            <CherryTree x={60} y={140} s={0.5} t={t} />
            <Person x={-40} y={140} s={0.55} look="him" t={t} armR={-30} />
            <Person x={40} y={140} s={0.55} look="her" t={t} armR={-30} flip />
            <rect x={-170} y={-200} width={340} height={340} fill="#F2C9A0" opacity={0.25} />
          </g>
        </g>
      </World>
    </AbsoluteFill>
  );
};

// 6 — Los sueños de lujo: carro, anillo del espacio y cerezos.
const Car: React.FC<{x: number; y: number; t: number; s?: number}> = ({x, y, t, s = 1}) => {
  const b = Math.abs(Math.sin(t * 9)) * 8;
  return (
    <g transform={`translate(${x} ${y - b}) scale(${s})`}>
      {Array.from({length: 6}).map((_, i) => <rect key={i} x={-520 - i * 40} y={-80 + i * 26} width={260} height={8} rx={4} fill={P.nCyan} opacity={0.5 - i * 0.06} />)}
      <path d="M-260 0 Q-270 -60 -200 -70 L-110 -80 Q-40 -150 60 -150 Q150 -150 210 -80 L270 -70 Q300 -60 290 0 Z" fill="#E8344E" />
      <path d="M-90 -84 Q-30 -136 50 -136 Q120 -136 170 -84 Z" fill="#9CC9F5" opacity={0.85} />
      <circle cx={-10} cy={-110} r={18} fill={P.hair} />
      <circle cx={80} cy={-112} r={20} fill={P.hair} />
      <rect x={-262} y={-30} width={40} height={14} rx={6} fill="#FFE9A8" />
      <circle cx={-160} cy={4} r={46} fill="#16162E" />
      <circle cx={-160} cy={4} r={20} fill="#C8C8DC" />
      <circle cx={190} cy={4} r={46} fill="#16162E" />
      <circle cx={190} cy={4} r={20} fill="#C8C8DC" />
    </g>
  );
};

export const S6: React.FC<SP> = ({t, d, at}) => {
  const tRing = at('anillo', 2.6) - 0.35;
  const tCher = at('escapar', 4.9) - 0.25;
  const up = ease(seg(t, tRing - 0.2, tRing + 0.6));
  const cher = ease(seg(t, tCher, tCher + 0.7));
  const cam = camT(540 + Math.sin(t * 1.3) * 10, lerp(2900, 960, up), lerp(1.04, 1.0, up), lerp(-3, 0, up) + Math.sin(t * 2) * 1.2);
  const carX = lerp(-500, 620, easeOut(seg(t, 0, 1.4))) + Math.max(0, t - 1.4) * 40;
  return (
    <AbsoluteFill>
      <World cam={cam} h={3900}>
        <rect x={-800} y={-800} width={2680} height={5000} fill="#07081E" />
        <rect x={-800} y={1800} width={2680} height={2400} fill="url(#jp-night)" />
        <Stars t={t} n={120} h={2200} w={1600} x0={-260} y0={-200} />
        {/* anillo con planeta (sueño exagerado) */}
        <g transform={`translate(540 ${780 + Math.sin(t * 2) * 12}) rotate(${Math.sin(t) * 4})`}>
          <ellipse cx={0} cy={140} rx={250} ry={90} fill="none" stroke={P.gold} strokeWidth={34} />
          <ellipse cx={0} cy={140} rx={250} ry={90} fill="none" stroke="#FFE9A8" strokeWidth={8} />
          <circle cx={0} cy={-20} r={120} fill="#C9A8FF" />
          <path d="M-120 -20 A120 120 0 0 0 120 -20 A120 40 0 0 1 -120 -20" fill="#9C6BFF" opacity={0.6} />
          <ellipse cx={0} cy={-20} rx={210} ry={44} fill="none" stroke="#FFD6EC" strokeWidth={14} transform="rotate(-14)" />
          {Array.from({length: 8}).map((_, i) => {
            const a = t * 2 + i;
            return <circle key={i} cx={Math.cos(a) * 300} cy={Math.sin(a) * 160} r={4 + (i % 3) * 2} fill="#FFFFFF" opacity={0.5 + 0.5 * Math.sin(t * 5 + i)} />;
          })}
        </g>
        {/* parejita mirando el anillo gigante */}
        <rect x={-800} y={1060} width={2680} height={60} rx={20} fill="#2A2D5C" />
        <Person x={490} y={1070} s={0.55} look="him" t={t} armR={-150} />
        <Person x={590} y={1070} s={0.55} look="her" t={t} flip armR={-20} />
        {/* ciudad de neón */}
        {Array.from({length: 10}).map((_, i) => (
          <g key={i}>
            <rect x={-300 + i * 180} y={2350 - rnd(i, 4) * 500} width={150} height={1300} fill={i % 2 ? '#1C1A4A' : '#241F58'} />
            <rect x={-280 + i * 180} y={2400 - rnd(i, 4) * 500} width={110} height={30} rx={8} fill="none" stroke={[P.nPink, P.nCyan, P.nViolet][i % 3]} strokeWidth={6} style={{filter: `drop-shadow(0 0 10px ${[P.nPink, P.nCyan, P.nViolet][i % 3]})`}} />
          </g>
        ))}
        <rect x={-800} y={2980} width={2680} height={900} fill="#120F33" />
        {Array.from({length: 12}).map((_, i) => <rect key={i} x={-300 + i * 160 - ((t * 700) % 160)} y={3060} width={90} height={10} rx={5} fill="#FFE9A8" opacity={0.6} />)}
        <Car x={carX} y={2990} t={t} s={1.15} />
      </World>
      {/* cerezos: el último sueño */}
      <AbsoluteFill style={{opacity: cher, clipPath: `circle(${cher * 1400}px at 540px 820px)`}}>
        <World cam={camT(540, lerp(980, 900, seg(t, tCher, d)), lerp(1.12, 1.0, ease(seg(t, tCher, d))), 0)}>
          <rect x={-800} y={-800} width={2680} height={3600} fill="#FBD7E2" />
          <rect x={-800} y={-800} width={2680} height={1500} fill="#BFD6F5" />
          <path d="M-200 900 L300 520 L520 640 L760 430 L1300 900 Z" fill="#9FB6E0" />
          <path d="M680 520 L760 430 L840 520 Z" fill="#FFFFFF" />
          <rect x={-800} y={900} width={2680} height={1200} fill="#F4C6D4" />
          <CherryTree x={180} y={1100} s={1.2} t={t} seed={4} />
          <CherryTree x={920} y={1120} s={1.0} t={t} seed={8} />
          <Person x={490} y={1100} s={0.95} look="him" t={t} armR={-25} />
          <Person x={600} y={1100} s={0.95} look="her" t={t} flip armR={-25} wind={0.6} />
          <Petals t={t} n={34} wind={120} />
        </World>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// 7 — La videollamada se corta; llega tarde (el avión se va).
const Clock: React.FC<{x: number; y: number; t: number; r?: number}> = ({x, y, t, r = 110}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-6} y={-r - 200} width={12} height={200} fill="#14214A" />
    <circle r={r + 14} fill="#14214A" />
    <circle r={r} fill="#F4F7FF" />
    {Array.from({length: 12}).map((_, i) => <rect key={i} x={-4} y={-r + 10} width={8} height={i % 3 ? 14 : 26} fill="#22305A" transform={`rotate(${i * 30})`} />)}
    <rect x={-6} y={-r * 0.55} width={12} height={r * 0.6} rx={6} fill="#22305A" transform={`rotate(${t * 120})`} />
    <rect x={-4} y={-r * 0.85} width={8} height={r * 0.9} rx={4} fill="#E8233F" transform={`rotate(${t * 900})`} />
    <circle r={10} fill="#22305A" />
  </g>
);

export const S7: React.FC<SP> = ({t, d}) => {
  const glitch = seg(t, 0.9, 1.6);
  const ended = t > 1.6;
  const air = ease(seg(t, 2.0, 2.5));
  const run = seg(t, 2.1, 3.6);
  const cam1 = camT(540 + (glitch > 0 && glitch < 1 ? (rnd(Math.floor(t * 20), 2) - 0.5) * 30 : 0), 760, lerp(1.0, 1.1, seg(t, 0, 2)), 0);
  const cam2 = camT(lerp(420, 640, ease(run)), 900, 1.04, 0);
  return (
    <AbsoluteFill>
      {air < 1 && (
        <AbsoluteFill style={{opacity: 1 - air}}>
          <World cam={cam1}>
            <BG fill="#0A0E28" />
            <Phone x={540} y={760} w={460} h={820} id="ph7" glow={0.7} bg="#1A2050">
              {!ended && (
                <g>
                  <rect x={-230} y={-410} width={460} height={820} fill="#2B3570" />
                  <rect x={-230} y={-410} width={460} height={420} fill={P.dawn} />
                  <Person x={0} y={420} s={1.4} look="her" t={t} wind={0.3} />
                  {/* su recuadro */}
                  <rect x={60} y={170} width={140} height={200} rx={16} fill="#121838" stroke="#FFFFFF" strokeWidth={3} />
                  <circle cx={130} cy={250} r={30} fill={P.skin} />
                  <path d="M100 250 Q100 210 130 210 Q160 210 160 245 Q140 228 100 250 Z" fill={P.hair} />
                  <rect x={95} y={285} width={70} height={80} rx={20} fill={P.him} />
                  {/* fallo de la señal */}
                  {glitch > 0 &&
                    Array.from({length: 10}).map((_, i) => (
                      <rect key={i} x={-230 + rnd(i + Math.floor(t * 15), 3) * 100} y={-400 + i * 82} width={460} height={30 + rnd(i, Math.floor(t * 15)) * 40} fill={[P.nCyan, P.nPink, '#FFFFFF', '#000000'][i % 4]} opacity={glitch * 0.55} />
                    ))}
                </g>
              )}
              {ended && (
                <g>
                  <rect x={-230} y={-410} width={460} height={820} fill="#0B0E22" />
                  <circle cx={0} cy={180} r={60} fill="#E8233F" />
                  <path d="M-34 186 Q0 160 34 186 L30 198 L14 194 L12 182 Q0 178 -12 182 L-14 194 L-30 198 Z" fill="#FFFFFF" transform="rotate(0)" />
                  <circle cx={0} cy={-80} r={70} fill="#2B3570" />
                </g>
              )}
            </Phone>
          </World>
        </AbsoluteFill>
      )}
      {air > 0 && (
        <AbsoluteFill style={{opacity: air}}>
          <World cam={cam2}>
            <Runway t={t} y={1000} plane={0.35 + seg(t, 2.0, d) * 0.7} planeY={seg(t, 2.0, d) * 360} />
            <Mullions y0={340} y1={1300} />
            <rect x={-800} y={-400} width={2680} height={720} fill="#14214A" />
            <Clock x={640} y={560} t={t} />
            <rect x={-800} y={1300} width={2680} height={900} fill={P.floor} />
            <Person x={lerp(-60, 600, easeOut(run))} y={1520} s={1.25} look="him" t={t} walk={run < 1 ? t * 2.6 : undefined} lean={run < 1 ? 8 : 0} armR={run < 1 ? -40 + Math.sin(t * 16) * 40 : -150} armL={run < 1 ? 40 - Math.sin(t * 16) * 40 : 10} />
          </World>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// 8 — El live de ella desde lejos, con corazones.
export const S8: React.FC<SP> = ({t, d}) => {
  const cam = camT(540, lerp(980, 820, ease(seg(t, 0, d))), lerp(1.0, 1.14, ease(seg(t, 0, d))), lerp(-2, 1, seg(t, 0, d)));
  return (
    <AbsoluteFill>
      <World cam={cam}>
        <BG fill="#070A1E" />
        <rect x={-800} y={1300} width={2680} height={900} fill="#0C1030" />
        {/* él, pequeño y de espaldas, mirando */}
        <Person x={300} y={1640} s={1.1} look="him" t={t} armR={-120} armL={-100} />
        <circle cx={330} cy={1330} r={160} fill="url(#jp-glow)" opacity={0.35} />
        <Phone x={560} y={760} w={440} h={800} id="ph8" glow={0.9} bg={P.dawn}>
          <rect x={-220} y={-400} width={440} height={800} fill="#F6D2DA" />
          {/* lugar de la fiesta: guirnaldas y cerezo */}
          {Array.from({length: 10}).map((_, i) => <circle key={i} cx={-200 + i * 45} cy={-250 + Math.sin(i) * 14} r={7} fill="#FFE9A8" opacity={0.6 + 0.4 * Math.sin(t * 4 + i)} />)}
          <path d="M-220 -260 Q0 -200 220 -260" stroke="#B98" strokeWidth={2} fill="none" />
          <CherryTree x={150} y={150} s={0.55} t={t} />
          <rect x={-220} y={150} width={440} height={260} fill="#E9B9C6" />
          <Person x={-20} y={330} s={1.05} look="bride" t={t} wind={0.4} armR={-60 + Math.sin(t * 3) * 25} />
          <LiveDot x={-130} y={-340} t={t} s={1.1} />
          <g transform="translate(140 -340)">
            <rect x={-60} y={-22} width={120} height={44} rx={22} fill="rgba(0,0,0,0.35)" />
            <circle cx={-30} cy={0} r={10} fill="#FFFFFF" />
            <rect x={-12} y={-6} width={56} height={12} rx={6} fill="#FFFFFF" opacity={0.85} />
          </g>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(-200 ${230 + i * 52})`} opacity={clamp((t - i * 0.7) / 0.3)}>
              <circle cx={14} cy={18} r={14} fill={[P.nViolet, P.sky2, P.other][i]} />
              <rect x={36} y={6} width={140 - i * 20} height={24} rx={12} fill="rgba(255,255,255,0.75)" />
            </g>
          ))}
          {Array.from({length: 16}).map((_, i) => {
            const p = (t * 0.45 + i / 16) % 1;
            return <HeartShape key={i} x={150 + Math.sin(p * 8 + i) * 30} y={360 - p * 640} s={0.7 + rnd(i, 2) * 0.6} c={[P.nPink, '#FF8FB8', '#FFFFFF', '#E8233F'][i % 4]} o={Math.sin(p * Math.PI)} />;
          })}
        </Phone>
      </World>
    </AbsoluteFill>
  );
};

// 9 — Con otra persona, sin sentir nada.
export const S9: React.FC<SP> = ({t, d, at}) => {
  const hug = ease(seg(t, at('abraza', 1.6) - 0.5, at('abraza', 1.6) + 0.3));
  const o = seg(t, 0, d);
  const bgX = lerp(-40, 40, o);
  const fgX = lerp(80, -80, o);
  const cam = camT(540, 900, lerp(1.0, 1.08, ease(o)), 0);
  return (
    <AbsoluteFill>
      <World cam={cam}>
        <g transform={`translate(${bgX} 0)`}>
          <BG fill="#1C2A4E" />
          <rect x={120} y={380} width={300} height={440} rx={10} fill="#2B3F6E" />
          <rect x={140} y={400} width={260} height={400} fill="#3C5687" opacity={0.6} />
          <Petals t={t} n={6} x0={140} x1={400} y0={400} y1={800} />
          <rect x={-800} y={1150} width={2680} height={900} fill="#16213F" />
          <rect x={500} y={880} width={520} height={260} rx={40} fill="#33466F" />
        </g>
        {/* corazón que no se enciende */}
        <g transform={`translate(540 ${440 + Math.sin(t * 2) * 6})`}>
          <HeartShape x={0} y={0} s={2.2} c="none" />
          <path transform="scale(2.2)" d="M0 18 C-6 12 -30 -2 -30 -18 C-30 -30 -20 -36 -11 -36 C-5 -36 0 -32 0 -27 C0 -32 5 -36 11 -36 C20 -36 30 -30 30 -18 C30 -2 6 12 0 18 Z" fill="none" stroke="#8C9AC0" strokeWidth={3} strokeDasharray="6 6" opacity={0.6 + 0.3 * Math.sin(t * 5)} />
        </g>
        <Person x={lerp(700, 610, hug)} y={1130} s={1.45} look="other" t={t} flip armR={lerp(-10, -95, hug)} armL={lerp(8, 70, hug)} lean={lerp(0, 6, hug)} />
        <Person x={470} y={1130} s={1.45} look="him" t={t} armL={4} armR={-4} dim={0.55} />
        <g transform={`translate(${fgX} 0)`}>
          <path d="M-40 1700 Q20 1300 120 1240 Q60 1400 80 1700 Z" fill="#0F1832" />
          <path d="M60 1700 Q140 1360 240 1300 Q160 1460 170 1700 Z" fill="#0F1832" />
          <rect x={880} y={700} width={20} height={900} fill="#0F1832" />
          <path d="M820 720 L960 720 L920 620 L860 620 Z" fill="#0F1832" />
        </g>
      </World>
    </AbsoluteFill>
  );
};

// 10 — Final abierto: el otro boleto sigue guardado.
export const S10: React.FC<SP> = ({t, d}) => {
  const cam = camT(540, lerp(640, 1130, ease(seg(t, 0, d * 0.8))), lerp(1.0, 1.1, ease(seg(t, 0, d))), 0);
  const flap = Math.sin(t * 5) * 6;
  return (
    <AbsoluteFill>
      <World cam={cam}>
        <BG fill="#1A2A5A" />
        {/* ventana al amanecer con rama de cerezo */}
        <rect x={120} y={200} width={840} height={700} fill="url(#jp-dawn)" />
        <Plane x={lerp(200, 900, seg(t, 0, d))} y={lerp(560, 430, seg(t, 0, d))} s={0.35} rot={-8} />
        <path d="M960 260 Q760 300 560 420 M760 330 Q700 260 640 250" stroke={P.bark} strokeWidth={14} fill="none" strokeLinecap="round" />
        {Array.from({length: 14}).map((_, i) => <Blossom key={i} x={560 + rnd(i, 3) * 400} y={250 + rnd(i, 4) * 180} r={20 + rnd(i, 5) * 14} c={i % 2 ? P.sak1 : P.sak0} rot={t * 10 + i * 30} />)}
        <rect x={120} y={200} width={840} height={700} fill="none" stroke="#2C3B78" strokeWidth={24} />
        <rect x={528} y={200} width={24} height={700} fill="#2C3B78" />
        {/* escritorio */}
        <rect x={-800} y={980} width={2680} height={1000} fill="#3A2C52" />
        <rect x={-800} y={960} width={2680} height={30} fill="#4B3A66" />
        {/* pasaporte genérico */}
        <g transform="translate(300 1060) rotate(-8)">
          <rect x={-90} y={-120} width={180} height={240} rx={14} fill="#1F3A7A" />
          <circle cx={0} cy={-20} r={40} fill="none" stroke={P.gold} strokeWidth={6} />
        </g>
        {/* celular boca arriba con el chat sin respuesta */}
        <Phone x={780} y={1080} w={170} h={320} rot={10} id="ph10" glow={0.3}>
          <Bubble x={70} y={-60} w={100} mine s={0.8} />
          <Bubble x={70} y={-10} w={80} mine s={0.8} />
        </Phone>
        {/* el boleto que sigue guardado */}
        <g transform="translate(540 1010)">
          <rect x={-200} y={-30} width={400} height={170} rx={10} fill="#E9DCC8" />
          <Ticket x={0} y={-20 + flap * 0.3} w={360} rot={-3 + flap * 0.2} bend={flap * 0.15} band={P.sak2} />
          <path d="M-200 30 L0 120 L200 30 L200 150 L-200 150 Z" fill="#F3E8D6" />
        </g>
        <Petals t={t} n={18} x0={100} x1={1000} y0={300} y1={1300} wind={-60} />
        <rect x={-800} y={-800} width={2680} height={3520} fill="#F6C1B4" opacity={0.08 + 0.05 * Math.sin(t)} />
      </World>
    </AbsoluteFill>
  );
};

// 11 — Cierre: pista al amanecer, el boleto que voló vuelve con el viento. Abajo a la izquierda queda libre para la flecha.
export const S11: React.FC<SP> = ({t, d}) => {
  const cam = camT(lerp(520, 580, seg(t, 0, d)), 860, lerp(1.06, 1.12, seg(t, 0, d)), 0);
  const fl = seg(t, 0, 3.5);
  return (
    <AbsoluteFill>
      <World cam={cam}>
        <Runway t={t} y={980} plane={0.4 + seg(t, 0, d) * 0.6} planeY={seg(t, 0, d) * 480} />
        <Mullions y0={300} y1={1300} />
        <rect x={-800} y={1280} width={2680} height={900} fill="#0E1838" />
        <rect x={-800} y={1260} width={2680} height={30} fill="#2B4078" />
        <Ticket x={lerp(1200, 760, easeOut(fl)) + Math.sin(t * 2) * 20} y={lerp(500, 820, easeOut(fl)) + Math.sin(t * 3) * 14} w={300} rot={lerp(200, 8, easeOut(fl)) + Math.sin(t * 4) * 6} bend={Math.sin(t * 9) * 6} band={P.sak2} />
        <Petals t={t} n={20} wind={-40} />
      </World>
    </AbsoluteFill>
  );
};

export const SCENES = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11];
