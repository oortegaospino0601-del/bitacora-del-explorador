import React from 'react';
import {clamp, noise, rnd, outBack, outCubic, prog, lerp} from './kit';

// Celular y pantallas genéricas inventadas: sin texto legible ni logos.

export const Phone: React.FC<{w?: number; h?: number; id: string; children?: React.ReactNode; glow?: number; glowColor?: string; tilt?: number; body?: string}> = ({w = 300, h = 620, id, children, glow = 0, glowColor = '#bcd8ff', tilt = 0, body = '#2c2a3a'}) => (
  <g transform={`rotate(${tilt})`}>
    <defs>
      <clipPath id={`scr${id}`}>
        <rect x={-w / 2 + 10} y={-h / 2 + 10} width={w - 20} height={h - 20} rx={w * 0.11} />
      </clipPath>
      <radialGradient id={`pg${id}`}>
        <stop offset="0" stopColor={glowColor} stopOpacity={0.55} />
        <stop offset="1" stopColor={glowColor} stopOpacity={0} />
      </radialGradient>
    </defs>
    {glow > 0 && <ellipse cx={0} cy={0} rx={w * 1.6} ry={h * 1.1} fill={`url(#pg${id})`} opacity={glow} />}
    <rect x={-w / 2 - 3} y={-h / 2 - 3} width={w + 6} height={h + 6} rx={w * 0.15} fill={body} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w * 0.14} fill="#0b0b12" />
    <g clipPath={`url(#scr${id})`}>
      <g transform={`translate(${-w / 2 + 10} ${-h / 2 + 10})`}>{children}</g>
    </g>
    <rect x={-w * 0.13} y={-h / 2 + 18} width={w * 0.26} height={h * 0.032} rx={h * 0.016} fill="#04040a" />
    <path d={`M ${-w / 2 + 14} ${-h / 2 + 60} L ${-w / 2 + 70} ${-h / 2 + 14} L ${-w / 2 + 120} ${-h / 2 + 14} L ${-w / 2 + 14} ${-h / 2 + 140} Z`} fill="#fff" opacity={0.06} />
  </g>
);

/** barra de "texto" ilegible */
const Bar: React.FC<{x: number; y: number; w: number; h?: number; c?: string; o?: number}> = ({x, y, w, h = 10, c = '#fff', o = 0.8}) => <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={c} opacity={o} />;

/** avatar genérico: dibujo simple que puede cambiar (foto de perfil) */
export const Avatar: React.FC<{r: number; kind: 'pareja' | 'solo' | 'moto' | 'flor'; k?: number}> = ({r, kind}) => (
  <g>
    <circle r={r} fill={kind === 'pareja' ? '#ff9f45' : kind === 'moto' ? '#1d2a5a' : kind === 'flor' ? '#f5b82e' : '#3ae0ff'} />
    {kind === 'pareja' && (
      <g>
        <circle cx={-r * 0.3} cy={-r * 0.12} r={r * 0.24} fill="#2a1712" />
        <circle cx={r * 0.3} cy={-r * 0.16} r={r * 0.28} fill="#16100d" />
        <path d={`M ${-r * 0.65} ${r} L ${-r * 0.55} ${r * 0.2} L ${-r * 0.05} ${r * 0.2} L 0 ${r} Z`} fill="#1d8fe0" />
        <path d={`M 0 ${r} L ${r * 0.05} ${r * 0.24} L ${r * 0.55} ${r * 0.24} L ${r * 0.65} ${r} Z`} fill="#f5b82e" />
        <path d={`M ${-r * 0.1} ${-r * 0.55} c ${r * 0.05} ${-r * 0.12} ${r * 0.2} ${-r * 0.05} ${r * 0.1} ${r * 0.08} c -${r * 0.1} -${r * 0.13} -${r * 0.25} -${r * 0.06} -${r * 0.1} -${r * 0.08}`} fill="#e8576a" />
      </g>
    )}
    {kind === 'solo' && (
      <g>
        <circle cx={0} cy={-r * 0.15} r={r * 0.3} fill="#2a1712" />
        <path d={`M ${-r * 0.5} ${r} L ${-r * 0.4} ${r * 0.25} L ${r * 0.4} ${r * 0.25} L ${r * 0.5} ${r} Z`} fill="#1d8fe0" />
      </g>
    )}
    {kind === 'moto' && (
      <g>
        <circle cx={-r * 0.4} cy={r * 0.35} r={r * 0.25} fill="none" stroke="#fff" strokeWidth={r * 0.08} />
        <circle cx={r * 0.4} cy={r * 0.35} r={r * 0.25} fill="none" stroke="#fff" strokeWidth={r * 0.08} />
        <path d={`M ${-r * 0.4} ${r * 0.35} L ${-r * 0.1} ${-r * 0.1} L ${r * 0.3} ${-r * 0.05} L ${r * 0.4} ${r * 0.35}`} stroke="#3ae0ff" strokeWidth={r * 0.1} fill="none" strokeLinejoin="round" />
      </g>
    )}
    {kind === 'flor' && [0, 72, 144, 216, 288].map((a) => <circle key={a} cx={Math.sin((a * Math.PI) / 180) * r * 0.35} cy={-Math.cos((a * Math.PI) / 180) * r * 0.35} r={r * 0.25} fill="#e8642c" />)}
  </g>
);

