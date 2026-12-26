#!/bin/sh
# Renders the three promo videos in English and Spanish into out/.
# Needs Node 22 or later and FFmpeg. "login code" uses Remotion; the other two use HyperFrames.
set -eu
cd "$(dirname "$0")"
npm ci
[ -d public/audio ] || ./audio.sh
mkdir -p out
for l in en es; do
  npx remotion render src/index.tsx "reel-$l" "out/plusboard-login-code-$l.mp4"
  for r in developers screenshot; do
    rm -rf "out/$r"; mkdir "out/$r"
    cp -r "hyperframes/$r/." hyperframes/shared/. ../site/assets/ui/android.css "out/$r/"
    cp node_modules/gsap/dist/gsap.min.js "out/$r/assets/"
    npx hyperframes render "out/$r" --variables "{\"lang\":\"$l\"}" --quality high -o "out/plusboard-$r-$l.mp4"
  done
  # The music of this one is quieter, so bring it to the level of the others.
  ffmpeg -v error -y -i "out/plusboard-screenshot-$l.mp4" -c:v copy -af "volume=3.6dB,alimiter=limit=0.89:level=0" -c:a aac -b:a 192k -movflags +faststart out/level.mp4
  mv out/level.mp4 "out/plusboard-screenshot-$l.mp4"
done
