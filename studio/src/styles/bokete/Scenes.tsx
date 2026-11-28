// Escenas de "Historia: BOKeTE". Cada escena recibe t (segundos locales) y d (duración).
// Cámara, movimientos y transiciones nuevos respecto a los videos anteriores.
import React from 'react';
import {
  Bank, Boy, Cracks, FarHills, Girl, Heart, K, Leaf, MiniPhoto, Motes, Phone, Reeds, River, Rock, Sparkle, Sun, TreeG,
  cam, clamp, ease, easeIn, easeOut, holePath, lerp, rnd, seg,
} from './Lib';

type SP = {t: number; d: number};
const W = 1080;
const H = 1920;
const Svg: React.FC<{children: React.ReactNode; bg?: string}> = ({children, bg}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, background: bg}}>
    {children}
  </svg>
);
const Vig = () => <rect x={0} y={0} width={W} height={H} fill="url(#bk-vig)" />;
const walk = (ph: number, amp = 26) => ({legL: Math.sin(ph) * amp, legR: -Math.sin(ph) * amp, bob: -Math.abs(Math.sin(ph)) * 7});

// ───────────────────────── 0. Gancho: de la mano junto al río… y está solo
const S0: React.FC<SP> = ({t, d}) => {
  const bx = 420 + t * 105;
  const ph = t * 5.4;
  const w = walk(ph);
  const rev = ease(seg(t, d * 0.42, d * 0.98));
  const herA = 1 - seg(t, d * 0.45, d * 0.72);
  const mot = seg(t, d * 0.42, d * 1.05);
  const s = lerp(2.1, 0.92, rev);
  const cx = bx - 110 + lerp(0, 150, rev);
  const cy = lerp(1380, 1170, rev);
  const reach = lerp(44, 14, seg(t, d * 0.8, d * 1.1));
  const gx = bx - 222;
  return (
    <Svg>
      <g transform={cam(cx, cy, s)}>
        <rect x={-1400} y={-1600} width={3800} height={2700} fill="url(#bk-sunset)" />
        <Sun x={1060} y={985} r={72} />
        <FarHills y={1065} />
        {[-500, -160, 220, 1460, 1820].map((x, i) => (
          <TreeG key={i} x={x} y={1075} s={0.55 + rnd(i, 4) * 0.25} c="#2E5A52" c2="#24493F" />
        ))}
        <River t={t} y={1070} sunX={1060} />
        <Bank y={1500} />
        <rect x={-1400} y={1535} width={3800} height={44} rx={20} fill="#4A6E52" opacity={0.55} />
        <g transform={`translate(0 ${w.bob})`}>
          <g opacity={herA}>
            <Girl x={gx} y={1562} s={1.3} view="side" legL={-w.legL} legR={-w.legR} armR={[42, -8]} armL={[-Math.sin(ph) * 18, -12]} hairSway={-6 - Math.sin(ph) * 3} />
          </g>
          <Boy x={bx} y={1562} s={1.35} view="side" legL={w.legL} legR={w.legR} armL={[reach, -6]} armR={[-Math.sin(ph) * 20 + 6, -18]} />
        </g>
        <Motes x={gx} y={1400} p={mot} n={46} spread={200} />
        <Reeds t={t} n={40} x0={-1300} x1={2600} y={1660} h={120} c={K.pine2} />
      </g>
      <Vig />
    </Svg>
  );
};

// ───────────────────────── 1. Todo parecía bien: galería de fotos de los dos
const S1: React.FC<SP> = ({t, d}) => {
  const k = ease(seg(t, 0, d));
  const scroll = Math.min(t, d * 0.5) * 90;
  const open = ease(seg(t, d * 0.55, d * 0.78));
  const tap = seg(t, d * 0.47, d * 0.62);
  const sw = 640 - 2 * 640 * 0.045;
  const sh = 1240 - 2 * 640 * 0.045;
  const cw = (sw - 3 * 16) / 2;
  const chh = cw * 1.22;
  const sel = 3;
  const cell = (i: number) => ({x: 16 + (i % 2) * (cw + 16), y: 150 + Math.floor(i / 2) * (chh + 16) - scroll});
  const c = cell(sel);
  const fx = lerp(c.x, 0, open);
  const fy = lerp(c.y, 0, open);
  const fw = lerp(cw, sw, open);
  const fh = lerp(chh, sh, open);
  return (
    <Svg>
      <rect x={0} y={0} width={W} height={H} fill="url(#bk-golden)" />
      {Array.from({length: 22}).map((_, i) => (
        <circle key={i} cx={(rnd(i, 1) * 1300 - 100 + t * 14 * (rnd(i, 2) - 0.5) * 4)} cy={rnd(i, 3) * 1900} r={30 + rnd(i, 4) * 90} fill={i % 2 ? '#FFE2A6' : '#9FCBB8'} opacity={0.12 + rnd(i, 5) * 0.16} />
      ))}
      <g transform={cam(540, 1010, lerp(0.9, 1.04, k), lerp(-7, 2, k))}>
        <Phone x={540} y={1010} w={640} h={1240} id="gal" glow={0.5}>
          <rect x={0} y={0} width={sw} height={sh} fill="#0F1C24" />
          <rect x={30} y={70} width={170} height={20} rx={10} fill="#5B6E78" />
          <rect x={sw - 110} y={70} width={70} height={20} rx={10} fill="#3A4C56" />
          {Array.from({length: 10}).map((_, i) => {
            const p = cell(i);
            return i === sel && open > 0 ? null : <MiniPhoto key={i} x={p.x} y={p.y} w={cw} h={chh} v={i} id={`g${i}`} />;
          })}
          {open > 0 ? (
            <g>
              <rect x={0} y={0} width={sw} height={sh} fill="#0F1C24" opacity={open} />
              <MiniPhoto x={fx} y={fy} w={fw} h={fh} v={sel} id="gopen" />
              {open > 0.9
                ? [0, 1, 2].map((j) => {
                    const hp = ((t - d * 0.78) * 0.7 + j * 0.33) % 1;
                    return <Heart key={j} x={sw * (0.62 + j * 0.08)} y={sh * 0.62 - hp * 300} s={1.5} c="#FF7A8A" o={Math.sin(hp * Math.PI) * 0.9} />;
                  })
                : null}
            </g>
          ) : null}
          {tap > 0 && tap < 1 ? <circle cx={c.x + cw / 2} cy={c.y + chh / 2} r={30 + tap * 90} fill="none" stroke="#FFF6E6" strokeWidth={6} opacity={1 - tap} /> : null}
        </Phone>
        {/* pulgar */}
        <g transform={`translate(${lerp(880, 540 - 320 + 32 + c.x + cw / 2 - 20, seg(t, d * 0.3, d * 0.47)) - (open > 0 ? open * 160 : 0)} ${lerp(1700, 1010 - 620 + 28 + c.y + chh / 2 + 40, seg(t, d * 0.3, d * 0.47)) + open * 400})`}>
          <ellipse cx={0} cy={60} rx={56} ry={110} fill={K.skin} transform="rotate(-24)" />
          <ellipse cx={-8} cy={-20} rx={22} ry={16} fill="#E2B08E" transform="rotate(-24)" opacity={0.7} />
        </g>
      </g>
      <Vig />
    </Svg>
  );
};

