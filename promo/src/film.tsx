/* What the videos add to the scenes: music, sounds, captions, keys and the end card. Times are in beats of the music. */
import type { CSSProperties, ReactNode } from "react"
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion"
import "@fontsource-variable/inter/wght.css"
import "@fontsource-variable/jetbrains-mono/wght.css"
import "../../site/assets/ui/scene.css"
import "./film.css"
import { Keys, Logo, linear, ramp, tween } from "../../site/assets/ui/scene"

const wait = delayRender("fonts")
const brand = new FontFace("M PLUS 1", `url(${staticFile("m-plus-1-latin-wght-normal.woff2")})`, { weight: "100 900" })
Promise.all([brand.load().then((f) => (document.fonts as unknown as Set<FontFace>).add(f)), ...["500 20px 'Inter Variable'", "500 20px 'JetBrains Mono Variable'"].map((f) => document.fonts.load(f))]).then(() => continueRender(wait))

export const FPS = 60
export const SONGS = { house: { file: "music-744", start: 12.068, beat: 0.4884 }, tech: { file: "music-130", start: 10.274, beat: 0.4933 }, groove: { file: "music-872", start: 12.343, beat: 0.535 } }
export function film(song: keyof typeof SONGS, total: number) {
  const { file, start, beat } = SONGS[song], b = (n: number) => Math.round(n * beat * FPS)
  /* A shot. Its content gets the frame number counted from the start of the shot. */
  function Shot({ from, to, children }: { from: number; to: number; children: (f: number) => ReactNode }) {
    const f = useCurrentFrame()
    return f < b(from) || f >= b(to) ? null : <AbsoluteFill><div className="scene">{children(f - b(from))}</div><AbsoluteFill className="shade" /></AbsoluteFill>
  }
  /* Words come into focus one after the other. "still" is for the first frame, which is also the cover. */
  function Line({ at, to, text, more, still }: { at: number; to: number; text: string; more?: string; still?: boolean }) {
    const f = useCurrentFrame()
    if (f < b(at) || f >= b(to)) return null
    const word = (w: string, i: number, dim?: boolean) => { const p = still ? 1 : ramp(f, b(at) + i * 5, b(at) + i * 5 + 30); return [<span key={i} className={dim ? "dim" : ""} style={{ opacity: p, filter: p < 1 ? `blur(${(1 - p) * 14}px)` : undefined, transform: `translateY(${(1 - p) * 18}px)` }}>{w}</span>, " "] }
    const a = text.split(" ")
    return <div className="line" style={{ opacity: 1 - ramp(f, b(to) - 10, b(to), linear) }}><div>{a.map((w, i) => word(w, i))}</div>{more && <div>{more.split(" ").map((w, i) => word(w, a.length + i, true))}</div>}</div>
  }
  const Sound = ({ at, file, volume = 0.5 }: { at: number; file: string; volume?: number }) => <Sequence from={Math.max(0, Math.round(at))} layout="none"><Audio src={staticFile(`audio/${file}.mp3`)} volume={volume * 0.8} /></Sequence>
  const Music = () => <Audio src={staticFile(`audio/${file}.mp3`)} trimBefore={Math.round(start * FPS)} volume={(n) => tween(n, [0, 8, b(total) - 90, b(total) - 4], [0, 0.4, 0.4, 0])} />
  /* The keys, small, at the frame they are pressed. */
  function Press({ names, at, stay, top = 415 }: { names: string[]; at: number; stay?: number; top?: number }) {
    return <><div className="scene" style={{ "--keys": `${top}px`, "--keys-left": "120px" } as CSSProperties}><Keys names={names} f={useCurrentFrame()} at={at} stay={stay} /></div>{[-4, 2].map((d) => <Sound key={d} at={at + d} file="key" volume={0.8} />)}</>
  }
  function End({ from, line, dim }: { from: number; line: string; dim: string }) {
    const f = useCurrentFrame(), show = (n: number): CSSProperties => { const p = ramp(f, b(from) + n, b(from) + n + 44); return { opacity: p, filter: p < 1 ? `blur(${(1 - p) * 10}px)` : undefined } }
    return f < b(from) ? null : <AbsoluteFill className="end"><div className="lockup" style={show(6)}><Logo />Plusboard</div><p style={show(28)}>{line} <span className="dim">{dim}</span></p><footer style={show(56)}><b>plusboard.noelnovo.dev</b><span>Windows · Linux · Android</span></footer></AbsoluteFill>
  }
  return { b, Shot, Line, Sound, Music, Press, End }
}
export const Grain = () => { const f = useCurrentFrame(); return <AbsoluteFill className="grain" style={{ backgroundPosition: `${(f * 71) % 256}px ${(f * 113) % 256}px` }} /> }
