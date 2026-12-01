"""Prepara la foto REAL de la botella (fabuloso3x.png, fondo quitado) como sticker.

- Busca fabuloso3x.png en fabuloso3x/ o en la raíz del repo.
- No la redibuja ni la retoca: solo recorta el borde transparente, la escala y le
  pone un borde blanco tipo sticker (la sombra suave la pone Remotion).
- Escribe public/fabuloso3x_sticker.png y src/bottle.json (real: true).
Sin la foto, deja src/bottle.json con real: false (borrador con marcador gris).
"""
import json, sys
from pathlib import Path
from PIL import Image, ImageFilter, ImageChops
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
cands = [ROOT / "fabuloso3x.png", ROOT.parent / "fabuloso3x.png"]
src = next((c for c in cands if c.exists()), None)
meta = ROOT / "src/bottle.json"
out = ROOT / "public/fabuloso3x_sticker.png"

if not src:
    meta.write_text(json.dumps({"real": False, "w": 420, "h": 1100}))
    out.unlink(missing_ok=True)
    print("SIN FOTO: no encuentro fabuloso3x.png -> borrador con marcador gris")
    sys.exit(0)

im = Image.open(src)
if im.mode != "RGBA":
    im = im.convert("RGBA")
a = np.array(im.getchannel("A"))
if (a < 10).mean() < 0.05:
    sys.exit(f"ERROR: {src.name} no tiene fondo transparente (se pidió con el fondo quitado).")
im = im.crop(Image.fromarray((a > 8).astype(np.uint8) * 255).getbbox())
H = 1500
if im.height > H:
    im = im.resize((round(im.width * H / im.height), H), Image.LANCZOS)
b = max(8, round(im.height * 0.014))  # grosor del borde blanco
pad = b * 2
canvas = Image.new("RGBA", (im.width + 2 * pad, im.height + 2 * pad), (0, 0, 0, 0))
canvas.paste(im, (pad, pad), im)
alpha = canvas.getchannel("A").point(lambda v: 255 if v > 60 else 0)
grown = alpha.filter(ImageFilter.GaussianBlur(b)).point(lambda v: 255 if v > 18 else 0)
grown = grown.filter(ImageFilter.GaussianBlur(1.2))
white = Image.new("RGBA", canvas.size, (255, 255, 255, 255))
white.putalpha(grown)
sticker = Image.alpha_composite(white, canvas)
sticker = sticker.crop(sticker.getchannel("A").getbbox())
out.parent.mkdir(exist_ok=True)
sticker.save(out, optimize=True)
meta.write_text(json.dumps({"real": True, "w": sticker.width, "h": sticker.height, "source": src.name}))
print(f"OK: {src.name} {Image.open(src).size} -> sticker {sticker.size}")
