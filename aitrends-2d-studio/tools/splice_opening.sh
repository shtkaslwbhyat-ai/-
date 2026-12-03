#!/usr/bin/env bash
# Re-render the first T seconds of a project and splice them onto build/video_silent.mp4, then remux with build/mix.wav.
# Usage: tools/splice_opening.sh projects/<p> <T seconds> <deliverable.mp4>
set -euo pipefail
P=$1; T=$2; OUT=$3; FPS=24; W=$(mktemp -d /tmp/claude-0/splice.XXXX)
export CHROME_PATH=${CHROME_PATH:-/opt/pw-browsers/chromium}
node render.mjs --project "$P" --from 0 --to "$T" --workers 4 --format jpeg --out "$W/head.mp4" > "$W/render.log" 2>&1
F=$(python3 -c "print(round($T*$FPS))")
E2="-c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -r $FPS -an"
ffmpeg -loglevel error -y -i "$W/head.mp4" $E2 "$W/1.mp4"
ffmpeg -loglevel error -y -i "$P/build/video_silent.mp4" -vf "trim=start_frame=$F,setpts=PTS-STARTPTS" $E2 "$W/2.mp4"
N1=$(ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 "$W/1.mp4")
N2=$(ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 "$W/2.mp4")
NO=$(ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 "$P/build/video_silent.mp4")
echo "frames head=$N1 tail=$N2 sum=$((N1+N2)) original=$NO"
[ $((N1+N2)) -eq "$NO" ] || { echo "FRAME MISMATCH — not replacing"; exit 1; }
printf "file '%s'\nfile '%s'\n" "$W/1.mp4" "$W/2.mp4" > "$W/l.txt"
ffmpeg -loglevel error -y -f concat -safe 0 -i "$W/l.txt" -c copy "$W/silent.mp4"
cp "$W/silent.mp4" "$P/build/video_silent.mp4"
ffmpeg -loglevel error -y -i "$P/build/video_silent.mp4" -i "$P/build/mix.wav" -c:v libx264 -crf 22 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT"
rm -rf "$W"; echo "DONE $OUT"
