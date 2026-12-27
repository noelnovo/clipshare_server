/* One use case. The devices are the ones on the home page; this adds the music, the sounds and the end card.
   The screenshot and login videos start with how people do it today instead of the first two pictures: see photo.tsx and hand.tsx. */
import { AbsoluteFill, useCurrentFrame } from "remotion"
import { SCENES, STORY, Story, storyTimes, type CaseId, type Lang } from "../../site/assets/ui/scene"
import { CASES } from "./text"
import { FPS, Grain, SONGS, film } from "./film"
import { HAND, HandIntro } from "./hand"
import { LEO, PHOTO, PhotoIntro } from "./photo"

const SONG: Record<CaseId, keyof typeof SONGS> = { login: "tech", command: "house", screenshot: "groove" }
const early = (id: CaseId) => (id === "screenshot" ? PHOTO.end - STORY.run : id === "login" ? HAND.end - STORY.run : 0) // beats added before the story
const END = { paste: 3, more: 4, stop: 15 } // beats after the story
const beats = (id: CaseId) => STORY.end + END.stop + early(id)
const kits = Object.fromEntries(Object.entries(SONG).map(([id, song]) => [id, film(song, beats(id as CaseId))])) as Record<CaseId, ReturnType<typeof film>>
export const caseLength = (id: CaseId) => kits[id].b(beats(id))

export function CaseFilm({ id, lang, clean, play }: { id: CaseId; lang: Lang; clean?: boolean; play?: boolean }) {
  const { b, Sound, Music, Press, End } = kits[id], t = CASES[id][lang], c = SCENES[id], now = useCurrentFrame(), start = early(id) ? b(early(id) + STORY.run) - b(STORY.run) : 0, then = storyTimes(SONGS[SONG[id]].beat * FPS), f = now - start, copy = start + b(STORY.run) + b(STORY.copy), paste = start + b(STORY.run) + b(STORY.hit)
  const leo = LEO[clean ? "clean" : lang], photo = id === "screenshot", hand = id === "login"
  return <AbsoluteFill className="dark"><Music />
    {now < b(early(id) + STORY.end) + 30 && <div className="scene">{photo && now < b(PHOTO.end) ? <PhotoIntro f={now} b={b} lang={lang} talk={leo} then={then} /> : hand && now < b(HAND.end) ? <HandIntro f={now} b={b} lang={lang} then={then} /> : <Story blur id={id} f={f} beat={SONGS[SONG[id]].beat * FPS} lang={lang} lines={t} talk={photo ? [leo[2], leo[3]] : undefined} />}</div>}
    {[copy, paste].map((at, i) => c.keys[i] ? <Press key={at} at={at} /> : <Sound key={at} at={at} file="tap" volume={0.8} />)}
    {photo && <><Sound at={copy + 2} file="shutter" volume={0.4} /><Sound at={b(PHOTO.shot)} file="shutter" volume={0.7} />{[PHOTO.sent, ...PHOTO.said].map((n) => <Sound key={n} at={b(n)} file="message" volume={0.4} />)}</>}
    {hand && <><Sound at={b(HAND.sms)} file="message" volume={0.5} />{HAND.keys.map((n) => <Sound key={n} at={b(n)} file="key" volume={0.7} />)}</>}
    <Grain /><End from={early(id) + STORY.end} paste={END.paste} more={END.more} lang={lang} play={play} /></AbsoluteFill>
}
