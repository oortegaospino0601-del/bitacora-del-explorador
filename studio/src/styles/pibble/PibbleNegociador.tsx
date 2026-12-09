import React from 'react';
import '@fontsource/playfair-display/latin-900.css';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {
  Bank,
  Bucket,
  C,
  Megaphone,
  Officer,
  PibbleBellyUp,
  PibbleUpper,
  PibbleWalk,
  PoliceCar,
  RobberHandsUp,
  RobberScrub,
  ShieldOnFloor,
} from './characters';
import {Bokeh, Bubbles, Defs, Moon, PoliceFlash, Sky, Skyline, Spotlight, Street, Vignette, WetReflections} from './scenery';
import {mouthAt} from './voiceEnvelope';

// "El negociador": animación completa dibujada en SVG (15,5 s).
// Lo único que viene de fuera es la voz del pibble (ElevenLabs, toma 2) con efecto de megáfono.

export const PIBBLE_FPS = 30;
export const PIBBLE_FRAMES = 465;

export type PibbleProps = Record<string, never>;
export const pibbleDefaultProps: PibbleProps = {};

// Planos, en cuadros a 30 fps
const SHOT = {
  A: 0, // la policía rodea el banco
  B: 84, // llega el negociador, en cámara lenta
  C: 140, // el megáfono
  D: 288, // silencio incómodo
  E: 336, // sale el atracador
  F: 396, // final feliz
  END: PIBBLE_FRAMES,
};
const VOICE = 168; // arranca "Manos arriba…"
const CUTE = 210; // se le resbalan las gafas
const PANCITA = 249; // palabra "pancita"

// ---------- utilidades ----------

const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ramp = (f: number, a: number, b: number, from = 0, to = 1, easing?: (t: number) => number) =>
  interpolate(f, [a, b], [from, to], easing ? {...CL, easing} : CL);

/** Cámara: lleva el punto (fx, fy) de la escena al punto (tx, ty) de la pantalla, con zoom s. */
const camera = (s: number, fx: number, fy: number, tx = fx, ty = fy) =>
  `translate(${tx} ${ty}) scale(${s}) translate(${-fx} ${-fy})`;

const sirenOn = (g: number) => Math.floor(g / 6) % 2 === 0;
const easeOut = Easing.out(Easing.cubic);
const easeInOut = Easing.inOut(Easing.cubic);
const popBack = Easing.out(Easing.back(1.8));

/** Golpecito de zoom al empezar un plano. */
const cutPunch = (f: number, amount = 0.06) => 1 + amount * (1 - ramp(f, 0, 6, 0, 1, easeOut));

const shake = (f: number, start: number, len: number, amp: number): [number, number] => {
  if (f < start || f >= start + len) {
    return [0, 0];
  }
  const k = 1 - (f - start) / len;
  return [Math.sin(f * 2.7) * amp * k, Math.cos(f * 3.3) * amp * k];
};

const blinkAt = (g: number, period: number, offset: number) => {
  const p = (g + offset) % period;
  return p < 4 ? 1 - Math.abs(p - 2) / 2 : 0;
};

const Stage: React.FC<{cam: string; overlay?: React.ReactNode; children: React.ReactNode}> = ({
  cam,
  overlay,
  children,
}) => (
  <AbsoluteFill style={{backgroundColor: '#05070f'}}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <Defs />
      <g transform={cam}>{children}</g>
      {overlay}
    </svg>
  </AbsoluteFill>
);

const Hearts: React.FC<{g: number; x: number; y: number}> = ({g, x, y}) => (
  <g>
    {[0, 1, 2].map((k) => {
      const period = 36;
      const u = ((g + k * 12) % period) / period;
      const hx = x + Math.sin(u * Math.PI * 2 + k) * 18 + (k - 1) * 46;
      const hy = y - u * 230;
      const o = u < 0.15 ? u / 0.15 : 1 - Math.max(0, (u - 0.6) / 0.4);
      return (
        <path
          key={k}
          transform={`translate(${hx} ${hy}) scale(${1.2 + u * 0.6})`}
          d="M 0 14 C -34 -8 -26 -38 0 -22 C 26 -38 34 -8 0 14 Z"
          fill="#ff5d8f"
          stroke={C.out}
          strokeWidth={4}
          opacity={o}
        />
      );
    })}
  </g>
);

