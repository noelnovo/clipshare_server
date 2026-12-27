#!/bin/sh
# Downloads the music and sound effects for the promo videos.
# They come from Mixkit and are free for social media and online ads, also commercial ones.
# Not covered: music on TV, radio, CD, DVD or in video games, and sharing the files on their own.
# Licence: https://mixkit.co/license/
#   login                      music "Tech House vibes" by Alejandro Magaña (A. M.)
#   everything, command, code  music "House 02" by Lily J
#   screenshot, address        music "Gimme that Groove!" by Michael Ramir C.
set -eu
cd "$(dirname "$0")"
mkdir -p public/audio; cd public/audio
for m in 130 744 872; do curl -fsSo "music-$m.mp3" "https://assets.mixkit.co/music/$m/$m.mp3"; done
for s in 2354:message 2542:key 2580:tap 1433:shutter; do
  curl -fsSo "${s#*:}.mp3" "https://assets.mixkit.co/active_storage/sfx/${s%:*}/${s%:*}-preview.mp3"
done
