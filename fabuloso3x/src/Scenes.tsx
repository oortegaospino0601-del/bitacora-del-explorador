import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Person, Patterns} from './Person';
import {Room, Window, Fan, Plant, RockerBack, RockerFront, Fridge, Table, TV, Hammock, Frame, Door, Lamp, Aroma, Mop, Plate, Remote, HandFan, Purse, Pillow} from './Set';
import {Bottle} from './Bottle';
import {FPS, sec, scene, lineStartF, lineEndF, ease, pop, squash, shake, isSpeaking, clamp} from './anim';
import {Easing} from 'remotion';

type Cam = {s: number; x: number; y: number; r?: number};

/** Escenario 1080x1920 con cámara (zoom centrado en x,y). */
export const Stage: React.FC<{cam: Cam; children: React.ReactNode; html?: React.ReactNode; front?: React.ReactNode}> = ({cam, children, html, front}) => {
  const tx = 540 - cam.x * cam.s;
  const ty = 960 - cam.y * cam.s;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: '0 0',
        transform: `translate(${tx}px, ${ty}px) scale(${cam.s}) rotate(${cam.r ?? 0}deg)`}}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', overflow: 'visible'}}>
          <Patterns />
          {children}
        </svg>
        {html}
        {front && (
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', overflow: 'visible'}}>{front}</svg>
        )}
      </div>
    </AbsoluteFill>
  );
};

const walkBob = (f: number) => Math.abs(Math.sin(f * 0.42)) * -14;

/* ================================================================ ESCENA 1 — 8:00 a.m. */
export const Scene1: React.FC<{f: number}> = ({f}) => {
  const ls = lineStartF('e1_mayo');
  const wipe = f < ls + 14 ? Math.sin(f * 0.45) * 14 : 4;
  const done = ls + 14;
  const sq = squash(f, done, 0.08);
  const cam = {s: ease(f, 0, sec(scene(1).end), 1.0, 1.06, Easing.linear), x: 520, y: 1010};
  return (
    <Stage cam={cam}
      html={<Bottle x={300} y={1236} h={560} />}
      front={<Aroma f={f} x={120} y={600} w={760} h={700} n={6} opacity={0.38} seed={2} />}>
      <Room f={f} wet={1} />
      <Window x={560} y={330} w={330} h={430} tod="morning" f={f} />
      <Frame x={250} y={520} w={170} h={140} kind={0} />
      <Fan x={540} y={190} f={f} s={0.9} />
      <Plant x={960} y={1230} s={1} f={f} />
      <Person who="mayo" f={f} x={740} y={1610} expr={f < ls + 14 ? 'happy' : 'proud'} look={-0.15}
        armR={[ -8 + wipe * 0.3, 40]} handR="hold" holdR={<g transform="translate(0 -40)"><Mop wipe={-18 + wipe} /></g>}
        armL={f < done ? [18, -20] : [40, -120]} handL={f < done ? 'fist' : 'fist'} sx={sq.sx} sy={sq.sy} />
      <Table x={300} y={1240} w={360} />
    </Stage>
  );
};

/* ================================================================ ESCENA 2 — 10:00 a.m. */
export const Scene2: React.FC<{f: number}> = ({f}) => {
  const sc = scene(2);
  const s0 = sec(sc.start);
  const sniff = sec(sc.sniff);
  const la = lineStartF('e2_yoli_a');
  const lc = lineStartF('e2_yoli_c');
  const open = ease(f, s0, s0 + 7, 0, 1, Easing.out(Easing.back(2)));
  const walkEnd = sniff - 4;
  const yx = ease(f, s0 + 4, walkEnd, -260, 330, Easing.out(Easing.quad));
  const walking = f < walkEnd;
  const sq = squash(f, la, 0.14);
  const inSniff = f >= sniff && f < lc;
  const chest = inSniff ? ease(f, sniff, sniff + 16, 0, 1) : f >= lc ? ease(f, lc, lc + 8, 1, 0.2) : 0;
  const cam: any = {s: 1, x: 540, y: 960};
  cam.s = ease(f, sniff - 2, sniff + 14, 1, 1.2) ;
  cam.x = ease(f, sniff - 2, sniff + 14, 540, 420);
  cam.y = ease(f, sniff - 2, sniff + 14, 960, 980);
  const yExpr = inSniff ? 'bliss' : f >= lc ? 'happy' : 'happy';
  const mayoExpr = f > lineStartF('e2_yoli_b') + 20 ? 'serio' : 'neutral';
  return (
    <Stage cam={cam}
      front={<Aroma f={f} x={180} y={700} w={600} h={600} n={inSniff ? 9 : 5} opacity={inSniff ? 0.55 : 0.32} seed={5} toX={330} toY={930} pull={inSniff ? 0.8 : 0} />}>
      <Room f={f} />
      <Door x={210} y={1180} open={open} tod="morning" />
      <Window x={600} y={360} w={280} h={380} tod="morning" f={f} />
      <Fan x={600} y={190} f={f} s={0.9} />
      <Plant x={980} y={1240} s={0.9} f={f} kind={1} />
      <Person who="mayo" f={f} x={790} y={1560} scale={0.94} expr={mayoExpr} look={-0.9}
        armR={[-6, 30]} handR="hold" holdR={<g transform="translate(0 -40)"><Mop wipe={-12} /></g>} armL={[40, -120]} />
      <Person who="yoli" f={f} x={yx} y={1640 + (walking ? walkBob(f) : 0)} scale={1.04} expr={yExpr} look={f < lc ? 0.5 : 0.2}
        sx={sq.sx} sy={sq.sy} chest={chest} tilt={inSniff ? -6 : walking ? Math.sin(f * 0.42) * 3 : 0}
        armL={f < la + 18 ? [150, 10] : [20, -30]} handL={f < la + 18 ? 'open' : 'fist'}
        holdL={f >= la + 18 ? <g transform="translate(0 10)"><Purse /></g> : undefined}
        armR={inSniff ? [-30, -100] : f >= lc ? [-40, -100] : [-150, -10]} handR={f >= lc ? 'open' : f < la + 18 ? 'open' : 'open'} />
    </Stage>
  );
};

