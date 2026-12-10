"""Narración con la voz Dora (Kokoro ef_dora, velocidad 1.1), la misma de los videos anteriores.
Uso: python3 voz.py guion.json salida_dir
Genera narracion.wav (24 kHz) y tiempos.json (inicio/fin por frase y por palabra)."""
import json, re, sys, os
from pathlib import Path
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

KOK = Path(os.environ.get("KOKORO_DIR", "/tmp/kokoro"))
SR = 24000
spec = json.load(open(sys.argv[1]))
out = Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
k = Kokoro(str(KOK / "kokoro-v1.0.onnx"), str(KOK / "voices-v1.0.bin"))

def trim(x, thr=0.006):
    idx = np.where(np.abs(x) > thr)[0]
    if len(idx) == 0: return x
    pad = int(0.03 * SR)
    return x[max(0, idx[0] - pad): idx[-1] + pad]

def pauses(x):
    """Silencios internos (>110 ms) -> lista de (ini, fin) en segundos."""
    win = int(0.01 * SR)
    n = len(x) // win
    e = np.sqrt((x[:n * win].reshape(n, win) ** 2).mean(1))
    quiet = e < 0.012
    res, i = [], 0
    while i < n:
        if quiet[i]:
            j = i
            while j < n and quiet[j]: j += 1
            if (j - i) >= 11 and i > 5 and j < n - 5:
                res.append((i * win / SR, j * win / SR))
            i = j
        else:
            i += 1
    return res

def weight(w):
    core = re.sub(r"[^\wáéíóúñü]", "", w.lower())
    v = len(re.findall(r"[aeiouáéíóúü]+", core)) or 1
    return v * 1.0 + len(core) * 0.18

def word_times(text, start, dur, pz):
    words = text.split()
    # cortes de frase en signos de puntuación fuerte: asignarlos a las pausas detectadas
    breaks = [i for i, w in enumerate(words[:-1]) if re.search(r"[,.:;…?]$", w)]
    segs = []  # (primer_idx, ultimo_idx, t0, t1)
    pz = sorted(pz, key=lambda p: p[1] - p[0], reverse=True)[:len(breaks)]
    pz.sort()
    # emparejar pausas con los cortes más cercanos por proporción
    tot = sum(weight(w) for w in words)
    cum = np.cumsum([weight(w) for w in words]) / tot
    used = []
    for p in pz:
        mid = (p[0] + p[1]) / 2 / dur
        taken = [u[0] for u in used]
        cands = [b for b in breaks if b not in taken and abs(cum[b] - mid) < 0.2]
        best = min(cands, key=lambda b: abs(cum[b] - mid), default=None)
        if best is not None: used.append((best, p))
    used.sort()
    bounds, t = [], 0.0
    first = 0
    for b, p in used:
        segs.append((first, b, t, p[0])); first = b + 1; t = p[1]
    segs.append((first, len(words) - 1, t, dur))
    res = []
    for a, b, t0, t1 in segs:
        ws = words[a:b + 1]; wt = [weight(w) for w in ws]; s = sum(wt)
        c = t0
        for w, x in zip(ws, wt):
            d = (t1 - t0) * x / s
            res.append({"w": w, "start": round(start + c, 3), "end": round(start + c + d, 3)})
            c += d
    return res

pieces = [np.zeros(int(0.12 * SR), np.float32)]
cursor = 0.12
lines = []
for ln in spec["lines"]:
    said = ln.get("tts", ln["text"])
    x, sr = k.create(said, voice=spec["voice"], speed=spec["speed"], lang="es")
    x = trim(np.asarray(x, np.float32))
    d = len(x) / SR
    pz = pauses(x)
    lines.append({"id": ln["id"], "text": ln["text"], "hl": ln.get("hl", []), "start": round(cursor, 3), "end": round(cursor + d, 3),
                  "words": word_times(ln["text"], cursor, d, pz)})
    pieces.append(x)
    gap = ln.get("gap", 0.22)
    pieces.append(np.zeros(int(gap * SR), np.float32))
    cursor += d + gap
    print(f"{ln['id']} {d:5.2f}s pausas={[(round(a,2),round(b,2)) for a,b in pz]}")
audio = np.concatenate(pieces)
sf.write(out / "narracion.wav", audio, SR)
json.dump({"duration": round(len(audio) / SR, 3), "lines": lines}, open(out / "tiempos.json", "w"), ensure_ascii=False, indent=1)
print("total", round(len(audio) / SR, 2))
