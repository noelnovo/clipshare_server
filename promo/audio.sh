#!/bin/sh
# Downloads the music and sound effects for the promo videos.
# They come from Mixkit and are free for social media and online ads, also commercial ones.
# Not covered: music on TV, radio, CD, DVD or in video games, and sharing the files on their own.
# Licence: https://mixkit.co/license/
#   login code, everything   music "Tech House vibes" by Alejandro Magaña (A. M.)
#   developers, laptops      music "House 02" by Lily J
#   screenshot, phones       music "Gimme that Groove!" by Michael Ramir C.
set -eu
cd "$(dirname "$0")"
A=public/audio H=hyperframes/shared/assets/audio
mkdir -p "$A" "$H"
music() { curl -fsSo "$2/music-$1.mp3" "https://assets.mixkit.co/music/$1/$1.mp3"; }
music 130 "$A"; music 744 "$H"; music 872 "$H"
cp "$H"/music-*.mp3 "$A/"
for s in 2354:message 2542:key 946:wrong 1464:swoosh 2580:tap 2870:done 2357:pop 1433:shutter; do
  curl -fsSo "$A/${s#*:}.mp3" "https://assets.mixkit.co/active_storage/sfx/${s%:*}/${s%:*}-preview.mp3"
  cp "$A/${s#*:}.mp3" "$H/"
done
