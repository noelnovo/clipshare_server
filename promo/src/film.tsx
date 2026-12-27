/* What the videos add to the scenes: music, sounds, captions, keys and the end card. Times are in beats of the music. */
import type { CSSProperties, ReactNode } from "react"
import { Img, AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion"
import "@fontsource-variable/inter/wght.css"
import "@fontsource-variable/jetbrains-mono/wght.css"
import "../../site/assets/ui/scene.css"
import "./film.css"
import { Keys, Words, mix, ramp, soft, tween, type Lang } from "../../site/assets/ui/scene"

const wait = delayRender("fonts")
const brand = new FontFace("M PLUS 1", `url(${staticFile("m-plus-1-latin-wght-normal.woff2")})`, { weight: "100 900" })
Promise.all([brand.load().then((f) => (document.fonts as unknown as Set<FontFace>).add(f)), ...["500 20px 'Inter Variable'", "500 20px 'JetBrains Mono Variable'"].map((f) => document.fonts.load(f))]).then(() => continueRender(wait))

export const FPS = 60
export const SONGS = { house: { file: "music-744", start: 12.068, beat: 0.4884 }, tech: { file: "music-130", start: 10.274, beat: 0.4933 }, groove: { file: "music-872", start: 12.343, beat: 0.535 }, drop: { file: "drop", start: 11.161, beat: 0.4644 } }
const ADDRESS = "plusboard.noelnovo.dev", BYE = { en: { big: ["Copy here.", "Paste there."], small: "Free for Windows, Linux and Android" }, es: { big: ["Copia aquí.", "Pega allí."], small: "Gratis para Windows, Linux y Android" } }
export function film(song: keyof typeof SONGS, total: number) {
  const { file, start, beat } = SONGS[song], b = (n: number) => Math.round(n * beat * FPS)
  /* A shot. Its content gets the frame number counted from the start of the shot. */
  function Shot({ from, to, children }: { from: number; to: number; children: (f: number) => ReactNode }) {
    const f = useCurrentFrame()
    return f < b(from) || f >= b(to) ? null : <AbsoluteFill><div className="scene">{children(f - b(from))}</div><AbsoluteFill className="shade" /></AbsoluteFill>
  }
  function Line({ at, to, text, more, still }: { at: number; to: number; text: string; more?: string; still?: boolean }) {
    return <div className="scene"><Words f={useCurrentFrame() - b(at)} length={b(to) - b(at)} text={text} more={more} still={still} /></div>
  }
  const Sound = ({ at, file, volume = 0.5 }: { at: number; file: string; volume?: number }) => <Sequence from={Math.max(0, Math.round(at))} layout="none"><Audio src={staticFile(`audio/${file}.mp3`)} volume={volume * 0.8} /></Sequence>
  const Music = () => <Audio src={staticFile(`audio/${file}.mp3`)} trimBefore={Math.round(start * FPS)} volume={(n) => tween(n, [0, 8, b(total) - 90, b(total) - 4], [0, 0.4, 0.4, 0])} />
  /* The sound of the keys, and the keys themselves if "names" is given. */
  function Press({ names, at, stay }: { names?: string[]; at: number; stay?: number }) {
    const f = useCurrentFrame()
    return <>{names && <div className="scene" style={{ "--keys": "490px" } as CSSProperties}><Keys names={names} f={f} at={at} stay={stay} /></div>}{[-4, 2].map((d) => <Sound key={d} at={at + d} file="key" volume={0.8} />)}</>
  }
  /* The end of every video: the home page comes up, the address is pasted in the browser, and it stays there to be read.
     "paste" and "more" are beats after "from". "play" adds the Google Play badge. Google allows it only for apps that people can already get there. */
  function End({ from, paste, more, lang = "en", play }: { from: number; paste: number; more: number; lang?: Lang; play?: boolean }) {
    const at = b(from), f = useCurrentFrame() - at, put = b(from + paste) - at, wide = b(from + more) - at, t = BYE[lang]
    const sounds = <><Sound at={at - 28} file="whoosh" volume={0.45} /><Press at={at + put} /><Sound at={at + wide - 36} file="whoosh" volume={0.3} /></>
    if (f < 0) return sounds
    const up = ramp(f, 0, 30), open = ramp(f, wide, wide + 28) * (play ? 610 : 430), come = ramp(f, 14, 42), go = ramp(f, put - 24, put, soft), hit = f >= put ? Math.exp(-(f - put) / 9) : 0
    const pulse = [230, 345].reduce((s, n) => s + tween(f, [n, n + 8, n + 34], [0, 1, 0], soft), 0)
    return <>{sounds}<AbsoluteFill className="visit" style={{ transform: `translateY(${(1 - up) * 1920}px)` }}>
      <Img src={staticFile("site.jpg")} style={{ position: "absolute", left: 0, top: 440 + open, width: 1080 }} />
      <div className="band" style={{ height: open }}><b>{t.big[0]}<br />{t.big[1]}</b><span>{t.small}</span>{play && <Img className="badge" src={staticFile("google-play.png")} />}</div>
      <div className="bar"><div className="address" style={{ transform: `scale(${1 + hit * 0.035 + pulse * 0.03})` }}><svg viewBox="0 0 24 24"><rect x="4" y="10.5" width="16" height="10" rx="1.5" /><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5" /></svg>{f >= put ? ADDRESS : <i style={{ opacity: f % 60 < 34 ? 1 : 0 }} />}</div></div>
      {f >= 14 && f < put + 22 && <div className="drop" style={{ opacity: Math.min(1, come * 2) * (1 - ramp(f, put + 4, put + 22)), transform: `translate(${mix(0, 26, go)}px,${mix(980 + (1 - come) * 300, 348, go)}px) translate(-50%,-50%) rotate(${mix(-4, 0, go)}deg) scale(${mix(1.12, 1, go)})` }}>{ADDRESS}</div>}
    </AbsoluteFill></>
  }
  return { b, Shot, Line, Sound, Music, Press, End }
}
export const Grain = () => { const f = useCurrentFrame(); return <AbsoluteFill className="grain" style={{ backgroundPosition: `${(f * 71) % 256}px ${(f * 113) % 256}px` }} /> }
