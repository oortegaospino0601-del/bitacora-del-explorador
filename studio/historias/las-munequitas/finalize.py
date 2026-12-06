#!/usr/bin/env python3
"""Detecta fotogramas corruptos en una secuencia JPEG, los re-renderiza y codifica el MP4.

Uso: python3 finalize.py frames_dir bundle_dir salida.mp4
Un fotograma es sospechoso si difiere mucho de sus dos vecinos mientras los vecinos
se parecen entre sí (parpadeo de un solo cuadro).
"""
import subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image

frames = Path(sys.argv[1]); bundle = sys.argv[2]; out = sys.argv[3]
files = sorted(frames.glob("element-*.jpeg"))
def small(p):
    return np.asarray(Image.open(p).convert("L").resize((135, 240)), dtype=np.float32)

def title(p):
    # zona del título del reproductor (HTML encima de la escena): igual en todos los cuadros sanos
    a = np.asarray(Image.open(p).convert("L").crop((400, 230, 840, 262)), dtype=np.float32)
    return a - np.median(a)

REF = None

def scan():
    global REF
    arr = [small(f) for f in files]
    tit = [title(f) for f in files]
    if REF is None:
        REF = np.median(np.stack(tit[:: 29]), axis=0)
    d = np.array([np.abs(x - REF).mean() for x in tit])
    loc = np.array([np.median(d[max(0, i - 6): i + 7]) for i in range(len(d))])
    bad = {}
    for i in range(len(d)):
        if d[i] - loc[i] > 3.0:
            bad[i] = ("titulo", round(float(d[i] - loc[i]), 1))
    for i in range(1, len(arr) - 1):
        a = np.abs(arr[i] - arr[i - 1]).mean()
        b = np.abs(arr[i] - arr[i + 1]).mean()
        c = np.abs(arr[i - 1] - arr[i + 1]).mean()
        if min(a, b) > 9 and min(a, b) > 2.5 * c + 3 and i not in bad:
            bad[i] = ("vecinos", round(float(a), 1), round(float(b), 1), round(float(c), 1))
    return sorted(bad.items())

for rnd in range(8):
    bad = scan()
    print(f"ronda {rnd}: {len(bad)} sospechosos {bad[:20]}", flush=True)
    if not bad:
        break
    for i, _info in bad:
        f = files[i]
        subprocess.run(["npx", "remotion", "still", bundle, "Munequitas", str(f), f"--frame={i}", "--image-format=jpeg",
                        "--jpeg-quality=95", "--browser-executable=/opt/pw-browsers/chromium", "--log=error"],
                       check=True, cwd=str(Path(__file__).resolve().parent))
subprocess.run(["ffmpeg", "-y", "-v", "error", "-framerate", "30", "-i", str(frames / "element-%04d.jpeg"),
                "-i", str(Path(__file__).parent / "public" / "narration.wav"),
                "-af", "loudnorm=I=-12:TP=-1.0:LRA=8,aresample=48000,apad", "-c:v", "libx264", "-preset", "slow", "-crf", "17",
                "-pix_fmt", "yuv420p", "-profile:v", "high", "-movflags", "+faststart",
                "-c:a", "aac", "-b:a", "192k", "-ac", "2", "-shortest", out], check=True)
print("MP4:", out)
