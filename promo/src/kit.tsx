/* The pieces that all the Remotion videos share. Times are in beats of the music. */
import type { CSSProperties, ReactNode } from "react"
import { AbsoluteFill, Audio, Easing, Img, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame } from "remotion"
import "../../site/assets/ui/devices.css"
import "../../site/assets/ui/android.css"
import "./reel.css"
import "../hyperframes/shared/stream.js"
import { Laptop, Lock, Logo, Phone, Shot as Chart, type Clip } from "../../site/assets/ui/devices"

type Point = [number, number]
export type Route = [Point, Point, Point]
type Part = { w: number; h: number; x: number; y: number; f?: number; ch?: string; col?: number; row?: number }
declare const stream: { parts(text: string | null, width?: number): Part[]; at(part: Part, i: number, n: number, p: number, route: Route, secure?: boolean): { x: number; y: number; scale: number; turn: number; hidden: boolean; ch?: string } }

const wait = delayRender("font")
new FontFace("M PLUS 1", `url(${staticFile("m-plus-1-latin-wght-normal.woff2")})`, { weight: "100 900" }).load().then((f) => { (document.fonts as unknown as Set<FontFace>).add(f); continueRender(wait) })

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const
export const ramp = (f: number, from: number, to: number, easing = Easing.out(Easing.cubic)) => interpolate(f, [from, to], [0, 1], { ...clamp, easing })
export const pop = (f: number, at: number) => spring({ frame: f - at, fps: 30, config: { damping: 14, stiffness: 210, mass: 0.6 } })
export const press = (f: number, at: number) => interpolate(f, [at - 3, at, at + 7], [0, 1, 0], clamp)

export const Hand = ({ children, title, style, copied }: { children: ReactNode; title: string; style?: CSSProperties; copied?: Clip | false }) => <div className="hand" style={style}><Phone title={title} copied={copied}>{children}</Phone></div>
export const Desk = ({ children, name }: { children: ReactNode; name: string }) => <div className="desk"><Laptop name={name}>{children}</Laptop></div>
export const Tag = ({ name, now }: { name: string; now?: string | false }) => <div className={now ? "tag now" : "tag"}>{now || name}</div>

/* The clip on its way from one device to the other. */
export function Travel({ route, p, text, width, secure, gone = 0 }: { route: Route; p: number; text: string | null; width?: number; secure?: boolean; gone?: number }) {
  const parts = stream.parts(text, width), d = `M${route[0]} Q${route[1]} ${route[2]}`, mid = [0, 1].map((k) => (route[0][k] + 2 * route[1][k] + route[2][k]) / 4)
  return <>
    <svg className="route" viewBox="0 0 1080 1920"><path className={secure ? "pipe safe" : "pipe"} d={d} /><path d={d} /></svg>
    <div className="tiles" style={{ opacity: 1 - gone }}>{p > 0 && parts.map((part, i) => {
      const s = stream.at(part, i, parts.length, p, route, secure)
      return <i key={i} className={s.hidden ? "hidden" : part.ch ? "" : "bit"} style={{ width: part.w, height: part.h, fontSize: (part.f ?? part.w) * 0.86, transform: `translate(${s.x}px,${s.y}px) translate(-50%,-50%) rotate(${s.turn}deg) scale(${s.scale})` }}>
        {s.hidden || part.ch ? s.ch ?? "#" : <span style={{ width: part.w * 6, left: -part.col! * part.w, top: -part.row! * part.h }}><Chart /></span>}</i>
    })}</div>
    {secure && <div className="padlock" style={{ left: mid[0], top: mid[1] }}><Lock closed /></div>}
  </>
}

const LEVEL = 0.8 // keeps the loudest moments under the limit of the social networks