// Cuarto con el boquete (se usa en la ruptura y en el final con luz)
const Room: React.FC<{t: number; open: number; light: number; crack: number; children?: React.ReactNode}> = ({t, open, light, crack, children}) => {
  const hx = 540;
  const hy = 760;
  return (
    <g>
      <rect x={-600} y={-600} width={2280} height={2700} fill={lerp(0, 1, light) > 0.5 ? '#3A5560' : K.wall} />
      <rect x={-600} y={-600} width={2280} height={2700} fill="#E9B07A" opacity={0.18 * light} />
      {Array.from({length: 14}).map((_, i) => (
        <rect key={i} x={-600 + i * 170} y={-600} width={6} height={2080} fill={K.wall2} opacity={0.5} />
      ))}
      <rect x={-600} y={1470} width={2280} height={1200} fill={K.floor} />
      <rect x={-600} y={1450} width={2280} height={26} fill="#22394A" />
      {/* ventana pequeña */}
      <rect x={90} y={470} width={190} height={250} rx={8} fill="#E8A57B" />
      <rect x={90} y={470} width={190} height={250} rx={8} fill="none" stroke="#1C3140" strokeWidth={14} />
      <line x1={185} y1={470} x2={185} y2={720} stroke="#1C3140" strokeWidth={10} />
      <path d="M70,450 C110,560 90,680 120,760 L60,760 L60,450 Z" fill="#5C7F7A" />
      {/* cama */}
      <rect x={760} y={1300} width={520} height={190} rx={20} fill="#3E5F6A" />
      <rect x={760} y={1270} width={520} height={60} rx={24} fill="#CFD9D6" opacity={0.85} />
      <rect x={1230} y={1140} width={60} height={350} rx={16} fill="#2A4450" />
      {/* boquete */}
      {open > 0 ? (
        <g>
          <path d={holePath(hx, hy, 330, open * 1.06, 7)} fill="#1A2C36" />
          <defs>
            <clipPath id={`hole-${light > 0 ? 'l' : 'v'}`}>
              <path d={holePath(hx, hy, 330, open, 7)} />
            </clipPath>
          </defs>
          <path d={holePath(hx, hy, 330, open, 7)} fill="url(#bk-void)" />
          {light > 0 ? (
            <g clipPath="url(#hole-l)" opacity={light}>
              <rect x={100} y={300} width={900} height={500} fill="url(#bk-golden)" />
              <Sun x={600} y={780} r={60} />
              <rect x={100} y={800} width={900} height={400} fill="#2F6672" />
              {Array.from({length: 18}).map((_, i) => (
                <rect key={i} x={250 + rnd(i, 3) * 600 + Math.sin(t + i) * 10} y={815 + rnd(i, 4) * 220} width={30 + rnd(i, 5) * 80} height={4} rx={2} fill="#FFE2A6" opacity={0.5} />
              ))}
              <FarHills y={800} x0={100} x1={1000} />
            </g>
          ) : null}
        </g>
      ) : null}
      <Cracks cx={hx} cy={hy} r={330 * Math.max(open, 0.3)} p={crack} />
      {children}
    </g>
  );
};

