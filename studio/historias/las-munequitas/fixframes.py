#!/usr/bin/env python3
"""Busca fallos locales de render (bloques que cambian solo en uno o dos cuadros), re-renderiza
esos cuadros y los reemplaza si salen distintos. Repite hasta que ningún cuadro cambie.

Uso: python3 fixframes.py frames_dir bundle_dir
"""
import subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image

frames = Path(sys.argv[1]); bundle = sys.argv[2]
here = Path(__file__).resolve().parent
files = sorted(frames.glob("element-*.jpeg"))
load = lambda p: np.asarray(Image.open(p).convert("L").resize((90, 160)), dtype=np.float32)
arr = [load(f) for f in files]
checked = {}  # cuadro -> imagen pequeña que ya se confirmó estable


def blocks(x):
    return x.reshape(16, 10, 10, 9).mean(axis=(1, 3))


def suspects():
    out = set()
    n = len(arr)
    for i in range(2, n - 2):
        for k in (1, 2):
            a, b = arr[i - k], arr[i + k]
            iso = np.minimum(np.abs(arr[i] - a), np.abs(arr[i] - b)) - np.abs(a - b)
            if blocks(iso).max() > 18:
                out.add(i)
                if k == 2:
                    out.update({i - 1, i + 1})
    return sorted(i for i in out if not (i in checked and np.abs(checked[i] - arr[i]).mean() < 0.5))


def render(i):
    tmp = Path(tempfile.mkdtemp()) / "f.jpeg"
    subprocess.run(["npx", "remotion", "still", bundle, "Munequitas", str(tmp), f"--frame={i}", "--image-format=jpeg",
                    "--jpeg-quality=95", "--browser-executable=/opt/pw-browsers/chromium", "--log=error"],
                   check=True, cwd=str(here), capture_output=True)
    return i, tmp


for rnd in range(6):
    sus = suspects()
    print(f"ronda {rnd}: {len(sus)} por revisar", flush=True)
    if not sus:
        break
    changed = []
    with ThreadPoolExecutor(3) as ex:
        for i, tmp in ex.map(render, sus):
            new = load(tmp)
            if np.abs(new - arr[i]).mean() > 0.8:
                changed.append(i)
                tmp.replace(files[i])
                arr[i] = new
            checked[i] = arr[i]
    print("  reemplazados:", changed, flush=True)
    if not changed:
        break
