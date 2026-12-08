"""Genera la narración por frases con Kokoro y escribe timings.json + voz.wav (48 kHz)."""
import json, re, sys
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
from kokoro_onnx import Kokoro
G = json.load(open('guion.json'))
k = Kokoro('/tmp/kokoro/kokoro-v1.0.onnx', '/tmp/kokoro/voices-v1.0.bin')
SR = 24000
lead = 0.08  # la voz arranca casi en el segundo 0
pieces = [np.zeros(int(lead*SR), np.float32)]
t = lead
out = []
for L in G['lines']:
    a, sr = k.create(L.get('tts', L['text']), voice=G['voice'], speed=G['speed'], lang='es')
    assert sr == SR
    a = a.astype(np.float32)
    # recorta silencio de bordes
    thr = 0.01 * np.abs(a).max()
    nz = np.where(np.abs(a) > thr)[0]
    a = a[max(0, nz[0]-240): nz[-1]+480]
    d = len(a)/SR
    words = L['text'].split()
    # pesos por letras (+ pausas por puntuación) para repartir el tiempo de cada palabra
    w = [len(re.sub(r'[^\wáéíóúñü]', '', x, flags=re.I)) + 2.5 + (3 if re.search(r'[.,:;…?!]$', x) else 0) for x in words]
    tot = sum(w); acc = 0; ws = []
    for x, wi in zip(words, w):
        s0 = t + d*acc/tot; acc += wi; ws.append({'w': x, 'start': round(s0, 3), 'end': round(t + d*acc/tot, 3)})
    out.append({'id': L['id'], 'text': L['text'], 'start': round(t, 3), 'end': round(t+d, 3), 'words': ws})
    pieces.append(a); pieces.append(np.zeros(int(L['pause']*SR), np.float32))
    t += d + L['pause']
    print(f"{L['id']:8s} {out[-1]['start']:6.2f} -> {out[-1]['end']:6.2f}  ({d:.2f}s)")
y = np.concatenate(pieces)
y = y / np.abs(y).max() * 0.89
y48 = resample_poly(y, 2, 1).astype(np.float32)
sf.write('voz.wav', y48, 48000)
json.dump({'total': round(t + 0.6, 3), 'lines': out}, open('timings.json', 'w'), ensure_ascii=False, indent=1)
print('total', t)