/** notificaciones de madrugada que llegan apiladas (icono de luna, sin texto) */
export const NightNotifs: React.FC<{w: number; h: number; t: number; n: number; avatar?: 'pareja' | 'solo' | 'moto'}> = ({w, h, t, n, avatar = 'moto'}) => (
  <g>
    <defs>
      <linearGradient id="lockbg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#141a46" />
        <stop offset="1" stopColor="#2a1d5c" />
      </linearGradient>
    </defs>
    <rect width={w} height={h} fill="url(#lockbg)" />
    {/* luna y estrellas de fondo de pantalla */}
    <circle cx={w * 0.72} cy={h * 0.2} r={w * 0.13} fill="#fff3c4" />
    <circle cx={w * 0.77} cy={h * 0.18} r={w * 0.12} fill="#141a46" />
    {Array.from({length: 18}).map((_, i) => <circle key={i} cx={rnd(i) * w} cy={rnd(i + 9) * h * 0.4} r={1.5} fill="#fff" opacity={0.6} />)}
    {/* "hora" como formas abstractas, no legible */}
    <rect x={w * 0.28} y={h * 0.08} width={w * 0.44} height={h * 0.045} rx={8} fill="#fff" opacity={0.18} />
    {Array.from({length: n}).map((_, i) => {
      const t0 = i * 0.42;
      const k = outBack(clamp((t - t0) / 0.38), 1.4);
      if (t < t0) return null;
      const y = h * 0.36 + i * (h * 0.12);
      return (
        <g key={i} transform={`translate(${w * 0.05 + (1 - k) * w} ${y}) scale(${0.9 + 0.1 * k})`} opacity={clamp((t - t0) / 0.2)}>
          <rect width={w * 0.9} height={h * 0.1} rx={18} fill="#ffffff" opacity={0.16} />
          <rect width={w * 0.9} height={h * 0.1} rx={18} fill="none" stroke="#9fb4ff" strokeWidth={1.5} opacity={0.4} />
          <g transform={`translate(${w * 0.1} ${h * 0.05})`}>
            <Avatar r={h * 0.03} kind={avatar} />
          </g>
          {/* lunita de madrugada */}
          <circle cx={w * 0.8} cy={h * 0.03} r={7} fill="#ffd166" />
          <circle cx={w * 0.8 + 3} cy={h * 0.03 - 2} r={6} fill="#323872" />
          <Bar x={w * 0.2} y={h * 0.025} w={w * 0.34} h={9} o={0.85} />
          <Bar x={w * 0.2} y={h * 0.058} w={w * (0.4 + rnd(i) * 0.2)} h={8} o={0.5} />
        </g>
      );
    })}
  </g>
);

