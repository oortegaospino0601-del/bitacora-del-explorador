"""Efectos de sonido sintéticos para el video del pibble negociador.

Genera WAV de 48 kHz en la carpeta indicada: sirenas, ambiente nocturno,
whoosh, golpe grave, "dun dun", aplausos y burbujas. Todo con numpy, sin
descargar nada.
Uso: python3 -I sfx.py <carpeta_salida>
"""
import sys
import wave
from pathlib import Path

import numpy as np

SR = 48000
rng = np.random.default_rng(7)


def t_axis(seconds):
    return np.arange(int(seconds * SR)) / SR


def one_pole_lowpass(x, cutoff):
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc = (1 - a) * v + a * acc
        y[i] = acc
    return y


def fft_filter(x, lo=None, hi=None):
    """Filtro pasa banda ideal suavizado en el dominio de la frecuencia."""
    n = len(x)
    spec = np.fft.rfft(x)
    f = np.fft.rfftfreq(n, 1 / SR)
    gain = np.ones_like(f)
    if lo:
        gain *= 1 / (1 + (lo / np.maximum(f, 1)) ** 4)
    if hi:
        gain *= 1 / (1 + (f / hi) ** 4)
    return np.fft.irfft(spec * gain, n)


def reverb(x, seconds=0.8, decay=0.25, wet=0.35):
    n = int(seconds * SR)
    ir = rng.standard_normal(n) * np.exp(-np.arange(n) / (decay * SR))
    ir = fft_filter(ir, lo=200, hi=5000)
    ir /= np.sqrt(np.sum(ir ** 2))
    size = len(x) + n
    y = np.fft.irfft(np.fft.rfft(x, size) * np.fft.rfft(ir, size), size)[: len(x) + n]
    out = np.concatenate([x, np.zeros(n)]) * (1 - wet) + y * wet
    return out


def normalize(x, peak_db=-3.0):
    peak = np.max(np.abs(x)) or 1.0
    return x / peak * 10 ** (peak_db / 20)


def write(path, left, right=None):
    right = left if right is None else right
    n = max(len(left), len(right))
    left = np.pad(left, (0, n - len(left)))
    right = np.pad(right, (0, n - len(right)))
    data = np.stack([left, right], axis=1)
    data = np.clip(data, -1, 1)
    pcm = (data * 32767).astype("<i2")
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def siren(seconds=8.0):
    t = t_axis(seconds)
    # sirena 1: "wail" lento
    f1 = 720 + 480 * (0.5 - 0.5 * np.cos(2 * np.pi * t / 3.1))
    p1 = 2 * np.pi * np.cumsum(f1) / SR
    s1 = np.sin(p1) + 0.35 * np.sin(2 * p1) + 0.12 * np.sin(3 * p1)
    # sirena 2: "yelp" rápido, más lejos
    f2 = 680 + 600 * (0.5 - 0.5 * np.cos(2 * np.pi * (t + 0.13) / 0.42))
    p2 = 2 * np.pi * np.cumsum(f2) / SR
    s2 = np.sin(p2) + 0.3 * np.sin(2 * p2)
    mix_l = 0.75 * s1 + 0.35 * s2
    mix_r = 0.55 * s1 + 0.5 * s2
    mix_l = fft_filter(mix_l, lo=300, hi=2600)
    mix_r = fft_filter(mix_r, lo=300, hi=2600)
    mix_l = reverb(mix_l, 1.2, 0.4, 0.55)[: len(t)]
    mix_r = reverb(mix_r, 1.2, 0.4, 0.55)[: len(t)]
    g = max(np.max(np.abs(mix_l)), np.max(np.abs(mix_r)))
    return mix_l / g * 0.7, mix_r / g * 0.7


def ambience(seconds=8.0):
    """Noche en la ciudad con llovizna: ruido rosa grave + siseo suave."""
    out = []
    for _ in range(2):
        white = rng.standard_normal(int(seconds * SR))
        rumble = fft_filter(white, lo=40, hi=400)
        hiss = fft_filter(white, lo=3000, hi=9000) * 0.25
        x = rumble + hiss
        out.append(x / np.max(np.abs(x)) * 0.6)
    return out[0], out[1]


