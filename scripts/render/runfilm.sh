#!/bin/bash
# Render the film at 12 fps in short chunks, one process each, to keep memory flat.
cd /tmp/r2
for ch in dawn shapes promise halo colour metal eternity trilogy; do
  for s in 0 30 60; do
    W=1280 H=720 SPP=24 FPS=12 OUT=/tmp/r2/film12 FSTART=$s FEND=$((s+30)) nice -n 5 python3 film.py $ch >> fl_film12.log 2>&1
  done
done
echo FILMDONE >> fl_film12.log
