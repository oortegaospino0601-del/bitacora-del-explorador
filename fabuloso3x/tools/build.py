"""Arma la línea de tiempo, sintetiza efectos y música y mezcla el audio.

Entradas: tools/guion.json + work/voces/*.wav|json (de tools/voces.py)
Salidas:  src/timeline.json (lo lee Remotion) y public/mezcla.wav
Todo el sonido (efectos y música) se genera aquí con numpy: sin samples externos.
"""
import json, subprocess, wave
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
G = json.loads((ROOT / "tools/guion.json").read_text())
VO = ROOT / "voces_tts"
SR = 48000
FPS = 30
rng = np.random.default_rng(7)

V = {l["id"]: {**l, **json.loads((VO / f"{l['id']}.json").read_text())} for l in G["lines"]}

# ------------------------------------------------------------------ línea de tiempo
t = 0.0
lines, scenes, sfx, shots = [], [], [], []


def say(lid, at):
    v = V[lid]
    lines.append({"id": lid, "speaker": v["speaker"], "text": v["text"], "key": v["key"],
                  "start": round(at, 3), "dur": v["dur"], "words": v["words"], "env": v["env"]})
    return at + v["dur"]


def scene(n, clock, start, end, **kw):
    scenes.append({"n": n, "clock": clock, "start": round(start, 3), "end": round(end, 3), **kw})


# Escena 1 – hook, 8:00 a.m.
s = 0.0
e = say("e1_mayo", s + 0.12)
scene(1, "8:00 a.m.", s, e + 0.12)
t = e + 0.12

# Escena 2 – llega la tía, 10:00 a.m.
s = t
sfx.append(("swoosh", s - 0.12, 0.8))
sfx.append(("timbre", s + 0.02, 0.9))
e = say("e2_yoli_a", s + 0.32)
e = say("e2_yoli_b", e + 0.08)
sniff = e + 0.05
sfx.append(("inhala", sniff, 0.8))
e = say("e2_yoli_c", sniff + 0.72)
scene(2, "10:00 a.m.", s, e + 0.1, sniff=round(sniff, 3))
t = e + 0.1

# Escena 3 – almuerzo, 1:00 p.m.
s = t
sfx.append(("swoosh", s - 0.12, 0.8))
e = say("e3_yoli", s + 0.15)
mig = e + 0.06
sfx.append(("zoom", mig - 0.05, 0.9))
e = say("e3_miguel", mig + 0.16)
scene(3, "1:00 p.m.", s, e + 0.35, miguel=round(mig, 3))
t = e + 0.35

# Escena 4 – 6:00 p.m.
s = t
sfx.append(("swoosh", s - 0.12, 0.8))
e = say("e4_yoli", s + 0.12)
e = say("e4_mayo", e + 0.08)
scene(4, "6:00 p.m.", s, e + 0.15)
t = e + 0.15

# Escena 5 – 10:00 p.m.
s = t
sfx.append(("swoosh", s - 0.12, 0.8))
e = say("e5_yoli", s + 0.12)
stare = e + 0.08
sfx.append(("dundun", stare, 1.0))
scene(5, "10:00 p.m.", s, stare + 1.15, stare=round(stare, 3))
t = stare + 1.15

# Escena 6 – claim, 7:00 a.m. del otro día
s = t
sfx.append(("swoosh", s - 0.12, 0.6))
sfx.append(("pajaritos", s, 0.9))
e = say("e6_yoli", s + 0.5)
raise_ = e - 0.05
sfx.append(("brillo", e + 0.05, 0.7))
e = say("e6_mayo", e + 0.12)
scene(6, "7:00 a.m.", s, e + 0.35, raise_=round(raise_, 3), claim=round(raise_ + 0.15, 3), day2=True)
t = e + 0.35

# Escena 7 – remate (casi 24 horas)
s = t
sfx.append(("swoosh", s - 0.12, 0.6))
e = say("e7_mayo", s + 0.12)
e = say("e7_yoli", e + 0.08)
freeze = e + 0.12
sfx.append(("foto", freeze, 1.0))
sfx.append(("remate", freeze + 0.25, 0.8))
scene(7, "7:45 a.m.", s, freeze + 1.75, freeze=round(freeze, 3), day2=True)
T = freeze + 1.75

