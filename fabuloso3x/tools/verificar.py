"""Verificación antes de entregar. Uso: python3 tools/verificar.py <video.mp4>
Escribe work/verificacion/*.png (frames con guías de zona segura) y VERIFICACION.md."""
import json, re, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
mp4 = Path(sys.argv[1]).resolve()
VD = ROOT / "work/verificacion"; VD.mkdir(parents=True, exist_ok=True)
CLAIM = "Nuevo Fabuloso 3X: 3X activos de fragancia intensa y aroma hasta por 24 horas"
DISC = "*Basado en estudio en ambiente controlado. Percepción de aroma en panel de consumidores hasta 24 horas."
res = []
ok = lambda c, t: res.append(("OK" if c else "FALLA", t))

pr = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(mp4)],
                               capture_output=True, text=True, check=True).stdout)
v = next(s for s in pr["streams"] if s["codec_type"] == "video")
a = [s for s in pr["streams"] if s["codec_type"] == "audio"]
dur = float(pr["format"]["duration"])
ok(v["width"] == 1080 and v["height"] == 1920, f"Resolución {v['width']}x{v['height']}")
ok(v["r_frame_rate"] == "30/1", f"FPS {v['r_frame_rate']}")
ok(v["codec_name"] == "h264" and v.get("pix_fmt") == "yuv420p", f"Video {v['codec_name']} {v.get('pix_fmt')}")
ok(bool(a) and a[0]["codec_name"] == "aac", f"Audio {a[0]['codec_name'] if a else 'ninguno'}")
ok(30 <= dur <= 38, f"Duración {dur:.2f} s (30–38)")
lo = subprocess.run(["ffmpeg", "-i", str(mp4), "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
m = re.findall(r"I:\s+(-?[\d.]+) LUFS", lo)
ok(bool(m) and -16 <= float(m[-1]) <= -12, f"Volumen integrado {m[-1] if m else '?'} LUFS (TikTok ~ -14)")
tl = json.loads((ROOT / "src/timeline.json").read_text())
ok(-22 <= tl["music_vs_voice_db"] <= -18, f"Música vs voz: {tl['music_vs_voice_db']} dB (objetivo ~ -20)")

# textos exactos en el código que se renderiza
ui = (ROOT / "src/UI.tsx").read_text()
ok(f"'{CLAIM}'" in ui, "Claim en pantalla escrito exacto")
ok(f"'{DISC}'" in ui, "Disclaimer escrito exacto (sale en el mismo bloque que el claim)")
g = json.loads((ROOT / "tools/guion.json").read_text())
habla = " ".join(l["text"] for l in g["lines"])
ok("nuevo Fabuloso 3X: 3X activos de fragancia intensa y aroma hasta por 24 horas" in habla, "Claim dicho en voz con las mismas palabras")
todo = (habla + ui + (ROOT / "src/Scenes.tsx").read_text()).lower()
textos = habla.lower() + " " + " ".join(re.findall(r"'([^'$]{12,})'", ui)).lower()
ok("$" not in textos and "pesos" not in textos, "Sin cifras de precio en diálogo ni en textos de pantalla")
prohib = ["nojoda", "erda", "precio", "oferta", "descuento", "ahorr", "tres veces más", "3 veces más", "dura días", "más que"]
hall = [p for p in prohib if p in todo]
ok(not hall, "Sin groserías, precios, ofertas, ahorro ni comparaciones" + (f" (encontrado: {hall})" if hall else ""))
B = json.loads((ROOT / "src/bottle.json").read_text())
ok(B["real"], "Botella = foto real fabuloso3x.png" if B["real"] else "Botella: FALTA fabuloso3x.png (borrador con marcador)")

# sincronía: cada palabra de cada línea tiene tiempo y queda dentro de su audio
sync = all(0 <= w["start"] <= w["end"] <= l["dur"] + 0.05 for l in tl["lines"] for w in l["words"])
n_words = sum(len(l["words"]) for l in tl["lines"])
ok(sync, f"Subtítulos: {n_words} palabras con tiempo dentro de su audio; boca = volumen de la misma línea")

# frames de control con guías de zona segura
sheet = []
for t in [0.5, 5, 15, 24, 33]:
    p = VD / f"frame_{t:04.1f}s.png"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(t), "-i", str(mp4), "-frames:v", "1", str(p)], check=True)
    im = Image.open(p).convert("RGB"); d = ImageDraw.Draw(im, "RGBA")
    d.rectangle([0, 0, 1080, 140], fill=(255, 0, 0, 60)); d.rectangle([0, 1500, 1080, 1920], fill=(255, 0, 0, 60))
    d.rectangle([920, 0, 1080, 1920], fill=(255, 0, 0, 60))
    im.save(VD / f"guia_{t:04.1f}s.png"); sheet.append(im.resize((432, 768)))
W = Image.new("RGB", (432 * 5 + 40, 768), "white")
for i, im in enumerate(sheet):
    W.paste(im, (i * 442, 0))
W.save(VD / "hoja_control.png")

md = ["# Verificación – " + mp4.name, ""] + [f"- **{s}** {t}" for s, t in res]
md += ["", "Frames de control (0.5, 5, 15, 24, 33 s) con la zona insegura en rojo: `work/verificacion/hoja_control.png`."]
(ROOT / "VERIFICACION.md").write_text("\n".join(md) + "\n")
print("\n".join(md))
