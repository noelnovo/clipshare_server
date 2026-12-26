/* Vertical promo, 1080 x 1920: the login code is on the phone and the login page is on the PC.
   Every cut falls on a beat of the music. */
import type { CSSProperties, ReactNode } from "react"
import { AbsoluteFill, Audio, Easing, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame } from "remotion"
import "../../site/assets/ui/devices.css"
import "../../site/assets/ui/android.css"
import "./reel.css"
import { Chat, Editor, Laptop, Login, Logo, Note, Phone, Sms, type Clip, type Pick } from "../../site/assets/ui/devices"
import type { Text } from "./text"

const wait = delayRender("font")
new FontFace("M PLUS 1", `url(${staticFile("m-plus-1-latin-wght-normal.woff2")})`, { weight: "100 900" }).load().then((f) => { (document.fonts as unknown as Set<FontFace>).add(f); continueRender(wait) })

const BEAT = 0.4933 * 30
const b = (n: number) => Math.round(n * BEAT) // beat number to frame
export const LENGTH = b(42)
/* The way from the phone to the PC, in pixels: start, bend and end. */
const ROUTE = [[770, 1545], [250, 1640], [350, 905]]
const CODE = "481920", TYPED = "481290"

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const
const ramp = (f: number, from: number, to: number, easing = Easing.out(Easing.cubic)) => interpolate(f, [from, to], [0, 1], { ...clamp, easing })
const pop = (f: number, at: number) => spring({ frame: f - at, fps: 30, config: { damping: 14, stiffness: 210, mass: 0.6 } })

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

const Desk = ({ children }: { children: ReactNode }) => <div className="desk"><Laptop name="shop.example/login">{children}</Laptop></div>
const Hand = ({ children, title, style, copied }: { children: ReactNode; title: string; style?: CSSProperties; copied?: Clip | false }) => <div className="hand" style={style}><Phone title={title} copied={copied}>{children}</Phone></div>

function Timer({ f, label }: { f: number; label: string }) {
  const left = 20 - Math.floor(f / 30)
  return <div className="timer"><span>{label} 0:{String(left).padStart(2, "0")}</span><i><u style={{ width: `${100 - (f / LENGTH) * 160}%` }} /></i></div>
}

function Sound({ at, file, volume = 0.6, skip = 0 }: { at: number; file: string; volume?: number; skip?: number }) {
  return <Sequence from={Math.max(0, at)} layout="none"><Audio src={staticFile(`audio/${file}.mp3`)} volume={volume} trimBefore={Math.round(skip * 30)} /></Sequence>
}

