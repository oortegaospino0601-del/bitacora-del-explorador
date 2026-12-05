#!/usr/bin/env bash
# Render final 1080x1920 a 30 fps. Uso: bash render.sh salida.mp4
set -e
cd "$(dirname "$0")/../.."
npx remotion render historias/mami-100pre-sabe/src/index.ts Cine "$1" \
  --public-dir=historias/mami-100pre-sabe/public \
  --browser-executable=/opt/pw-browsers/chromium \
  --codec=h264 --crf=17 --pixel-format=yuv420p --audio-codec=aac --audio-bitrate=192k \
  --concurrency=4 --log=error