// ───────────────────────── 2. Se rompió: la foto se parte y se abre el boquete
const S2: React.FC<SP> = ({t, d}) => {
  const k = ease(seg(t, 0, d));
  const crack = seg(t, d * 0.08, d * 0.4);
  const split = ease(seg(t, d * 0.2, d * 0.42));
  const fall = easeIn(seg(t, d * 0.32, d * 0.62));
  const open = easeOut(seg(t, d * 0.36, d * 0.85));
  const pw = 300;
  const ph = 240;
  const px = 540 - pw / 2;
  const py = 760 - ph / 2;
  const half = (side: 0 | 1) => (
    <g>
      <defs>
        <clipPath id={`half${side}`}>
          <rect x={px - 20 + side * (pw / 2 + 20)} y={py - 20} width={pw / 2 + 20} height={ph + 40} />
        </clipPath>
      </defs>
      <g clipPath={`url(#half${side})`}>
        <rect x={px - 16} y={py - 16} width={pw + 32} height={ph + 32} rx={6} fill="#EFE6D6" />
        <MiniPhoto x={px} y={py} w={pw} h={ph} v={0} id={`rp${side}`} />
      </g>
    </g>
  );
  return (
    <Svg>
      <g transform={cam(540, lerp(900, 840, k), lerp(1.0, 1.2, k), lerp(0, -3.5, k))}>
        <Room t={t} open={open} light={0} crack={crack}>
          {/* polvo atraído hacia el hueco */}
          {open > 0.05
            ? Array.from({length: 30}).map((_, i) => {
                const p = (t * 0.35 + rnd(i, 2)) % 1;
                const a = rnd(i, 3) * Math.PI * 2;
                const r = (1 - p) * 520 + 60;
                return <circle key={i} cx={540 + Math.cos(a + p) * r} cy={760 + Math.sin(a + p) * r * 0.9} r={3 + rnd(i, 4) * 4} fill="#C9D8DA" opacity={p * 0.6 * open} />;
              })
            : null}
          <g transform={`translate(${-split * 40} 0) rotate(${-split * 5} ${px} ${py + ph})`} opacity={1 - open * 0.95}>
            {half(0)}
          </g>
          <g transform={`translate(${split * 30} ${fall * 900}) rotate(${split * 6 + fall * 40} ${px + pw} ${py})`} opacity={1 - fall}>
            {half(1)}
          </g>
          <Boy x={540 + Math.sin(t * 0.9) * 6} y={1660} s={1.3} view="back" headDown={0.6} armL={[6, 0]} armR={[6, 0]} />
        </Room>
      </g>
      <Vig />
    </Svg>
  );
};

// ───────────────────────── 3. En la orilla, la llama. Nadie contesta.
const S3: React.FC<SP> = ({t, d}) => {
  const crane = ease(seg(t, 0, d * 0.6));
  const ring = t < d * 0.78;
  const lower = ease(seg(t, d * 0.8, d));
  const bx = 360;
  const by = 1452;
  const armR: [number, number] = [lerp(165, 25, lower), lerp(-150, -40, lower)];
  const phoneGlow = ring ? 0.9 : lerp(0.9, 0.15, seg(t, d * 0.78, d));
  const boyG = (
    <g>
      <Rock x={bx + 20} y={by + 6} s={1.15} />
      <Boy x={bx} y={by - 96} s={1.2} view="side" sit armR={armR} armL={[25, -40]} headDown={lower * 0.5}
        hold={<g transform="rotate(-20)"><rect x={-12} y={-24} width={24} height={44} rx={6} fill="#0A1218" /><rect x={-9} y={-20} width={18} height={36} rx={4} fill="#9FD2F0" opacity={phoneGlow} /></g>} />
    </g>
  );
  return (
    <Svg>
      <g transform={cam(560, lerp(420, 1130, crane), 1.08)}>
        <rect x={-1000} y={-1400} width={3100} height={2480} fill="url(#bk-sunset)" />
        <Sun x={760} y={1000} r={70} />
        <FarHills y={1050} />
        {[-200, 120, 980, 1260].map((x, i) => (
          <TreeG key={i} x={x} y={1062} s={0.5 + rnd(i, 6) * 0.2} c="#2E5A52" c2="#24493F" />
        ))}
        <River t={t} y={1060} sunX={760} />
        {/* reflejo del chico y la luz del celular en el agua */}
        <g transform={`translate(0 ${by * 2 + 10}) scale(1 -1)`} opacity={0.22}>
          <g transform={`skewX(${Math.sin(t * 2) * 3})`}>{boyG}</g>
        </g>
        {Array.from({length: 9}).map((_, i) => (
          <rect key={i} x={bx + 40 - (40 - i * 3) + Math.sin(t * 3 + i) * 12} y={by + 30 + i * 30} width={80 - i * 6} height={6} rx={3} fill="#BFE6FF" opacity={(0.5 - i * 0.05) * phoneGlow} />
        ))}
        <Bank y={by + 40} x0={-1000} x1={bx + 160} />
        {boyG}
        {/* ondas del timbre */}
        {ring
          ? [0, 1, 2].map((j) => {
              const p = (t * 1.1 + j / 3) % 1;
              return <circle key={j} cx={bx + 50} cy={by - 330} r={30 + p * 130} fill="none" stroke="#DFF3FF" strokeWidth={6} opacity={(1 - p) * 0.7} />;
            })
          : null}
        <Reeds t={t} n={22} x0={-900} x1={bx - 60} y={by + 160} h={150} c={K.pine2} />
      </g>
      <Vig />
    </Svg>
  );
};

