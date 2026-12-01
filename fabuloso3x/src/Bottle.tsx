import React from 'react';
import {Img, staticFile} from 'remotion';
import B from './bottle.json';
import {INK} from './Person';

/**
 * La botella SIEMPRE es la foto real (public/fabuloso3x_sticker.png, generada por
 * tools/botella.py desde fabuloso3x.png). Nunca se dibuja. Si la foto aún no existe,
 * se muestra un marcador gris que dice dónde va (solo para borradores).
 */
export const bottleW = (h: number) => (h * B.w) / B.h;

export const Bottle: React.FC<{x: number; y: number; h: number; rot?: number; glow?: number}> = ({x, y, h, rot = 0, glow = 0}) => {
  const w = bottleW(h);
  const base: React.CSSProperties = {
    position: 'absolute', left: x - w / 2, top: y - h, width: w, height: h,
    transform: `rotate(${rot}deg)`, transformOrigin: '50% 100%',
  };
  return (
    <>
      {glow > 0 && (
        <div style={{position: 'absolute', left: x - w * 1.1, top: y - h * 0.85, width: w * 2.2, height: h * 0.9, borderRadius: '50%',
          background: 'radial-gradient(closest-side, rgba(255,255,255,0.75), rgba(220,200,255,0.35) 55%, rgba(255,255,255,0))', opacity: glow}} />
      )}
      {B.real ? (
        <Img src={staticFile('fabuloso3x_sticker.png')} style={{...base, filter: 'drop-shadow(0 22px 20px rgba(40,10,40,0.38))'}} />
      ) : (
        <div style={{...base, borderRadius: 28, border: '8px dashed #8e5bd8', background: 'repeating-linear-gradient(45deg,#e9e3f2,#e9e3f2 22px,#ddd3ec 22px,#ddd3ec 44px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', boxSizing: 'border-box',
          fontFamily: 'Montserrat', fontWeight: 800, fontSize: Math.max(16, h * 0.045), color: '#5b2c99', lineHeight: 1.15, padding: 8,
          boxShadow: '0 22px 30px rgba(40,10,40,0.3)'}}>
          FOTO REAL<br />fabuloso3x.png<br />VA AQUÍ
        </div>
      )}
    </>
  );
};

/** Mano caricatura que sostiene la botella por debajo (va DETRÁS de la foto). */
export const HoldHand: React.FC<{x: number; y: number; h: number; skin?: string}> = ({x, y, h, skin = '#8a5636'}) => {
  const w = bottleW(h);
  const s = Math.max(0.6, w / 230);
  return (
    <svg style={{position: 'absolute', left: x - 200 * s, top: y - 150 * s, width: 400 * s, height: 300 * s, overflow: 'visible'}} viewBox="-200 -150 400 300">
      {/* palma bajo la base */}
      <ellipse cx={0} cy={10} rx={120} ry={60} fill={skin} stroke={INK} strokeWidth={6} />
      {/* dedos que asoman por la derecha */}
      {[-70, -30, 10].map((yy, i) => (
        <rect key={i} x={70} y={yy - 18} width={70} height={36} rx={18} fill={skin} stroke={INK} strokeWidth={6} transform={`rotate(${-12 + i * 6} 70 ${yy})`} />
      ))}
      {/* pulgar por la izquierda */}
      <rect x={-140} y={-80} width={44} height={96} rx={22} fill={skin} stroke={INK} strokeWidth={6} transform="rotate(18 -118 0)" />
    </svg>
  );
};
