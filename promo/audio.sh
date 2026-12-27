#!/bin/sh
# Downloads the music and sound effects for the promo videos.
# They come from Mixkit and are free for social media and online ads, also commercial ones.
# Not covered: music on TV, radio, CD, DVD or in video games, and sharing the files on their own.
# Licence: https://mixkit.co/license/
#   login                      music "Tech House vibes" by Alejandro Magaña (A. M.)
#   command  music "House 02" by Lily J
#   screenshot        music "Gimme that Groove!" by Michael Ramir C.
#   all                        music "The Duel" by Michael Ramir C., 6.5 % faster, so the video also fits "Back In Black" (93.7 beats a minute)
set -eu
cd "$(dirname "$0")"
mkdir -p public/audio; cd public/audio
for m in 130 744 872; do curl -fsSo "music-$m.mp3" "https://assets.mixkit.co/music/$m/$m.mp3"; done
for s in 2354:message 2542:key 2580:tap 1433:shutter 1490:whoosh 2918:impact; do
  curl -fsSo "${s#*:}.mp3" "https://assets.mixkit.co/active_storage/sfx/${s%:*}/${s%:*}-preview.mp3"
done
curl -fsSo duel-88.mp3 https://assets.mixkit.co/music/817/817.mp3
ffmpeg -nostdin -v error -y -i duel-88.mp3 -af "aresample=44100,asetrate=44100*1.0648,aresample=48000" -b:a 256k duel.mp3; rm duel-88.mp3
