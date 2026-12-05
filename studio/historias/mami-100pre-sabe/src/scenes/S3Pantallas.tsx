import React from 'react';
import {Camera, Layer, kf, noise, prog, outCubic, inOut, Bokeh, lerp} from '../kit';
import {Person, EL} from '../person';
import {Phone, GalleryScreen, ChatScreen, LiveScreen, MiniPhoto, Hearts} from '../props';
import {BedroomBack} from './Bedroom';

// Escena 3: lo que hace "el que estaba mejor": fotos, chat sin responder, lives a escondidas.
export const S3Pantallas: React.FC<{t: number; gt: number}> = ({t, gt}) => {
  const SW = 276;
  const SH = 596;
  const toChat = prog(t, 2.62, 2.98, inOut);
  const toLive = prog(t, 3.98, 4.34, inOut);
  const scroll = kf(t, [[0.15, 0], [1.5, 520, inOut]]);
  const open = prog(t, 1.62, 2.1, outCubic);
  const typed = kf(t, [[3.0, 0], [3.55, 0.72, inOut], [3.7, 0.72], [3.95, 0, inOut]]);
  const thumbY = kf(t, [[0, 40], [0.3, -40], [1.4, 40], [1.55, -10], [1.65, 0], [3.0, 10], [3.6, 0], [4.4, 30]]);
  const glowCol = toLive > 0.5 ? '#ff8fb0' : toChat > 0.5 ? '#9fbaff' : '#ffd29a';
  // la foto seleccionada crece desde la cuadrícula hasta llenar la pantalla
  const cw = (SW - 16) / 3;
  const px = lerp(4 + (cw + 4), 0, open);
  const py = lerp(70 + 2 * (cw + 4) - 520 + 520 * 0, 0, open);
  const pw = lerp(cw, SW, open);
  const ph = lerp(cw, SH, open);

  const screen = (
    <g>
      <g transform={`translate(${-toChat * SW} 0)`}>
        <GalleryScreen w={SW} h={SH} scroll={scroll} />
        {open > 0.01 && (
          <g transform={`translate(${px} ${py})`} opacity={Math.min(1, open * 3)}>
            <MiniPhoto w={pw} h={ph} kind={0} />
          </g>
        )}
      </g>
      <g transform={`translate(${(1 - toChat) * SW - toLive * SW} 0)`}>
        <ChatScreen w={SW} h={SH} t={t - 2.7} typed={typed} />
      </g>
      <g transform={`translate(${(1 - toLive) * SW} 0)`}>
        <LiveScreen w={SW} h={SH} t={gt} />
      </g>
    </g>
  );

  const cam = {
    x: kf(t, [[0, 560], [5.7, 545]]),
    y: kf(t, [[0, 1000], [5.7, 960]]),
    z: kf(t, [[0, 1.0], [2.0, 1.06], [4.2, 1.1], [5.7, 1.2]]),
    r: kf(t, [[0, -1.5], [5.7, 1.2]]),
  };
  const tilt = 5 + noise(gt * 0.4, 3) * 2.2;

  return (
    <Camera cam={cam} t={gt} shake={1.3}>
      <BedroomBack t={gt} id="s3" messy={1} />
      {/* él detrás del teléfono, desenfocado, iluminado por la pantalla */}
      <Layer d={0.75} blur={6}>
        <g transform="translate(300 900) scale(2.3)">
          <Person look={EL} t={gt} seed={1} pose={{lookX: 0.8, lookY: 0.9, brow: -0.5, smile: kf(t, [[0, 0.1], [2, 0.25], [3.2, -0.2], [5, 0.1]]), eyeClose: 0.2, headRot: 8, turn: 0.3}} light={{side: 1, shadow: 0.55, shadowColor: '#070a1e', glow: glowCol, glowAmt: 0.8, rim: glowCol, rimAmt: 0.4}} />
        </g>
      </Layer>
      <Layer d={0.85}>
        <Bokeh t={gt} n={10} x={-100} y={300} w={1300} h={1500} colors={['#ffd29a', '#9fbaff', '#ff8fb0']} seed={3} op={0.25} rmin={30} rmax={80} />
      </Layer>
      <Layer d={1}>
        <g transform={`translate(640 1060) rotate(${tilt}) scale(1.95)`}>
          <Phone id="s3" w={300} h={620} glow={0.75} glowColor={glowCol}>
            {screen}
          </Phone>
          {/* mano que sostiene y pulgar que desliza */}
          <g transform="translate(-150 250)">
            <path d="M -40 60 L -60 260 L 80 260 L 50 60 Z" fill={EL.top} />
            <rect x={-48} y={40} width={100} height={26} rx={12} fill={EL.topSh} />
            <ellipse cx={0} cy={0} rx={58} ry={78} fill={EL.skin} />
            {[-60, -18, 24].map((y) => <rect key={y} x={-4} y={y - 70} width={46} height={30} rx={15} fill={EL.skin} stroke={EL.skinSh} strokeWidth={2.5} />)}
          </g>
          <g transform={`translate(${40 + noise(gt, 2) * 4} ${200 + thumbY})`}>
            <ellipse cx={0} cy={0} rx={30} ry={52} fill={EL.skin} stroke={EL.skinSh} strokeWidth={3} transform="rotate(-25)" />
            <ellipse cx={8} cy={-28} rx={14} ry={18} fill="#d9a88a" opacity={0.6} transform="rotate(-25)" />
          </g>
          <g transform="translate(150 250)">
            <path d="M 40 60 L 70 260 L -70 260 L -40 60 Z" fill={EL.top} />
            <rect x={-50} y={40} width={100} height={26} rx={12} fill={EL.topSh} />
            <ellipse cx={0} cy={0} rx={56} ry={78} fill={EL.skin} />
            {[-70, -28, 14].map((y) => <rect key={y} x={-42} y={y - 70} width={46} height={30} rx={15} fill={EL.skin} stroke={EL.skinSh} strokeWidth={2.5} />)}
          </g>
        </g>
        {/* corazones del live que se escapan de la pantalla */}
        {toLive > 0.2 && <Hearts t={gt} x={900} y={1250} n={12} spread={160} rise={900} scale={1.5} />}
      </Layer>
    </Camera>
  );
};
