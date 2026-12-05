#!/usr/bin/env bash
# Uso: bash stills.sh out_dir seg1 seg2 ...   (bundle + fotogramas sueltos a escala 0.5)
set -e
cd "$(dirname "$0")/../.."
OUT="$1"; shift
mkdir -p "$OUT"
npx remotion bundle historias/mami-100pre-sabe/src/index.ts --public-dir=historias/mami-100pre-sabe/public --out-dir=/tmp/mami-bundle --log=error >/dev/null
for s in "$@"; do
  fr=$(python3 -c "print(int(round($s*30)))")
  npx remotion still /tmp/mami-bundle Cine "$OUT/f_${s}.png" --frame=$fr --browser-executable=/opt/pw-browsers/chromium --log=error --scale=0.5 >/dev/null
done