// ---------- plano A: la policía rodea el banco ----------

const ShotA: React.FC = () => {
  const f = useCurrentFrame();
  const g = SHOT.A + f;
  const red = sirenOn(g);
  const s = ramp(f, 0, SHOT.B - SHOT.A, 1, 1.12, Easing.inOut(Easing.quad));
  return (
    <Stage
      cam={camera(s, 540, 1190)}
      overlay={
        <>
          <PoliceFlash redOn={red} />
          <Vignette />
        </>
      }
    >
      <Sky frame={g} />
      <Moon x={930} y={470} />
      <Skyline baseY={980} seed="lejos" color="#16224a" />
      <Skyline baseY={1040} seed="cerca" color="#0c142e" />
      <Street y0={1040} />
      <g transform="translate(540 1190)">
        <Bank />
      </g>
      <Spotlight frame={g} x={1010} y={-80} length={1560} />
      <WetReflections redOn={red} y={1560} xs={[110, 320, 540, 760, 970]} />
      {[170, 410, 670, 910].map((x, i) => (
        <g key={x} transform={`translate(${x} ${1700 + (i % 2) * 16 + Math.sin(g * 0.12 + i) * 3}) scale(0.95)`}>
          <Officer view="back" />
        </g>
      ))}
      <g transform="translate(150 1880)">
        <PoliceCar redOn={red} />
      </g>
      <g transform="translate(930 1905)">
        <PoliceCar redOn={!red} flip />
      </g>
    </Stage>
  );
};

// ---------- plano B: llega el negociador (cámara lenta) ----------

const B_HEAD_END = 1770 - 640 * 0.78;

const ShotB: React.FC = () => {
  const f = useCurrentFrame();
  const g = SHOT.B + f;
  const red = sirenOn(g);
  const part = ramp(f, 0, 12, 0, 1, easeOut);
  const walk = ramp(f, 6, 44, 0, 1, Easing.out(Easing.quad));
  const ps = 0.3 + 0.48 * walk;
  const feetY = 1250 + 520 * walk;
  const phase = walk * 4 * Math.PI;
  const bob = Math.abs(Math.sin(phase)) * 16 * ps;
  const headY = feetY - 640 * ps - bob;
  const lookIn = 0.3 + 0.7 * walk;

  const punch = ramp(f, 42, 46, 0, 1, easeOut);
  const s = cutPunch(f) * ramp(f, 0, 42, 1.3, 1.37) * (1 + 0.25 * punch);
  const fy = 1380 + (B_HEAD_END - 1380) * punch;
  const ty = 1150 + (960 - 1150) * punch;
  const [sx, sy] = shake(f, 45, 9, 18);

  const officers = [
    {x: 80, y: 1690, s: 0.84, skin: C.skin2, mustache: false, dir: 1, hop: 0},
    {x: 1000, y: 1690, s: 0.84, skin: C.skin1, mustache: true, dir: -1, hop: 0},
    {x: 390 - 140 * part, y: 1770, s: 0.95, skin: C.skin3, mustache: false, dir: 1, hop: 1},
    {x: 690 + 140 * part, y: 1770, s: 0.95, skin: C.skin1, mustache: false, dir: -1, hop: 1},
  ];

  return (
    <Stage
      cam={camera(s, 540, fy, 540 + sx, ty + sy)}
      overlay={
        <>
          <PoliceFlash redOn={red} strength={0.8} />
          <Vignette />
        </>
      }
    >
      <Sky frame={g} height={1120} />
      <Skyline baseY={1120} seed="b-lejos" color="#16224a" />
      <Street y0={1120} />
      <g transform="translate(1080 0) scale(-1 1)">
        <Spotlight frame={g} x={1000} y={-80} length={1500} />
      </g>
      <g transform="translate(540 1165) scale(0.42)">
        <PoliceCar redOn={red} />
      </g>
      <g transform="translate(220 1200) scale(0.6)">
        <PoliceCar redOn={!red} />
      </g>
      <g transform="translate(860 1210) scale(0.6)">
        <PoliceCar redOn={red} flip />
      </g>
      <WetReflections redOn={red} y={1460} xs={[150, 400, 680, 930]} />
      <ellipse cx={540} cy={feetY + 10 * ps} rx={330 * ps} ry={80 * ps} fill="#eaf3ff" opacity={0.16} filter="url(#desenfoque20)" />
      {officers.map((o, i) => (
        <g
          key={i}
          transform={`translate(${o.x} ${o.y - o.hop * Math.sin(part * Math.PI) * 26}) scale(${o.s})`}
        >
          <Officer skin={o.skin} mustache={o.mustache} look={o.dir * lookIn} blink={blinkAt(g, 60, i * 17)} />
        </g>
      ))}
      <g transform={`translate(540 ${headY}) scale(${ps})`}>
        <PibbleWalk phase={phase} head={{id: 'pb-b', glasses: 1, brow: 1, ear: Math.sin(f * 0.3) * 0.5}} />
      </g>
    </Stage>
  );
};

