#!/usr/bin/env bash
# Looks at every candidate clip: size, length and nine frames of each.
set -u
mkdir -p out/scout /tmp/clips
: > out/scout.csv
try() { curl -fsSL --retry 2 --max-time 240 -o "$2" "$1" 2>/dev/null && ffprobe -v error "$2" >/dev/null 2>&1; }
while read -r id src; do
  [[ -z "$id" || "$id" == \#* ]] && continue
  f="/tmp/clips/$id.mp4"
  ok=""
  if [[ "$src" == http* ]]; then
    try "$src" "$f" && ok="$src"
    if [[ -z "$ok" && "$src" == *mixkit* ]]; then u="${src/-1080/-720}"; try "$u" "$f" && ok="$u"; fi
  else
    for s in uhd_2732_1440_25fps uhd_1440_2732_25fps uhd_2560_1440_25fps uhd_1440_2560_25fps hd_1920_1080_25fps hd_1080_1920_25fps uhd_2560_1440_30fps uhd_1440_2560_30fps hd_1920_1080_30fps hd_1080_1920_30fps uhd_2560_1440_24fps uhd_1440_2560_24fps hd_1920_1080_24fps hd_1080_1920_24fps hd_1080_2048_25fps hd_2048_1080_25fps uhd_2560_1440_50fps uhd_1440_2560_50fps hd_1920_1080_50fps hd_1080_1920_50fps uhd_2560_1440_60fps uhd_1440_2560_60fps hd_1920_1080_60fps hd_1080_1920_60fps; do
      u="https://videos.pexels.com/video-files/$id/$id-$s.mp4"
      if curl -fsI --max-time 20 "$u" >/dev/null 2>&1; then try "$u" "$f" && ok="$u" && break; fi
    done
  fi
  if [[ -z "$ok" ]]; then echo "$id,missing" >> out/scout.csv; continue; fi
  w=$(ffprobe -v error -select_streams v:0 -show_entries stream=width -of default=nk=1:nw=1 "$f" </dev/null | head -1)
  h=$(ffprobe -v error -select_streams v:0 -show_entries stream=height -of default=nk=1:nw=1 "$f" </dev/null | head -1)
  r=$(ffprobe -v error -select_streams v:0 -show_entries stream=r_frame_rate -of default=nk=1:nw=1 "$f" </dev/null | head -1)
  d=$(ffprobe -v error -show_entries format=duration -of default=nk=1:nw=1 "$f" </dev/null | head -1)
  echo "$id,$w,$h,$r,$d,$ok" >> out/scout.csv
  if (( w > h )); then tw=480; t=3x3; else tw=300; t=5x2; fi
  n=$([[ $t == 3x3 ]] && echo 9 || echo 10)
  ffmpeg -nostdin -v error -y -i "$f" -vf "fps=$n/$d,scale=$tw:-2,tile=$t:padding=4" -frames:v 1 -q:v 4 "out/scout/$id.jpg"
done < studio/clips.txt
cat out/scout.csv
