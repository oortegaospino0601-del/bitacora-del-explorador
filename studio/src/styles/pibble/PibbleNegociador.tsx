import React from 'react';
import '@fontsource/barlow-condensed/latin-600.css';
import '@fontsource/barlow-condensed/latin-700.css';
import '@fontsource/barlow-condensed/latin-800.css';
import {
  AbsoluteFill,
  Audio,
  Easing,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';

// "El negociador": comedia de 7,8 s para la campaña de TikTok (máximo 8 s).
// Los clips de IA van en public/pibble/; mientras no existan se ven marcadores.

export const PIBBLE_FPS = 30;
export const PIBBLE_FRAMES = 234; // 7,8 s

const sec = (s: number) => Math.round(s * PIBBLE_FPS);

export type PibbleClip = {
  src: string | null; // ruta dentro de public/, p. ej. 'pibble/escena1.mp4'; null = marcador
  trimBefore: number; // segundos que se saltan al inicio del clip
  rate: number; // velocidad de reproducción
  label: string;
  hint: string;
};

export type PibbleProps = {
  clips: PibbleClip[];
};

// Momentos clave, en segundos
const T = {
  reveal: 1.2, // corte al pibble
  voice: 1.6, // arranca la voz
  pancita: 1.6 + 2.76, // palabra "pancita"
  robber: 5.5, // sale el atracador
  final: 6.5, // le lava la pancita
  resolved: 6.75, // aparece "Caso resuelto."
  end: 7.8,
};

const SCENES = [
  {from: 0, to: T.reveal},
  {from: T.reveal, to: T.robber},
  {from: T.robber, to: T.final},
  {from: T.final, to: T.end},
];

// Palabras de la voz (toma 2), en segundos desde que arranca la voz
const WORDS = [
  {w: 'MANOS', s: 0.0, line: 0},
  {w: 'ARRIBA…', s: 0.56, line: 0},
  {w: 'Y', s: 1.68, line: 1},
  {w: 'LÁVEME', s: 2.08, line: 1},
  {w: 'LA', s: 2.56, line: 1},
  {w: 'PANCITA.', s: 2.76, line: 1},
];

type LowerThirdPhase = {
  from: number;
  to: number;
  tag: string;
  tagColor: string;
  head: string;
  sub: string;
};

const LOWER: LowerThirdPhase[] = [
  {
    from: 0,
    to: T.reveal,
    tag: 'ÚLTIMA HORA',
    tagColor: '#e10600',
    head: 'ATRINCHERADO EN UN BANCO',
    sub: 'Hora 9 de negociación · La policía rodea la zona',
  },
  {
    from: T.reveal,
    to: T.robber,
    tag: 'EN DIRECTO',
    tagColor: '#e10600',
    head: 'AGENTE PIBBLE, NEGOCIADOR',
    sub: 'Invicto en 47 negociaciones',
  },
  {
    from: T.robber,
    to: T.final,
    tag: 'ÚLTIMA HORA',
    tagColor: '#e10600',
    head: 'EL SOSPECHOSO SE ENTREGA',
    sub: 'Sale con las manos arriba… y un balde',
  },
  {
    from: T.final,
    to: T.end,
    tag: 'RESUELTO',
    tagColor: '#14a44d',
    head: 'NEGOCIACIÓN EXITOSA',
    sub: 'Cero heridos · Una pancita limpia',
  },
];

const TICKER =
  'Vecinos reportan fuerte olor a jabón   •   El negociador hizo una sola petición   •   ' +
  'Tráfico cerrado en la avenida principal   •   Expertos: «nunca habíamos visto algo así»   •   ';

const COND = 'Barlow Condensed';
const SANS = 'Montserrat';

export const pibbleDefaultProps: PibbleProps = {
  clips: [
    {
      src: null,
      trimBefore: 0.3,
      rate: 1,
      label: 'LA POLICÍA',
      hint: 'Patrullas, escudos y luces frente al banco',
    },
    {
      src: null,
      trimBefore: 0.2,
      rate: 1,
      label: 'EL NEGOCIADOR',
      hint: 'El pibble con chaleco habla por el megáfono',
    },
    {
      src: null,
      trimBefore: 1.0,
      rate: 1,
      label: 'SALE EL ATRACADOR',
      hint: 'Manos arriba, con balde y esponja',
    },
    {
      src: null,
      trimBefore: 0.5,
      rate: 1,
      label: 'EL FINAL',
      hint: 'Le lava la pancita al pibble y la policía aplaude',
    },
  ],
};

// ---------- cámara: zooms y golpes por escena ----------

const easeOut = Easing.out(Easing.cubic);

const camera = (index: number, f: number, dur: number) => {
  let scale = 1;
  let x = 0;
  if (index === 0) {
    scale = interpolate(f, [0, dur], [1, 1.07]);
  } else if (index === 1) {
    const punchIn = interpolate(f, [0, 7], [1.25, 1], {
      extrapolateRight: 'clamp',
      easing: easeOut,
    });
    const push = interpolate(f, [0, dur], [1, 1.04]);
    const p = sec(T.pancita - T.reveal);
    const pancita = interpolate(f, [p - 1, p + 3], [1, 1.14], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: easeOut,
    });
    scale = punchIn * push * pancita;
    if (f >= p && f < p + 8) {
      x = Math.sin((f - p) * 2.4) * 14 * (1 - (f - p) / 8);
    }
  } else if (index === 2) {
    scale = interpolate(f, [0, dur], [1.04, 1.1]);
  } else {
    const punchIn = interpolate(f, [0, 6], [1.12, 1], {
      extrapolateRight: 'clamp',
      easing: easeOut,
    });
    scale = punchIn * interpolate(f, [6, dur], [1, 1.03], {extrapolateLeft: 'clamp'});
  }
  return {scale, x};
};

