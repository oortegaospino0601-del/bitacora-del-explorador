"""Genera (o toma de voces/) el audio de cada línea del guion.

Salida por línea en work/voces/<id>.wav (48 kHz mono, silencios recortados) y
work/voces/<id>.json con: duración, palabras con tiempos (s) y envolvente de
volumen por frame (30 fps) para la sincronía de boca.

Si existe voces/escenaN_<personaje>[_x].mp3 (o voces/<id>.mp3) se usa ese audio
y los tiempos de palabra se reparten por número de letras.
Uso: python3 tools/voces.py [--force]
"""
import asyncio, json, re, ssl, subprocess, sys, wave
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
G = json.loads((ROOT / "tools/guion.json").read_text())
OUT = ROOT / "voces_tts"; OUT.mkdir(parents=True, exist_ok=True)
USER = ROOT / "voces"
FPS = 30
SR = 48000
TEMPO = 1.08          # acelera un poco sin cambiar el tono (ritmo rápido)
PAUSA_COMA = 0.13     # pausa máxima tras coma (s)
PAUSA_PUNTO = 0.24    # pausa máxima tras punto, ! o ? (s)
FORCE = "--force" in sys.argv


def sh(cmd):
    subprocess.run(cmd, check=True, capture_output=True)


def tts_text(line):
    t = line.get("tts", line["text"])
    for k, v in G["subs"].items():
        t = re.sub(rf"(?<!\w){re.escape(k)}(?!\w)", v, t)
    return t


def display_tokens(text):
    return [w for w in text.split() if re.search(r"\w", w)]


def tts_count(tok):
    core = re.sub(r"[^\w]", "", tok)
    return len(G["subs"][core].split()) if core in G["subs"] else 1


async def edge(line, mp3):
    import edge_tts, edge_tts.network as n, edge_tts.communicate as c
    ctx = ssl.create_default_context(cafile="/root/.ccr/ca-bundle.crt")
    n.SSL_CTX = ctx; c.SSL_CTX = ctx
    v = G["voices"][line["speaker"]]
    com = edge_tts.Communicate(tts_text(line), v["voice"], rate=line.get("rate", v["rate"]),
                               pitch=v["pitch"], boundary="WordBoundary")
    words = []
    with open(mp3, "wb") as f:
        async for ch in com.stream():
            if ch["type"] == "audio":
                f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                words.append({"w": ch["text"], "start": ch["offset"] / 1e7,
                              "end": (ch["offset"] + ch["duration"]) / 1e7})
    return words


def load_wav(path):
    with wave.open(str(path)) as w:
        return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768


def save_wav(path, x):
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())


def compress_pauses(x, tw, toks):
    """Acorta silencios largos entre palabras (sin silencios muertos)."""
    # puntuación final de cada límite TTS, según el token visible que lo cierra
    ends = []
    for t in toks:
        n = tts_count(t)
        ends += [""] * (n - 1) + [t[-1] if t[-1] in ",.!?:;" else ""]
    if len(ends) != len(tw):
        return x, tw
    cuts = []
    for i in range(len(tw) - 1):
        gap = tw[i + 1]["start"] - tw[i]["end"]
        lim = PAUSA_PUNTO if ends[i] in ".!?" else PAUSA_COMA
        if gap > lim + 0.02:
            mid = (tw[i]["end"] + tw[i + 1]["start"]) / 2
            cut = gap - lim
            cuts.append((mid - cut / 2, mid + cut / 2))
    if not cuts:
        return x, tw
    keep, last = [], 0
    xf = int(0.01 * SR)
    for c0, c1 in cuts:
        keep.append(x[int(last * SR):int(c0 * SR)])
        last = c1
    keep.append(x[int(last * SR):])
    out = keep[0]
    for k in keep[1:]:
        if len(out) > xf and len(k) > xf:
            r = np.linspace(0, 1, xf)
            out = np.concatenate([out[:-xf], out[-xf:] * (1 - r) + k[:xf] * r, k[xf:]])
        else:
            out = np.concatenate([out, k])
    def shift(t):
        return t - sum(min(max(t - c0, 0), c1 - c0) for c0, c1 in cuts) - xf / SR * sum(1 for c0, _ in cuts if t > c0)
    for w in tw:
        w["start"] = shift(w["start"]); w["end"] = shift(w["end"])
    return out, tw