# ------------------------------------------------------------------ síntesis
def env_adsr(n, a, d_tau):
    tt = np.arange(n) / SR
    e = np.exp(-tt / d_tau)
    na = max(1, int(a * SR))
    e[:na] *= np.linspace(0, 1, na)
    return e


def lowpass(x, fc):
    """Un polo, fc puede ser array (barrido)."""
    fc = np.broadcast_to(np.asarray(fc, float), x.shape)
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x); acc = 0.0
    for i in range(len(x)):
        acc = (1 - a[i]) * x[i] + a[i] * acc
        y[i] = acc
    return y


def bell(f, dur, amp=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR
    x = sum(a * np.sin(2 * np.pi * f * r * tt) * np.exp(-tt / (dur * k))
            for r, a, k in [(1, 1, .45), (2.0, .35, .25), (3.01, .18, .15), (4.2, .08, .1)])
    x[: int(.003 * SR)] *= np.linspace(0, 1, int(.003 * SR))
    return amp * x


def s_timbre():
    out = np.zeros(int(1.2 * SR))
    a = bell(659.25, 0.9); out[:len(a)] += a
    b = bell(523.25, 0.9); o = int(0.32 * SR); out[o:o + len(b)] += b[: len(out) - o]
    return out * 0.32


def noise(n):
    return rng.standard_normal(n)


def s_swoosh(dur=0.42):
    n = int(dur * SR); tt = np.linspace(0, 1, n)
    fc = 300 + 5200 * np.sin(np.pi * tt) ** 2
    x = lowpass(noise(n), fc) - lowpass(noise(n), fc * 0.25) * 0.5
    x *= np.sin(np.pi * tt) ** 1.5
    return x / np.abs(x).max() * 0.26


def s_zoom():
    n = int(0.5 * SR); tt = np.linspace(0, 1, n)
    x = lowpass(noise(n), 200 + 7000 * tt ** 2) * tt ** 2
    x += 0.4 * np.sin(2 * np.pi * np.cumsum(200 + 900 * tt ** 2) / SR) * tt ** 2
    x /= np.abs(x).max()
    hit = np.sin(2 * np.pi * np.cumsum(np.linspace(140, 50, int(.18 * SR))) / SR) * env_adsr(int(.18 * SR), .002, .06)
    return np.concatenate([x * 0.22, hit * 0.4])


def brass(f, dur, amp):
    n = int(dur * SR); tt = np.arange(n) / SR
    saw = sum(np.sin(2 * np.pi * f * k * tt * (1 + 0.002 * (k % 3))) / k for k in range(1, 14))
    e = np.minimum(1, tt / 0.012) * np.exp(-tt / (dur * 0.55))
    x = lowpass(saw * e, 400 + 1600 * np.exp(-tt / 0.25))
    sub = np.sin(2 * np.pi * f / 2 * tt) * e
    tim = lowpass(noise(n), 300) * np.exp(-tt / 0.12) * 3
    return amp * (x + 0.7 * sub + tim)


def s_dundun():
    a = brass(73.42, 0.38, 1); b = brass(69.30, 1.0, 1.1)
    out = np.zeros(int(1.45 * SR)); out[:len(a)] += a
    o = int(0.36 * SR); out[o:o + len(b)] += b
    return out / np.abs(out).max() * 0.55


def chirp(f0, f1, dur):
    n = int(dur * SR); tt = np.linspace(0, 1, n)
    f = f0 + (f1 - f0) * np.sin(np.pi * tt * 0.5)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt) ** 2


def s_pajaritos():
    out = np.zeros(int(2.6 * SR))
    tcur = 0.05
    while tcur < 2.3:
        for _ in range(rng.integers(2, 5)):
            f0 = rng.uniform(2800, 4200); c = chirp(f0, f0 * rng.uniform(1.15, 1.5), rng.uniform(.05, .09))
            o = int(tcur * SR); out[o:o + len(c)] += c[: len(out) - o] * rng.uniform(.5, 1)
            tcur += rng.uniform(.07, .11)
        tcur += rng.uniform(.25, .5)
    return out * 0.13


def s_inhala():
    n = int(0.75 * SR); tt = np.linspace(0, 1, n)
    x = lowpass(noise(n), 900 + 1500 * tt) - lowpass(noise(n), 300) * 0.6
    x *= np.sin(np.pi * tt ** 0.7) ** 2
    return x / np.abs(x).max() * 0.13


