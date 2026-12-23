#!/usr/bin/env bash
# Runs one job of studio/jobs.txt: scout, stills, grabs, looksheets, loops,
# film-tall, film-left, film-center, film-right, photosheets, photofinal.
set -u
job="$1"
mkdir -p out/film out/logs /tmp/clips
log="out/logs/$job.txt"; : > "$log"
say() { echo "$*" | tee -a "$log"; }
pip install -q --break-system-packages opencv-python-headless numpy 2>&1 | tail -1
good() { ffprobe -v error "$1" >/dev/null 2>&1; }
get() { curl -fsSL --retry 2 --max-time 400 -o "$2" "$1" 2>/dev/null && good "$2"; }

fetch_film() { # the clips of the home film, at the best size on offer
  while read -r id file; do
    [[ -z "$id" || "$id" == \#* ]] && continue
    [[ "$job" == rolls ]] && ! grep -q "$id" studio/rolls.txt && continue
    f="/tmp/clips/$id.mp4"; [[ -s "$f" ]] && continue
    code=$(curl -sL -o "$f" --max-time 400 -w '%{http_code} %{size_download} %{url_effective}' "https://www.pexels.com/download/video/$id/")
    if good "$f"; then say "$id original $code"; continue; fi
    say "$id download page: $code"; rm -f "$f"
    for s in uhd_1440_2560_60fps 1440_2560_60fps hd_1080_1920_60fps; do
      u="https://videos.pexels.com/video-files/$id/${file}-$s.mp4"
      [[ "$s" != *hd_* ]] && u="https://videos.pexels.com/video-files/$id/${file}_$s.mp4"
      get "$u" "$f" && { say "$id $u $(stat -c %s "$f")"; break; }
      rm -f "$f"
    done
  done < studio/film.txt
}

scout() { # size, length and sixteen frames of every candidate
  mkdir -p out/scout; : > out/scout.csv
  while read -r id src; do
    [[ -z "$id" || "$id" == \#* ]] && continue
    f="/tmp/clips/$id.mp4"; ok=""
    if [[ "$src" == http* ]]; then get "$src" "$f" && ok="$src"; else
      for s in uhd_2560_1440_25fps uhd_1440_2560_25fps uhd_2732_1440_25fps uhd_1440_2732_25fps hd_1920_1080_25fps hd_1080_1920_25fps uhd_2560_1440_30fps uhd_1440_2560_30fps hd_1920_1080_30fps hd_1080_1920_30fps uhd_2560_1440_24fps uhd_1440_2560_24fps hd_1920_1080_24fps hd_1080_1920_24fps uhd_2560_1440_60fps uhd_1440_2560_60fps hd_1920_1080_60fps hd_1080_1920_60fps hd_1080_2048_25fps hd_2048_1080_25fps hd_1920_1080_50fps hd_1080_1920_50fps hd_1280_720_25fps hd_720_1280_25fps; do
        u="https://videos.pexels.com/video-files/$id/$id-$s.mp4"
        curl -fsI --max-time 20 "$u" >/dev/null 2>&1 && get "$u" "$f" && ok="$u" && break
      done
    fi
    [[ -z "$ok" ]] && { echo "$id,missing" >> out/scout.csv; continue; }
    q() { ffprobe -v error -select_streams v:0 -show_entries "$1" -of default=nk=1:nw=1 "$f" </dev/null | head -1; }
    w=$(q stream=width); h=$(q stream=height); d=$(q format=duration)
    echo "$id,$w,$h,$(q stream=r_frame_rate),$d,$ok" >> out/scout.csv
    if (( w > h )); then tw=400; t=4x4; else tw=250; t=8x2; fi
    ffmpeg -nostdin -v error -y -i "$f" -vf "fps=16/$d,scale=$tw:-2,tile=$t:padding=4" -frames:v 1 -q:v 4 "out/scout/$id.jpg"
  done < studio/scout.txt
}

fetch_loops() { # the clips of the short loops: id and address
  while read -r id src; do
    [[ -z "$id" || "$id" == \#* ]] && continue
    f="/tmp/clips/$id.mp4"; [[ -s "$f" ]] && continue
    get "https://www.pexels.com/download/video/$id/" "$f" || get "$src" "$f" || { say "$id not found"; rm -f "$f"; continue; }
    say "$id $(stat -c %s "$f")"
  done < studio/loopclips.txt
}

near() { # other clips of the same shoot: one picture of each address that exists
  mkdir -p out/near; : > out/near.csv
  while read -r from to; do
    [[ -z "$from" || "$from" == \#* ]] && continue
    for id in $(seq "$from" "$to"); do
      u=$(curl -sIL --max-time 25 -o /dev/null -w '%{http_code} %{url_effective}' "https://www.pexels.com/download/video/$id/")
      [[ "$u" == 200* ]] || { sleep 0.4; continue; }
      u="${u#200 }"
      ffmpeg -nostdin -v error -y -ss 3 -i "$u" -frames:v 1 -vf scale=-2:480 -q:v 4 "out/near/$id.jpg" && echo "$id,$u" >> out/near.csv
      sleep 0.4
    done
  done < studio/near.txt
}

say "== $job"
case "$job" in
  near) near ;;
  scout) scout ;;
  photo*) python3 studio/photos.py "$job" 2>&1 | tee -a "$log" ;;
  look*|loop*) fetch_loops; python3 studio/film.py "$job" 2>&1 | tee -a "$log" ;;
  *) fetch_film; python3 studio/film.py "$job" 2>&1 | tee -a "$log" ;;
esac
