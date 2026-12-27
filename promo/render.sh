#!/bin/sh
# Renders the promo videos into out/: one for each use case, and one that shows them all. English only; LANGS="en es" adds Spanish.
# The screenshot video has swear words. screenshot-clean is the same without them, for paid ads.
# Needs Node 22 or later and FFmpeg. The scenes and the texts come from the home page: site/assets/ui/scene.tsx and site/data/cases.json.
set -eu
cd "$(dirname "$0")"
[ -d node_modules ] || npm ci
[ -d public/audio ] || ./audio.sh
rm -rf out; mkdir out
npx remotion bundle src/index.tsx --out-dir out/bundle --log error
for l in ${LANGS:-en}; do
  for v in everything login command screenshot screenshot-clean code address; do
    [ "$v-$l" = screenshot-clean-es ] && continue
    f="out/plusboard-$v-$l.mp4"
    npx remotion render out/bundle "$v-$l" out/raw.mp4 --log error
    # Bring all videos to the same loudness (-15.5 LUFS), and keep the peaks under the limit.
    gain=$(ffmpeg -nostdin -hide_banner -i out/raw.mp4 -af ebur128 -f null - 2>&1 | awk '$1=="I:"{i=$2} END{print -15.5-i}')
    ffmpeg -nostdin -v error -y -i out/raw.mp4 -c:v copy -af "volume=${gain}dB,aresample=192000,alimiter=limit=0.7:level=0,aresample=48000" -c:a aac -b:a 192k -movflags +faststart "$f"
    echo "$f"
  done
done
rm -rf out/bundle out/raw.mp4