/* ================================================================ ESCENA 3 — 1:00 p.m. */
export const Scene3: React.FC<{f: number}> = ({f}) => {
  const sc = scene(3);
  const mig = sec(sc.miguel);
  const rock = Math.sin(f * 0.16) * 3;
  if (f < mig) {
    const cam = {s: 1.02, x: 520, y: 1000};
    return (
      <Stage cam={cam} front={<Aroma f={f} x={150} y={700} w={700} h={500} n={4} opacity={0.28} seed={9} />}>
        <Room f={f} wall="#ffd36e" band="#7fd6c4" />
        <Window x={300} y={330} w={480} h={430} tod="noon" f={f} />
        <Fan x={540} y={180} f={f} s={0.9} />
        <Plant x={110} y={1240} s={1.1} f={f} />
        <Plant x={980} y={1250} s={1} f={f} kind={1} />
        <RockerBack x={470} y={1640} rock={rock} />
        <g transform={`rotate(${rock} 470 1640)`}>
          <Person who="yoli" f={f} x={470} y={1640} sitting expr="happy" look={0.1}
            armL={[15, -50]} armR={[-15, 50]} handL="hold" handR="hold" />
          <g transform={`translate(470 ${1640 - 178 + Math.sin(f * 0.3) * 3}) scale(0.95)`}><Plate /></g>
        </g>
        <RockerFront x={470} y={1640} rock={rock} />
      </Stage>
    );
  }
  // Miguelito a cámara, zoom rápido
  const z = ease(f, mig, mig + 6, 1, 1.32, Easing.out(Easing.cubic));
  const sh = shake(f, mig + 4, 6, 8);
  const cam = {s: z, x: 470 + sh.x, y: 860 + sh.y};
  return (
    <Stage cam={cam}>
      <rect x={0} y={0} width={1080} height={1920} fill="#7fd6c4" />
      <rect x={0} y={1100} width={1080} height={820} fill="#f5b94a" />
      <Fridge x={150} y={1500} s={1.1} />
      <Plant x={960} y={1500} s={1.2} f={f} kind={1} />
      <Person who="miguel" f={f} x={480} y={1890} scale={1.3} expr="deadpan" look={0} lookY={0} armL={[8, -4]} armR={[-8, 4]} />
    </Stage>
  );
};