export function kit(beat: number) {
  const b = (n: number) => Math.round(n * beat * 30) // beat number to frame

  /* One shot. The picture moves slowly closer until the next cut. */
  function Shot({ from, to, children, light }: { from: number; to: number; children: (f: number) => ReactNode; light?: boolean }) {
    const f = useCurrentFrame()
    if (f < b(from) || f >= b(to)) return null
    return <AbsoluteFill className={light ? "light-bg" : ""}><AbsoluteFill style={{ transform: `scale(${1 + 0.05 * ramp(f, b(from), b(to), Easing.linear)})` }}>{children(f)}</AbsoluteFill></AbsoluteFill>
  }
  function Caption({ at, to, lines, still }: { at: number; to: number; lines: string[]; still?: boolean }) {
    const f = useCurrentFrame()
    if (f < b(at) || f >= b(to)) return null
    const size = Math.min(116, 1480 / Math.max(...lines.map((l) => l.length)))
    return <div className="caption" style={{ fontSize: size }}>{lines.map((l, i) => { const p = still ? 1 : pop(f, b(at) + i * 5); return <div key={l} style={{ opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 50}px)` }}>{l}</div> })}</div>
  }
  function Sound({ at, file, volume = 0.6 }: { at: number; file: string; volume?: number }) {
    return <Sequence from={Math.max(0, at)} layout="none"><Audio src={staticFile(`audio/${file}.mp3`)} volume={volume * LEVEL} /></Sequence>
  }
  function Music({ file, start, beats, volume = 0.62 }: { file: string; start: number; beats: number; volume?: number }) {
    const end = b(beats)
    return <Audio src={staticFile(`audio/${file}.mp3`)} trimBefore={Math.round(start * 30)} volume={(n) => interpolate(n, [0, 4, end - 28, end - 2], [0, volume * LEVEL, volume * LEVEL, 0], clamp)} />
  }
  function Brand({ from, to, lines }: { from: number; to: number; lines: string[] }) {
    return <><Shot from={from} to={to}>{(f) => <><div className="mark" style={{ transform: `scale(${pop(f, b(from))}) rotate(${(1 - pop(f, b(from))) * -90}deg)` }}><Logo /></div><div className="name" style={{ opacity: ramp(f, b(from) + 5, b(from) + 9) }}>Plusboard</div></>}</Shot><Caption at={from + 0.5} to={to} lines={lines} /></>
  }
  /* The last shot: the address is typed and the real page opens. */
  function Site({ from }: { from: number }) {
    const url = "plusboard.noelnovo.dev"
    return <><Shot from={from} to={999}>{(f) => {
      const n = Math.floor(ramp(f, b(from) + 3, b(from + 2), Easing.linear) * url.length), open = ramp(f, b(from + 2.4), b(from + 3.2))
      return <><div className="address">{url.slice(0, n)}<i style={{ opacity: f < b(from + 2.5) && f % 16 < 10 ? 1 : 0 }} /></div>
        <div className="page" style={{ transform: `translateY(${(1 - open) * 1500}px)` }}><Img src={staticFile("site.jpg")} style={{ transform: `translateY(${-ramp(f, b(from + 4.5), b(from + 7), Easing.inOut(Easing.cubic)) * 900}px)` }} /></div></>
    }}</Shot>
      {[0, 1, 2, 3, 4].map((i) => <Sound key={i} at={b(from) + 4 + i * 5} file="key" volume={0.4} />)}<Sound at={b(from + 2.5) - 3} file="swoosh" volume={0.5} /></>
  }
  function Keys({ names, at }: { names: string[]; at: number }) {
    const f = useCurrentFrame()
    return <div className="keys">{names.map((k, i) => { const d = press(f, at - 3 + i * 3); return <kbd key={k} style={{ transform: `translateY(${d * 18}px)`, boxShadow: `0 ${26 - d * 18}px 0 #c9593a` }}>{k}</kbd> })}</div>
  }
  function Finger({ at, x, y }: { at: number; x: number; y: number }) {
    const f = useCurrentFrame(), near = ramp(f, at - 18, at - 3)
    return <div className="finger" style={{ left: x, top: y, opacity: ramp(f, at - 18, at - 12) * (1 - ramp(f, at + 2, at + 6)), transform: `translate(${(1 - near) * 260}px, ${(1 - near) * 420}px) scale(${1 - press(f, at) * 0.25})` }} />
  }
  return { b, Shot, Caption, Sound, Music, Brand, Site, Keys, Finger }
}