/** chat con mensajes de ella en "visto" (doble chulo azul), sin respuesta */
export const SeenChat: React.FC<{w: number; h: number; t: number; avatarK: number}> = ({w, h, t, avatarK}) => {
  const msgs = [0.25, 0.5, 0.42, 0.62, 0.36];
  return (
    <g>
      <rect width={w} height={h} fill="#0f1730" />
      {/* encabezado con foto de perfil que cambia */}
      <rect width={w} height={h * 0.12} fill="#16213f" />
      <g transform={`translate(${w * 0.16} ${h * 0.065})`}>
        <g opacity={1 - avatarK} transform={`scale(${1 - avatarK * 0.3})`}><Avatar r={h * 0.035} kind="pareja" /></g>
        <g opacity={avatarK} transform={`scale(${0.7 + avatarK * 0.3})`}><Avatar r={h * 0.035} kind="moto" /></g>
        {avatarK > 0 && avatarK < 1 && <circle r={h * 0.045} fill="none" stroke="#3ae0ff" strokeWidth={3} opacity={Math.sin(avatarK * Math.PI)} />}
      </g>
      <Bar x={w * 0.3} y={h * 0.045} w={w * 0.36} h={11} o={0.85} />
      <Bar x={w * 0.3} y={h * 0.075} w={w * 0.2} h={8} c="#3ae0ff" o={0.0} />
      {msgs.map((ww, i) => {
        const t0 = i * 0.22;
        const k = outCubic(clamp((t - t0) / 0.3));
        const y = h * 0.18 + i * h * 0.13;
        const bw = w * ww + 40;
        const seen = t > 0.55 + i * 0.12;
        return (
          <g key={i} opacity={k} transform={`translate(${w - 24 - bw + (1 - k) * 40} ${y})`}>
            <rect width={bw} height={h * 0.09} rx={20} fill="#ff9f45" />
            <Bar x={18} y={h * 0.025} w={bw - 50} h={9} c="#3b1a0a" o={0.5} />
            <Bar x={18} y={h * 0.052} w={(bw - 50) * 0.6} h={9} c="#3b1a0a" o={0.5} />
            {/* doble chulo */}
            <g transform={`translate(${bw - 34} ${h * 0.07})`} stroke={seen ? '#3ae0ff' : '#a7a2b8'} strokeWidth={3.6} fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d="M 0 0 L 5 5 L 13 -5" />
              <path d="M 7 0 L 12 5 L 20 -5" />
            </g>
          </g>
        );
      })}
      {/* indicador de "escribiendo" que aparece y desaparece sin respuesta */}
      {t > 1.1 && (
        <g transform={`translate(30 ${h * 0.84})`} opacity={clamp((t - 1.1) / 0.2) * (1 - clamp((t - 1.9) / 0.2))}>
          <rect width={96} height={46} rx={23} fill="#2a3458" />
          {[0, 1, 2].map((i) => <circle key={i} cx={26 + i * 22} cy={23 - Math.max(0, Math.sin(t * 8 - i)) * 6} r={6} fill="#a7b4e0" />)}
        </g>
      )}
      <rect x={20} y={h * 0.93} width={w - 40} height={h * 0.05} rx={h * 0.025} fill="#1c2748" />
    </g>
  );
};

/** videollamada que se congela, se pixela y se corta */
export const DropCall: React.FC<{w: number; h: number; t: number; cut: number; face: React.ReactNode}> = ({w, h, t, cut, face}) => {
  const glitch = clamp((t - (cut - 0.55)) / 0.5) * (t < cut ? 1 : 0);
  const after = t >= cut;
  return (
    <g>
      <rect width={w} height={h} fill="#10142a" />
      {!after && (
        <g>
          <g transform={`translate(${noise(t * 30, 2) * 16 * glitch} 0)`}>{face}</g>
          {glitch > 0 &&
            Array.from({length: 7}).map((_, i) => (
              <rect key={i} x={0} y={rnd(Math.floor(t * 20) + i) * h} width={w} height={8 + rnd(i + Math.floor(t * 15)) * 40} fill={i % 2 ? '#3ae0ff' : '#ff4fa3'} opacity={glitch * 0.35} />
            ))}
          {glitch > 0.3 && Array.from({length: 40}).map((_, i) => (
            <rect key={'p' + i} x={(i % 8) * (w / 8)} y={Math.floor(i / 8) * (h / 5)} width={w / 8} height={h / 5} fill={rnd(i + Math.floor(t * 12)) > 0.5 ? '#1d2a5a' : '#2a1830'} opacity={glitch * 0.5 * rnd(i)} />
          ))}
          {/* mi recuadro */}
          <rect x={w - 120} y={30} width={96} height={140} rx={14} fill="#2b2140" stroke="#fff" strokeOpacity={0.3} />
        </g>
      )}
      {after && (
        <g opacity={clamp((t - cut) / 0.2)}>
          <circle cx={w / 2} cy={h * 0.42} r={w * 0.2} fill="#2a1d3c" />
          <g transform={`translate(${w / 2} ${h * 0.42})`}><Avatar r={w * 0.17} kind="moto" /></g>
          <Bar x={w * 0.3} y={h * 0.58} w={w * 0.4} h={12} o={0.6} />
          <g transform={`translate(${w / 2} ${h * 0.8}) scale(${outBack(clamp((t - cut) / 0.4))})`}>
            <circle r={44} fill="#e5484d" />
            <path d="M -22 4 C -10 -10 10 -10 22 4" stroke="#fff" strokeWidth={8} strokeLinecap="round" fill="none" />
          </g>
        </g>
      )}
      {/* barra de señal que cae */}
      <g transform={`translate(24 26)`}>
        {[0, 1, 2, 3].map((i) => <rect key={i} x={i * 9} y={18 - i * 5} width={6} height={6 + i * 5} rx={2} fill="#fff" opacity={i < 4 - Math.floor(glitch * 4 + (after ? 3 : 0)) ? 0.9 : 0.2} />)}
      </g>
    </g>
  );
};

