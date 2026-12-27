/* One use case: where the thing is, where you need it, copy, paste, done. */
import { AbsoluteFill } from "remotion"
import { CaseScene, SCENES, type CaseId, type Lang, type Times } from "../../site/assets/ui/scene"
import { CASES } from "./text"
import { Grain, SONGS, film } from "./film"

const COPY = { en: "Copy.", es: "Copia." }, PASTE = { en: "Paste.", es: "Pega." }
const SONG: Record<CaseId, keyof typeof SONGS> = { login: "tech", command: "house", screenshot: "groove", code: "house", address: "groove" }
const NEED = 3.5, RUN = 6.5, END = 21, BEATS = 27
export const caseLength = (id: CaseId) => film(SONG[id], BEATS).b(BEATS)
const kits = Object.fromEntries(Object.entries(SONG).map(([id, song]) => [id, film(song, BEATS)])) as Record<CaseId, ReturnType<typeof film>>

export function CaseFilm({ id, lang }: { id: CaseId; lang: Lang }) {
  const { b, Shot, Line, Sound, Music, Press, End } = kits[id], t = CASES[id][lang], c = SCENES[id], run = b(RUN)
  const at: Times = { copy: b(3), land: b(7), hit: b(8.5), end: b(END - RUN) }, still: Times = { copy: 1e6, land: 2e6, hit: 3e6, end: 4e6 }
  return <AbsoluteFill className="dark"><Music />
    <Shot from={0} to={NEED}>{(f) => <CaseScene blur id={id} f={f} t={still} lang={lang} view="a" />}</Shot><Line at={0} to={NEED} text={t.at} still />
    <Shot from={NEED} to={RUN}>{(f) => <CaseScene blur id={id} f={f} t={still} lang={lang} view="b" />}</Shot><Line at={NEED} to={RUN} text={t.need} />
    <Shot from={RUN} to={END}>{(f) => <CaseScene blur id={id} f={f} t={at} lang={lang} />}</Shot>
    <Line at={RUN + 0.6} to={RUN + 6} text={COPY[lang]} /><Line at={RUN + 7} to={RUN + 10.4} text={PASTE[lang]} /><Line at={RUN + 10.5} to={END} text={t.done} />
    {c.keys[0] ? <Press names={c.keys[0]} at={run + at.copy} /> : <Sound at={run + at.copy} file="tap" volume={0.8} />}{c.keys[1] ? <Press names={c.keys[1]} at={run + at.hit} /> : <Sound at={run + at.hit} file="tap" volume={0.8} />}
    {id === "screenshot" && <Sound at={run + at.copy + 2} file="shutter" volume={0.4} />}
    <End from={END} line={`${t.name}.`} dim={`${t.way}.`} /><Grain /></AbsoluteFill>
}
