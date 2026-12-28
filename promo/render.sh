#!/bin/sh
# Renders the promo videos into out/: one for each use case. English only; LANGS="en es" adds Spanish.
# The screenshot video has swear words. screenshot-clean is the same without them, for paid ads.
# PLAY=1 also makes all-play, login-play and screenshot-play, with the Google Play badge. Use them only when the app is on Google Play.
# "all" is the general video. The nomusic versions have only the sounds, to add a famous song in Instagram or TikTok:
#   all         "Back In Black" by AC/DC, with its first chord at 3.83 seconds
#   login       "Timeless" by The Weeknd and Playboi Carti, with a strong beat at 5.5 seconds
#   screenshot  "silly cat" by Carpe and sakuracloud, with a strong beat at 6.67 seconds
# Needs Node 22 or later and FFmpeg. The scenes and the texts come from the home page: site/assets/ui/scene.tsx and promo/src/text.ts.
set -eu
cd "$(dirname "$0")"
[ -d node_modules ] || npm ci
[ -d public/audio ] || ./audio.sh
[ -f public/google-play.png ] || curl -fsSo public/google-play.png https://play.google.com/intl/en_us/badges/static/images/badges/en_badge_web_generic.png
rm -rf out; mkdir out
npx remotion bundle src/index.tsx --out-dir out/bundle --log error
for l in ${LANGS:-en}; do
  for v in all all-nomusic login login-nomusic command screenshot screenshot-nomusic screenshot-clean ${PLAY:+all-play login-play screenshot-play}; do
    case "$v-$l" in all*-es|*-clean-es|*-play-es|*-nomusic-es) continue;; esac
    f="out/plusboard-$v-$l.mp4"
    npx remotion render out/bundle "$v-$l" out/raw.mp4 --log error
    # Bring all videos to the same loudness (-15.5 LUFS), and keep the peaks under the limit.
    gain=$(ffmpeg -nostdin -hide_banner -i out/raw.mp4 -af ebur128 -f null - 2>&1 | awk '$1=="I:"{i=$2} END{print -15.5-i}')
    ffmpeg -nostdin -v error -y -i out/raw.mp4 -c:v copy -af "volume=${gain}dB,aresample=192000,alimiter=limit=0.7:level=0,aresample=48000" -c:a aac -b:a 192k -movflags +faststart "$f"
    echo "$f"
  done
done
rm -rf out/bundle out/raw.mp4
