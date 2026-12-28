#!/bin/sh
# Downloads the music and sound effects for the promo videos.
# They come from Mixkit and are free for social media and online ads, also commercial ones.
# Not covered: music on TV, radio, CD, DVD or in video games, and sharing the files on their own.
# Licence: https://mixkit.co/license/
#   login                      music "Tech House vibes" by Alejandro Magaña (A. M.)
#   command  music "House 02" by Lily J
#   screenshot        music "Gimme that Groove!" by Michael Ramir C.
# The general video ("all") uses "Classic Old School Riff" by 331music, from Pixabay, at 94 beats a minute instead of 100.
# Also free for social media and ads, but not to share the file on its own.
# Song: https://pixabay.com/music/rock-classic-old-school-riff-652294/   Licence: https://pixabay.com/service/license-summary/
set -eu
cd "$(dirname "$0")"
mkdir -p public/audio; cd public/audio
for m in 130 744 872; do curl -fsSo "music-$m.mp3" "https://assets.mixkit.co/music/$m/$m.mp3"; done
for s in 2354:message 2542:key 2580:tap 1433:shutter 1490:whoosh 2918:impact 2655:punch; do
  curl -fsSo "${s#*:}.mp3" "https://assets.mixkit.co/active_storage/sfx/${s%:*}/${s%:*}-preview.mp3"
done
curl -fsSL -A Mozilla/5.0 -e https://pixabay.com/ -o rock-100.mp3 "https://cdn.pixabay.com/download/audio/2026/12/15/audio_1b82be8c05.mp3?filename=331music-classic-old-school-riff-652294.mp3"
ffmpeg -nostdin -v error -y -i rock-100.mp3 -af "aresample=48000,asetrate=48000*0.94,aresample=48000" -b:a 256k rock.mp3; rm rock-100.mp3