/** transmisión en vivo del barrio: círculo rojo, corazones y comentarios (barras) */
export const LiveFrame: React.FC<{w: number; h: number; t: number; children?: React.ReactNode; hearts?: number}> = ({w, h, t, children, hearts = 1}) => {
  const pulse = 0.6 + 0.4 * Math.sin(t * 6);
  return (
    <g>
      {children}
      <rect width={w} height={h * 0.2} fill="url(#liveTop)" />
      <defs>
        <linearGradient id="liveTop" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity={0.5} />
          <stop offset="1" stopColor="#000" stopOpacity={0} />
        </linearGradient>
        <linearGradient id="liveBot" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.6} />
        </linearGradient>
      </defs>
      {/* píldora roja de en vivo con punto que late */}
      <g transform="translate(26 30)">
        <rect width={110} height={40} rx={20} fill="#ff2d55" />
        <circle cx={24} cy={20} r={8} fill="#fff" opacity={pulse} />
        <rect x={42} y={15} width={50} height={10} rx={5} fill="#fff" opacity={0.9} />
      </g>
      <g transform="translate(150 30)">
        <rect width={82} height={40} rx={20} fill="#000" opacity={0.45} />
        <circle cx={22} cy={20} r={7} fill="none" stroke="#fff" strokeWidth={3} />
        <rect x={38} y={16} width={30} height={8} rx={4} fill="#fff" opacity={0.8} />
      </g>
      <rect y={h * 0.62} width={w} height={h * 0.38} fill="url(#liveBot)" />
      {/* comentarios que suben */}
      {Array.from({length: 6}).map((_, i) => {
        const k = ((t * 0.55 + i / 6) % 1);
        const y = h * 0.92 - k * h * 0.26;
        const c = ['#f5b82e', '#3ae0ff', '#e8576a', '#7fd36b'][i % 4];
        return (
          <g key={i} transform={`translate(24 ${y})`} opacity={Math.min(1, k * 4) * (1 - Math.max(0, k - 0.75) * 4)}>
            <circle cx={14} cy={0} r={14} fill={c} />
            <rect x={36} y={-10} width={70 + rnd(i) * 40} height={9} rx={4.5} fill="#fff" opacity={0.85} />
            <rect x={36} y={4} width={110 + rnd(i + 3) * 80} height={8} rx={4} fill="#fff" opacity={0.55} />
          </g>
        );
      })}
      {/* corazones flotando */}
      {Array.from({length: 12}).map((_, i) => {
        const k = ((t * 0.7 + rnd(i) ) % 1);
        const x = w - 70 + Math.sin(k * 7 + i) * 26;
        const y = h * 0.92 - k * h * 0.5;
        const s = (0.6 + rnd(i + 2) * 0.7) * (k < 0.15 ? k / 0.15 : 1);
        const c = ['#ff4f7a', '#ff9f45', '#ff2d55', '#f5b82e'][i % 4];
        return (
          <path key={i} transform={`translate(${x} ${y}) scale(${s * hearts})`} d="M 0 8 C -16 -4 -14 -18 -4 -18 C 0 -18 0 -14 0 -12 C 0 -14 0 -18 4 -18 C 14 -18 16 -4 0 8 Z" fill={c} opacity={(1 - k) * 0.95} />
        );
      })}
    </g>
  );
};

export const lp = lerp;
export const pg = prog;