// ---------- plano C: el megáfono ----------

const ShotC: React.FC = () => {
  const f = useCurrentFrame();
  const g = SHOT.C + f;
  const red = sirenOn(g);
  const mouth = mouthAt((g - VOICE) / PIBBLE_FPS);

  const lift = ramp(f, 3, 18, 0, 1, easeOut);
  const swing = ramp(f, 3, 18, 0, 1, Easing.out(Easing.back(1.7)));
  const megX = 140 + (100 - 140) * lift;
  const megY = 420 + (110 - 420) * lift;
  const megRot = 80 + (-16 - 80) * swing + mouth * 3;

  const drop = ramp(g, CUTE, CUTE + 7, 0, 1, Easing.in(Easing.quad));
  const cute = ramp(g, CUTE + 4, CUTE + 10, 0, 1, easeOut);
  const pz = ramp(g, PANCITA, PANCITA + 4, 0, 1, easeOut);
  const smile = ramp(g, 266, 272, 0, 0.35, easeOut);
  const tongue = ramp(g, 268, 276, 0, 0.6, easeOut);

  const s =
    cutPunch(f, 0.05) *
    ramp(f, 0, SHOT.D - SHOT.C, 1, 1.05) *
    (1 + 0.06 * ramp(g, CUTE, CUTE + 6, 0, 1, easeOut)) *
    (1 + 0.16 * pz);
  const bob = Math.sin(f * 0.1) * 5;
  const [sx, sy] = shake(g, PANCITA, 7, 10);

  return (
    <Stage
      cam={camera(s, 540, 900, 540 + sx, 900 + sy)}
      overlay={
        <>
          <PoliceFlash redOn={red} strength={0.55} />
          <Vignette />
        </>
      }
    >
      <Bokeh frame={g} redOn={red} />
      <g transform={`translate(540 ${820 + bob}) rotate(${-7 * pz}) scale(1.25)`}>
        <PibbleUpper
          bottom={1000}
          head={{
            id: 'pb-c',
            mouth,
            smileOpen: smile,
            tongue,
            glasses: 1,
            glassesDrop: drop,
            brow: 1 - 2 * cute,
            sparkle: cute,
            blush: cute,
            ear: mouth * 0.3 + Math.sin(f * 0.15) * 0.1,
            blink: g > 276 ? blinkAt(g, 40, 4) : 0,
          }}
          megaphone={{x: megX, y: megY, rot: megRot, talking: Math.min(1, mouth * 3), frame: g}}
        />
      </g>
    </Stage>
  );
};

// ---------- plano D: silencio incómodo ----------