// ───────────────────────── 4. Mensajes sin respuesta y una notificación que no es de ella
const S4: React.FC<SP> = ({t, d}) => {
  const sway = Math.sin(t * 1.3) * 1.8;
  const push = ease(seg(t, 0, d));
  const sw = 600 - 2 * 600 * 0.045;
  const msgs = [0, 1, 2, 3];
  const typing = t > d * 0.42 && t < d * 0.58;
  const notif = easeOut(seg(t, d * 0.64, d * 0.76));
  const flash = clamp(1 - Math.abs(t - d * 0.7) / (d * 0.12));
  return (
    <Svg>
      <rect x={0} y={0} width={W} height={H} fill="url(#bk-night)" />
      {Array.from({length: 18}).map((_, i) => (
        <circle key={i} cx={rnd(i, 7) * W} cy={900 + rnd(i, 8) * 1000} r={20 + rnd(i, 9) * 60} fill={i % 3 ? '#4E8F86' : '#F7C98A'} opacity={0.12 + rnd(i, 10) * 0.12} />
      ))}
      <g transform={cam(600, 980, lerp(0.95, 1.08, push), sway)}>
        <Phone x={620} y={960} w={600} h={1160} id="chat" glow={0.6 + flash * 0.4}>
          <rect x={0} y={0} width={sw} height={140} fill="#18303C" />
          <circle cx={70} cy={88} r={34} fill="#3F5C68" />
          <circle cx={70} cy={80} r={13} fill="#6F8A94" />
          <path d="M48,112 Q70,92 92,112 Z" fill="#6F8A94" />
          <rect x={120} y={72} width={180} height={18} rx={9} fill="#7B929B" />
          <rect x={120} y={100} width={110} height={12} rx={6} fill="#4F6872" />
          {msgs.map((i) => {
            const a = easeOut(seg(t, d * (0.04 + i * 0.1), d * (0.04 + i * 0.1) + 0.3));
            const bw = [300, 380, 240, 330][i];
            const y = 260 + i * 150;
            return a > 0 ? (
              <g key={i} opacity={a} transform={`translate(${(1 - a) * 40} ${(1 - a) * 30})`}>
                <rect x={sw - 30 - bw} y={y} width={bw} height={110} rx={30} fill={K.bubbleMe} />
                <rect x={sw - bw} y={y + 30} width={bw - 70} height={14} rx={7} fill="#FFF0E4" opacity={0.85} />
                <rect x={sw - bw} y={y + 60} width={(bw - 70) * 0.6} height={14} rx={7} fill="#FFF0E4" opacity={0.6} />
                <path d={`M${sw - 70},${y + 124} l8,8 l14,-14`} stroke="#7B929B" strokeWidth={4} fill="none" />
              </g>
            ) : null;
          })}
          {typing ? (
            <g>
              <rect x={30} y={880} width={150} height={74} rx={30} fill="#2B4450" />
              {[0, 1, 2].map((j) => (
                <circle key={j} cx={70 + j * 34} cy={917 - Math.max(0, Math.sin(t * 9 - j)) * 8} r={10} fill="#9DB3BC" />
              ))}
            </g>
          ) : null}
          <rect x={20} y={1000} width={sw - 40} height={70} rx={35} fill="#1C3440" />
          {notif > 0 ? (
            <g transform={`translate(0 ${lerp(-170, 30, notif)})`}>
              <rect x={20} y={0} width={sw - 40} height={130} rx={28} fill="#E7EEF1" />
              <rect x={46} y={28} width={74} height={74} rx={18} fill="#5D8FA6" />
              <path d="M83,44 C64,44 62,62 62,76 L56,86 L110,86 L104,76 C104,62 102,44 83,44 Z" fill="#E7EEF1" />
              <rect x={140} y={36} width={220} height={18} rx={9} fill="#7C8C94" />
              <rect x={140} y={70} width={320} height={14} rx={7} fill="#A9B6BC" />
            </g>
          ) : null}
        </Phone>
      </g>
      {/* su perfil en primer plano, iluminado por la pantalla */}
      <g transform={`translate(${-40 + Math.sin(t) * 6} 0)`}>
        <circle cx={150} cy={1330} r={260} fill="url(#bk-screenGlow)" opacity={0.35 + flash * 0.65} />
        <Boy x={60} y={2310} s={3.3} view="side" headDown={0.25} />
      </g>
      {flash > 0 ? <rect x={0} y={0} width={W} height={H} fill="#DDF2FF" opacity={flash * 0.25} /> : null}
      <Vig />
    </Svg>
  );
};

// Polaroid
const Polaroid: React.FC<{x: number; y: number; r: number; s?: number; v: number; id: string; her?: number}> = ({x, y, r, s = 1, v, id, her = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-150 + 14} y={-180 + 18} width={300} height={360} rx={6} fill="#0B2530" opacity={0.35} />
    <rect x={-150} y={-180} width={300} height={360} rx={6} fill="#F4EEE2" />
    <MiniPhoto x={-132} y={-162} w={264} h={264} v={v} id={id} her={her} />
  </g>
);

// ───────────────────────── 5. Recuerdos que flotan sobre el agua (vista cenital)
const S5: React.FC<SP> = ({t, d}) => {
  const k = ease(seg(t, 0, d));
  return (
    <Svg>
      <g transform={cam(540, 960, lerp(1.18, 1.05, k), lerp(-5, 7, k))}>
        <rect x={-700} y={-700} width={2480} height={3320} fill="url(#bk-riverTop)" />
        {Array.from({length: 90}).map((_, i) => {
          const x = -300 + rnd(i, 1) * 1680;
          const y = ((rnd(i, 2) * 2900 + t * (90 + rnd(i, 3) * 60)) % 2900) - 500;
          const len = 40 + rnd(i, 4) * 90;
          return <path key={i} d={`M${x},${y} q${8},${len / 2} 0,${len}`} stroke="#CFE7E4" strokeWidth={3} fill="none" opacity={0.15 + rnd(i, 5) * 0.25} />;
        })}
        {/* orillas */}
        <path d="M-700,-700 L60,-700 C120,-200 20,300 110,800 C180,1200 40,1700 100,2700 L-700,2700 Z" fill={K.bank} />
        <path d="M1780,-700 L1000,-700 C930,-100 1060,400 980,900 C920,1300 1050,1800 990,2700 L1780,2700 Z" fill={K.bank} />
        {Array.from({length: 26}).map((_, i) => (
          <circle key={i} cx={i % 2 ? 30 + rnd(i, 6) * 70 : 1010 + rnd(i, 6) * 70} cy={-500 + i * 120} r={30 + rnd(i, 7) * 40} fill={i % 3 ? K.moss : K.pine} />
        ))}
        {[0, 1, 2, 3].map((i) => (
          <ellipse key={i} cx={i % 2 ? 990 : 90} cy={300 + i * 420} rx={60} ry={40} fill={K.rock} />
        ))}
        {/* hojas */}
        {Array.from({length: 10}).map((_, i) => (
          <Leaf key={i} x={250 + rnd(i, 8) * 580 + Math.sin(t + i) * 30} y={((rnd(i, 9) * 2400 + t * 110) % 2400) - 300} r={t * 30 + i * 40} s={0.8 + rnd(i, 10) * 0.5} c={i % 2 ? K.leaf : '#C9A24E'} />
        ))}
        {/* fotos flotando */}
        {[0, 1, 2, 3, 4].map((i) => {
          const y = -350 + i * 520 + t * 120 - 300;
          const x = 540 + Math.sin(i * 2.1 + t * 0.7) * 170 + (i % 2 ? 90 : -90);
          return <Polaroid key={i} x={x} y={y} r={Math.sin(t * 0.6 + i) * 14 + i * 9 - 18} s={0.82} v={i + 1} id={`fl${i}`} />;
        })}
      </g>
      <Vig />
    </Svg>
  );
};

