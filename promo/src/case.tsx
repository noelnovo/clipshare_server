/* One use case. The story is the one on the home page; this adds the music, the sounds and the end card.
   The screenshot video starts with its own story instead of the first two pictures: see photo.tsx. */
import { AbsoluteFill, useCurrentFrame } from "remotion"
import { SCENES, STORY, Story, type CaseId, type Lang } from "../../site/assets/ui/scene"
import { CASES } from "./text"
import { FPS, Grain, SONGS, film } from "./film"
import { LEO, PHOTO, PhotoIntro } from "./photo"

const SONG: Record<CaseId, keyof typeof SONGS> = { login: "tech", command: "house", screenshot: "groove", code: "house", address: "groove" }
const early = (id: CaseId) => (id === "screenshot" ? PHOTO.end - STORY.run : 0) // beats added before the story
const beats = (id: CaseId) => 27 + early(id)
const kits = Object.fromEntries(Object.entries(SONG).map(([id, song]) => [id, film(song, beats(id as CaseId))])) as Record<CaseId, ReturnType<typeof film>>
export const caseLength = (id: CaseId) => kits[id].b(beats(id))

export function CaseFilm({ id, lang, clean }: { id: CaseId; lang: Lang; clean?: boolean }) {
  const { b, Sound, Music, Press, End } = kits[id], t = CASES[id][lang], c = SCENES[id], now = useCurrentFrame(), start = b(early(id)), f = now - start, copy = start + b(STORY.run) + b(STORY.copy), paste = start + b(STORY.run) + b(STORY.hit)
  const leo = LEO[clean ? "clean" : lang], photo = id === "screenshot"
  return <AbsoluteFill className="dark"><Music />
    {f < b(STORY.end) && <div className="scene">{photo && now < b(PHOTO.end) ? <PhotoIntro f={now} b={b} lang={lang} talk={leo} /> : <Story blur id={id} f={f} beat={SONGS[SONG[id]].beat * FPS} lang={lang} lines={t} talk={photo ? [leo[2], leo[3]] : undefined} />}</div>}
    {[copy, paste].map((at, i) => c.keys[i] ? <Press key={at} at={at} /> : <Sound key={at} at={at} file="tap" volume={0.8} />)}
    {photo && <><Sound at={copy + 2} file="shutter" volume={0.4} /><Sound at={b(PHOTO.shot)} file="shutter" volume={0.7} />{[PHOTO.sent, ...PHOTO.said].map((n) => <Sound key={n} at={b(n)} file="message" volume={0.4} />)}</>}
    <End from={early(id) + STORY.end} line={`${t.name}.`} dim={`${t.way}.`} /><Grain /></AbsoluteFill>
}