/* ================================================================ ESCENA 4 — 6:00 p.m. */
export const Scene4: React.FC<{f: number}> = ({f}) => {
  const lm = lineStartF('e4_mayo');
  const rock = Math.sin(f * 0.14) * 2.5;
  const una = lm + 8;
  const sqm = squash(f, una, 0.06);
  const cam = {s: ease(f, lm - 4, lm + 10, 1.0, 1.1), x: ease(f, lm - 4, lm + 10, 540, 620), y: 980};
  return (
    <Stage cam={cam} front={<Aroma f={f} x={140} y={700} w={700} h={600} n={5} opacity={0.32} seed={4} />}>
      <Room f={f} />
      <Window x={330} y={330} w={420} h={420} tod="sunset" f={f} />
      <Fan x={540} y={180} f={f} s={0.9} />
      <Frame x={880} y={560} w={150} h={130} kind={1} />
      <TV x={1000} y={1340} f={f} s={0.9} />
      <Person who="mayo" f={f} x={730} y={1480} scale={0.9} expr="tired" look={-0.6}
        armR={f >= una ? [-150, -20] : [-40, 120]} handR={f >= una ? 'one' : 'fist'} armL={[40, -120]} sx={sqm.sx} sy={sqm.sy} />
      <RockerBack x={350} y={1660} rock={rock} />
      <g transform={`rotate(${rock} 350 1660)`}>
        <Person who="yoli" f={f} x={350} y={1660} sitting expr={isSpeaking('yoli', f) ? 'happy' : 'smug'} look={0.8}
          armL={[30, 120]} handL="hold" holdL={<g transform="translate(-10 -20)"><HandFan f={f} speed={0.8} /></g>}
          armR={[-70, -40]} handR="hold" holdR={<g transform="translate(10 -10)"><Remote /></g>} />
      </g>
      <RockerFront x={350} y={1660} rock={rock} />
    </Stage>
  );
};

/* ================================================================ ESCENA 5 — 10:00 p.m. */
export const Scene5: React.FC<{f: number}> = ({f}) => {
  const sc = scene(5);
  const stare = sec(sc.stare);
  if (f < stare) {
    const cam = {s: 1.02, x: 520, y: 980};
    return (
      <Stage cam={cam} front={<Aroma f={f} x={160} y={700} w={700} h={600} n={4} opacity={0.3} seed={7} />}>
        <Room f={f} wall="#5aa89a" band="#c9933a" />
        <Window x={600} y={330} w={300} h={400} tod="night" f={f} />
        <Hammock x={120} y={560} w={420} f={f} />
        <Lamp x={960} y={1230} on />
        <Fan x={540} y={180} f={f} s={0.9} />
        <Person who="yoli" f={f} x={470} y={1650} scale={1.05} rulos towel expr="happy" look={0.6} lookY={-0.3}
          armL={[12, -40]} handL="hold"
          armR={[-20, -60]} handR="open" tilt={Math.sin(f * 0.2) * 4} />
        <g transform="translate(330 1330) rotate(-14) scale(0.9)"><Pillow /></g>
      </Stage>
    );
  }
  const z1 = ease(f, stare, stare + 4, 1.0, 1.15, Easing.out(Easing.cubic));
  const z2 = ease(f, stare + 11, stare + 15, 0, 0.18, Easing.out(Easing.cubic));
  const sh = shake(f, stare, 8, 10);
  const sh2 = shake(f, stare + 11, 10, 14);
  const cam = {s: z1 + z2, x: 470 + sh.x + sh2.x, y: 830 + sh.y + sh2.y};
  return (
    <>
      <Stage cam={cam}>
        <rect x={0} y={0} width={1080} height={1920} fill="#2a1f5c" />
        {Array.from({length: 28}).map((_, i) => {
          const a = (i / 28) * Math.PI * 2;
          return <path key={i} d={`M ${470 + Math.cos(a) * 260} ${830 + Math.sin(a) * 260} L ${470 + Math.cos(a + 0.05) * 1400} ${830 + Math.sin(a + 0.05) * 1400} L ${470 + Math.cos(a - 0.05) * 1400} ${830 + Math.sin(a - 0.05) * 1400} Z`} fill={i % 2 ? '#3b2d7a' : '#22184d'} />;
        })}
        <Person who="mayo" f={f} x={470} y={1990} scale={1.55} expr="serio" look={0} mouth={0} />
      </Stage>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 44% 43%, rgba(0,0,0,0) 38%, rgba(10,0,20,0.75) 85%)'}} />
    </>
  );
};