const ShotD: React.FC = () => {
  const f = useCurrentFrame();
  const g = SHOT.D + f;
  const red = sirenOn(g);
  const each = ramp(f, 8, 12, 0, 1, easeOut);
  const toCam = ramp(f, 30, 33, 0, 1, easeOut);
  const look1 = 0.7 * (1 - toCam);
  const look2 = (0.7 - 1.7 * each) * (1 - toCam);
  const blink = f >= 25 && f < 29 ? 1 - Math.abs(f - 27) / 2 : 0;
  const sweat = f >= 18 ? ramp(f, 18, 46, 0, 1) : -1;
  const mouthO = ramp(f, 34, 38, 0, 0.75, easeOut);
  const s = cutPunch(f, 0.04) * ramp(f, 0, SHOT.E - SHOT.D, 1, 1.05);
  return (
    <Stage cam={camera(s, 540, 1000)} overlay={<Vignette />}>
      <Bokeh frame={g} redOn={red} dim={0.5} />
      <g transform="translate(265 2230) scale(2.4)">
        <Officer skin={C.skin1} mustache shield={false} look={look1} blink={blink} mouthO={mouthO} />
      </g>
      <g transform="translate(815 2230) scale(2.4)">
        <Officer skin={C.skin2} shield={false} look={look2} blink={blink} sweat={sweat} />
      </g>
    </Stage>
  );
};

// ---------- plano E: sale el atracador ----------

const ShotE: React.FC = () => {
  const f = useCurrentFrame();
  const g = SHOT.E + f;
  const red = sirenOn(g);
  const open = ramp(g, 339, 355, 0, 1, easeInOut);
  const w = ramp(g, 352, 394, 0, 1, Easing.out(Easing.quad));
  const rs = 0.5 + 0.55 * w;
  const rY = 1357 + 483 * w;
  const hit = ramp(g, 352, 355, 0, 1, easeOut) * (1 - ramp(g, 355, 366, 0, 0.6));
  const s = cutPunch(f, 0.04) * ramp(f, 0, SHOT.F - SHOT.E, 1, 1.06) * (1 + 0.05 * hit);
  const [sx, sy] = shake(g, 352, 8, 10);
  return (
    <Stage
      cam={camera(s, 540, 1250, 540 + sx, 1250 + sy)}
      overlay={
        <>
          <PoliceFlash redOn={red} strength={0.8} />
          <Vignette />
        </>
      }
    >
      <Sky frame={g} height={1300} />
      <Skyline baseY={1150} seed="cerca" color="#0c142e" />
      <Street y0={1300} />
      <g transform="translate(540 1500) scale(1.55)">
        <Bank open={open} />
      </g>
      <path
        d="M 432 1357 L 648 1357 L 820 1580 L 260 1580 Z"
        fill="#ffe7a8"
        opacity={0.25 * open}
        filter="url(#desenfoque20)"
      />
      {g >= 352 ? (
        <g>
          <ellipse cx={540} cy={rY - 330 * rs} rx={300 * rs} ry={430 * rs} fill="#fff" opacity={0.09} filter="url(#desenfoque40)" />
          <ellipse cx={540} cy={rY + 6} rx={250 * rs} ry={55 * rs} fill="#eaf3ff" opacity={0.2} filter="url(#desenfoque20)" />
          <g transform={`translate(540 ${rY}) scale(${rs})`}>
            <RobberHandsUp id="ladron-e" walk={g * 0.35} frame={g} look={Math.sin(g * 0.25) * 0.8} />
          </g>
        </g>
      ) : null}
    </Stage>
  );
};

// ---------- plano F: final feliz ----------

