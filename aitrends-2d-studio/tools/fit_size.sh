#!/bin/bash
# Make a copy of a video that fits the send limit (default 390 MiB, the limit is 400).
# usage: bash tools/fit_size.sh in.mp4 out.mp4 [limit_MiB]
# If the input already fits, it is copied unchanged. Otherwise the video is re-encoded at the
# bitrate that lands ~5% under the limit (audio copied), the way ep37 was brought to 373 MB.
set -e
IN="$1"; OUT="$2"; LIM="${3:-390}"
[ -f "$IN" ] || { echo "no input: $IN"; exit 1; }
SZ=$(stat -c %s "$IN"); LIMB=$((LIM * 1048576))
if [ "$SZ" -le "$LIMB" ]; then cp "$IN" "$OUT"; echo "fits: $((SZ / 1048576)) MiB <= $LIM MiB (copied)"; exit 0; fi
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
AB=$(ffprobe -v error -select_streams a:0 -show_entries stream=bit_rate -of csv=p=0 "$IN"); AB=${AB:-192000}
VK=$(python3 -c "print(max(300, int(($LIMB*0.95*8/$DUR - $AB)/1000)))")
ffmpeg -loglevel error -y -i "$IN" -c:v libx264 -preset veryfast -b:v ${VK}k -maxrate $((VK * 137 / 100))k -bufsize $((VK * 274 / 100))k -c:a copy -movflags +faststart "$OUT"
echo "re-encoded at ${VK}k: $(( $(stat -c %s "$OUT") / 1048576 )) MiB (limit $LIM MiB)"
