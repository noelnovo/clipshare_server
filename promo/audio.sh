#!/bin/sh
# Downloads the music and sound effects for the promo videos.
# They come from Mixkit and are free for social media and online ads, also commercial ones.
# Not covered: music on TV, radio, CD, DVD or in video games, and sharing the files on their own.
# Licence: https://mixkit.co/license/
#   login                      music "Tech House vibes" by Alejandro Magaña (A. M.)
#   command  music "House 02" by Lily J
#   screenshot        music "Gimme that Groove!" by Michael Ramir C.
#   all                        music "Waka Floka Type" by Arulo at 129.2 beats a minute, so the video also fits "VOGUE" by Don Toliver
set -eu
cd "$(dirname "$0")"
mkdir -p public/audio; cd public/audio
for m in 130 744 872; do curl -fsSo "music-$m.mp3" "https://assets.mixkit.co/music/$m/$m.mp3"; done
for s in 2354:message 2542:key 2580:tap 1433:shutter 1490:whoosh 2918:impact 2655:punch; do
  curl -fsSo "${s#*:}.mp3" "https://assets.mixkit.co/active_storage/sfx/${s%:*}/${s%:*}-preview.mp3"
done
curl -fsSo drop-130.mp3 https://assets.mixkit.co/music/364/364.mp3
ffmpeg -nostdin -v error -y -i drop-130.mp3 -af "aresample=44100,asetrate=44100*0.99385,aresample=48000,volume='if(lt(t,14.86),2.8,1)':eval=frame" -b:a 256k drop.mp3; rm drop-130.mp3
