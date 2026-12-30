# Renders every build given, two Blenders at a time, and exports each video as soon as its own frames are complete.
#   bash render-all.sh FRAMES_FOLDER build build ...     (run it again to carry on: finished frames and videos are kept)
#   SAMPLES=40 bash render-all.sh ...                    slower, looks the same (24 is the default)
cd "$(dirname "$0")"; R=$1; shift; BL="/c/Program Files/Blender Foundation/Blender 5.3/blender.exe"; PYT="/c/Program Files/Blender Foundation/Blender 5.3/5.3/python/bin/python.exe"; SAMPLES=${SAMPLES:-24}; export R BL PYT SAMPLES
last(){ node -p "JSON.parse(require('fs').readFileSync('timing/$1.json')).T.last"; }
name(){ node -p "JSON.parse(require('fs').readFileSync('builds.json','utf8')).$1.nick"; }
part(){ mkdir -p "$R/$1"; "$BL" -b -P scene.py -- $1 anim $2 $3 "$R/$1" 100 $SAMPLES > "$R/$1-$2.log" 2>&1; }
finish(){ b=$1; n=$(last $b); out="../output/$(name $b)"; [ -e "$out.mp4" ] && return; mkdir -p "$R/$b-titles"
  if [ $(ls "$R/$b-titles" | wc -l) -lt $n ]; then h=$((n/2))
    node capture.mjs "titles.html?b=$b" "$R/$b-titles" 1080x1920 1 $h & p1=$!; node capture.mjs "titles.html?b=$b" "$R/$b-titles" 1080x1920 $((h+1)) $n & p2=$!; wait $p1 $p2; fi
  "$PYT" sound.py $b "$R/$b.wav" > "$R/$b-sound.log" 2>&1
  while [ $(ls "$R/$b" 2>/dev/null | grep -c png) -lt $n ] || [ -n "$(find "$R/$b" -name '*.png' -size -100k)" ]; do sleep 10; [ -e "$R/stopped" ] && { echo "$b NOT exported: frames missing"; return; }; done; sleep 4
  bash edit.sh "$R/$b" "$R/$b-titles" "$R/$b.wav" "$out.tmp.mp4" > "$R/$b-edit.log" 2>&1 && mv "$out.tmp.mp4" "$out.mp4" && echo "$b exported" || echo "$b FAILED, see $b-edit.log"; }
export -f last name part finish; rm -f "$R/stopped"
(for b in "$@"; do n=$(last $b); [ $(ls "$R/$b" 2>/dev/null | grep -c png) -ge $n ] && continue
  for a in $(seq 1 126 $n); do e=$((a+125)); echo "$b $a $((e<n?e:n))"; done; done | xargs -r -P 2 -L 1 bash -c 'part $0 $1 $2'; sleep 60; touch "$R/stopped") & rp=$!
printf '%s\n' "$@" | xargs -P 2 -L 1 bash -c 'finish $0'; wait $rp
