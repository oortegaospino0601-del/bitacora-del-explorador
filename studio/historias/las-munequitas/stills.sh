#!/usr/bin/env bash
# Uso: bash stills.sh out_dir seg1 seg2 ...   (bundle + fotogramas a escala 0.5)
set -e
cd "$(dirname "$0")"
OUT="$1"; shift
mkdir -p "$OUT"
npx remotion bundle src/index.ts --public-dir=public --out-dir=/tmp/mun-bundle --log=error >/dev/null
for s in "$@"; do
  fr=$(python3 -c "print(int(round($s*30)))")
  npx remotion still /tmp/mun-bundle Munequitas "$OUT/f_${s}.png" --frame=$fr --browser-executable=/opt/pw-browsers/chromium --log=error --scale=0.5 >/dev/null &
  while [ "$(jobs -r | wc -l)" -ge 3 ]; do wait -n; done
done
wait
cd "$OUT" && python3 -c "
import sys,glob
from PIL import Image
fs=sorted(glob.glob('f_*.png'),key=lambda p: float(p[2:-4]))
ims=[Image.open(p) for p in fs]
n=len(ims); cols=min(4,n); rows=(n+cols-1)//cols
w,h=ims[0].size
sheet=Image.new('RGB',(cols*w,rows*h),'black')
for i,im in enumerate(ims): sheet.paste(im,((i%cols)*w,(i//cols)*h))
sheet.save('sheet.jpg',quality=88)
"