const ShotF: React.FC = () => {
  const f = useCurrentFrame();
  const g = SHOT.F + f;
  const red = sirenOn(g);
  const scrubX = Math.sin(g * 0.55) * 60;
  const s = cutPunch(f, 0.07) * ramp(f, 0, SHOT.END - SHOT.F, 1, 1.06);
  const clappers = [
    {x: 175, skin: C.skin3, mustache: false, ph: 0},
    {x: 905, skin: C.skin1, mustache: true, ph: 1.3},
  ];
  return (
    <Stage
      cam={camera(s, 560, 1150)}
      overlay={
        <>
          <PoliceFlash redOn={red} strength={0.6} />
          <Vignette />
        </>
      }
    >
      <Sky frame={g} height={900} />
      <Skyline baseY={880} seed="cerca" color="#0c142e" />
      <Street y0={880} />
      <g transform="translate(540 890) scale(0.62)">
        <Bank open={1} />
      </g>
      <WetReflections redOn={red} y={1180} xs={[60, 330, 760, 1030]} />
      {clappers.map((o) => (
        <g key={o.x}>
          <g transform={`translate(${o.x + 70} 1100) scale(0.75)`}>
            <ShieldOnFloor />
          </g>
          <g transform={`translate(${o.x} 1080) scale(0.85)`}>
            <Officer skin={o.skin} mustache={o.mustache} shield={false} clapPhase={g * 1.25 + o.ph} mouthO={0.45} />
          </g>
        </g>
      ))}
      <g transform="translate(688 1218) scale(1.1)">
        <RobberScrub id="ladron-f" layer="back" scrubX={scrubX} look={-0.4} />
      </g>
      <g transform="translate(600 1240) scale(1.1)">
        <PibbleBellyUp id="pb-f" wag={Math.sin(g * 0.9) * 18} kick={Math.sin(g * 1.7) * 22} frame={g} />
      </g>
      <g transform="translate(688 1218) scale(1.1)">
        <RobberScrub id="ladron-f-brazos" layer="front" scrubX={scrubX} />
      </g>
      <Bubbles frame={g} x={690} y={1150} spread={340} count={18} />
      <Hearts g={g} x={330} y={1070} />
      <g transform="translate(905 1430) scale(0.85)">
        <Bucket />
      </g>
      <g transform="translate(215 1480) rotate(-160) scale(0.9)">
        <Megaphone talking={0} frame={g} />
      </g>
    </Stage>
  );
};

// ---------- textos (solo tres) ----------

const PillText: React.FC<{lines: string[]; top: number}> = ({lines, top}) => {
  const f = useCurrentFrame();
  const pop = ramp(f, 0, 6, 0.85, 1, popBack);
  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: 0,
        width: 1080,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        transform: `scale(${pop})`,
      }}
    >
      {lines.map((l) => (
        <div
          key={l}
          style={{
            background: '#fff',
            color: '#111',
            fontFamily: 'Montserrat',
            fontWeight: 800,
            fontSize: 64,
            lineHeight: 1.15,
            padding: '6px 26px',
            borderRadius: 14,
            marginTop: -2,
            boxShadow: '0 8px 24px rgba(0,0,0,.35)',
          }}
        >
          {l}
        </div>
      ))}
    </div>
  );
};

const WORDS = [
  {w: 'MANOS', s: 0.02, line: 0},
  {w: 'ARRIBA…', s: 0.52, line: 0},
  {w: 'Y', s: 1.62, line: 1},
  {w: 'LÁVEME', s: 2.02, line: 1},
  {w: 'LA', s: 2.5, line: 1},
  {w: 'PANCITA', s: 2.7, line: 1},
];

const Word: React.FC<{text: string; color: string; pop: number}> = ({text, color, pop}) => {
  const base: React.CSSProperties = {
    fontFamily: 'Montserrat',
    fontWeight: 900,
    fontSize: 92,
    lineHeight: 1.1,
    letterSpacing: 1,
  };
  return (
    <span style={{position: 'relative', display: 'inline-block', transform: `scale(${pop})`}}>
      <span style={{...base, color: '#111', WebkitTextStroke: '18px #111'}}>{text}</span>
      <span style={{...base, color, position: 'absolute', left: 0, top: 0}}>{text}</span>
    </span>
  );
};

const Subtitles: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / PIBBLE_FPS;
  const line = t < 1.55 ? 0 : 1;
  const words = WORDS.filter((w) => w.line === line && t >= w.s);
  return (
    <div
      style={{
        position: 'absolute',
        top: 1240,
        left: 60,
        right: 60,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        columnGap: 26,
        filter: 'drop-shadow(0 8px 0 rgba(0,0,0,.35))',
      }}
    >
      {words.map((w) => (
        <Word
          key={w.w}
          text={w.w}
          color={w.w === 'PANCITA' ? '#ffd400' : '#fff'}
          pop={ramp((t - w.s) * PIBBLE_FPS, 0, 4, 1.3, 1, popBack)}
        />
      ))}
    </div>
  );
};

