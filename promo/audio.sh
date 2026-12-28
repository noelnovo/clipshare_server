#!/bin/sh
# Downloads the music and sound effects for the promo videos.
# They come from Mixkit and are free for social media and online ads, also commercial ones.
# Not covered: music on TV, radio, CD, DVD or in video games, and sharing the files on their own.
# Licence: https://mixkit.co/license/
#   command  music "House 02" by Lily J
# Two songs come from Pixabay, and the last one is Creative Commons. Those from Pixabay are also free for social media and ads, but not to share the file on its own.
# Licence: https://pixabay.com/service/license-summary/
#   all         "Classic Old School Riff" by 331music, at 94 beats a minute instead of 100: https://pixabay.com/music/rock-classic-old-school-riff-652294/
#   login       "MONTAGEM AH" by djkiwii2, at 120 instead of 126, with a louder start: https://pixabay.com/music/instrumental-montagem-ah-555377/
#   screenshot  "Monkeys Spinning Monkeys" by Kevin MacLeod, louder and with two pauses. This one needs credit in every post:
#     "Monkeys Spinning Monkeys" Kevin MacLeod (incompetech.com), CC BY 4.0: https://creativecommons.org/licenses/by/4.0/
set -eu
cd "$(dirname "$0")"
mkdir -p public/audio; cd public/audio
curl -fsSo music-744.mp3 https://assets.mixkit.co/music/744/744.mp3
for s in 2354:message 2542:key 2580:tap 1433:shutter 1490:whoosh 2918:impact 2655:punch; do
  curl -fsSo "${s#*:}.mp3" "https://assets.mixkit.co/active_storage/sfx/${s%:*}/${s%:*}-preview.mp3"
done
get() { curl -fsSL -A Mozilla/5.0 -e https://pixabay.com/ -o "$1" "$2"; }
get rock-100.mp3 "https://cdn.pixabay.com/download/audio/2026/12/15/audio_1b82be8c05.mp3?filename=331music-classic-old-school-riff-652294.mp3"
get phonk-126.mp3 "https://cdn.pixabay.com/download/audio/2026/06/27/audio_741cee0883.mp3?filename=djkiwii2-montagem-ah-555377.mp3"
ffmpeg -nostdin -v error -y -i rock-100.mp3 -af "aresample=48000,asetrate=48000*0.94,aresample=48000" -b:a 256k rock.mp3
ffmpeg -nostdin -v error -y -i phonk-126.mp3 -af "aresample=48000,asetrate=48000*120/126,aresample=48000,volume='if(lt(t,7.59),2.8,1)':eval=frame" -b:a 256k phonk.mp3
curl -fsSL -o monkeys-raw.mp3 "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Monkeys%20Spinning%20Monkeys.mp3"
ffmpeg -nostdin -v error -y -i monkeys-raw.mp3 -af "aresample=48000,volume=11dB,volume=0:enable='between(t,2.11,3.36)+between(t,6.27,6.69)',alimiter=limit=0.9:level=0" -b:a 256k monkeys.mp3
rm rock-100.mp3 phonk-126.mp3 monkeys-raw.mp3
