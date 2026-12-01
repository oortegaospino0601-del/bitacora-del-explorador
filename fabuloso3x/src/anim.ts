import {interpolate, spring, Easing} from 'remotion';
import TL from './timeline.json';

export const FPS = 30;
export const tl: any = TL;
export const W = 1080;
export const H = 1920;

export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (f: number, f0: number, f1: number, a: number, b: number, e = Easing.inOut(Easing.cubic)) =>
  interpolate(f, [f0, f1], [a, b], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
export const sec = (s: number) => Math.round(s * FPS);

export const scene = (n: number) => tl.scenes.find((s: any) => s.n === n);
export const line = (id: string) => tl.lines.find((l: any) => l.id === id);
export const lineStartF = (id: string) => sec(line(id).start);
export const lineEndF = (id: string) => sec(line(id).start + line(id).dur);

/** Apertura de boca 0..1 según el volumen de la línea activa del personaje. */
export const mouthOpen = (speaker: string, f: number) => {
  for (const l of tl.lines) {
    if (l.speaker !== speaker) continue;
    const s = l.start * FPS;
    const i = f - s;
    if (i >= 0 && i < l.env.length) {
      const a = l.env[Math.floor(i)] ?? 0;
      const b = l.env[Math.floor(i) + 1] ?? a;
      const prev = l.env[Math.floor(i) - 1] ?? a;
      const v = (a * 0.6 + b * 0.25 + prev * 0.15);
      return clamp((v - 0.12) / 0.75);
    }
  }
  return 0;
};

export const isSpeaking = (speaker: string, f: number) =>
  tl.lines.some((l: any) => l.speaker === speaker && f >= l.start * FPS && f < (l.start + l.dur) * FPS);

/** Parpadeo: devuelve 0 (abierto) .. 1 (cerrado). */
export const blink = (f: number, seed: number) => {
  const period = 78 + (seed * 37) % 40;
  const off = (seed * 53) % period;
  const p = (f + off) % period;
  const second = (f + off + 11) % (period * 3);
  if (p < 2) return p === 0 ? 0.6 : 1;
  if (p < 4) return p === 2 ? 1 : 0.5;
  if (second < 3 && seed % 2) return 1;
  return 0;
};

export const breathe = (f: number, seed: number) => Math.sin((f / FPS) * 2 * Math.PI * 0.32 + seed);

/** Rebote tipo squash & stretch disparado en el frame t0. */
export const squash = (f: number, t0: number, amount = 0.12) => {
  if (f < t0) return {sx: 1, sy: 1};
  const s = spring({frame: f - t0, fps: FPS, config: {damping: 7, stiffness: 180, mass: 0.6}});
  const k = (1 - s) * amount * (f - t0 < 3 ? -1 : 1);
  return {sx: 1 + k, sy: 1 - k};
};

export const pop = (f: number, t0: number, damping = 11) =>
  f < t0 ? 0 : spring({frame: f - t0, fps: FPS, config: {damping, stiffness: 160, mass: 0.7}});

export const shake = (f: number, t0: number, dur: number, amp: number) => {
  if (f < t0 || f > t0 + dur) return {x: 0, y: 0};
  const k = 1 - (f - t0) / dur;
  return {x: Math.sin(f * 2.7) * amp * k, y: Math.cos(f * 3.3) * amp * k};
};
