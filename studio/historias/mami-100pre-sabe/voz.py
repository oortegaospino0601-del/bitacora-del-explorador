#!/usr/bin/env python3
"""Narración con la voz de la cuenta (Kokoro em_alex) + tiempos por palabra.

Uso: python3 voz.py guion.json salida_dir
Genera salida_dir/narration.wav (mono 24 kHz, sin música) y salida_dir/timings.json.
Los tiempos de cada palabra se reparten por número de fonemas y se anclan a las
pausas reales detectadas en el audio (comas, dos puntos, puntos suspensivos).
"""
import json, re, sys
from pathlib import Path
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

SR = 24000
VOICE, SPEED = "em_alex", 1.04
KDIR = Path("/tmp/kokoro")


def trim(x, thr=0.008):
    idx = np.where(np.abs(x) > thr)[0]
    if len(idx) == 0:
        return x
    pad = int(0.035 * SR)
    return x[max(0, idx[0] - pad): min(len(x), idx[-1] + pad)]


def pauses(x, min_len=0.11, thr=0.012):
    """Intervalos de silencio internos (inicio, fin) en segundos."""
    win = int(0.01 * SR)
    n = len(x) // win
    rms = np.sqrt(np.mean(x[: n * win].reshape(n, win) ** 2, axis=1))
    quiet = rms < thr
    out, i = [], 0
    while i < n:
        if quiet[i]:
            j = i
            while j < n and quiet[j]:
                j += 1
            if (j - i) * 0.01 >= min_len and i > 5 and j < n - 5:
                out.append((i * 0.01, j * 0.01))
            i = j
        else:
            i += 1
    return out


def clean(w):
    return re.sub(r"[^\wáéíóúüñÁÉÍÓÚÜÑ]", "", w)


def main():
    spec = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    out = Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
    k = Kokoro(str(KDIR / "kokoro-v1.0.onnx"), str(KDIR / "voices-v1.0.bin"))
    tok = k.tokenizer
    pieces, timings = [np.zeros(int(0.08 * SR), np.float32)], []
    cursor = 0.08
    for i, s in enumerate(spec["sentences"]):
        spoken = s.get("tts") or s["text"].replace("«", "").replace("»", "")
        a, sr = k.create(spoken, voice=VOICE, speed=s.get("speed", SPEED), lang="es")
        x = trim(np.asarray(a, np.float32))
        dur = len(x) / SR
        words = s["text"].split()
        wts = []
        for w in words:
            ph = tok.phonemize(clean(w) or w, lang="es") if clean(w) else ""
            wts.append(max(1.0, len(ph)) + 0.6)
        # puntos de ruptura: palabras que terminan en puntuación de pausa
        brk = [j for j, w in enumerate(words[:-1]) if re.search(r"[,;:.…?!»]$", w)]
        ps = pauses(x)
        # emparejar cada ruptura con la pausa más cercana a su posición estimada
        tot = sum(wts)
        est = np.cumsum(wts) / tot * dur
        anchors = {}
        used = set()
        for j in brk:
            if not ps:
                break
            cand = [(abs((p0 + p1) / 2 - est[j]), q) for q, (p0, p1) in enumerate(ps) if q not in used]
            if not cand:
                break
            d, q = min(cand)
            if d < 0.7:
                used.add(q); anchors[j] = ps[q]
        # repartir por segmentos entre anclas
        seg_bounds, startw, t0 = [], 0, 0.0
        for j in sorted(anchors):
            seg_bounds.append((startw, j, t0, anchors[j][0]))
            startw, t0 = j + 1, anchors[j][1]
        seg_bounds.append((startw, len(words) - 1, t0, dur))
        wt = []
        for a0, a1, s0, s1 in seg_bounds:
            sub = wts[a0:a1 + 1]; st = sum(sub); c = s0
            for jj, w in zip(range(a0, a1 + 1), sub):
                d = (s1 - s0) * w / st
                wt.append({"w": words[jj], "start": round(cursor + c, 3), "end": round(cursor + c + d, 3)})
                c += d
        start, end = cursor, cursor + dur
        pieces.append(x)
        gap = s.get("gap", 0.34 if i < len(spec["sentences"]) - 1 else 0.0)
        pieces.append(np.zeros(int(gap * SR), np.float32))
        timings.append({"id": s["id"], "text": s["text"], "start": round(start, 3), "end": round(end, 3), "words": wt})
        print(f"{i+1:2d} {s['id']:10s} {dur:5.2f}s  start {start:5.2f}  pausas {len(ps)} anclas {len(anchors)}/{len(brk)}")
        cursor = end + gap
    nar = np.concatenate(pieces)
    sf.write(str(out / "narration.wav"), nar, SR)
    total = len(nar) / SR
    (out / "timings.json").write_text(json.dumps({"sentences": timings, "voiceEnd": round(total, 3)}, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"voz total {total:.2f}s")


if __name__ == "__main__":
    main()
