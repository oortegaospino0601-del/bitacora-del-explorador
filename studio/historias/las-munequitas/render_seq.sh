#!/usr/bin/env bash
# Render final: secuencia JPEG -> verificación de cuadros -> MP4 con la narración
set -e
cd "$(dirname "$0")"
FR=${1:-/tmp/mun-frames}
OUT=${2:-/tmp/mun-final.mp4}
rm -rf "$FR"; mkdir -p "$FR"
npx remotion bundle src/index.ts --public-dir=public --out-dir=/tmp/mun-bundle --log=error >/dev/null
npx remotion render /tmp/mun-bundle Munequitas "$FR" --sequence --image-format=jpeg --jpeg-quality=95 \
  --browser-executable=/opt/pw-browsers/chromium --concurrency=2 --log=error
python3 finalize.py "$FR" /tmp/mun-bundle "$OUT"
