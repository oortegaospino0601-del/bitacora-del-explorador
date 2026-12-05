#!/usr/bin/env bash
# Render definitivo: secuencia JPEG -> revisión de cuadros corruptos -> MP4 1080x1920 30 fps.
# Uso: bash render_seq.sh salida.mp4
set -e
cd "$(dirname "$0")/../.."
FR=/tmp/mami-frames; rm -rf "$FR"; mkdir -p "$FR"
npx remotion bundle historias/mami-100pre-sabe/src/index.ts --public-dir=historias/mami-100pre-sabe/public --out-dir=/tmp/mami-bundle --log=error >/dev/null
npx remotion render /tmp/mami-bundle Cine "$FR" --sequence --image-format=jpeg --jpeg-quality=95 \
  --browser-executable=/opt/pw-browsers/chromium --concurrency=2 --log=error
python3 historias/mami-100pre-sabe/finalize.py "$FR" /tmp/mami-bundle "$1"
