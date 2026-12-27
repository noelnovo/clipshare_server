/* The pieces of the dark films: one world, one slow camera, one light. The only colour is the thing that was copied. */
import type { CSSProperties, ReactNode } from "react"
import { AbsoluteFill, Audio, Easing, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion"
import "@fontsource-variable/inter/wght.css"
import "@fontsource-variable/jetbrains-mono/wght.css"
import "./film.css"
import { Logo } from "../../site/assets/ui/devices"

const wait = delayRender("fonts")
const brand = new FontFace("M PLUS 1", `url(${staticFile("m-plus-1-latin-wght-normal.woff2")})`, { weight: "100 900" })
Promise.all([brand.load().then((f) => (document.fonts as unknown as Set<FontFace>).add(f)), ...["500 20px 'Inter Variable'", "500 20px 'JetBrains Mono Variable'"].map((f) => document.fonts.load(f))]).then(() => continueRender(wait))

export const FPS = 60
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const
export const soft = Easing.bezier(0.6, 0, 0.15, 1), out = Easing.bezier(0.16, 1, 0.3, 1)
export const ramp = (f: number, from: number, to: number, easing = out) => interpolate(f, [from, to], [0, 1], { ...clamp, easing })
export const mix = (a: number, b: number, p: number) => a + (b - a) * p

/* Where the camera looks (x, y on the plane), how close it is, and how the plane is tilted. */
export type Cam = { x: number; y: number; z: number; rx: number; ry: number; rz: number }
export function fly(f: number, keys: [number, Cam][], easing = soft): Cam {
  const at = keys.map((k) => k[0])
  return Object.fromEntries((["x", "y", "z", "rx", "ry", "rz"] as const).map((k) => [k, keys.length === 1 ? keys[0][1][k] : interpolate(f, at, keys.map((c) => c[1][k]), { ...clamp, easing })])) as Cam
}
export function World({ cam, children, focus = [26, 66] }: { cam: Cam; children: ReactNode; focus?: [number, number] }) {
  const edge = (px: number, grow: number): CSSProperties => ({ backdropFilter: `blur(${px}px)`, maskImage: `linear-gradient(#000 ${focus[0] - 20 - grow}%, #0000 ${focus[0] - grow}%, #0000 ${focus[1] + grow}%, #000 ${focus[1] + 20 + grow}%)` })
  return <AbsoluteFill>
    <AbsoluteFill className="lens"><div className="world" style={{ transform: `translateZ(${cam.z}px) rotateX(${cam.rx}deg) rotateY(${cam.ry}deg) rotateZ(${cam.rz}deg) translate(${-cam.x}px,${-cam.y}px)` }}>{children}</div></AbsoluteFill>
    <AbsoluteFill style={edge(4, 0)} /><AbsoluteFill style={edge(12, 9)} /><AbsoluteFill className="shade" />
  </AbsoluteFill>
}
export const Win = ({ title, os, children, style, tab }: { title: string; os: "windows" | "linux"; children: ReactNode; style: CSSProperties; tab?: ReactNode }) => <div className={`win ${os}`} style={style}><header>{tab}<b>{title}</b><nav>{os === "windows" ? <><i className="min" /><i className="max" /><i className="x" /></> : <i className="x" />}</nav></header>{children}</div>

/* Go, coloured only with greys. */
const WORDS = /(\/\/.*$|"[^"]*"|\b(?:package|import|func|for|range|if|return|nil|error|int)\b)/
export const Code = ({ children }: { children: string | string[] }) => <>{[children].flat().join("").split(WORDS).map((w, i) => <span key={i} className={i % 2 ? (w.startsWith("//") ? "c" : w.startsWith('"') ? "s" : "k") : ""}>{w}</span>)}</>

export function film(beat: number, total: number) {
  const b = (n: number) => Math.round(n * beat * FPS)
  function Shot({ from, to, children }: { from: number; to: number; children: (f: number) => ReactNode }) {
    const f = useCurrentFrame()
    return f < b(from) || f >= b(to) ? null : <AbsoluteFill>{children(f)}</AbsoluteFill>
  }
  /* Words come into focus one after the other. "still" is for the first frame, which is also the cover. */
  function Line({ at, to, text, more, still }: { at: number; to: number; text: string; more?: string; still?: boolean }) {
    const f = useCurrentFrame()
    if (f < b(at) || f >= b(to)) return null
    const leave = 1 - ramp(f, b(to) - 10, b(to), Easing.linear)
    const word = (w: string, i: number, dim?: boolean) => { const p = still ? 1 : ramp(f, b(at) + i * 5, b(at) + i * 5 + 34); return <span key={i} className={dim ? "dim" : ""} style={{ opacity: p, filter: p < 1 ? `blur(${(1 - p) * 14}px)` : undefined, transform: `translateY(${(1 - p) * 18}px)` }}>{w}</span> }
    const a = text.split(" ")
    return <div className="line" style={{ opacity: leave }}><div>{a.map((w, i) => word(w, i))}</div>{more && <div>{more.split(" ").map((w, i) => word(w, a.length + i, true))}</div>}</div>
  }
  const Sound = ({ at, file, volume = 0.5 }: { at: number; file: string; volume?: number }) => <Sequence from={Math.max(0, at)} layout="none"><Audio src={staticFile(`audio/${file}.mp3`)} volume={volume * 0.8} /></Sequence>
  const Music = ({ file, start, volume = 0.5 }: { file: string; start: number; volume?: number }) => <Audio src={staticFile(`audio/${file}.mp3`)} trimBefore={Math.round(start * FPS)} volume={(n) => interpolate(n, [0, 8, b(total) - 90, b(total) - 4], [0, volume * 0.8, volume * 0.8, 0], clamp)} />
  /* The keys, small, at the moment they are pressed. */
  function Press({ names, at, stay = 40 }: { names: string[]; at: number; stay?: number }) {
    const f = useCurrentFrame(), on = ramp(f, at - 26, at - 10) * (1 - ramp(f, at + stay, at + stay + 14, Easing.linear))
    return on ? <div className="press" style={{ opacity: on }}>{names.map((k, i) => { const d = interpolate(f, [at - 8 + i * 3, at - 2 + i, at + 12, at + 22], [0, 1, 1, 0], clamp); return <kbd key={k} style={{ "--d": d } as CSSProperties}>{k}</kbd> })}</div> : null
  }
  function End({ from, line, dim }: { from: number; line: string; dim: string }) {
    const f = useCurrentFrame(), s = b(from), p = (n: number) => ramp(f, s + n, s + n + 44)
    if (f < s) return null
    const show = (n: number): CSSProperties => ({ opacity: p(n), filter: p(n) < 1 ? `blur(${(1 - p(n)) * 10}px)` : undefined })
    return <AbsoluteFill className="end"><div className="lockup" style={show(6)}><Logo />Plusboard</div><p style={show(30)}>{line} <span className="dim">{dim}</span></p><footer style={show(62)}><b>plusboard.noelnovo.dev</b><span>Windows · Linux · Android</span></footer></AbsoluteFill>
  }
  return { b, Shot, Line, Sound, Music, Press, End }
}
export const Grain = () => { const f = useCurrentFrame(); return <AbsoluteFill className="grain" style={{ backgroundPosition: `${(f * 71) % 256}px ${(f * 113) % 256}px` }} /> }
