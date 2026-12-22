#!/usr/bin/env bash
# Fetches the clips of the home film at the best size on offer, then cuts it.
set -u
mkdir -p out/film /tmp/clips
: > out/film/log.txt
pip install -q --break-system-packages opencv-python-headless numpy 2>&1 | tail -1
while read -r id file; do
  [[ -z "$id" || "$id" == \#* ]] && continue
  f="/tmp/clips/$id.mp4"
  for s in uhd_2160_3840_60fps 2160_3840_60fps uhd_1440_2560_60fps 1440_2560_60fps hd_1080_1920_60fps; do
    u="https://videos.pexels.com/video-files/$id/${file}-$s.mp4"
    [[ "$s" != *hd_* ]] && u="https://videos.pexels.com/video-files/$id/${file}_$s.mp4"
    if curl -fsSL --retry 2 --max-time 400 -o "$f" "$u" 2>/dev/null && ffprobe -v error "$f" >/dev/null 2>&1; then
      echo "$id $u $(stat -c %s "$f")" | tee -a out/film/log.txt; break
    fi
    rm -f "$f"
  done
done < studio/film.txt
python3 studio/film.py "$(cat studio/mode.txt)" 2>&1 | tee -a out/film/log.txt