// ---------- piezas visuales ----------

const Placeholder: React.FC<{clip: PibbleClip; index: number}> = ({clip, index}) => {
  const f = useCurrentFrame();
  const on = Math.floor(f / 8) % 2 === 0;
  return (
    <AbsoluteFill
      style={{background: 'linear-gradient(180deg,#0b1020 0%,#141b33 55%,#06080f 100%)'}}
    >
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 18% 38%, rgba(255,30,40,${on ? 0.5 : 0.12}) 0%, transparent 45%),
            radial-gradient(circle at 82% 38%, rgba(30,90,255,${on ? 0.12 : 0.5}) 0%, transparent 45%)`,
        }}
      />
      <AbsoluteFill
        style={{justifyContent: 'center', alignItems: 'center', textAlign: 'center', padding: 90}}
      >
        <div style={{fontFamily: COND, fontWeight: 800, fontSize: 92, color: '#fff', letterSpacing: 3}}>
          ESCENA {index + 1}
        </div>
        <div style={{fontFamily: COND, fontWeight: 800, fontSize: 70, color: '#ffd400', marginTop: 6}}>
          {clip.label}
        </div>
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 700,
            fontSize: 36,
            color: 'rgba(255,255,255,.75)',
            marginTop: 22,
            maxWidth: 760,
            lineHeight: 1.3,
          }}
        >
          {clip.hint}
          <br />
          (aquí va tu clip de IA)
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const SceneClip: React.FC<{clip: PibbleClip; index: number; dur: number}> = ({clip, index, dur}) => {
  const f = useCurrentFrame();
  const {scale, x} = camera(index, f, dur);
  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: '#000'}}>
      <AbsoluteFill style={{transform: `translateX(${x}px) scale(${scale})`}}>
        {clip.src ? (
          <OffthreadVideo
            src={staticFile(clip.src)}
            trimBefore={sec(clip.trimBefore)}
            playbackRate={clip.rate}
            muted
            style={{width: '100%', height: '100%', objectFit: 'cover'}}
          />
        ) : (
          <Placeholder clip={clip} index={index} />
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const PoliceGlow: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / PIBBLE_FPS;
  const red = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI * 2.2);
  const blue = 1 - red;
  return (
    <AbsoluteFill
      style={{
        mixBlendMode: 'screen',
        background: `radial-gradient(ellipse at 0% 42%, rgba(255,20,40,${0.3 * red}) 0%, transparent 55%),
          radial-gradient(ellipse at 100% 42%, rgba(20,80,255,${0.3 * blue}) 0%, transparent 55%)`,
      }}
    />
  );
};

const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{opacity: 0.08, mixBlendMode: 'overlay'}}>
      <svg width={1080} height={1920}>
        <filter id="grano">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 40} />
        </filter>
        <rect width="100%" height="100%" filter="url(#grano)" />
      </svg>
    </AbsoluteFill>
  );
};

const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.55) 100%)'}}
  />
);

const LiveBug: React.FC = () => {
  const f = useCurrentFrame();
  const dotOn = Math.floor(f / 12) % 2 === 0;
  const clock = `02:14:${String(37 + Math.floor(f / PIBBLE_FPS)).padStart(2, '0')}`;
  return (
    <div
      style={{
        position: 'absolute',
        top: 250,
        left: 48,
        display: 'flex',
        fontFamily: COND,
        fontWeight: 800,
        fontSize: 44,
        letterSpacing: 1.5,
        boxShadow: '0 6px 18px rgba(0,0,0,.45)',
      }}
    >
      <div
        style={{
          background: '#e10600',
          color: '#fff',
          padding: '4px 18px',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <div
          style={{width: 18, height: 18, borderRadius: 9, background: '#fff', opacity: dotOn ? 1 : 0.25}}
        />
        EN VIVO
      </div>
      <div style={{background: 'rgba(10,14,30,.88)', color: '#fff', padding: '4px 16px', fontWeight: 700}}>
        {clock}
      </div>
    </div>
  );
};

// Texto estilo TikTok (cajita blanca), visible desde su primer cuadro
const PillText: React.FC<{lines: string[]; top: number}> = ({lines, top}) => {
  const f = useCurrentFrame();
  const pop = interpolate(f, [0, 5], [0.9, 1], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.back(2)),
  });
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
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: 64,
            lineHeight: 1.15,
            padding: '6px 24px',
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

const wipe = (f: number, delay: number) => {
  const v = interpolate(f, [delay, delay + 6], [100, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeOut,
  });
  return `inset(0 ${v}% 0 0)`;
};

const LowerThird: React.FC<{phase: LowerThirdPhase}> = ({phase}) => {
  const f = useCurrentFrame();
  return (
    <div
      style={{
        position: 'absolute',
        top: 1140,
        left: 48,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        filter: 'drop-shadow(0 8px 18px rgba(0,0,0,.5))',
      }}
    >
      <div
        style={{
          clipPath: wipe(f, 0),
          background: phase.tagColor,
          color: '#fff',
          fontFamily: COND,
          fontWeight: 800,
          fontSize: 40,
          letterSpacing: 2,
          padding: '2px 16px',
        }}
      >
        {phase.tag}
      </div>
      <div
        style={{
          clipPath: wipe(f, 2),
          background: '#fff',
          color: '#0b1020',
          fontFamily: COND,
          fontWeight: 800,
          fontSize: 72,
          lineHeight: 1.1,
          padding: '4px 18px',
          whiteSpace: 'nowrap',
        }}
      >
        {phase.head}
      </div>
      <div
        style={{
          clipPath: wipe(f, 4),
          background: '#0b1a3a',
          color: '#fff',
          fontFamily: COND,
          fontWeight: 600,
          fontSize: 44,
          padding: '4px 18px',
          whiteSpace: 'nowrap',
        }}
      >
        {phase.sub}
      </div>
    </div>
  );
};

const Ticker: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div
      style={{
        position: 'absolute',
        top: 1392,
        left: 0,
        width: 1080,
        height: 52,
        background: 'rgba(8,10,20,.92)',
        display: 'flex',
        alignItems: 'center',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          background: '#ffd400',
          color: '#111',
          fontFamily: COND,
          fontWeight: 800,
          fontSize: 34,
          padding: '0 16px',
        }}
      >
        AHORA
      </div>
      <div
        style={{
          whiteSpace: 'nowrap',
          transform: `translateX(${-f * 7}px)`,
          color: '#fff',
          fontFamily: COND,
          fontWeight: 600,
          fontSize: 34,
          paddingLeft: 24,
        }}
      >
        {TICKER + TICKER}
      </div>
    </div>
  );
};

// Subtítulos tipo "closed caption" de noticiero, palabra por palabra
const ClosedCaption: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / PIBBLE_FPS - T.voice;
  if (t < -0.02 || f >= sec(T.robber)) {
    return null;
  }
  const line = t < 1.65 ? 0 : 1;
  const words = WORDS.filter((w) => w.line === line && t >= w.s - 0.02);
  return (
    <div
      style={{
        position: 'absolute',
        top: 1012,
        left: 0,
        width: 1080,
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          background: 'rgba(0,0,0,.84)',
          color: '#fff',
          fontFamily: SANS,
          fontWeight: 800,
          fontSize: 52,
          padding: '8px 24px',
          borderRadius: 6,
          display: 'flex',
          gap: 14,
        }}
      >
        <span style={{color: 'rgba(255,255,255,.55)'}}>{'>>'}</span>
        {words.map((w) => (
          <span key={w.w} style={{color: w.w === 'PANCITA.' ? '#ffd400' : '#fff'}}>
            {w.w}
          </span>
        ))}
      </div>
    </div>
  );
};

const Flash: React.FC = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 4], [0.85, 0], {extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{background: '#fff', opacity: o}} />;
};

// ---------- sonido ----------

const fadeOutAtEnd = (globalFrame: number) =>
  interpolate(globalFrame, [PIBBLE_FRAMES - 8, PIBBLE_FRAMES], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

const Sound: React.FC = () => {
  const sirenVolume = (f: number) => {
    const base = interpolate(
      f,
      [0, sec(T.reveal), sec(T.voice) - 3, sec(T.voice + 3.6), sec(T.voice + 4.1)],
      [0.6, 0.6, 0.1, 0.1, 0.22],
      {extrapolateRight: 'clamp'},
    );
    return base * fadeOutAtEnd(f);
  };
  return (
    <>
      <Audio src={staticFile('pibble/ambiente.wav')} volume={(f) => 0.2 * fadeOutAtEnd(f)} />
      <Audio src={staticFile('pibble/sirenas.wav')} volume={sirenVolume} />
      <Sequence from={sec(T.reveal - 0.38)}>
        <Audio src={staticFile('pibble/whoosh.wav')} volume={0.55} />
      </Sequence>
      <Sequence from={sec(T.reveal)}>
        <Audio
          src={staticFile('pibble/golpe.wav')}
          volume={(f) =>
            0.6 *
            interpolate(f, [sec(T.voice - T.reveal) - 3, sec(T.voice - T.reveal) + 3], [1, 0.2], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            })
          }
        />
      </Sequence>
      <Sequence from={sec(T.voice)}>
        <Audio src={staticFile('pibble/voz-megafono.wav')} volume={1} />
      </Sequence>
      <Sequence from={sec(T.pancita - 0.36)}>
        <Audio src={staticFile('pibble/whoosh.wav')} volume={0.3} />
      </Sequence>
      <Sequence from={sec(T.robber)}>
        <Audio
          src={staticFile('pibble/dun-dun.wav')}
          volume={(f) =>
            0.6 * interpolate(f, [sec(T.final - T.robber), sec(T.final - T.robber) + 10], [1, 0.25], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            })
          }
        />
      </Sequence>
      <Sequence from={sec(T.final - 0.1)}>
        <Audio
          src={staticFile('pibble/aplausos.wav')}
          volume={(f) => 0.85 * fadeOutAtEnd(f + sec(T.final - 0.1))}
        />
      </Sequence>
      <Sequence from={sec(T.final + 0.1)}>
        <Audio
          src={staticFile('pibble/burbujas.wav')}
          volume={(f) => 0.5 * fadeOutAtEnd(f + sec(T.final + 0.1))}
        />
      </Sequence>
    </>
  );
};

// ---------- composición ----------

export const PibbleNegociador: React.FC<PibbleProps> = ({clips}) => {
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {SCENES.map((s, i) => {
        const dur = sec(s.to) - sec(s.from);
        return (
          <Sequence key={i} from={sec(s.from)} durationInFrames={dur}>
            <SceneClip clip={clips[i]} index={i} dur={dur} />
          </Sequence>
        );
      })}
      <PoliceGlow />
      <Vignette />
      <Grain />
      <Sequence from={sec(T.reveal)} durationInFrames={5}>
        <Flash />
      </Sequence>

      <LiveBug />
      {LOWER.map((p) => (
        <Sequence key={p.head} from={sec(p.from)} durationInFrames={sec(p.to) - sec(p.from)}>
          <LowerThird phase={p} />
        </Sequence>
      ))}
      <Ticker />
      <ClosedCaption />

      <Sequence from={0} durationInFrames={sec(T.voice - 0.05)}>
        <PillText lines={['Mandaron al mejor', 'negociador del país']} top={372} />
      </Sequence>
      <Sequence from={sec(T.resolved)}>
        <PillText lines={['Caso resuelto.']} top={372} />
      </Sequence>

      <Sound />
    </AbsoluteFill>
  );
};