def user_file(line):
    cands = [USER / f"{line['id']}.mp3", USER / (line["id"].replace("e", "escena", 1) + ".mp3")]
    m = re.match(r"e(\d)_(\w+?)(_[a-z])?$", line["id"])
    if m and not m.group(3):
        cands.append(USER / f"escena{m.group(1)}_{m.group(2)}.mp3")
    return next((c for c in cands if c.exists()), None)


def process(line):
    lid = line["id"]
    js = OUT / f"{lid}.json"
    if js.exists() and not FORCE:
        return json.loads(js.read_text())
    raw = OUT / f"{lid}_raw.wav"
    src = user_file(line)
    if src:
        sh(["ffmpeg", "-y", "-i", str(src), "-ac", "1", "-ar", str(SR), str(raw)])
        tw = None
    else:
        mp3 = OUT / f"{lid}.mp3"
        tw = asyncio.run(edge(line, mp3))
        sh(["ffmpeg", "-y", "-i", str(mp3), "-af", f"atempo={TEMPO}", "-ac", "1", "-ar", str(SR), str(raw)])
        for w in tw:
            w["start"] /= TEMPO; w["end"] /= TEMPO
    x = load_wav(raw)
    # recorte de silencios (umbral relativo)
    win = SR // 100
    rms = np.sqrt(np.convolve(x ** 2, np.ones(win) / win, mode="same"))
    thr = max(rms.max() * 0.04, 1e-4)
    idx = np.where(rms > thr)[0]
    a = max(0, idx[0] - int(0.03 * SR)); b = min(len(x), idx[-1] + int(0.06 * SR))
    x = x[a:b]
    if tw:
        for w in tw:
            w["start"] -= a / SR; w["end"] -= a / SR
        x, tw = compress_pauses(x, tw, display_tokens(line["text"]))
        a = 0
    x = x / (np.abs(x).max() + 1e-9) * 0.89
    fade = int(0.008 * SR); x[:fade] *= np.linspace(0, 1, fade); x[-fade:] *= np.linspace(1, 0, fade)
    save_wav(OUT / f"{lid}.wav", x)
    dur = len(x) / SR
    off = a / SR
    toks = display_tokens(line["text"])
    words = []
    if tw and sum(tts_count(t) for t in toks) == len(tw):
        i = 0
        for t in toks:
            n = tts_count(t)
            seg = tw[i:i + n]; i += n
            words.append({"w": t, "start": max(0, seg[0]["start"]), "end": min(dur, seg[-1]["end"])})
    else:
        if tw:
            print(f"  aviso {lid}: {len(tw)} límites TTS vs {len(toks)} palabras, reparto proporcional")
        lens = np.array([len(re.sub(r'[^\w]', '', t)) + 1 for t in toks], float)
        edges = np.concatenate([[0], np.cumsum(lens)]) / lens.sum() * dur
        words = [{"w": t, "start": float(edges[i]), "end": float(edges[i + 1])} for i, t in enumerate(toks)]
    # envolvente por frame para la boca
    hop = SR // FPS
    nfr = int(np.ceil(len(x) / hop))
    env = np.array([np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2) + 1e-12) for i in range(nfr)])
    env = np.clip(env / (np.percentile(env, 95) + 1e-9), 0, 1)
    data = {"id": lid, "dur": dur, "words": words, "env": [round(float(e), 3) for e in env],
            "source": "voces/" + src.name if src else "edge-tts"}
    js.write_text(json.dumps(data, ensure_ascii=False))
    raw.unlink()
    return data


if __name__ == "__main__":
    tot = 0
    for line in G["lines"]:
        d = process(line)
        tot += d["dur"]
        print(f"{line['id']:10s} {d['dur']:5.2f}s  {d['source']}  " + " ".join(w["w"] for w in d["words"]))
    print(f"voz total: {tot:.2f}s")
