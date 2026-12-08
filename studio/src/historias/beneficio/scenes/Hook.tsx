import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {C, Cam, EIO, ESOFT, EOUT, keys, sway, tw} from '../lib';
import {Cobbles, Door, Facade, Farol, LetterShape, NightSky, PapelPicado, Pot, RadialDefs, WL} from '../Props';

// gancho: una carta arrastrada por el viento en una calle de noche, la cámara la sigue
// hasta una puerta; una mano la recoge.
export const GROUND = 1240;
export const DOOR_X = 1945; // esquina izq. del vano
export const DOOR_W = 190;
export const DOOR_H = 360;

const letterPos = (t: number) => {
  const p = tw(t, 0, 3.25, 0, 1, ESOFT);
  const x = 330 + 1700 * p + Math.sin(t * 2.2) * 26;
  const air = 700 + Math.sin(t * 2.6 + 0.6) * 95 - Math.sin(p * Math.PI) * 120;
  const land = tw(t, 2.55, 3.25, 0, 1, EIO);
  const y = air + (GROUND - 18 - air) * land;
  return [x, y];
};

/** fachada de la casa de ella (se reutiliza al final) */
export const HerHouse: React.FC<{t: number; id: string; open?: number; inner?: number; windowLit?: number}> = ({
  t,
  id,
  open = 0,
  inner = 0,
  windowLit = 0,
}) => {
  const doorInside = (
    <g>
      <rect x={DOOR_X} y={GROUND - DOOR_H} width={DOOR_W} height={DOOR_H} fill="#FFB65C" opacity={inner} />
      <rect x={DOOR_X} y={GROUND - DOOR_H} width={DOOR_W} height={DOOR_H} fill="#FFE2B0" opacity={inner * 0.5} />
    </g>
  );
  return (
    <g>
      <Facade x={1700} ground={GROUND} w={720} h={900} color="#7B4538" trim="#4E2A22" t={t} seed={`${id}h`} windows={0} />
      {/* ventana de ella */}
      <g>
        <rect x={2205} y={GROUND - 330} width={130} height={170} fill="#3E2019" />
        <rect x={2215} y={GROUND - 320} width={110} height={150} fill={windowLit > 0 ? '#FFB55A' : '#1A2747'} />
        <rect x={2215} y={GROUND - 320} width={110} height={150} fill="#1A2747" opacity={1 - windowLit} />
        <path
          d={`M 2215 ${GROUND - 320} L ${2255 + sway(t, 3) * 3} ${GROUND - 320} Q 2238 ${GROUND - 240} ${2250 + sway(t, 4) * 4} ${GROUND - 170} L 2215 ${GROUND - 170} Z`}
          fill="#C86A3E"
          opacity={0.35 + windowLit * 0.4}
        />
        {[0.25, 0.5, 0.75].map((k) => (
          <line key={k} x1={2215 + 110 * k} y1={GROUND - 320} x2={2215 + 110 * k} y2={GROUND - 170} stroke="#1B1412" strokeWidth={4} />
        ))}
        <Pot x={2270} y={GROUND - 152} s={0.55} t={t} seed={`${id}wp`} flower />
      </g>
      {/* bugambilia sobre la puerta */}
      <g>
        {Array.from({length: 150}).map((_, i) => {
          const a = random(`${id}bg${i}`);
          const b = random(`${id}bh${i}`);
          const bx = 1780 + a * 520 + sway(t * 1.2, i) * 4 * b;
          const by = GROUND - DOOR_H - 110 + Math.sin(a * Math.PI) * -50 + b * 80 + (a < 0.18 || a > 0.82 ? b * 170 : 0);
          const col = ['#8E2A55', '#B2366A', '#D9528A', '#6E2045'][i % 4];
          return <path key={i} d={`M ${bx} ${by - 8 - b * 5} q ${7 + b * 3} ${6} 0 ${16 + b * 8} q ${-7 - b * 3} ${-6} 0 ${-16 - b * 8} Z`} fill={col} transform={`rotate(${a * 360} ${bx} ${by})`} opacity={0.95} />;
        })}
        {Array.from({length: 26}).map((_, i) => {
          const a = random(`${id}bl${i}`);
          return <ellipse key={i} cx={1790 + a * 500} cy={GROUND - DOOR_H - 90 + random(`${id}bm${i}`) * 90} rx={12} ry={6} fill={C.greenD} />;
        })}
      </g>
      <Door x={DOOR_X} y={GROUND - DOOR_H} w={DOOR_W} h={DOOR_H} open={open} t={t} id={`${id}door`} inside={doorInside} />
      {/* luz bajo la puerta */}
      <rect x={DOOR_X + 6} y={GROUND - 5} width={DOOR_W - 12} height={5} fill="#FFC56B" opacity={inner} />
      <Farol x={DOOR_X - 70} y={GROUND - DOOR_H - 20} t={t} id={`${id}far`} />
      <Pot x={DOOR_X + DOOR_W + 70} y={GROUND - 4} s={0.95} t={t} seed={`${id}p1`} />
      <Pot x={DOOR_X - 110} y={GROUND - 4} s={0.8} t={t} seed={`${id}p2`} flower color="#A8502E" />
    </g>
  );
};