export function Reel({ t }: { t: Text }) {
  const f = useCurrentFrame()
  const typing = (start: number, n: number) => Math.max(0, Math.min(n, Math.floor((f - start) / 4) + 1))
  const shake = f >= b(10) ? Math.sin((f - b(10)) * 1.9) * 26 * Math.exp(-(f - b(10)) / 7) : 0
  const clip: Clip = { kind: "text", text: CODE }
  const sms = (pick?: Pick | false) => <Sms code={CODE} from={t.from} text={t.sms} pick={pick} />
  const press = (at: number) => interpolate(f, [at - 3, at, at + 7], [0, 1, 0], clamp)
  const tap = b(17), hit = b(24), fly = b(19.5), land = b(21.2)
  const MORE = 1.5 // beats for each of the other uses
  const link: Clip = { kind: "text", text: "maps.app/k3Vt9" }, code = "const ids = [...new Set(list)]"
  return (
    <AbsoluteFill className="film">
      <Audio src={staticFile("audio/music-130.mp3")} trimBefore={Math.round(10.274 * 30)} volume={(n) => interpolate(n, [0, 4, LENGTH - 28, LENGTH - 2], [0, 0.62, 0.62, 0], clamp)} />
      <Sound at={b(3) - 1} file="message" volume={0.9} />
      {[0, 1, 2].map((i) => <Sound key={i} at={b(7) + i * 4 - 3} file="key" volume={0.55} />)}
      {[0, 1, 2].map((i) => <Sound key={i} at={b(9) + i * 4 - 3} file="key" volume={0.55} />)}
      <Sound at={b(10)} file="wrong" volume={0.45} />
      <Sound at={b(12) - 4} file="swoosh" volume={0.55} />
      <Sound at={tap} file="tap" volume={0.9} />
      <Sound at={fly - 2} file="swoosh" volume={0.6} /><Sound at={land - 1} file="pop" volume={0.8} />
      <Sound at={hit - 4} file="key" volume={0.95} /><Sound at={hit - 1} file="key" volume={0.95} />
      <Sound at={hit + 6} file="done" volume={0.5} />
      {[0, 1, 2, 3].map((i) => <Sound key={i} at={b(27.6 + i * MORE) - 1} file={i === 1 || i === 2 ? "key" : "pop"} volume={0.8} />)}
      <Sound at={b(33) - 4} file="swoosh" volume={0.5} />

      {/* Hook */}
      <Shot from={0} to={3}>{() => <><Desk><div className="hush"><Login code={CODE} filled={0} title={t.title} /></div></Desk><div className="cursor" style={{ opacity: f % 20 < 11 ? 1 : 0 }} /><Timer f={f} label={t.expires} /></>}</Shot>
      <Shot from={3} to={6} light>{() => <Hand title={t.messages} style={{ transform: `rotate(${f < b(3) + 14 ? Math.sin(f * 2.4) * 1.6 : 0}deg)` }}><div style={{ transform: `translateY(${(1 - pop(f, b(3))) * -160}px)` }}>{sms()}</div></Hand>}</Shot>
      <Caption at={0} to={3} lines={t.pc} still />
      <Caption at={3} to={6} lines={t.phone} />

      {/* The problem: eyes jump between the two screens, and two digits change places. */}
      <Shot from={6} to={7} light>{() => <Hand title={t.messages}><div className="read a">{sms()}</div></Hand>}</Shot>
      <Shot from={7} to={8}>{() => <><Desk><div className="hush"><Login code={TYPED} filled={typing(b(7), 3)} title={t.title} /></div></Desk><Timer f={f} label={t.expires} /></>}</Shot>
      <Shot from={8} to={9} light>{() => <Hand title={t.messages}><div className="read b">{sms()}</div></Hand>}</Shot>
      <Shot from={9} to={12}>{() => <div className={f >= b(10) ? "bad" : ""} style={{ transform: `translateX(${shake}px)` }}><Desk><div className={f >= b(10) ? "" : "hush"}><Login code={TYPED} filled={3 + typing(b(9), 3)} title={t.title} done={t.bad} /></div></Desk><Timer f={f} label={t.expires} /></div>}</Shot>
      <Caption at={6} to={10} lines={t.back} />
      <Caption at={10} to={12} lines={t.wrong} />

      {/* The answer */}
      <Shot from={12} to={15}>{() => <><div className="mark" style={{ transform: `scale(${pop(f, b(12))}) rotate(${(1 - pop(f, b(12))) * -90}deg)` }}><Logo /></div><div className="name" style={{ opacity: ramp(f, b(12) + 5, b(12) + 9) }}>Plusboard</div></>}</Shot>
      <Caption at={12.5} to={15} lines={t.answer} />
      <Shot from={15} to={19} light>{() => {
        const out = ramp(f, tap + 4, tap + 14, Easing.inOut(Easing.cubic)), near = ramp(f, b(15) + 6, tap - 3)
        return <><Hand title={t.messages} copied={f >= tap + 6 && clip} style={{ transformOrigin: "50% 0", transform: `scale(${1 - out * 0.44})`, "--c": pop(f, tap + 6) } as CSSProperties}>{sms(f >= b(15.6) && f < tap + 12 && { menu: f >= b(15.9), press: f >= tap - 1, copy: t.menu[0], share: t.menu[1] })}</Hand>
          <div className="finger" style={{ opacity: ramp(f, b(15) + 6, b(15) + 12) * (1 - ramp(f, tap + 2, tap + 6)), transform: `translate(${(1 - near) * 260}px, ${(1 - near) * 420}px) scale(${1 - press(tap) * 0.25})` }} />
          <div className="setting" style={{ opacity: ramp(f, tap + 12, tap + 18) }}>{t.setting}</div></>
      }}</Shot>
      <Caption at={15} to={19} lines={t.copy} />
      {/* Both devices in one picture: the code leaves the phone and reaches the PC. */}
      <Shot from={19} to={22}>{() => {
        const p = ramp(f, fly, land, Easing.inOut(Easing.cubic)), q = 1 - p
        const at = (n: number, m: number, k: number) => q * q * n + 2 * q * p * m + p * p * k
        const [from, bend, to] = ROUTE
        return <>
          <svg className="route" viewBox="0 0 1080 1920"><path d={`M${from} Q${bend} ${to}`} /><path className="lit" d={`M${from} Q${bend} ${to}`} pathLength={1} strokeDasharray={`${p} 2`} /></svg>
          <div className="pair-pc"><div className={f >= land ? "tag now" : "tag"}>{f >= land ? t.ready : t.yourPc}</div><Laptop name="shop.example/login"><Login code={CODE} filled={0} title={t.title} /></Laptop></div>
          <div className="pair-phone"><div className={f >= fly ? "tag now" : "tag"}>{f >= fly ? t.sent : t.yourPhone}</div><Phone title={t.messages} copied={clip}>{sms()}</Phone></div>
          <div className="fly" style={{ left: at(from[0], bend[0], to[0]), top: at(from[1], bend[1], to[1]), opacity: ramp(f, fly - 5, fly), transform: `translate(-50%,-50%) scale(${0.75 + 0.35 * Math.sin(p * Math.PI) + 0.15 * Math.max(0, pop(f, land) - 1)})` }}><Note clip={clip} /></div>
        </>
      }}</Shot>
      <Caption at={19} to={22} lines={t.send} />
      <Shot from={22} to={27}>{() => {
        const there = pop(f, b(22)), merge = ramp(f, hit, hit + 5)
        return <><Desk><Login code={CODE} filled={f < hit ? 0 : Math.min(6, f - hit + 1)} title={t.title} done={t.done} /></Desk>
          {f < hit + 5 && <div className="fly" style={{ left: 540, top: 1350 - merge * 230, transform: `translate(-50%,-50%) translateX(${(1 - there) * -1000}px) scale(${1 - merge * 0.5})`, opacity: 1 - merge }}><Note clip={{ kind: "text", text: CODE }} /></div>}
          <div className="keys">{["Ctrl", "V"].map((k, i) => { const d = press(hit - 3 + i * 3); return <kbd key={k} style={{ transform: `translateY(${d * 18}px)`, boxShadow: `0 ${26 - d * 18}px 0 #c9593a` }}>{k}</kbd> })}</div></>
      }}</Shot>
      <Caption at={22} to={27} lines={t.paste} />

      {/* Other things to copy, each one pasted into the app where people use it */}
      {t.more.map((lines, i) => {
        const from = 27 + i * MORE, to = from + MORE, paste = b(from + 0.6)
        return <Shot key={i} from={from} to={to} light={i === 0 || i === 3}>{() => {
          const on = f >= paste
          if (i === 1 || i === 2) return <div className="desk"><Laptop name="Code editor"><Editor before={['import list from "./data"']} after={["show(ids)"]} code={i === 2 || on ? code : undefined} hit={!on} typing={i === 2 ? "terminal" : "code"} command={i === 2 && on ? "npm test" : undefined} output={t.tests} /></Laptop></div>
          return <Hand title={t.chat}><div className="talk" style={{ "--p": pop(f, paste) } as CSSProperties}><Chat ask={t.ask[i ? 1 : 0]} hint={t.field} offer={i ? { kind: "image" } : link} press={f >= paste - 4 && f < paste + 3} clip={on && (i ? { kind: "image" } : link)} /></div></Hand>
        }}</Shot>
      })}
      {t.more.map((lines, i) => <Caption key={i} at={27 + i * MORE} to={27 + (i + 1) * MORE} lines={lines} />)}

      <Shot from={33} to={45}>{() => <>
        <div className="mark" style={{ transform: `translateY(-340px) scale(${pop(f, b(33))})` }}><Logo /></div>
        <div className="name" style={{ transform: "translateY(-340px)", opacity: ramp(f, b(33) + 4, b(33) + 9) }}>Plusboard</div>
        <div className="sub" style={{ opacity: ramp(f, b(34), b(34) + 6) }}>{t.end.map((l) => <div key={l}>{l}</div>)}</div>
        <div className="url" style={{ opacity: ramp(f, b(35), b(35) + 5), transform: `scale(${(0.85 + 0.15 * pop(f, b(35))) * (1 + 0.025 * Math.max(0, Math.sin(((f - b(35)) / BEAT) * Math.PI)))})` }}><small>{t.get}</small>plusboard.noelnovo.dev</div>
      </>}</Shot>
    </AbsoluteFill>
  )
}