// ───────────────────────── 6. El reflejo muestra los engaños
const S6: React.FC<SP> = ({t, d}) => {
  const tilt = ease(seg(t, d * 0.12, d * 0.62));
  const ring = seg(t, d * 0.5, d * 0.75);
  const crack = seg(t, d * 0.72, d * 0.95);
  const wl = 1060; // línea del agua
  const fx = 540;
  const fy = 620;
  const fw = 440;
  const fh = 520;
  const frame = (back: boolean) => (
    <g>
      <rect x={fx - fw / 2} y={fy - fh / 2} width={fw} height={fh} rx={8} fill="#F4EEE2" />
      <defs>
        <clipPath id={`lf${back ? 'b' : 'f'}`}>
          <rect x={fx - fw / 2 + 22} y={fy - fh / 2 + 22} width={fw - 44} height={fh - 110} rx={4} />
        </clipPath>
      </defs>
      <g clipPath={`url(#lf${back ? 'b' : 'f'})`}>
        <rect x={fx - fw / 2} y={fy - fh / 2} width={fw} height={fh} fill="url(#bk-liveRoom)" />
        <circle cx={fx} cy={fy - 30} r={150} fill="#FFE9C8" opacity={0.5} />
        {back ? (
          <Girl x={fx} y={fy + 200} s={1.3} view="back" crossed={1} hairSway={Math.sin(t * 2) * 4} />
        ) : (
          <g>
            <Girl x={fx} y={fy + 200} s={1.3} view="front" armL={[16, 0]} armR={[16, 0]} hairSway={0} />
            {[0, 1].map((j) => {
              const hp = (t * 0.6 + j * 0.5) % 1;
              return <Heart key={j} x={fx + 120 + j * 30} y={fy - 80 - hp * 120} s={1.4} c="#FF7A8A" o={Math.sin(hp * Math.PI)} />;
            })}
          </g>
        )}
      </g>
      {!back ? <Cracks cx={fx + 40} cy={fy - 60} r={70} p={crack} c="#3A2A2E" w={5} /> : null}
    </g>
  );
  return (
    <Svg>
      <g transform={cam(540, lerp(760, 1420, tilt), 1.0)}>
        <rect x={-700} y={-800} width={2480} height={wl + 800} fill="url(#bk-dusk)" />
        <FarHills y={wl - 6} c1="#3D6470" c2="#2C5260" />
        <rect x={-700} y={wl} width={2480} height={1800} fill="url(#bk-riverDusk)" />
        <g transform={`translate(0 ${Math.sin(t * 1.4) * 10})`}>{frame(false)}</g>
        {/* reflejo: muestra la otra cara */}
        <g transform={`translate(0 ${wl * 2 + 40}) scale(1 -1)`} opacity={0.82}>
          <g transform={`translate(${Math.sin(t * 2.2) * 10} 0) skewX(${Math.sin(t * 1.7) * 4})`}>{frame(true)}</g>
        </g>
        <rect x={-700} y={wl} width={2480} height={1800} fill="#123345" opacity={0.28} />
        {Array.from({length: 26}).map((_, i) => (
          <rect key={i} x={rnd(i, 1) * 1080 + Math.sin(t * 1.5 + i) * 30} y={wl + 20 + rnd(i, 2) * 900} width={60 + rnd(i, 3) * 140} height={4} rx={2} fill="#CFE7E4" opacity={0.25} />
        ))}
        {/* círculo que señala los dedos cruzados */}
        {ring > 0 ? (
          <circle cx={fx + 4} cy={wl * 2 + 40 - (fy + 200 - 1.3 * 132)} r={60 + Math.sin(t * 6) * 6} fill="none" stroke="#FFD27A" strokeWidth={7} opacity={ease(ring)} />
        ) : null}
      </g>
      <Vig />
    </Svg>
  );
};

// Pantalla de live genérica (sin marcas ni texto de apps reales)
const LiveScreen: React.FC<{t: number; sw: number; sh: number}> = ({t, sw, sh}) => (
  <g>
    <rect x={0} y={0} width={sw} height={sh} fill="url(#bk-liveRoom)" />
    <circle cx={sw / 2} cy={sh * 0.42} r={sw * 0.36} fill="none" stroke="#FFF4E0" strokeWidth={14} opacity={0.75} />
    <circle cx={sw / 2} cy={sh * 0.42} r={sw * 0.3} fill="#FFE9C8" opacity={0.45} />
    <Girl x={sw / 2} y={sh * 0.86} s={1.45} view="front" armL={[14, 0]} armR={[150 + Math.sin(t * 6) * 18, 20]} hairSway={Math.sin(t * 2) * 3} />
    <rect x={24} y={34} width={150} height={48} rx={14} fill="#E5364B" />
    <circle cx={50} cy={58} r={9} fill="#fff" opacity={0.6 + 0.4 * Math.sin(t * 6)} />
    <text x={68} y={67} fontFamily="Montserrat, Arial, sans-serif" fontWeight={800} fontSize={25} fill="#fff">EN VIVO</text>
    <rect x={186} y={34} width={70} height={48} rx={14} fill="rgba(0,0,0,0.35)" />
    <circle cx={208} cy={58} r={9} fill="none" stroke="#fff" strokeWidth={4} />
    <circle cx={208} cy={58} r={3} fill="#fff" />
    <rect x={224} y={52} width={22} height={10} rx={5} fill="#fff" opacity={0.8} />
    {Array.from({length: 4}).map((_, i) => {
      const y = sh - 120 - (((t * 60 + i * 80) % 320));
      return (
        <g key={i} opacity={clamp((y - (sh - 440)) / 80)}>
          <circle cx={46} cy={y} r={18} fill={['#8CC07F', '#F6C08A', '#9FCBE0', '#D9737D'][i]} />
          <rect x={72} y={y - 18} width={150 + (i % 2) * 60} height={36} rx={18} fill="rgba(0,0,0,0.28)" />
          <rect x={88} y={y - 5} width={100 + (i % 2) * 50} height={10} rx={5} fill="#fff" opacity={0.75} />
        </g>
      );
    })}
    {Array.from({length: 9}).map((_, i) => {
      const p = (t * 0.55 + i / 9) % 1;
      return <Heart key={i} x={sw - 60 + Math.sin(p * 9 + i) * 26} y={sh - 120 - p * sh * 0.6} s={1.5 + rnd(i, 3)} c={['#FF4D6D', '#FF8FA3', '#FFD27A'][i % 3]} o={Math.sin(p * Math.PI)} />;
    })}
  </g>
);

