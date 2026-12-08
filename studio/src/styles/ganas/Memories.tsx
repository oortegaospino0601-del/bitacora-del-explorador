import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, CALL, Cam, Glow, Layer, Svg, clamp, easeIn, easeInOut, easeOut, ev, kf, mix, nz, rnd, smooth} from './lib';
import {Caminante, ChicoAcostado, ChicoSentado, armEnd} from './Chars';
import {City, Dust, RainLines, Sky, WetReflection} from './Env';
import {CallScreen, PH, PW, PhoneFront} from './Phone';
import {BokehBg} from './PhoneShots';

const focus = (fx: number, fy: number, z: number, r = 0): Cam => ({x: (fx - 540) * z, y: (fy - 960) * z, z, r});

/** calle mojada del recuerdo: fachadas con neón tenue, farol con cono de lluvia */
const Calle: React.FC<{t: number; scroll: number}> = ({t, scroll}) => {
  const shops = Array.from({length: 7});
  return (
    <Svg>
      {shops.map((_, i) => {
        const w = 420;
        const x = ((i * w - scroll) % (w * 7) + w * 7) % (w * 7) - w;
        const col = ['#ff8fb3', '#b48cff', '#ffc98f', '#8fc3ff'][i % 4];
        const fl = 0.75 + 0.25 * Math.sin(t * 2 + i * 1.7);
        return (
          <g key={i}>
            <rect x={x} y={760} width={w - 10} height={760} fill={i % 2 ? '#1c1540' : '#22184a'} />
            <rect x={x + 30} y={1080} width={w - 70} height={330} rx={8} fill={col} opacity={0.16 * fl} />
            <rect x={x + 30} y={1080} width={w - 70} height={330} rx={8} fill="none" stroke="#120d2a" strokeWidth={10} />
            <path d={`M${x + 10},1040 L${x + w - 20},1040 L${x + w - 40},1100 L${x + 30},1100 Z`} fill={i % 2 ? '#5a2c63' : '#3a2b6e'} />
            {[0, 1, 2, 3, 4].map((k) => (
              <rect key={k} x={x + 30 + k * ((w - 60) / 5)} y={1040} width={(w - 60) / 10} height={60} fill="#000" opacity={0.15} />
            ))}
            <Glow id={`sh${i}`} cx={x + w / 2} cy={900} r={170} color={col} o={0.45 * fl} />
            <rect x={x + w / 2 - 80} y={860} width={160} height={70} rx={35} fill="none" stroke={col} strokeWidth={6} opacity={0.85 * fl} />
            {[0, 1].map((k) => (
              <rect key={k} x={x + 50 + k * 200} y={800} width={110} height={20} rx={4} fill="#ffd6a0" opacity={0.18} />
            ))}
          </g>
        );
      })}
    </Svg>
  );
};

