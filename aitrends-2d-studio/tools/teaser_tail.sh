#!/usr/bin/env bash
# Re-render a project from its first changed shot to the end and splice it onto build/video_silent.mp4,
# then remix the sound and mux. Used after tools/replace_teaser.py + build_shots.py + fix_opening.py.
# Usage: tools/teaser_tail.sh projects/<p> <old shots.json> <deliverable.mp4>
set -euo pipefail
P=$1; OLD=$2; OUT=$3; FPS=24; W=$(mktemp -d /tmp/claude-0/tail.XXXX)
export CHROME_PATH=${CHROME_PATH:-/opt/pw-browsers/chromium}
T=$(python3 - "$OLD" "$P/story/shots.json" <<'EOF'
import json, sys
o = json.load(open(sys.argv[1]))["shots"]; n = json.load(open(sys.argv[2]))["shots"]
k = next((i for i, (a, b) in enumerate(zip(o, n)) if a != b), min(len(o), len(n)))
k = max(0, k - 1)  # one shot earlier, so a transition into the changed shot is re-rendered too
print(n[k]["start"])
EOF
)
F=$(python3 -c "print(round($T*$FPS))"); T0=$(python3 -c "print($F/$FPS)")
echo "re-render from ${T0}s (frame $F)"
node render.mjs --project "$P" --from "$T0" --workers 4 --format jpeg --out "$W/tail.mp4" > "$W/render.log" 2>&1
E2="-c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -r $FPS -an"
ffmpeg -loglevel error -y -i "$P/build/video_silent.mp4" -vf "trim=end_frame=$F,setpts=PTS-STARTPTS" $E2 "$W/1.mp4"
ffmpeg -loglevel error -y -i "$W/tail.mp4" $E2 "$W/2.mp4"
printf "file '%s'\nfile '%s'\n" "$W/1.mp4" "$W/2.mp4" > "$W/l.txt"
ffmpeg -loglevel error -y -f concat -safe 0 -i "$W/l.txt" -c copy "$W/silent.mp4"
mv "$W/silent.mp4" "$P/build/video_silent.mp4"
python3 audio/mix.py --project "$P" --video /nonexistent.mp4 > "$W/mix.log" 2>&1
ffmpeg -loglevel error -y -i "$P/build/video_silent.mp4" -i "$P/build/mix.wav" -c:v libx264 -crf 22 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT"
echo "video $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$P/build/video_silent.mp4")  mix $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$P/build/mix.wav")"
rm -rf "$W"; echo "DONE $OUT"