// ───────────────────────── 7. Desde lejos, la ve en un live
const S7: React.FC<SP> = ({t, d}) => {
  const k = ease(seg(t, 0, d));
  const wl = 1260;
  const pw = 430;
  const phh = 760;
  const psw = pw - 2 * pw * 0.045;
  const psh = phh - 2 * pw * 0.045;
  const live = (
    <Phone x={700} y={850} w={pw} h={phh} id="live" glow={0.9}>
      <LiveScreen t={t} sw={psw} sh={psh} />
    </Phone>
  );
  return (
    <Svg>
      <g transform={cam(lerp(470, 640, k), lerp(1010, 990, k), lerp(1.04, 1.0, k))}>
        <rect x={-700} y={-800} width={2480} height={wl + 800} fill="url(#bk-dusk)" />
        {Array.from({length: 40}).map((_, i) => (
          <circle key={i} cx={-500 + rnd(i, 1) * 2100} cy={-500 + rnd(i, 2) * 1100} r={1.5 + rnd(i, 3) * 2} fill="#E8EEFF" opacity={0.3 + 0.5 * Math.abs(Math.sin(t + i))} />
        ))}
        <FarHills y={wl - 4} c1="#2F5560" c2="#24484F" />
        {[-300, 1300, 1600].map((x, i) => (
          <TreeG key={i} x={x} y={wl} s={0.6} c="#1F3F44" c2="#183338" />
        ))}
        <River t={t} y={wl} fill="url(#bk-riverDusk)" />
        <g transform={`translate(0 ${wl * 2}) scale(1 -1)`} opacity={0.3}>
          <g transform={`skewX(${Math.sin(t * 1.8) * 4})`}>{live}</g>
        </g>
        <g transform={`translate(0 ${Math.sin(t * 1.2) * 12})`}>{live}</g>
        <Bank y={1640} />
        <circle cx={300} cy={1500} r={150} fill="url(#bk-screenGlow)" opacity={0.7} />
        <Boy x={300} y={1780} s={1.2} view="back" sit armL={[35, -40]} armR={[35, -40]} headDown={0.4} />
        {Array.from({length: 8}).map((_, i) => (
          <rect key={i} x={290 - 30 + Math.sin(t * 3 + i) * 14} y={1600 - i * 34} width={60 - i * 4} height={5} rx={3} fill="#BFE6FF" opacity={0.35 - i * 0.03} />
        ))}
        <Reeds t={t} n={34} x0={-700} x1={1800} y={1880} h={170} c={K.pine2} />
      </g>
      <Vig />
    </Svg>
  );
};

// ───────────────────────── 8. ¿Quién va a sufrir más? El boquete en el paisaje entre los dos
const S8: React.FC<SP> = ({t, d}) => {
  const settle = ease(seg(t, d * 0.55, d));
  const cx = 540 + Math.sin(t * 1.6) * 230 * (1 - settle);
  const widen = easeOut(seg(t, 0, d * 0.7));
  const gapPath = () => {
    const L: string[] = [];
    const R: string[] = [];
    const n = 12;
    for (let i = 0; i <= n; i++) {
      const y = 1130 + (i / n) * 1000;
      const w = (40 + (i / n) * 170) * (0.55 + 0.45 * widen);
      const j = (rnd(i, 3) - 0.5) * 50;
      L.push(`${540 - w + j},${y}`);
      R.push(`${540 + w + j * 0.6},${y}`);
    }
    return `M${L.join(' L')} L${R.reverse().join(' L')} Z`;
  };
  return (
    <Svg>
      <g transform={cam(cx, 1080, lerp(1.08, 0.98, settle))}>
        <rect x={-700} y={-800} width={2480} height={1920} fill="url(#bk-dusk)" />
        <Sun x={540} y={1000} r={60} o={0.8} />
        <FarHills y={1060} />
        <River t={t} y={1060} sunX={540} h={90} />
        <rect x={-700} y={1130} width={2480} height={1200} fill={K.bank} />
        <rect x={-700} y={1130} width={2480} height={18} fill="#4A6E52" />
        <path d={gapPath()} fill="url(#bk-void)" />
        <path d={gapPath()} fill="none" stroke="#14261E" strokeWidth={12} />
        {/* agua que cae al hueco */}
        {Array.from({length: 12}).map((_, i) => {
          const p = (t * 0.9 + rnd(i, 4)) % 1;
          return <rect key={i} x={540 - 40 + rnd(i, 5) * 80} y={1120 + p * 300} width={4} height={60} rx={2} fill="#CFE7E4" opacity={(1 - p) * 0.6} />;
        })}
        {/* él: lado frío */}
        <rect x={-700} y={1130} width={1000} height={1200} fill="#0E2233" opacity={0.25} />
        <Boy x={250} y={1520} s={1.25} view="front" sit headDown={0.7} armL={[20, -60]} armR={[20, -60]} />
        {/* ella: lado con luz del celular */}
        <circle cx={830} cy={1300} r={260} fill="url(#bk-warm)" opacity={0.4} />
        <Girl x={830} y={1520} s={1.25} view="front" armR={[40, -110]} armL={[12, 0]} glow={0.5}
          hold={<g><rect x={-14} y={-26} width={28} height={48} rx={6} fill="#0A1218" /><rect x={-11} y={-22} width={22} height={40} rx={4} fill="#FFC9C0" /></g>} />
        {[0, 1, 2].map((j) => {
          const hp = (t * 0.5 + j / 3) % 1;
          return <Heart key={j} x={880 + Math.sin(hp * 8) * 20} y={1260 - hp * 260} s={1.3} c="#FF8FA3" o={Math.sin(hp * Math.PI) * 0.8} />;
        })}
        <Reeds t={t} n={30} x0={-700} x1={1780} y={1900} h={160} c={K.pine2} />
      </g>
      <Vig />
    </Svg>
  );
};

