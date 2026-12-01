#!/usr/bin/env bash
# Uso: bash fabuloso3x/tools/make.sh
# Voces (edge-tts) -> línea de tiempo + efectos + música + mezcla -> botella -> render -> verificación
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$HERE"
python3 -c "import edge_tts, numpy, PIL" 2>/dev/null || pip install -q edge-tts numpy pillow
[ -d node_modules/remotion ] || npm install --silent --no-audit --no-fund
CHROME="${CHROME:-$(ls /opt/pw-browsers/chromium-*/chrome-linux64/chrome 2>/dev/null | head -1)}"
CHROME="${CHROME:-$(command -v google-chrome || command -v chromium)}"

python3 tools/voces.py
python3 tools/build.py
python3 tools/botella.py
if python3 -c "import json,sys; sys.exit(0 if json.load(open('src/bottle.json'))['real'] else 1)"; then
  OUT="fabuloso3x_tia_costena.mp4"
else
  OUT="BORRADOR_sin_botella.mp4"
  echo ">>> Falta fabuloso3x.png: se genera solo el BORRADOR con marcador gris."
fi
mkdir -p work
npx remotion render src/index.ts Fabuloso3X work/render.mp4 \
  --browser-executable="$CHROME" --chrome-mode=chrome-for-testing \
  --codec=h264 --crf=17 --pixel-format=yuv420p --audio-codec=aac --audio-bitrate=192k \
  --concurrency="$(nproc)" --log=error
ffmpeg -v error -y -i work/render.mp4 -vf "scale=in_range=full:out_range=tv,format=yuv420p" \
  -c:v libx264 -preset slow -crf 17 -profile:v high -r 30 -c:a copy -movflags +faststart "$OUT"
python3 tools/verificar.py "$OUT"
