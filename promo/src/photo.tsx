/* How the screenshot video starts: somebody takes a photo of the screen, sends it, and Leo says what he thinks of it. */
import type { ReactNode } from "react"
import { At, CaseScene, Checkout, Tel, Words, World, mix, ramp, soft, tween, type Lang, type Times } from "../../site/assets/ui/scene"

/* Instagram and TikTok turn down paid ads with swear words, so there is also a clean version. */
export const LEO = {
  en: ["what the fuck is this", "did you take it with a toaster?", "can't see shit. send a proper screenshot", "fucking finally. it's the deploy"],
  es: ["¿pero qué coño es esto?", "¿la has hecho con una tostadora?", "no se ve una mierda. pasa una captura, anda", "joder, por fin. es el deploy"],
  clean: ["what is this??", "did you take it with a toaster?", "can't see a thing. send a proper screenshot", "finally. it's the deploy"],
}
const T = { en: ["Stop taking photos of your screen.", "This is what they get.", "Do this instead."], es: ["Deja de hacer fotos a la pantalla.", "Esto es lo que les llega.", "Haz esto."] }
/* In beats of the music: the photo, the messages, and where the story of the other videos goes on. */
export const PHOTO = { shot: 2.4, chat: 4, sent: 4.2, said: [5.6, 7, 8.5], instead: 11, end: 13.5 }
const NEVER: Times = { copy: 1e6, land: 2e6, hit: 3e6, end: 4e6 }

/* The screen as a phone sees it: crooked, washed out, with stripes and the lamp in it. "w" is its width. */
const Photo = ({ w, h, shake = 0, sent }: { w: number; h: number; shake?: number; sent?: boolean }) => <div className={sent ? "photo3 sent" : "photo3"} style={{ width: w, height: h }}>
  <div style={{ transform: `scale(${w / 1080}) translate(${-150 + shake * 9}px,${-150 - shake * 6}px) rotate(${-7 + shake * 0.5}deg) skewX(-7deg)` }}><Checkout /></div><i className="stripes" /><i className="lamp" /></div>

export function PhotoIntro({ f, b, lang, talk }: { f: number; b: (n: number) => number; lang: Lang; talk: string[] }) {
  const t = T[lang], shot = b(PHOTO.shot), g = f - b(PHOTO.chat), line = (from: number, to: number, text: string, still?: boolean) => <Words f={f - b(from)} length={b(to) - b(from)} text={text} still={still} />
  const hand = Math.min(f, shot), shake = Math.sin(hand / 11) + Math.sin(hand / 6.3) * 0.4, press = tween(f, [shot - 8, shot, shot + 10], [0, 1, 0]), flash = tween(f, [shot, shot + 2, shot + 20], [0, 1, 0]), p = f / b(PHOTO.chat)
  let scene: ReactNode
  if (g < 0) scene = <World blur cam={{ x: 665, y: 560, z: mix(-330, -270, p), rx: 13, ry: -10, rz: 3 }}>
    <div style={{ filter: "brightness(.85)" }}><Checkout /></div>
    <div className="cam3" style={{ transform: `translateZ(230px) translate(${shake * 7}px,${shake * -5}px) rotate(${-4 + shake * 0.4}deg) scale(.8)` }}><Photo w={1010} h={600} shake={shake} /><b className="focus" style={{ opacity: f > shot - 50 ? 1 : 0.45 }} /><i className="shut" style={{ transform: `scale(${1 - press * 0.2})` }} /><div className="full" style={{ background: "#fff", opacity: flash }} /></div>
  </World>
  else if (f < b(PHOTO.instead)) scene = <World blur cam={{ x: 385, y: 700 + 30 * ramp(g, 0, b(7), soft), z: mix(-40, 30, g / b(7)), rx: 16, ry: 12, rz: -4 }}><Tel title={lang === "es" ? "Guardia" : "On-call"} letter="O" sub={lang === "es" ? "Ana, Leo, tú" : "Ana, Leo, you"}>
    {(() => { const o = ramp(f, b(PHOTO.sent), b(PHOTO.sent) + 24); return <At x={134} y={262} className="bubble me" style={{ padding: 12, opacity: o, transform: `translateY(${(1 - o) * 60}px)` }}><Photo sent w={566} h={330} /></At> })()}
    <div className="leo">{PHOTO.said.map((at, i) => { const on = f - b(at), o = ramp(on, 0, 18), wait = ramp(on, -46, -32); return on >= 0 ? <div key={i} className="bubble in" style={{ opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>{i === 0 && <small>Leo</small>}{talk[i]}</div> : on > -46 && <div key={i} className="bubble in dots" style={{ opacity: wait }}>{[0, 1, 2].map((d) => <i key={d} style={{ opacity: 0.35 + 0.65 * Math.max(0, Math.sin(on / 6 - d)) }} />)}</div> })}</div>
  </Tel></World>
  else scene = <CaseScene blur id="screenshot" f={f - b(PHOTO.instead)} t={NEVER} lang={lang} view="a" />
  return <>{scene}<div className="full shade" />{line(0, PHOTO.chat, t[0], true)}{line(PHOTO.chat, PHOTO.instead, t[1])}{line(PHOTO.instead, PHOTO.end, t[2])}</>
}