def whoosh(seconds=0.38):
    n = int(seconds * SR)
    noise = rng.standard_normal(n)
    t = np.arange(n) / n
    # resonador con frecuencia central que sube
    y = np.zeros(n)
    y1 = y2 = 0.0
    for i in range(n):
        fc = 250 + 2600 * t[i] ** 2
        r = 0.97
        theta = 2 * np.pi * fc / SR
        a1 = -2 * r * np.cos(theta)
        a2 = r * r
        v = noise[i] - a1 * y1 - a2 * y2
        y2, y1 = y1, v
        y[i] = v
    env = t ** 2.2
    env[-int(0.01 * SR):] *= np.linspace(1, 0, int(0.01 * SR))
    return normalize(y * env)


def boom(seconds=1.6):
    t = t_axis(seconds)
    f = 40 + 55 * np.exp(-t / 0.12)
    p = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(p) * np.exp(-t / 0.45)
    click = fft_filter(rng.standard_normal(len(t)), hi=2500) * np.exp(-t / 0.018)
    x = np.tanh(1.8 * (body + 0.6 * click))
    x = reverb(x, 1.0, 0.3, 0.3)
    return normalize(x)


def dun_dun():
    """Dos golpes dramáticos tipo metales graves (re menor)."""
    def stab(seconds, notes, decay):
        t = t_axis(seconds)
        x = np.zeros_like(t)
        for hz in notes:
            # diente de sierra con pocos armónicos
            for k in range(1, 9):
                x += np.sin(2 * np.pi * hz * k * t) / k
        att = np.minimum(1, t / 0.012)
        x *= att * np.exp(-t / decay)
        return fft_filter(x, lo=50, hi=1400)

    a = stab(0.42, [73.42, 110.0, 146.83], 0.16)
    b = stab(1.4, [69.30, 103.83, 138.59], 0.5)
    gap = np.zeros(int(0.06 * SR))
    x = np.concatenate([a, gap, b])
    x = reverb(x, 1.4, 0.45, 0.3)
    return normalize(np.tanh(1.3 * x / np.max(np.abs(x))))


def applause(seconds=1.9):
    n = int(seconds * SR)
    left = np.zeros(n)
    right = np.zeros(n)
    t = 0.0
    while t < seconds - 0.05:
        rate = 25 + 70 * min(1.0, t / 0.6)  # el aplauso crece
        t += rng.exponential(1 / rate)
        i = int(t * SR)
        length = int(rng.uniform(0.006, 0.014) * SR)
        if i + length >= n:
            break
        burst = rng.standard_normal(length) * np.exp(-np.arange(length) / (rng.uniform(0.002, 0.005) * SR))
        center = rng.uniform(900, 2600)
        burst = fft_filter(np.pad(burst, (0, 256)), lo=center * 0.5, hi=center * 1.8)[:length]
        amp = rng.uniform(0.3, 1.0)
        pan = rng.uniform(0.2, 0.8)
        left[i:i + length] += burst * amp * (1 - pan)
        right[i:i + length] += burst * amp * pan
    fade = np.ones(n)
    fade[-int(0.35 * SR):] = np.linspace(1, 0.2, int(0.35 * SR))
    left = reverb(left * fade, 0.4, 0.12, 0.3)[:n]
    right = reverb(right * fade, 0.4, 0.12, 0.3)[:n]
    g = max(np.max(np.abs(left)), np.max(np.abs(right)))
    return left / g * 0.7, right / g * 0.7


def bubbles(seconds=1.4, count=14):
    n = int(seconds * SR)
    x = np.zeros(n)
    for _ in range(count):
        start = int(rng.uniform(0, seconds - 0.05) * SR)
        length = int(0.03 * SR)
        tt = np.arange(length) / SR
        f = rng.uniform(350, 600) * np.exp(tt / 0.03 * np.log(rng.uniform(2.2, 3.2)))
        pop = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / tt[-1]) ** 2
        x[start:start + length] += pop * rng.uniform(0.4, 1.0)
    return normalize(x, -6)


def main():
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    write(out / "sirenas.wav", *siren())
    write(out / "ambiente.wav", *ambience())
    write(out / "whoosh.wav", whoosh())
    write(out / "golpe.wav", boom())
    write(out / "dun-dun.wav", dun_dun())
    write(out / "aplausos.wav", *applause())
    write(out / "burbujas.wav", bubbles())
    print("ok", sorted(p.name for p in out.glob("*.wav")))


if __name__ == "__main__":
    main()