const Flash: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{background: '#fff', opacity: ramp(f, 0, 5, 0.8, 0)}} />;
};

// ---------- sonido ----------

const endFade = (g: number) => ramp(g, SHOT.END - 8, SHOT.END, 1, 0);

const Cue: React.FC<{at: number; name: string; vol: number | ((g: number) => number)}> = ({at, name, vol}) => (
  <Sequence from={at} layout="none">
    <Audio
      src={staticFile(`pibble/${name}.wav`)}
      volume={(f) => (typeof vol === 'number' ? vol : vol(f + at)) * endFade(f + at)}
    />
  </Sequence>
);

const Sound: React.FC = () => (
  <>
    <Cue
      at={0}
      name="ambiente"
      vol={(g) => interpolate(g, [0, 284, 290, 332, 342], [0.2, 0.2, 0, 0, 0.15], CL)}
    />
    <Cue
      at={0}
      name="sirenas"
      vol={(g) =>
        interpolate(
          g,
          [0, 80, 90, 140, 160, VOICE, 286, 290, 334, 346],
          [0.6, 0.6, 0.42, 0.42, 0.22, 0.08, 0.08, 0, 0, 0.12],
          CL,
        )
      }
    />
    <Cue at={80} name="whoosh" vol={0.5} />
    <Cue at={104} name="whoosh-lento" vol={0.5} />
    <Cue at={127} name="golpe" vol={(g) => 0.7 * ramp(g, 150, 166, 1, 0.12)} />
    <Cue at={142} name="whoosh" vol={0.3} />
    <Cue at={VOICE} name="voz-megafono" vol={1} />
    <Cue at={CUTE - 4} name="whoosh" vol={0.25} />
    <Cue at={PANCITA - 4} name="whoosh" vol={0.3} />
    <Cue at={SHOT.D + 2} name="grillos" vol={0.6} />
    <Cue at={339} name="puerta" vol={0.7} />
    <Cue at={352} name="dun-dun" vol={(g) => 0.6 * ramp(g, SHOT.F, SHOT.F + 10, 1, 0.3)} />
    <Cue at={SHOT.F + 1} name="aplausos" vol={0.8} />
    <Cue at={SHOT.F + 4} name="frotar" vol={0.6} />
    <Cue at={SHOT.F + 6} name="burbujas" vol={0.45} />
    <Cue at={410} name="campanita" vol={0.5} />
  </>
);

// ---------- composición ----------

const SHOTS: Array<[number, number, React.FC]> = [
  [SHOT.A, SHOT.B, ShotA],
  [SHOT.B, SHOT.C, ShotB],
  [SHOT.C, SHOT.D, ShotC],
  [SHOT.D, SHOT.E, ShotD],
  [SHOT.E, SHOT.F, ShotE],
  [SHOT.F, SHOT.END, ShotF],
];

export const PibbleNegociador: React.FC<PibbleProps> = () => (
  <AbsoluteFill style={{backgroundColor: '#000'}}>
    {SHOTS.map(([from, to, Shot]) => (
      <Sequence key={from} from={from} durationInFrames={to - from}>
        <Shot />
      </Sequence>
    ))}
    <Sequence from={127} durationInFrames={6}>
      <Flash />
    </Sequence>

    <Sequence from={0} durationInFrames={SHOT.B}>
      <PillText lines={['Mandaron al mejor', 'negociador del país']} top={240} />
    </Sequence>
    <Sequence from={VOICE} durationInFrames={SHOT.D - VOICE}>
      <Subtitles />
    </Sequence>
    <Sequence from={410}>
      <PillText lines={['Caso resuelto.']} top={290} />
    </Sequence>

    <Sound />
  </AbsoluteFill>
);
