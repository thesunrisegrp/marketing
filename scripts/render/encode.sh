#!/bin/bash
# Join the eight chapters (rendered at 12 fps) into one 60-second silent loop at
# 24 fps, with motion interpolation, plus a still for each chapter.
set -e
SRC=${SRC:-/tmp/r2/film12}
OUT=${OUT:-/home/user/marketing/public/film}
SEQ=/tmp/r2/seq
CH="dawn shapes promise halo colour metal eternity trilogy"
mkdir -p "$OUT" "$SEQ"
find "$SEQ" -name '*.jpg' -delete
k=0; i=1
for c in $CH; do
  for f in $(ls "$SRC/$c"/f*.jpg | sort | head -90); do
    ln -s "$(readlink -f "$f")" "$SEQ/$(printf %05d $k).jpg"; k=$((k+1))
  done
  ffmpeg -loglevel error -y -i "$SRC/$c/f0045.jpg" -q:v 3 "$OUT/$(printf %02d $i).jpg"
  i=$((i+1))
done
ffmpeg -loglevel error -y -framerate 12 -i "$SEQ/%05d.jpg" \
  -vf "hqdn3d=2:2:6:6,minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1" \
  -c:v libx264 -preset slow -crf 28 -pix_fmt yuv420p -movflags +faststart -an \
  "$OUT/film.mp4"
ls -la "$OUT"