/* ================================================================ ESCENA 6 — 7:00 a.m. (claim) */
export const BOTTLE6 = {x: 455, y: 1300, h: 600};
export const Scene6: React.FC<{f: number}> = ({f}) => {
  const sc = scene(6);
  const s0 = sec(sc.start);
  const raise = sec(sc.raise_);
  const ly = lineStartF('e6_yoli');
  const rock = Math.sin(f * 0.12) * 2;
  if (f < raise) {
    const stretch = f < ly + 2;
    const k = ease(f, s0, s0 + 10, 0, 1);
    const sq = stretch ? {sx: 1 - 0.07 * k, sy: 1 + 0.09 * k} : squash(f, ly + 2, 0.1);
    const sniffing = f >= ly + 2;
    const cam = {s: 1.04, x: 500, y: 1000};
    return (
      <Stage cam={cam} front={<Aroma f={f} x={180} y={660} w={600} h={620} n={7} opacity={0.45} seed={11} toX={470} toY={960} pull={sniffing ? 0.5 : 0} />}>
        <Room f={f} />
        <Window x={300} y={320} w={480} h={440} tod="dawn" f={f} />
        <Fan x={540} y={180} f={f} s={0.9} />
        <Plant x={110} y={1240} s={1} f={f} kind={1} />
        <RockerBack x={470} y={1660} rock={rock} />
        <g transform={`rotate(${rock} 470 1660)`}>
          <Person who="yoli" f={f} x={470} y={1660} sitting rulos expr={stretch ? 'bliss' : 'shock'} mouth={stretch ? 0.8 : undefined} look={0.3}
            armL={stretch ? [160, 20] : [30, -100]} armR={stretch ? [-160, -20] : [-30, 100]} handL="open" handR="open" sx={sq.sx} sy={sq.sy} chest={stretch ? k : 0.4} />
        </g>
        <RockerFront x={470} y={1660} rock={rock} />
      </Stage>
    );
  }
  // Seño Mayo levanta la botella (foto real) a cámara
  const p = pop(f, raise, 13);
  const by = BOTTLE6.y + (1 - p) * 700;
  const armAng = 50 - (1 - p) * 30;
  const cam = {s: 1, x: 540, y: 960};
  return (
    <Stage cam={cam}
      html={<Bottle x={BOTTLE6.x} y={by} h={BOTTLE6.h} rot={(1 - p) * -14} glow={clamp(p)} />}
      front={<Aroma f={f} x={120} y={500} w={720} h={900} n={6} opacity={0.32} seed={13} />}>
      <Room f={f} />
      <Window x={560} y={320} w={330} h={420} tod="dawn" f={f} />
      <Fan x={540} y={180} f={f} s={0.9} />
      <Plant x={980} y={1240} s={1} f={f} />
      <Person who="mayo" f={f} x={770} y={1700} scale={1.05} expr={isSpeaking('mayo', f) ? 'happy' : 'proud'} look={-0.2}
        armL={[armAng, 0]} handL="hold" armR={[-40, 120]} />
    </Stage>
  );
};

/* ================================================================ ESCENA 7 — remate */
export const Scene7: React.FC<{f: number; frozen: boolean}> = ({f, frozen}) => {
  const sc = scene(7);
  const lm = lineStartF('e7_mayo');
  const ly = lineStartF('e7_yoli');
  const fr = sec(sc.freeze);
  const rock = Math.sin(f * 0.13) * 2.5;
  const migIn = ease(f, ly + 6, ly + 16, 700, 0, Easing.out(Easing.back(1.6)));
  const point = f >= lm + 40 && f < ly;
  const cam = {s: 1, x: 540, y: 960};
  return (
    <Stage cam={cam}
      html={<Bottle x={590} y={1330} h={400} />}
      front={<Table x={590} y={1334} w={300} />}>
      <Room f={f} />
      <Window x={330} y={330} w={420} h={400} tod="morning" f={f} />
      <Fan x={540} y={180} f={f} s={0.9} />
      <Frame x={900} y={560} w={140} h={120} kind={0} />
      <Plant x={980} y={1250} s={0.9} f={f} kind={1} />
      <defs><clipPath id="detrasMesa"><rect x={0} y={0} width={1080} height={1336} /></clipPath></defs>
      {f >= ly + 4 && (
        <g clipPath="url(#detrasMesa)">
          <g transform={`translate(0 ${migIn})`}>
            <Person who="miguel" f={f} x={590} y={1520} scale={0.86} expr="deadpan" look={frozen ? 0 : -0.7} />
          </g>
        </g>
      )}
      <Person who="mayo" f={f} x={785} y={1620} scale={0.9} expr={f >= ly ? (frozen ? 'annoyed' : 'shock') : 'serio'} look={f >= fr - 6 ? 0 : -0.9}
        armL={point ? [100, 20] : [40, -120]} handL={point ? 'one' : 'fist'} armR={[-40, 120]} />
      <RockerBack x={290} y={1680} rock={rock} s={0.92} />
      <g transform={`rotate(${rock} 290 1680)`}>
        <Person who="yoli" f={f} x={290} y={1680} scale={0.92} sitting rulos expr={isSpeaking('yoli', f) ? 'smug' : 'sleepy'} look={0.6}
          armL={[30, 120]} handL="hold" holdL={<g transform="translate(-10 -20)"><HandFan f={f} speed={0.5} /></g>}
          armR={[30, 60]} handR="fist" />
      </g>
      <RockerFront x={290} y={1680} rock={rock} s={0.92} />
    </Stage>
  );
};