// ───────────────────────── 9. Ya se enamoró otras veces: se levanta y sigue adelante
const S9: React.FC<SP> = ({t, d}) => {
  const st = seg(t, 0.15, 0.9);
  const sitting = st < 0.5;
  const wt = Math.max(0, t - 0.9);
  const bx = 360 + wt * 115;
  const ph = wt * 5.2;
  const w = walk(ph, 24 * clamp(wt * 2));
  const cx = bx + 140;
  return (
    <Svg>
      <g transform={cam(cx, 1150, 1.12)}>
        <rect x={-1200} y={-1200} width={3800} height={2400} fill="url(#bk-golden)" />
        <Sun x={1500 + cx * 0.2} y={1060} r={80} />
        <g transform={`translate(${cx * 0.35} 0)`}>
          <FarHills y={1110} x0={-1600} x1={2800} />
        </g>
        <River t={t} y={1110} sunX={1500 + cx * 0.2} x0={-1400} x1={2800} />
        {/* hojas que pasan río abajo, cada una brilla al cruzar */}
        {Array.from({length: 8}).map((_, i) => {
          const x = 1800 - ((t * 160 + i * 260) % 2400) + cx * 0.1;
          const near = clamp(1 - Math.abs(x - bx) / 260);
          return (
            <g key={i}>
              <Sparkle x={x} y={1230 + (i % 3) * 50} r={8} a={near * 0.9} />
              <Leaf x={x} y={1230 + (i % 3) * 50} r={Math.sin(t + i) * 20} s={1} c={i % 2 ? K.leafL : '#E3B45E'} />
            </g>
          );
        })}
        <Bank y={1420} x0={-1400} x1={2800} />
        <rect x={-1400} y={1452} width={4200} height={40} rx={20} fill="#55795B" opacity={0.5} />
        <Rock x={380} y={1476} s={1.0} />
        {sitting ? (
          <Boy x={360} y={1476 - 96 + st * 40} s={1.25} view="side" sit headDown={0.4 * (1 - st * 2)} />
        ) : (
          <g transform={`translate(0 ${w.bob})`}>
            <Boy x={bx} y={1478} s={1.25} view="side" legL={w.legL} legR={w.legR} armL={[Math.sin(ph) * 20, -10]} armR={[-Math.sin(ph) * 20, -10]} lookUp={0.25} />
          </g>
        )}
        <g transform={`translate(${-cx * 0.4} 0)`}>
          <Reeds t={t} n={60} x0={-1400} x1={3600} y={1700} h={200} c={K.pine2} />
        </g>
      </g>
      <Vig />
    </Svg>
  );
};

