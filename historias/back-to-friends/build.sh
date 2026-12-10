#!/usr/bin/env bash
# Uso: bash build.sh <dir_trabajo>   -> narración, fotogramas, MP4 final 1080x1920 30 fps (solo voz)
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; WK="$1"; mkdir -p "$WK"
[ -f "$WK/tiempos.json" ] || python3 "$HERE/voz.py" "$HERE/guion.json" "$WK"
rm -rf "$WK/frames"; node "$HERE/render.js" "$WK/tiempos.json" "$WK/frames" 4
DUR=$(node -e "const fs=require('fs');const n=fs.readdirSync('$WK/frames').length;console.log((n/30).toFixed(3))")
ffmpeg -v error -y -framerate 30 -i "$WK/frames/f%05d.jpg" -i "$WK/narracion.wav" \
  -filter_complex "[1:a]aresample=48000,loudnorm=I=-14:TP=-1.5:LRA=9,apad[a]" -map 0:v -map "[a]" -t "$DUR" \
  -c:v libx264 -preset slow -crf 19 -maxrate 11M -bufsize 22M -pix_fmt yuv420p -profile:v high -r 30 -g 60 \
  -c:a aac -b:a 192k -ar 48000 -ac 1 -movflags +faststart "$WK/video.mp4"
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height,r_frame_rate -of compact "$WK/video.mp4"
