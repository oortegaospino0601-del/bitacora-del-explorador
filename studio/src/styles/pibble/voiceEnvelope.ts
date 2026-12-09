// Apertura de la boca del pibble (0-1), un valor por cuadro a 30 fps,
// calculada a partir de la voz (toma 2).
export const VOICE_ENV: number[] = [0.0, 0.0, 0.301, 0.408, 0.49, 0.881, 1.0, 0.984, 0.922, 0.833, 0.969, 0.967, 0.769, 0.584, 0.473, 0.856, 0.877, 0.824, 0.753, 0.738, 0.922, 1.0, 0.994, 0.998, 0.983, 0.997, 1.0, 1.0, 1.0, 1.0, 0.996, 0.966, 0.794, 0.667, 0.596, 0.525, 0.433, 0.351, 0.25, 0.142, 0.078, 0.043, 0.024, 0.013, 0.007, 0.004, 0.002, 0.001, 0.001, 0.186, 0.217, 0.808, 0.8, 0.797, 0.797, 0.818, 0.827, 0.837, 0.848, 0.841, 0.839, 0.915, 0.914, 0.933, 0.961, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 0.969, 0.84, 0.837, 1.0, 0.994, 0.979, 0.961, 0.98, 0.842, 0.463, 0.58, 0.926, 0.908, 0.801, 0.723, 0.718, 0.846, 0.852, 0.805, 0.789, 0.706, 0.389, 0.214, 0.734, 0.787, 0.86, 0.818, 0.697, 0.558, 0.428, 0.236, 0.13, 0.071, 0.039, 0.022, 0.0, 0.0, 0.0];

// Sílabas de "Manos arriba… y láveme la pancita." (segundos desde que arranca la voz)
// con su apertura máxima de boca. Ajustadas a la forma de onda real de la toma 2.
const SYLLABLES: Array<[number, number, number]> = [
  [0.05, 0.25, 1.0], // ma
  [0.25, 0.47, 0.7], // nos
  [0.52, 0.66, 0.9], // a
  [0.66, 0.82, 0.5], // rri
  [0.82, 1.3, 1.0], // ba…
  [1.62, 1.95, 0.45], // y
  [2.02, 2.18, 1.0], // la
  [2.18, 2.32, 0.7], // ve
  [2.32, 2.48, 0.6], // me
  [2.5, 2.66, 0.85], // la
  [2.7, 2.98, 1.0], // pan
  [2.98, 3.14, 0.5], // ci
  [3.14, 3.45, 0.9], // ta
];

/** Apertura de la boca (0-1) a los `t` segundos desde que arranca la voz. */
export const mouthAt = (t: number): number => {
  const frame = Math.round(t * 30);
  const env = frame >= 0 && frame < VOICE_ENV.length ? VOICE_ENV[frame] : 0;
  for (const [a, b, amp] of SYLLABLES) {
    if (t >= a && t < b) {
      const u = (t - a) / (b - a);
      return amp * Math.pow(Math.sin(Math.PI * u), 0.6) * (0.6 + 0.4 * env);
    }
  }
  return 0;
};
