/* Vertical promo, 1080 x 1920: the login code is on the phone and the login page is on the PC.
   Every cut falls on a beat of the music. */
import type { CSSProperties, ReactNode } from "react"
import { AbsoluteFill, Audio, Easing, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame } from "remotion"
import "../../site/assets/ui/devices.css"
import "./reel.css"
import { Chat, Editor, Laptop, Login, Logo, Note, Phone, Sms, type Clip } from "../../site/assets/ui/devices"
import type { Text } from "./text"

const wait = delayRender("font")
new FontFace("M PLUS 1", `url(${staticFile("m-plus-1-latin-wght-normal.woff2")})`, { weight: "100 900" }).load().then((f) => { (document.fonts as unknown as Set<FontFace>).add(f); continueRender(wait) })

const BEAT = 0.4933 * 30
const b = (n: number) => Math.round(n * BEAT) // beat number to frame
export const LENGTH = b(39)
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
const Hand = ({ children, title, style }: { children: ReactNode; title: string; style?: CSSProperties }) => <div className="hand" style={style}><Phone title={title}>{children}</Phone></div>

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
  const sms = (on?: boolean) => <Sms code={CODE} from={t.from} text={t.sms} copy={on ? t.copied : t.chip} copied={on} />
  const press = (at: number) => interpolate(f, [at - 3, at, at + 7], [0, 1, 0], clamp)
  const tap = b(17), hit = b(21)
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
      <Sound at={b(19) - 5} file="swoosh" volume={0.5} />
      <Sound at={hit - 4} file="key" volume={0.95} /><Sound at={hit - 1} file="key" volume={0.95} />
      <Sound at={hit + 6} file="done" volume={0.5} />
      {[0, 1, 2, 3].map((i) => <Sound key={i} at={b(24.6 + i * MORE) - 1} file={i === 1 || i === 2 ? "key" : "pop"} volume={0.8} />)}
      <Sound at={b(30) - 4} file="swoosh" volume={0.5} />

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
        const go = ramp(f, tap + 9, b(19), Easing.in(Easing.cubic))
        return <><Hand title={t.messages}>{sms(f >= tap)}</Hand>
          <div className="finger" style={{ opacity: ramp(f, b(15) + 6, b(15) + 12) * (1 - ramp(f, tap + 6, tap + 12)), transform: `translate(${(1 - ramp(f, b(15) + 6, tap - 3)) * 260}px, ${(1 - ramp(f, b(15) + 6, tap - 3)) * 420}px) scale(${1 - press(tap) * 0.25})` }} />
          {f >= tap + 2 && <div className="fly" style={{ top: 1050 - go * 60, transform: `translateX(${go * 1100}px) scale(${pop(f, tap + 2)}) rotate(${go * 8}deg)` }}><Note clip={{ kind: "text", text: CODE }} /></div>}
          <div className="setting">{t.setting}</div></>
      }}</Shot>
      <Caption at={15} to={19} lines={t.copy} />
      <Shot from={19} to={24}>{() => {
        const land = pop(f, b(19)), merge = ramp(f, hit, hit + 5)
        return <><Desk><Login code={CODE} filled={f < hit ? 0 : Math.min(6, f - hit + 1)} title={t.title} done={t.done} /></Desk>
          {f < hit + 5 && <div className="fly" style={{ top: 1190 - merge * 160, transform: `translateX(${(land - 1) * 1000}px) scale(${1 - merge * 0.5})`, opacity: 1 - merge }}><Note clip={{ kind: "text", text: CODE }} /></div>}
          <div className="keys">{["Ctrl", "V"].map((k, i) => { const d = press(hit - 3 + i * 3); return <kbd key={k} style={{ transform: `translateY(${d * 18}px)`, boxShadow: `0 ${26 - d * 18}px 0 #c9593a` }}>{k}</kbd> })}</div></>
      }}</Shot>
      <Caption at={19} to={24} lines={t.paste} />

      {/* Other things to copy, each one pasted into the app where people use it */}
      {t.more.map((lines, i) => {
        const from = 24 + i * MORE, to = from + MORE, paste = b(from + 0.6)
        return <Shot key={i} from={from} to={to} light={i === 0 || i === 3}>{() => {
          const on = f >= paste
          if (i === 1 || i === 2) return <div className="desk"><Laptop name="Code editor"><Editor before={['import list from "./data"']} after={["show(ids)"]} code={i === 2 || on ? code : undefined} hit={!on} typing={i === 2 ? "terminal" : "code"} command={i === 2 && on ? "npm test" : undefined} output={t.tests} /></Laptop></div>
          return <Hand title={t.chat}><div className="talk" style={{ "--p": pop(f, paste) } as CSSProperties}><Chat ask={t.ask[i ? 1 : 0]} hint={t.field} label={t.put} paste={!on} clip={on ? (i ? { kind: "image" } : link) : null} /></div></Hand>
        }}</Shot>
      })}
      {t.more.map((lines, i) => <Caption key={i} at={24 + i * MORE} to={24 + (i + 1) * MORE} lines={lines} />)}

      <Shot from={30} to={42}>{() => <>
        <div className="mark" style={{ transform: `translateY(-340px) scale(${pop(f, b(30))})` }}><Logo /></div>
        <div className="name" style={{ transform: "translateY(-340px)", opacity: ramp(f, b(30) + 4, b(30) + 9) }}>Plusboard</div>
        <div className="sub" style={{ opacity: ramp(f, b(31), b(31) + 6) }}>{t.end.map((l) => <div key={l}>{l}</div>)}</div>
        <div className="url" style={{ opacity: ramp(f, b(32), b(32) + 5), transform: `scale(${(0.85 + 0.15 * pop(f, b(32))) * (1 + 0.025 * Math.max(0, Math.sin(((f - b(32)) / BEAT) * Math.PI)))})` }}><small>{t.get}</small>plusboard.noelnovo.dev</div>
      </>}</Shot>
    </AbsoluteFill>
  )
}