/** S4: antes todo era fácil (caminar bajo la lluvia, compartir la chaqueta) y la llamada que siempre se contestaba */
export const Antes: React.FC<{t: number; start: number; dur: number; callAt: number; crackAt: number}> = ({t, start, dur, callAt, crackAt}) => {
  const lt = t - start;
  const walkPart = t < callAt + 0.2;
  // transición de entrada: la foto del chat se expande a pantalla completa
  const ex = ev(lt, 0, 0.75, 0, 1, easeInOut);
  const clip = `inset(${(1 - ex) * 610}px ${(1 - ex) * 137}px ${(1 - ex) * 610}px ${(1 - ex) * 137}px round ${20 + (1 - ex) * 40}px)`;
  const scroll = lt * 230;
  const cam = focus(520 + nz(lt * 0.5, 1) * 10, kf(lt, [[0, 1060], [callAt - start, 1010]], smooth), kf(lt, [[0, 1.22], [callAt - start, 1.08]], smooth), kf(lt, [[0, -2], [callAt - start, 1.5]]));
  // látigo de cámara hacia la llamada
  const whip = ev(t, callAt - 0.05, callAt + 0.3, 0, 1, easeInOut);
  const crack = ev(t, crackAt, crackAt + 0.35, 0, 1, easeOut);
  const fall = ev(t, crackAt + 0.3, crackAt + 0.6, 0, 1, easeIn);
  const callCam = focus(540, 980, kf(t, [[callAt, 1.15], [crackAt, 1.0], [crackAt + 0.6, 1.25]], smooth), kf(t, [[callAt, 3], [crackAt, -1]]));
  const accept = ev(t, callAt + 0.55, callAt + 0.8, 0, 1, easeOut);
  // pareja: él atrás (izquierda) sostiene un lado de la chaqueta, ella adelante el otro
  const HX = 390;
  const EX = 590;
  const SC = 0.98;
  const hisUp: [number, number] = [206 + Math.sin(t * 5.2) * 2, -24];
  const herUp: [number, number] = [160, 18];
  const hHand = armEnd(hisUp[0], hisUp[1], 1, false);
  const eHand = armEnd(herUp[0], herUp[1], 0.94, true);
  const bob1 = Math.abs(Math.cos(t * 2.6)) * 8;
  const bob2 = Math.abs(Math.cos(t * 2.6 + 0.6)) * 8;
  const x1 = HX + hHand.x * SC;
  const y1 = (hHand.y - bob1) * SC;
  const x2 = EX + eHand.x * SC;
  const y2 = (eHand.y - bob2) * SC;
  const fl = Math.sin(t * 6.1);
  const pareja = (
    <g>
      <g transform={`translate(${HX},0) scale(${SC})`}>
        <Caminante t={t} phase={0} upFront={hisUp} smile={1} lookUp={0.3} />
      </g>
      {/* chaqueta morada tendida sobre las dos cabezas, con las mangas colgando; ondea con el viento */}
      <path
        d={`M${x1 - 70},${y1 + 40} C${x1 - 10},${y1 - 90 + fl * 10} ${x2 + 10},${y2 - 100 - fl * 10} ${x2 + 80},${y2 + 30}
           L${x2 + 96},${y2 + 150 + fl * 8} C${x2 + 70},${y2 + 170} ${x2 + 52},${y2 + 160} ${x2 + 44},${y2 + 120}
           C${x2 - 20},${y2 + 50} ${x1 + 30},${y1 + 60} ${x1 - 40},${y1 + 130 - fl * 6}
           C${x1 - 50},${y1 + 175} ${x1 - 76},${y1 + 180} ${x1 - 96},${y1 + 160 - fl * 8} Z`}
        fill={C.jacket}
      />
      <path d={`M${x2 + 44},${y2 + 120} C${x2 - 20},${y2 + 50} ${x1 + 30},${y1 + 60} ${x1 - 40},${y1 + 130 - fl * 6} L${x1 - 36},${y1 + 110} C${x1 + 30},${y1 + 40} ${x2 - 20},${y2 + 30} ${x2 + 40},${y2 + 96} Z`} fill={C.jacketShade} />
      <path d={`M${x1 - 30},${y1 - 10} C${x1 + 30},${y1 - 80} ${x2 - 30},${y2 - 86} ${x2 + 30},${y2 - 20}`} stroke="#a58ad8" strokeWidth={6} fill="none" opacity={0.55} />
      <path d={`M${(x1 + x2) / 2 - 4},${Math.min(y1, y2) - 60} L${(x1 + x2) / 2 + 4},${Math.min(y1, y2) + 40}`} stroke="#2a1d48" strokeWidth={4} opacity={0.6} />
      {/* gotas que rebotan en la chaqueta */}
      {[0, 1, 2, 3, 4].map((i) => {
        const ph = (t * 1.7 + i * 0.23) % 1;
        const xx = x1 + (x2 - x1) * (0.15 + i * 0.17);
        const yy = Math.min(y1, y2) - 60 - ph * 40;
        return <circle key={i} cx={xx + ph * 20 * (i % 2 ? 1 : -1)} cy={yy} r={3} fill="#ffd0dd" opacity={(1 - ph) * 0.7} />;
      })}
      <g transform={`translate(${EX},0) scale(${SC})`}>
        <Caminante t={t} her phase={0.6} upBack={herUp} smile={1} lookUp={0.2} />
      </g>
    </g>
  );
  return (
    <AbsoluteFill style={{clipPath: ex < 1 ? clip : undefined, filter: ex < 1 ? `blur(${(1 - ex) * 10}px)` : undefined}}>
      {/* calle */}
      {(walkPart || whip < 1) && (
        <AbsoluteFill style={{transform: `translateX(${-whip * 1100}px)`, filter: whip > 0 && whip < 1 ? `blur(${Math.sin(whip * Math.PI) * 18}px)` : undefined}}>
          <Layer cam={cam} depth={0.2}>
            <Svg>
              <defs>
                <linearGradient id="msky" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#120d34" />
                  <stop offset="0.6" stopColor="#4a2565" />
                  <stop offset="1" stopColor="#8a3d6e" />
                </linearGradient>
              </defs>
              <rect x={-300} y={-300} width={1700} height={1500} fill="url(#msky)" />
            </Svg>
          </Layer>
          <Layer cam={cam} depth={0.4}>
            <Svg>
              <g transform={`translate(${-(scroll * 0.25) % 700},0)`}>
                <City t={t} layer={0} x={-200} y={900} w={2200} />
              </g>
            </Svg>
          </Layer>
          <Layer cam={cam} depth={0.75}>
            <Calle t={t} scroll={scroll * 0.75} />
          </Layer>
          <Layer cam={cam} depth={1}>
            <Svg>
              {/* acera mojada con reflejos */}
              <rect x={-300} y={1500} width={1700} height={700} fill="#140e30" />
              <WetReflection t={t} x={-100} y={1510} w={1300} h={360} colors={['#ff8fb3', '#b48cff', '#ffc98f', '#8fc3ff', '#ff8fb3']} seed={Math.floor(scroll / 420)} />
              {/* reflejo de la pareja */}
              <g transform="translate(0,1530) scale(1,-0.55)" opacity={0.22} style={{filter: 'blur(5px)'}}>
                {pareja}
              </g>
              <g transform="translate(0,1530)">{pareja}</g>
              {/* salpicaduras en los pasos */}
              {[0, 1, 2, 3].map((i) => {
                const ph = ((t * 2.6 / Math.PI + i * 0.5) % 1);
                return <ellipse key={i} cx={420 + i * 70} cy={1515} rx={10 + ph * 50} ry={3 + ph * 10} fill="none" stroke="#ffd0dd" strokeWidth={2} opacity={(1 - ph) * 0.5} />;
              })}
              {/* farol con cono de lluvia */}
              <g transform={`translate(${860 - (scroll % 1400)},0)`}>
                <rect x={0} y={700} width={16} height={820} fill="#0d0a22" />
                <rect x={-50} y={690} width={100} height={20} rx={10} fill="#0d0a22" />
                <Glow id="farol" cx={-30} cy={720} r={300} color="#ffd6a0" o={0.5} />
                <path d="M-40,712 L-260,1500 L180,1500 Z" fill="#ffd6a0" opacity={0.07} />
              </g>
            </Svg>
          </Layer>
          <Layer cam={cam} depth={1.5}>
            <Svg style={{filter: 'blur(4px)'}}>
              <RainLines t={t} n={60} seed={9} o={0.4} len={120} speed={2600} color="#ffd0dd" width={3} />
            </Svg>
          </Layer>
          {/* resplandor nostálgico */}
          <AbsoluteFill style={{background: 'radial-gradient(ellipse at 70% 30%, rgba(255,160,190,0.22), rgba(0,0,0,0) 60%)', mixBlendMode: 'screen'}} />
        </AbsoluteFill>
      )}
      {/* llamada contestada al instante (rosado) */}
      {whip > 0 && (
        <AbsoluteFill style={{transform: `translateX(${(1 - whip) * 1100}px)`, filter: whip < 1 ? `blur(${Math.sin(whip * Math.PI) * 18}px)` : undefined}}>
          <BokehBg t={t} cam={callCam} tint="#ff8fb3" seed={6} />
          <Layer cam={callCam} depth={1}>
            <Svg>
              <Glow id="callpink" cx={540} cy={980} r={700} color={CALL.antes} o={0.35} />
              <g transform={`translate(${540 - PW * 0.55},${980 - PH * 0.55}) scale(1.1) rotate(${-4 + nz(t, 2) * 1.5},${PW / 2},${PH / 2})`}>
                <g transform={`translate(${-fall * 40},${fall * 180}) rotate(${-fall * 8})`}>
                  <PhoneFront id="ph-antes">
                    <CallScreen t={t} color={CALL.antes} id="ca" accept={accept} />
                    {/* llamada conectada: ondas de voz */}
                    <g opacity={accept}>
                      <rect width={PW} height={PH} fill="#2a1240" opacity={0.6} />
                      {Array.from({length: 13}).map((_, i) => {
                        const h = 30 + Math.abs(Math.sin(t * 7 + i * 0.8)) * 120 * (1 - Math.abs(i - 6) / 8);
                        return <rect key={i} x={PW / 2 - 6 * 24 + i * 24} y={720 - h / 2} width={12} height={h} rx={6} fill={CALL.antes} />;
                      })}
                    </g>
                    {/* grietas cuando "dejó de serlo" */}
                    {crack > 0 && (
                      <g stroke="#fff" strokeWidth={3} fill="none" opacity={0.9}>
                        {Array.from({length: 9}).map((_, i) => {
                          const a = (i / 9) * Math.PI * 2 + rnd(i) * 0.5;
                          const L = crack * (300 + rnd(i + 3) * 400);
                          const mx = 300 + Math.cos(a) * L * 0.5 + (rnd(i + 7) - 0.5) * 60;
                          const my = 420 + Math.sin(a) * L * 0.5 + (rnd(i + 8) - 0.5) * 60;
                          return <path key={i} d={`M300,420 L${mx},${my} L${300 + Math.cos(a) * L},${420 + Math.sin(a) * L}`} />;
                        })}
                        <circle cx={300} cy={420} r={22 * crack} fill="#fff" opacity={0.6} />
                      </g>
                    )}
                  </PhoneFront>
                </g>
                {/* pulgar de ella (piel más clara) que desliza para contestar */}
                <g transform={`translate(${PW - 120 + (1 - accept) * 60},${PH - 140 + (1 - accept) * 140}) rotate(-20)`}>
                  <path d="M-36,40 C-46,-30 -36,-170 -4,-200 C28,-214 44,-180 38,-130 C32,-50 46,0 36,50 Z" fill={C.herSkin} />
                  <path d="M-12,-182 C-2,-202 22,-202 26,-178 C18,-162 -4,-160 -12,-182 Z" fill="#e8b8b0" />
                </g>
              </g>
            </Svg>
          </Layer>
          {/* destello rojo al romperse */}
          <AbsoluteFill style={{background: C.neonRed, opacity: ev(t, crackAt + 0.15, crackAt + 0.5, 0, 0.55) * (1 - ev(t, crackAt + 0.5, crackAt + 0.7, 0, 1))}} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/** S5: la ruptura: palabras que duelen, la puerta, el silencio (neón rojo apagado) */
export const Ruptura: React.FC<{t: number; start: number; dur: number; k: {palabras: number; puerta: number; silencio: number}}> = ({t, start, dur, k}) => {
  const lt = t - start;
  const flick = 0.7 + 0.3 * (rnd(Math.floor(t * 14)) > 0.15 ? 1 : 0.3);
  const inK = ev(lt, 0, 0.35, 0, 1, easeOut);
  const shake = (t0: number) => {
    const d = t - t0;
    if (d < 0 || d > 0.45) return 0;
    return Math.sin(d * 70) * 16 * (1 - d / 0.45);
  };
  // 1) discusión
  const argue = t < k.puerta;
  const door = t >= k.puerta - 0.05 && t < k.silencio + 0.1;
  const silence = t >= k.silencio - 0.1;
  const camA = focus(540 + nz(lt * 1.6, 2) * 16, 1000 + nz(lt * 1.4, 3) * 14, kf(t, [[start, 1.0], [k.puerta, 1.18]], smooth), kf(t, [[start, -5], [k.puerta, 3]]));
  const doorClose = ev(t, k.puerta + 0.05, k.puerta + 0.55, 0, 1, easeIn);
  const sk = shake(k.puerta + 0.55);
  return (
    <AbsoluteFill style={{opacity: inK, background: '#0a0410'}}>
      {argue && (
        <AbsoluteFill>
          <Layer cam={camA} depth={0.5}>
            <Svg>
              <defs>
                <linearGradient id="rbg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#1a0614" />
                  <stop offset="1" stopColor="#2c0a1c" />
                </linearGradient>
              </defs>
              <rect x={-300} y={-300} width={1700} height={2500} fill="url(#rbg)" />
              {/* ventana con neón rojo detrás */}
              <rect x={380} y={420} width={320} height={480} fill="#3a0a1e" />
              <Glow id="rneon" cx={540} cy={640} r={520} color={C.neonRed} o={0.6 * flick} />
              <rect x={380} y={420} width={320} height={480} fill="none" stroke="#14040c" strokeWidth={22} />
              <rect x={532} y={420} width={16} height={480} fill="#14040c" />
              <RainLines t={t} n={30} seed={4} o={0.3} color="#ff9fb0" len={50} speed={1600} />
            </Svg>
          </Layer>
          <Layer cam={camA} depth={1}>
            <Svg>
              <rect x={-300} y={1500} width={1700} height={700} fill="#12040b" />
              {/* siluetas enfrentadas con contorno rojo */}
              <g transform={`translate(${270 + nz(t * 1.3, 4) * 8},1520) scale(0.95) rotate(${nz(t * 1.1, 5) * 2.5 + Math.sin(t * 5) * 1.5},0,-500)`}>
                <g style={{filter: 'drop-shadow(-6px 0 0 rgba(226,72,95,0.75))'}}>
                  <Caminante t={t} walk={0} silhouette="#0b0308" gesture={0.5 + 0.5 * Math.sin(t * 5)} />
                </g>
              </g>
              <g transform={`translate(${830 + nz(t * 1.2, 6) * 8},1520) scale(-0.92,0.92) rotate(${nz(t * 1.0, 7) * 2.5 + Math.sin(t * 5 + 2) * 1.5},0,-500)`}>
                <g style={{filter: 'drop-shadow(-6px 0 0 rgba(226,72,95,0.75))'}}>
                  <Caminante t={t} her walk={0} silhouette="#0b0308" gesture={0.5 + 0.5 * Math.sin(t * 5 + 2)} />
                </g>
              </g>
              {/* palabras que duelen: esquirlas rojas que cruzan */}
              {Array.from({length: 12}).map((_, i) => {
                const life = 0.9;
                const p = ((t - k.palabras + i * 0.17) % life) / life;
                if (t < k.palabras - 0.1) return null;
                const fromL = i % 2 === 0;
                const x = fromL ? 380 + p * 320 : 720 - p * 320;
                const y = 830 + (rnd(i) - 0.5) * 160 + Math.sin(p * 6 + i) * 20;
                const s = 0.6 + rnd(i + 2) * 0.9;
                return (
                  <g key={i} transform={`translate(${x},${y}) rotate(${p * 200 * (fromL ? 1 : -1) + i * 30}) scale(${s})`} opacity={Math.sin(p * Math.PI) * 0.95}>
                    <path d="M0,-34 L10,-6 L36,0 L10,8 L4,30 L-6,8 L-30,4 L-8,-6 Z" fill={C.neonRed} />
                    <path d="M0,-34 L10,-6 L36,0" stroke="#ffb3c0" strokeWidth={2} fill="none" />
                  </g>
                );
              })}
            </Svg>
          </Layer>
        </AbsoluteFill>
      )}
      {door && (
        <AbsoluteFill style={{transform: `translate(${sk}px, ${sk * 0.5}px)`, opacity: ev(t, k.puerta - 0.05, k.puerta + 0.1, 0, 1)}}>
          <Svg>
            <rect width={1080} height={1920} fill="#0d0308" />
            {/* luz roja que se escapa por la rendija */}
            <rect x={300} y={360} width={480} height={1220} fill="#2a0712" />
            <rect x={300} y={360} width={480 * (1 - doorClose) + 6} height={1220} fill={C.neonRed} opacity={0.75 * flick} />
            <Glow id="slit" cx={300 + 480 * (1 - doorClose)} cy={970} r={500} rx={300 * (1 - doorClose) + 60} ry={700} color={C.neonRed} o={0.5} />
            <path d={`M300,1580 L${300 + 480 * (1 - doorClose)},1580 L${200 + 900 * (1 - doorClose)},1920 L60,1920 Z`} fill={C.neonRed} opacity={0.25 * (1 - doorClose)} />
            <rect x={270} y={330} width={540} height={30} fill="#1c0710" />
            <rect x={270} y={330} width={30} height={1260} fill="#1c0710" />
            <rect x={780} y={330} width={30} height={1260} fill="#1c0710" />
          </Svg>
          {/* la puerta gira en 3D */}
          <div style={{position: 'absolute', inset: 0, perspective: 1400, perspectiveOrigin: '300px 970px'}}>
            <div
              style={{
                position: 'absolute',
                left: 300,
                top: 360,
                width: 480,
                height: 1220,
                transformOrigin: '0 50%',
                transform: `rotateY(${-78 * (1 - doorClose)}deg)`,
                background: 'linear-gradient(90deg, #22091a, #160510)',
                boxShadow: 'inset 0 0 0 10px #2c0c1e',
              }}
            >
              <div style={{position: 'absolute', left: 40, top: 80, width: 400, height: 460, border: '8px solid #2c0c1e', borderRadius: 6}} />
              <div style={{position: 'absolute', left: 40, top: 640, width: 400, height: 480, border: '8px solid #2c0c1e', borderRadius: 6}} />
              <div style={{position: 'absolute', right: 40, top: 600, width: 22, height: 70, borderRadius: 10, background: '#8a6a74'}} />
            </div>
          </div>
        </AbsoluteFill>
      )}
      {silence && (
        <AbsoluteFill style={{opacity: ev(t, k.silencio - 0.1, k.silencio + 0.25, 0, 1)}}>
          <Silencio t={t} t0={k.silencio} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/** pantalla dividida: cada uno en su cuarto, sin escribirse; una llamada roja que nadie contesta */
const Silencio: React.FC<{t: number; t0: number}> = ({t, t0}) => {
  const lt = t - t0;
  const split = ev(lt, 0, 0.6, 0, 1, easeOut);
  const ring = ev(lt, 0.5, 0.8, 0, 1) * (1 - ev(lt, 1.7, 2.2, 0, 1));
  const half = (who: 'el' | 'ella', y0: number) => {
    const el = who === 'el';
    const drift = el ? lt * 16 : -lt * 16;
    const zoom = 1 + lt * 0.03;
    return (
      <g transform={`translate(${drift},${y0}) translate(540,480) scale(${zoom}) translate(-540,-480)`}>
        <rect x={-100} y={0} width={1280} height={960} fill={el ? '#0b0a26' : '#170718'} />
        {/* ventana con lluvia */}
        <rect x={el ? 620 : 140} y={110} width={320} height={420} fill={el ? '#1a1c52' : '#36102a'} />
        <Glow id={`sw${who}`} cx={el ? 780 : 300} cy={320} r={420} color={el ? '#6a6fe0' : C.neonRed} o={0.4} />
        <RainLines t={t} n={22} seed={el ? 21 : 22} w={320} h={420} o={0.35} len={46} speed={900} />
        <rect x={el ? 620 : 140} y={110} width={320} height={420} fill="none" stroke={el ? '#20245a' : '#2c0c22'} strokeWidth={18} />
        <rect x={el ? 772 : 292} y={110} width={14} height={420} fill={el ? '#20245a' : '#2c0c22'} />
        <rect x={-100} y={700} width={1280} height={260} fill={el ? '#120f30' : '#1c0a1a'} />
        {el ? (
          <g transform="translate(360,780) scale(0.62)">
            <ChicoSentado t={t} phoneLight={0.35} lids={0.55} headTilt={18} rim="#e2485f" phoneColor={CALL.ruptura} seed={3} />
            <g transform="translate(0,-215)" opacity={ring}>
              {[0, 1, 2].map((i) => {
                const kk = ((t * 0.9 + i / 3) % 1);
                return <circle key={i} cx={0} cy={0} r={50 + kk * 220} fill="none" stroke={CALL.ruptura} strokeWidth={9 * (1 - kk)} opacity={1 - kk} />;
              })}
            </g>
          </g>
        ) : (
          <g transform={`translate(700,930) scale(-0.78,0.78) rotate(${Math.sin(t * 1.4) * 1.2},0,-500)`}>
            <g style={{filter: 'drop-shadow(6px 0 0 rgba(226,72,95,0.7))'}}>
              <Caminante t={t} her walk={0} silhouette="#0a0308" />
            </g>
          </g>
        )}
      </g>
    );
  };
  return (
    <Svg>
      <rect width={1080} height={1920} fill="#05030a" />
      <g transform={`translate(0,${-(1 - split) * 200})`} opacity={split}>
        {half('el', 0)}
      </g>
      <g transform={`translate(0,${(1 - split) * 200})`} opacity={split}>
        {half('ella', 960)}
      </g>
      {/* grieta que separa */}
      <path d={`M-10,960 L180,948 L320,972 L520,944 L700,975 L880,950 L1090,966`} stroke="#000" strokeWidth={14 * split} fill="none" />
      <path d={`M-10,960 L180,948 L320,972 L520,944 L700,975 L880,950 L1090,966`} stroke={C.neonRed} strokeWidth={2.5} fill="none" opacity={0.6 * split} />
    </Svg>
  );
};

/** S10: acostado, mirando al techo; sobre él late una llamada violeta que no llega */
export const Piense: React.FC<{t: number; start: number; dur: number; llame: number}> = ({t, start, dur, llame}) => {
  const lt = t - start;
  const z = kf(lt, [[0, 1.0], [dur, 1.28]], smooth);
  const cam: Cam = {x: 0, y: kf(lt, [[0, 60], [dur, -80]]), z, r: kf(lt, [[0, -14], [dur, 6]], smooth)};
  const want = ev(t, llame - 0.2, llame + 0.6, 0.45, 1, easeInOut);
  const pulse = 0.85 + 0.15 * Math.sin(t * 5);
  const lids = ev(t, llame + 0.4, llame + 1.2, 0, 0.7, smooth);
  return (
    <AbsoluteFill style={{background: '#06061a'}}>
      <Layer cam={cam} depth={1}>
        <Svg>
          <defs>
            <linearGradient id="sheet" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#262a68" />
              <stop offset="1" stopColor="#141640" />
            </linearGradient>
          </defs>
          <rect x={-400} y={-400} width={1880} height={2720} fill="url(#sheet)" />
          {/* pliegues de la sábana */}
          {Array.from({length: 16}).map((_, i) => (
            <path
              key={i}
              d={`M${-300 + i * 110},-300 C${-200 + i * 110 + Math.sin(i) * 80},500 ${-320 + i * 110},1200 ${-240 + i * 110 + Math.cos(i) * 60},2300`}
              stroke="#0e1034"
              strokeWidth={14}
              fill="none"
              opacity={0.45}
              style={{filter: 'blur(6px)'}}
            />
          ))}
          {/* almohada */}
          <rect x={300} y={330} width={480} height={300} rx={90} fill="#3a3f86" />
          <rect x={320} y={350} width={440} height={260} rx={80} fill="#4a4f9a" opacity={0.6} />
          {/* sombras de gotas que pasan sobre la cama */}
          {Array.from({length: 30}).map((_, i) => {
            const y = ((rnd(i) * 2200 + t * (50 + rnd(i + 2) * 80)) % 2400) - 300;
            const x = -100 + rnd(i + 8) * 1300;
            return <ellipse key={i} cx={x} cy={y} rx={10 + rnd(i) * 10} ry={14 + rnd(i) * 12} fill="#05051a" opacity={0.25} />;
          })}
          <path d="M-400,200 L1480,-200 L1480,900 L-400,1500 Z" fill="#8aa0ff" opacity={0.07} />
          <g transform="translate(540,1020) scale(1.1)">
            <ChicoAcostado t={t} phoneGlow={0.5 + 0.5 * want} glowColor={CALL.piense} lids={lids} />
          </g>
        </Svg>
      </Layer>
      {/* el deseo: una llamada violeta flotando entre él y nosotros */}
      <Layer cam={{...cam, r: 0}} depth={1.4}>
        <Svg>
          <Glow id="wish" cx={540} cy={820} r={420} color={CALL.piense} o={0.45 * want * pulse} />
          {[0, 1, 2, 3].map((i) => {
            const k = ((t * 0.6 + i / 4) % 1);
            return <circle key={i} cx={540} cy={820} r={90 + k * 330} fill="none" stroke={CALL.piense} strokeWidth={8 * (1 - k)} opacity={(1 - k) * 0.8 * want} />;
          })}
          <g transform={`translate(540,820) scale(${0.9 + 0.1 * pulse})`} opacity={want}>
            <circle r={78} fill={CALL.piense} opacity={0.35} />
            <path d="M-30,-14 Q0,-40 30,-14" transform="rotate(-30)" stroke="#fff" strokeWidth={14} fill="none" strokeLinecap="round" />
          </g>
          <Dust t={t} n={40} x={140} y={400} w={800} h={900} color="#d9c8ff" o={0.6} seed={5} />
        </Svg>
      </Layer>
    </AbsoluteFill>
  );
};