export const StreetBack: React.FC<{t: number; cam: Cam; id: string; wind?: number}> = ({t, cam, id, wind = 1}) => (
  <>
    <WL cam={cam} d={0.08}>
      <NightSky t={t} id={`${id}sky`} moon={[760, 380]} />
    </WL>
    <WL cam={cam} d={0.3} blur={1.5}>
      {/* azoteas y torre lejana */}
      <path
        d={`M -800 ${GROUND - 520} L -500 ${GROUND - 520} L -500 ${GROUND - 600} L -200 ${GROUND - 600} L -200 ${GROUND - 540} L 300 ${GROUND - 540}
           L 300 ${GROUND - 640} L 520 ${GROUND - 640} L 520 ${GROUND - 560} L 900 ${GROUND - 560} L 900 ${GROUND - 620} L 1300 ${GROUND - 620}
           L 1300 ${GROUND - 540} L 2600 ${GROUND - 540} L 2600 ${GROUND} L -800 ${GROUND} Z`}
        fill="#1C2B4C"
      />
      <g transform={`translate(620 ${GROUND - 640})`}>
        <rect x={-50} y={-260} width={100} height={260} fill="#1A2746" />
        <path d="M -60 -260 Q 0 -360 60 -260 Z" fill="#1A2746" />
        <rect x={-6} y={-400} width={12} height={60} fill="#1A2746" />
        <rect x={-22} y={-385} width={44} height={10} fill="#1A2746" />
        <rect x={-22} y={-200} width={44} height={70} rx={22} fill="#F2B45C" opacity={0.55 + 0.1 * Math.sin(t * 2)} />
      </g>
      {Array.from({length: 16}).map((_, i) => (
        <rect key={i} x={-700 + i * 210} y={GROUND - 500 + (i % 3) * 30} width={18} height={24} fill="#F7B65E" opacity={random(`${id}w${i}`) > 0.5 ? 0.7 : 0.15} />
      ))}
    </WL>
    <WL cam={cam} d={0.55} blur={0.8}>
      <PapelPicado x0={-500} x1={1400} y={420} sag={120} t={t} seed={`${id}pp1`} wind={wind} />
      <PapelPicado x0={1200} x1={3100} y={380} sag={140} t={t + 1} seed={`${id}pp2x`} wind={wind} />
    </WL>
  </>
);

