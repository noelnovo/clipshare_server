#!/bin/sh
# Renders the six promo videos in English and Spanish into out/.
# Needs Node 22 or later and FFmpeg. "developers" and "screenshot" use HyperFrames; the others use Remotion.
# public/site.jpg is a picture of the home page. Take a new one when the page changes.
set -eu
cd "$(dirname "$0")"
npm ci
[ -d public/audio ] || ./audio.sh
mkdir -p out
for l in en es; do
  for v in login-code phones laptops everything; do
    npx remotion render src/index.tsx "$v-$l" "out/plusboard-$v-$l.mp4"
    # Bring the videos to the same loudness, and keep the peaks under the limit.
    case $v in laptops) g=2 ;; phones) g=1 ;; *) g=0.3 ;; esac
    ffmpeg -nostdin -v error -y -i "out/plusboard-$v-$l.mp4" -c:v copy -af "volume=${g}dB,alimiter=limit=0.8:level=0" -c:a aac -b:a 192k -movflags +faststart out/level.mp4
    mv out/level.mp4 "out/plusboard-$v-$l.mp4"
  done
  for r in developers screenshot; do
    rm -rf "out/$r"; mkdir "out/$r"
    cp -r "hyperframes/$r/." hyperframes/shared/. ../site/assets/ui/android.css "out/$r/"
    cp node_modules/gsap/dist/gsap.min.js public/site.jpg "out/$r/assets/"
    npx hyperframes render "out/$r" --variables "{\"lang\":\"$l\"}" --quality high -o "out/plusboard-$r-$l.mp4"
  done
done
