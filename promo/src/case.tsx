/* One use case. The story is the one on the home page; this adds the music, the sounds and the end card. */
import { AbsoluteFill, useCurrentFrame } from "remotion"
import { SCENES, STORY, Story, type CaseId, type Lang } from "../../site/assets/ui/scene"
import { CASES } from "./text"
import { FPS, Grain, SONGS, film } from "./film"

const SONG: Record<CaseId, keyof typeof SONGS> = { login: "tech", command: "house", screenshot: "groove", code: "house", address: "groove" }
const BEATS = 27
export const caseLength = (id: CaseId) => film(SONG[id], BEATS).b(BEATS)
const kits = Object.fromEntries(Object.entries(SONG).map(([id, song]) => [id, film(song, BEATS)])) as Record<CaseId, ReturnType<typeof film>>

export function CaseFilm({ id, lang }: { id: CaseId; lang: Lang }) {
  const { b, Sound, Music, Press, End } = kits[id], t = CASES[id][lang], c = SCENES[id], f = useCurrentFrame(), copy = b(STORY.run) + b(STORY.copy), paste = b(STORY.run) + b(STORY.hit)
  return <AbsoluteFill className="dark"><Music />
    {f < b(STORY.end) && <div className="scene"><Story blur id={id} f={f} beat={SONGS[SONG[id]].beat * FPS} lang={lang} lines={t} /></div>}
    {[copy, paste].map((at, i) => c.keys[i] ? <Press key={at} at={at} /> : <Sound key={at} at={at} file="tap" volume={0.8} />)}
    {id === "screenshot" && <Sound at={copy + 2} file="shutter" volume={0.4} />}
    <End from={STORY.end} line={`${t.name}.`} dim={`${t.way}.`} /><Grain /></AbsoluteFill>
}