export const Hook: React.FC<{t: number}> = ({t}) => {
  const [lx, ly] = letterPos(t);
  const picked = tw(t, 3.55, 3.95, 0, 1, EOUT);
  // mano
  const handIn = tw(t, 3.15, 3.6, 0, 1, EOUT);
  const lift = tw(t, 3.75, 4.4, 0, 1, EIO);
  const hx = 2330 - (2330 - lx - 10) * handIn;
  const hy = 1720 - (1720 - (GROUND - 30)) * handIn - lift * 230;
  const letX = picked > 0.5 ? hx - 12 : lx;
  const letY = picked > 0.5 ? hy - 26 : ly;
  // cámara: sigue la carta, luego empuja hacia la mano
  const follow = keys(t, [
    [0, 0],
    [3.3, 1],
  ]);
  const camX = (lx - 540) * 0.92 + 40 * (1 - follow);
  const push = tw(t, 3.4, 4.42, 0, 1, EIO);
  const cam: Cam = {
    x: camX + (letX - 540 - camX) * push * 0.9,
    y: (ly - 860) * 0.25 * (1 - push) + (letY - 960) * push * 0.85,
    z: keys(t, [
      [0, 1.22],
      [2.2, 1.02],
      [3.4, 1.06],
      [4.0, 1.5],
      [4.42, 3.4],
    ]),
    r: sway(t * 0.6, 1) * 0.6,
  };
  const spin = t * 230 + Math.sin(t * 3) * 40;
  const flip = Math.cos(t * 5.4);
  const landed = tw(t, 3.0, 3.3, 0, 1);
  const wind = 1.6;

  return (
    <AbsoluteFill style={{background: C.night0}}>
      <StreetBack t={t} cam={cam} id="hk" wind={wind} />
      <WL cam={cam} d={1}>
        <defs>
          <RadialDefs id="hk-moonwash" color="#7FA3E0" />
          <linearGradient id="hk-refl" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#FFC56B" stopOpacity={0.55} />
            <stop offset="1" stopColor="#FFC56B" stopOpacity={0} />
          </linearGradient>
        </defs>
        {/* fachadas a lo largo de la calle */}
        <Facade x={-520} ground={GROUND} w={560} h={820} color="#2F4A6E" trim="#1E3050" t={t} seed="f1" windows={2} lit={[0.9, 0]} balcony />
        <Facade x={40} ground={GROUND} w={520} h={760} color="#6E5A3A" trim="#4A3C26" t={t} seed="f2" windows={2} lit={[0, 0.7]} />
        <Facade x={560} ground={GROUND} w={600} h={860} color="#305245" trim="#1F3A30" t={t} seed="f3" windows={2} lit={[0.6, 0.85]} balcony />
        <Facade x={1160} ground={GROUND} w={540} h={780} color="#5E3A52" trim="#3E2438" t={t} seed="f4" windows={2} lit={[0, 0.5]} />
        <HerHouse t={t} id="hkh" />
        <Farol x={560} y={GROUND - 560} t={t} id="hkf1" />
        <Farol x={1160} y={GROUND - 540} t={t} id="hkf2" />
        {/* banqueta y calle mojada */}
        <rect x={-800} y={GROUND} width={3600} height={40} fill="#3A3F55" />
        <Cobbles x0={-800} w={3600} y0={GROUND + 40} h={720} seed="hkc" />
        {[560, 1160, 1875].map((rx, i) => (
          <rect key={i} x={rx - 40 + Math.sin(t * 2 + i) * 4} y={GROUND + 44} width={80} height={420} fill="url(#hk-refl)" opacity={0.7} style={{filter: 'blur(8px)'}} />
        ))}
        {/* charco con reflejo de la luna */}
        <ellipse cx={1300} cy={GROUND + 230} rx={260} ry={40} fill="#3D5A8C" opacity={0.35} />
        <ellipse cx={1300 + Math.sin(t * 1.5) * 6} cy={GROUND + 228} rx={60} ry={8} fill="#DDE7FF" opacity={0.35} />
        {/* hojas que arrastra el viento */}
        {Array.from({length: 16}).map((_, i) => {
          const sp = 380 + random(`lf${i}`) * 300;
          const x = -400 + ((random(`lfx${i}`) * 3000 + t * sp) % 3000);
          const y = GROUND - 40 - random(`lfy${i}`) * 520 + Math.sin(t * 3 + i) * 40;
          return (
            <ellipse
              key={i}
              cx={x}
              cy={y}
              rx={9}
              ry={4}
              fill={i % 2 ? '#B9783C' : '#7E8F3E'}
              transform={`rotate(${t * 400 + i * 50} ${x} ${y})`}
              opacity={0.85}
            />
          );
        })}
        {/* rachas de viento */}
        {Array.from({length: 10}).map((_, i) => {
          const x = -300 + ((random(`ws${i}`) * 2800 + t * 1400) % 2800);
          const y = 520 + random(`wy${i}`) * 700;
          return <line key={i} x1={x} y1={y} x2={x + 160} y2={y - 6} stroke="#CFE0FF" strokeWidth={2} opacity={0.12} strokeLinecap="round" />;
        })}
        {/* sombra de la carta en el suelo */}
        <ellipse cx={lx} cy={GROUND + 4} rx={60 * (0.4 + 0.6 * tw(ly, 700, GROUND, 0, 1))} ry={8} fill="#000" opacity={0.25 * (1 - picked)} />
        {/* la carta */}
        <g
          transform={`translate(${letX} ${letY}) rotate(${picked > 0.5 ? -8 + lift * 4 : landed > 0.99 ? 4 : spin}) scale(${1} ${
            picked > 0.5 ? 1 : landed > 0.99 ? 0.42 : 0.25 + 0.75 * Math.abs(flip)
          })`}
          style={{filter: 'drop-shadow(0 6px 6px rgba(0,0,0,0.35))'}}
        >
          <LetterShape seed="hookletter" w={130} h={92} />
        </g>
        {/* mano que la recoge (manga verde de él) */}
        {handIn > 0 && (
          <g transform={`translate(${hx} ${hy}) rotate(${-38 + lift * 12})`}>
            <path d="M 18 30 L 120 330 L 230 300 L 98 -2 Z" fill="#2E5E50" />
            <path d="M 98 -2 L 230 300 L 190 312 L 70 10 Z" fill="#1F4238" opacity={0.7} />
            <rect x={6} y={-12} width={104} height={36} rx={12} fill="#24483E" transform="rotate(-22 58 6)" />
            <path d="M -40 -20 C -60 -10, -66 20, -40 34 L 30 40 C 50 30, 50 -10, 30 -20 Z" fill="#B97A57" />
            <path d="M -40 -20 C -50 -40, -30 -48, -20 -30" fill="#B97A57" stroke="#94593D" strokeWidth={2} />
            <path d="M -42 6 L -70 2" stroke="#B97A57" strokeWidth={16} strokeLinecap="round" />
            <path d="M -40 20 L -66 22" stroke="#B97A57" strokeWidth={15} strokeLinecap="round" />
            <path d="M -30 32 L -52 40" stroke="#B97A57" strokeWidth={13} strokeLinecap="round" />
            <path d="M -20 -10 L 20 -12" stroke="#94593D" strokeWidth={2} opacity={0.5} />
          </g>
        )}
      </WL>
      {/* primer plano desenfocado: macetas y poste que pasan */}
      <WL cam={cam} d={1.45} blur={14}>
        <g opacity={0.95}>
          <rect x={980} y={300} width={46} height={1700} fill="#0C0F1A" />
          <Pot x={-120} y={1900} s={2.6} t={t} seed="fgp1" />
          <Pot x={2500} y={1960} s={2.8} t={t} seed="fgp2" flower />
          <rect x={1760} y={300} width={40} height={1700} fill="#0C0F1A" />
        </g>
      </WL>
      {/* bruma fría arriba, calidez abajo */}
      <AbsoluteFill
        style={{
          background: 'linear-gradient(180deg, rgba(20,35,80,0.35) 0%, rgba(20,35,80,0) 40%, rgba(0,0,0,0) 70%, rgba(10,8,20,0.45) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