def s_brillo():
    out = np.zeros(int(0.9 * SR))
    for i, f in enumerate([1568, 2093, 2637, 3136]):
        b = bell(f, 0.5, 0.25); o = int(i * 0.06 * SR); out[o:o + len(b)] += b[: len(out) - o]
    return out * 0.45


def s_foto():
    n = int(0.12 * SR)
    x = lowpass(noise(n), 3500) * env_adsr(n, .001, .012)
    y = lowpass(noise(n), 2500) * env_adsr(n, .001, .02)
    out = np.zeros(int(0.2 * SR)); out[:n] += x; o = int(0.06 * SR); out[o:o + n] += y[: len(out) - o]
    return out / np.abs(out).max() * 0.4


def marimba(f, dur=0.35, amp=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR
    return amp * (np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.12) + 0.25 * np.sin(2 * np.pi * f * 4 * tt) * np.exp(-tt / 0.03))


def s_remate():
    out = np.zeros(int(1.2 * SR))
    for i, f in enumerate([587.33, 739.99, 880.0, 1174.66]):
        m = marimba(f, 0.6 if i == 3 else 0.3); o = int(i * 0.11 * SR); out[o:o + len(m)] += m[: len(out) - o]
    return out / np.abs(out).max() * 0.3


SFX = {"timbre": s_timbre, "swoosh": s_swoosh, "zoom": s_zoom, "dundun": s_dundun, "pajaritos": s_pajaritos,
       "inhala": s_inhala, "brillo": s_brillo, "foto": s_foto, "remate": s_remate}


# ---------------------------------------------------------------- música (tropical / champeta)
def pluck(f, dur, bright=0.5):
    """Karplus-Strong: guitarra punteada."""
    n = int(dur * SR); p = max(2, int(SR / f))
    buf = rng.uniform(-1, 1, p) * (np.linspace(1, bright, p))
    out = np.empty(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * 0.996
    return out


def music(total):
    bpm = 112; beat = 60 / bpm; s16 = beat / 4
    n = int((total + 1) * SR); L = np.zeros(n); R = np.zeros(n)
    midi = lambda m: 440 * 2 ** ((m - 69) / 12)
    # D – G – A – G (una barra cada uno)
    chords = [[62, 66, 69], [67, 71, 74], [69, 73, 76], [67, 71, 74]]
    roots = [38, 43, 45, 43]
    kick = np.sin(2 * np.pi * np.cumsum(np.linspace(110, 45, int(.16 * SR))) / SR) * env_adsr(int(.16 * SR), .001, .05)
    clap_n = int(.1 * SR); clap = lowpass(noise(clap_n), 2500) * env_adsr(clap_n, .001, .025)
    sh_n = int(.05 * SR); shaker = (noise(sh_n) - lowpass(noise(sh_n), 4000)) * env_adsr(sh_n, .004, .012)
    cache = {}

    def add(sig, at, gl, gr):
        o = int(at * SR)
        if o >= n: return
        m = min(len(sig), n - o)
        L[o:o + m] += sig[:m] * gl; R[o:o + m] += sig[:m] * gr

    bar = 0; tb = 0.0
    # patrón de guitarra champetera: arpegio en semicorcheas con terceras
    gpat = [0, 2, 1, 2, 0, 2, 1, 2, 0, 2, 1, 2, 0, 1, 2, 1]
    bass_pat = [(0, 0), (3, 0), (6, 7), (8, 0), (11, 7), (14, 12)]
    while tb < total + 0.5:
        ch = chords[bar % 4]; rt = roots[bar % 4]
        for b in range(4):
            add(kick, tb + b * beat, .55, .55)
            add(shaker, tb + b * beat + 2 * s16, .10, .16)
            add(shaker, tb + b * beat + 3 * s16, .05, .09)
            add(shaker, tb + b * beat + s16, .04, .07)
        for b in (1, 3):
            add(clap, tb + b * beat + (s16 if b == 3 else 0), .14, .12)
        for i, idx in enumerate(gpat):
            if i in (5, 13) and bar % 2: continue
            note = ch[idx] + 12
            key = note
            if key not in cache: cache[key] = pluck(midi(note), .35, .3)
            sw = (s16 * 0.12) if i % 2 else 0
            add(cache[key] * (0.6 if i % 4 else 0.85), tb + i * s16 + sw, .09, .14)
        for st, iv in bass_pat:
            f = midi(rt + iv); d = s16 * 2.2; tt = np.arange(int(d * SR)) / SR
            bs = (np.sin(2 * np.pi * f * tt) + .3 * np.sin(4 * np.pi * f * tt)) * np.minimum(1, tt / .005) * np.exp(-tt / .18)
            add(bs, tb + st * s16, .30, .30)
        bar += 1; tb += 4 * beat
    return np.stack([L, R], 1)[: int(total * SR)]


# ------------------------------------------------------------------ mezcla
def load(path):
    with wave.open(str(path)) as w:
        return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768


def rms_db(x):
    return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)