// ───────────────────────── 10. Con el tiempo, ella entiende lo que dejó ir
const S10: React.FC<SP> = ({t, d}) => {
  const k = ease(seg(t, 0, d * 0.85));
  const s = lerp(0.92, 1.75, k);
  const lower = ease(seg(t, d * 0.62, d * 0.95));
  const wx = 540;
  const wy = 960;
  const ww = 460;
  const wh = 560;
  const mem = easeOut(seg(t, d * 0.25, d * 0.5)) * (1 - seg(t, d * 0.7, d * 0.95));
  return (
    <Svg>
      <g transform={cam(wx, lerp(960, 1010, k), s)}>
        {/* interior */}
        <rect x={wx - ww / 2} y={wy - wh / 2} width={ww} height={wh} fill="#2C3E52" />
        <circle cx={wx + 120} cy={wy - 140} r={140} fill="url(#bk-warm)" opacity={0.4} />
        <rect x={wx - ww / 2} y={wy + 140} width={ww} height={200} fill="#1E2C3C" />
        <rect x={wx - 200} y={wy + 100} width={400} height={90} rx={16} fill="#4C5E78" />
        <rect x={wx - 210} y={wy + 80} width={140} height={44} rx={18} fill="#D6DCE6" opacity={0.8} />
        <Girl x={wx + 20} y={wy + 180} s={0.62} view="front" sit armL={[24, -70 + lower * 60]} armR={[24, -70 + lower * 60]} glow={0.55 * (1 - lower * 0.6)} />
        <g transform={`translate(${wx + 20} ${wy + 72 + lower * 26})`}>
          <rect x={-14} y={-22} width={28} height={44} rx={6} fill="#0A1218" />
          <rect x={-11} y={-19} width={22} height={38} rx={4} fill="#F6C08A" opacity={1 - lower * 0.7} />
        </g>
        {mem > 0 ? (
          <g opacity={mem} transform={`translate(${wx + 20} ${wy - 90 - mem * 20})`}>
            <rect x={-82} y={-66} width={164} height={132} rx={8} fill="#F4EEE2" />
            <MiniPhoto x={-72} y={-56} w={144} h={112} v={2} id="mem" />
          </g>
        ) : null}
        {/* pared exterior y marco */}
        <path d={`M-900,-900 L1980,-900 L1980,2900 L-900,2900 Z M${wx - ww / 2},${wy - wh / 2} L${wx - ww / 2},${wy + wh / 2} L${wx + ww / 2},${wy + wh / 2} L${wx + ww / 2},${wy - wh / 2} Z`} fill="#142A38" fillRule="evenodd" />
        <rect x={wx - ww / 2} y={wy - wh / 2} width={ww} height={wh} fill="none" stroke="#0C1C26" strokeWidth={22} />
        <line x1={wx} y1={wy - wh / 2} x2={wx} y2={wy + wh / 2} stroke="#0C1C26" strokeWidth={12} opacity={1 - k} />
        <rect x={wx - ww / 2 - 30} y={wy + wh / 2} width={ww + 60} height={26} rx={6} fill="#0C1C26" />
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${wx - 150 + i * 150} ${wy + wh / 2})`}>
            <rect x={-26} y={-44} width={52} height={44} rx={8} fill="#7C4E3E" />
            <circle cx={-14} cy={-60} r={22} fill={K.moss} />
            <circle cx={14} cy={-66} r={24} fill={K.leaf} />
          </g>
        ))}
        {Array.from({length: 40}).map((_, i) => (
          <circle key={i} cx={-600 + rnd(i, 1) * 2300} cy={-600 + rnd(i, 2) * 1000} r={1.5 + rnd(i, 3) * 2} fill="#E8EEFF" opacity={0.3 + 0.5 * Math.abs(Math.sin(t + i))} />
        ))}
        <TreeG x={-140} y={1600} s={1.3} c="#0C1D26" c2="#0A1820" />
        <TreeG x={1240} y={1650} s={1.2} c="#0C1D26" c2="#0A1820" />
      </g>
      <Vig />
    </Svg>
  );
};

// ───────────────────────── 11. El boquete sigue ahí, pero ahora entra la luz
const S11: React.FC<SP> = ({t, d}) => {
  const k = ease(seg(t, 0, d));
  const light = easeOut(seg(t, 0, d * 0.45));
  return (
    <Svg>
      <g transform={cam(540, lerp(800, 900, k), lerp(1.32, 1.0, k))}>
        <Room t={t} open={1} light={light} crack={1}>
          {/* rayos de luz hacia el piso */}
          <g opacity={light * 0.85}>
            <path d="M380,860 L700,860 L980,1900 L120,1900 Z" fill="url(#bk-ray)" />
            <path d="M450,700 L640,700 L760,1900 L330,1900 Z" fill="url(#bk-ray)" opacity={0.7} />
          </g>
          {/* brotes y hojas en el borde */}
          {Array.from({length: 14}).map((_, i) => {
            const a = (i / 14) * Math.PI * 2;
            const g = easeOut(seg(t, d * 0.2 + i * 0.08, d * 0.55 + i * 0.08));
            return <Leaf key={i} x={540 + Math.cos(a) * 330} y={760 + Math.sin(a) * 300} r={(a * 180) / Math.PI + 90} s={g * (0.9 + rnd(i, 2) * 0.5)} c={i % 2 ? K.leaf : K.leafL} />;
          })}
          {Array.from({length: 24}).map((_, i) => {
            const p = (t * 0.12 + rnd(i, 3)) % 1;
            return <Sparkle key={i} x={300 + rnd(i, 4) * 480 + Math.sin(t + i) * 20} y={1700 - p * 1000} r={3} a={Math.sin(p * Math.PI) * light} />;
          })}
          <rect x={360} y={1580} width={360} height={60} rx={30} fill="#F7D59A" opacity={0.35 * light} />
          <Boy x={540} y={1650} s={1.25} view="back" sit lookUp={0.6} />
        </Room>
      </g>
      <Vig />
    </Svg>
  );
};

// ───────────────────────── 12. Cierre sereno junto al río + invitación al LIVE
const S12: React.FC<SP> = ({t, d}) => {
  const k = ease(seg(t, 0, d));
  return (
    <Svg>
      <g transform={cam(560, lerp(1080, 1000, k), lerp(1.06, 1.0, k))}>
        <rect x={-700} y={-800} width={2480} height={1950} fill="url(#bk-sunset)" />
        {Array.from({length: 50}).map((_, i) => (
          <circle key={i} cx={-500 + rnd(i, 1) * 2100} cy={-500 + rnd(i, 2) * 1000} r={1.5 + rnd(i, 3) * 2} fill="#E8EEFF" opacity={k * (0.3 + 0.5 * Math.abs(Math.sin(t + i)))} />
        ))}
        <Sun x={400} y={1100} r={64} />
        <FarHills y={1135} />
        <River t={t} y={1135} sunX={400} />
        <path d="M480,1560 C620,1500 900,1480 1300,1500 L1300,2400 L480,2400 Z" fill={K.bank} />
        <Rock x={820} y={1530} s={1.0} />
        <Boy x={800} y={1530 - 92} s={1.15} view="side" sit flip lookUp={0.2} />
        {Array.from({length: 4}).map((_, i) => {
          const p = (t * 0.35 + i / 4) % 1;
          return <ellipse key={i} cx={640} cy={1600} rx={40 + p * 260} ry={10 + p * 50} fill="none" stroke="#CFE7E4" strokeWidth={3} opacity={(1 - p) * 0.5} />;
        })}
        <Reeds t={t} n={20} x0={900} x1={1400} y={1720} h={180} c={K.pine2} />
      </g>
      <Vig />
    </Svg>
  );
};

export const SCENES: React.FC<SP>[] = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12];
