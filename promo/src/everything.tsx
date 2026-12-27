/* The general video: the chat with yourself, then every use case with its name, then the real "plusboard status". */
import { AbsoluteFill, useCurrentFrame } from "remotion"
import { CHAT_BEATS, CaseScene, ChatScene, SCENES, Win, World, ramp, soft, type Lang, type Times } from "../../site/assets/ui/scene"
import { CASES, ORDER } from "./text"
import { Grain, film } from "./film"

const T = {
  en: { ask: ["Still messaging", "yourself?"], not: ["That's not", "a clipboard."], safe: ["Device to device.", "No cloud. No account."], end: ["Copy here.", "Paste there."] },
  es: { ask: ["¿Aún te escribes", "a ti mismo?"], not: ["Eso no es", "un portapapeles."], safe: ["De equipo a equipo.", "Sin nube. Sin cuenta."], end: ["Copia aquí.", "Pega allí."] },
}
const FIRST = 9, EACH = 6, SAFE = FIRST + EACH * ORDER.length, END = SAFE + 4.5, BEATS = END + 5.5
const { b, Shot, Line, Sound, Music, Press, End } = film("house", BEATS)
export const EVERYTHING = b(BEATS)
export function Everything({ lang }: { lang: Lang }) {
  const now = useCurrentFrame(), t = T[lang], at: Times = { copy: b(1.4), land: b(3.4), hit: b(3.9), end: b(EACH) }, away = ramp(now, b(6.6), b(7.6), soft)
  return <AbsoluteFill className="dark"><Music />
    {CHAT_BEATS.map((n) => <Sound key={n} at={b(n)} file="message" volume={0.28} />)}
    <AbsoluteFill style={{ filter: away && now < b(FIRST) ? `blur(${away * 9}px) brightness(${1 - away * 0.62})` : undefined }}><Shot from={0} to={FIRST}>{(f) => <ChatScene blur f={f} beat={b(1)} length={b(FIRST)} lang={lang} />}</Shot></AbsoluteFill>
    <Line at={0} to={6.6} text={t.ask[0]} more={t.ask[1]} still /><Line at={6.8} to={FIRST} text={t.not[0]} more={t.not[1]} />
    {ORDER.map((id, i) => { const from = FIRST + i * EACH, c = SCENES[id], x = CASES[id][lang]; return <AbsoluteFill key={id}>
      <Shot from={from} to={from + EACH}>{(f) => <CaseScene blur id={id} f={f} t={at} lang={lang} />}</Shot><Line at={from} to={from + EACH} text={`${x.name}.`} more={`${x.way}.`} />
      {c.keys[0] ? <Press top={490} names={c.keys[0]} at={b(from) + at.copy} stay={20} /> : <Sound at={b(from) + at.copy} file="tap" volume={0.8} />}{c.keys[1] ? <Press top={505} names={c.keys[1]} at={b(from) + at.hit} /> : <Sound at={b(from) + at.hit} file="tap" volume={0.8} />}</AbsoluteFill> })}
    <Shot from={SAFE} to={END}>{(f) => <World blur cam={{ x: 520 - f / 8, y: 500, z: 120 + f / 3, rx: 20, ry: 11, rz: -5 }}><Win title="~" style={{ width: 1240, height: 900 }}><div className="tty"><span className="ps">~ $ </span><span className="w">{"plusboard status".slice(0, Math.max(0, Math.floor((f - 8) / 3)))}</span>{f < b(2) ? <span className="caret" /> : <>{"\ndevice:   laptop\nversion:  2.3.0-alpha\nuptime:   6h12m40s\ntoken:    false\n"}<span className="w">tls:      true</span>{"\nmode:     discover\n"}<span className="w">peers:    1 connected</span>{"\n  - desktop (desktop v2.3.0-alpha) 10.0.0.4\n"}<span className="ps">~ $ </span></>}</div></Win></World>}</Shot>
    <Line at={SAFE + 0.4} to={END} text={t.safe[0]} more={t.safe[1]} /><End from={END} line={t.end[0]} dim={t.end[1]} /><Grain /></AbsoluteFill>
}