N = int(T * SR)
voice = np.zeros(N)
for ln in lines:
    x = load(VO / f"{ln['id']}.wav"); o = int(ln["start"] * SR)
    voice[o:o + len(x)] += x[: N - o]
fx = np.zeros((N, 2))
for name, at, gain in sfx:
    x = SFX[name]() * gain
    o = max(0, int(at * SR)); m = min(len(x), N - o)
    fx[o:o + m, 0] += x[:m]; fx[o:o + m, 1] += x[:m]

mus = music(T)
# la música para en seco en la imagen congelada y queda el remate
fr = scenes[-1]["freeze"]
cut = int(fr * SR); mus[cut:] = 0
fadeo = int(0.04 * SR); mus[cut - fadeo:cut] *= np.linspace(1, 0, fadeo)[:, None]

# nivel: música ~20 dB por debajo de la voz (RMS durante el diálogo), sube 4 dB sin diálogo
active = np.zeros(N, bool)
for ln in lines:
    active[int(ln["start"] * SR): int((ln["start"] + ln["dur"]) * SR)] = True
v_db = rms_db(voice[active])
m_db = rms_db(mus[:cut].mean(1))
mus *= 10 ** ((v_db - 20 - m_db) / 20)
duck = np.where(active, 1.0, 10 ** (4 / 20))
k = int(0.15 * SR); duck = np.convolve(duck, np.ones(k) / k, mode="same")
mus *= duck[:, None]

mix = mus + fx + voice[:, None]
mix /= max(1.0, np.abs(mix).max() / 0.95)
fi = int(0.01 * SR); mix[:fi] *= np.linspace(0, 1, fi)[:, None]
fo = int(0.25 * SR); mix[-fo:] *= np.linspace(1, 0, fo)[:, None]
pre = ROOT / "work/mezcla_pre.wav"
with wave.open(str(pre), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())

# normaliza a -14 LUFS (TikTok) con limitador
meas = subprocess.run(["ffmpeg", "-i", str(pre), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"],
                      capture_output=True, text=True).stderr
mj = json.loads(meas[meas.rfind("{"): meas.rfind("}") + 1])
af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={mj['input_i']}:measured_TP={mj['input_tp']}:"
      f"measured_LRA={mj['input_lra']}:measured_thresh={mj['input_thresh']}:offset={mj['target_offset']}:linear=true")
(ROOT / "public").mkdir(exist_ok=True)
subprocess.run(["ffmpeg", "-y", "-i", str(pre), "-af", af, "-ar", "48000", str(ROOT / "public/mezcla.wav")],
               check=True, capture_output=True)

tl = {"fps": FPS, "total": round(T, 3), "frames": int(np.ceil(T * FPS)), "scenes": scenes, "lines": lines,
      "sfx": [{"name": a, "at": round(b, 3)} for a, b, _ in sfx],
      "music_vs_voice_db": round(rms_db((mus[:cut].mean(1))[active[:cut]]) - v_db, 1)}
(ROOT / "src/timeline.json").write_text(json.dumps(tl, ensure_ascii=False))
print(f"duración: {T:.2f}s ({tl['frames']} frames) | música vs voz: {tl['music_vs_voice_db']} dB")
for sc in scenes:
    print(f"  escena {sc['n']}: {sc['start']:6.2f} – {sc['end']:6.2f}  ({sc['end']-sc['start']:.2f}s)  {sc['clock']}")
