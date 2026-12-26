/* Vertical promo, 1080 x 1920: the login code is on the phone and the login page is on the PC.
   Every cut falls on a beat of the music. */
import type { CSSProperties } from "react"
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion"
import { Chat, Editor, Laptop, Login, Note, Phone, Sms, type Clip, type Pick } from "../../site/assets/ui/devices"
import { Desk as Pc, Hand, Tag, Travel, kit, pop, ramp, type Route } from "./kit"
import type { Text } from "./text"

const { b, Shot, Caption, Sound, Music, Brand, Site, Keys, Finger } = kit(0.4933)
export const LENGTH = b(49)
/* The way from the phone to the PC, in pixels: start, bend and end. */
export const ROUTE: Route = [[790, 1545], [200, 1700], [350, 905]]
const CODE = "481920", TYPED = "481290"
const Desk = ({ children }: { children: React.ReactNode }) => <Pc name="shop.example/login">{children}</Pc>

function Timer({ f, label }: { f: number; label: string }) {
  const left = 20 - Math.floor(f / 30)
  return <div className="timer"><span>{label} 0:{String(left).padStart(2, "0")}</span><i><u style={{ width: `${100 - (f / LENGTH) * 160}%` }} /></i></div>
}

export function Reel({ t }: { t: Text }) {
  const f = useCurrentFrame()
  const typing = (start: number, n: number) => Math.max(0, Math.min(n, Math.floor((f - start) / 4) + 1))
  const shake = f >= b(10) ? Math.sin((f - b(10)) * 1.9) * 26 * Math.exp(-(f - b(10)) / 7) : 0
  const clip: Clip = { kind: "text", text: CODE }
  const sms = (pick?: Pick | false) => <Sms code={CODE} from={t.from} text={t.sms} pick={pick} />
  const tap = b(17), hit = b(25), fly = b(19.4), land = b(22)
  const MORE = 3 // beats for each of the other uses
  const link: Clip = { kind: "text", text: "maps.app/k3Vt9" }, code = "const ids = [...new Set(list)]"
  return (
    <AbsoluteFill className="film">
      <Music file="music-130" start={10.274} beats={49} />
      <Sound at={b(3) - 1} file="message" volume={0.9} />
      {[0, 1, 2].map((i) => <Sound key={i} at={b(7) + i * 4 - 3} file="key" volume={0.55} />)}
      {[0, 1, 2].map((i) => <Sound key={i} at={b(9) + i * 4 - 3} file="key" volume={0.55} />)}
      <Sound at={b(10)} file="wrong" volume={0.45} />
      <Sound at={b(12) - 4} file="swoosh" volume={0.55} />
      <Sound at={tap} file="tap" volume={0.9} />
      <Sound at={fly - 2} file="swoosh" volume={0.6} /><Sound at={land - 1} file="pop" volume={0.8} />
      <Sound at={hit - 4} file="key" volume={0.95} /><Sound at={hit - 1} file="key" volume={0.95} />
      <Sound at={hit + 6} file="done" volume={0.5} />
      {[0, 1, 2, 3].map((i) => <Sound key={i} at={b(29.2 + i * MORE) - 1} file={i === 1 || i === 2 ? "key" : "pop"} volume={0.8} />)}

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
      <Brand from={12} to={15} lines={t.answer} />
      <Shot from={15} to={19} light>{() => {
        const out = ramp(f, tap + 4, tap + 14, Easing.inOut(Easing.cubic))
        return <><Hand title={t.messages} copied={f >= tap + 6 && clip} style={{ transformOrigin: "50% 0", transform: `scale(${1 - out * 0.44})`, "--c": pop(f, tap + 6) } as CSSProperties}>{sms(f >= b(15.6) && f < tap + 12 && { menu: f >= b(15.9), press: f >= tap - 1, copy: t.menu[0], share: t.menu[1] })}</Hand>
          <Finger at={tap} x={250} y={800} />
          <div className="setting" style={{ opacity: ramp(f, tap + 12, tap + 18) }}>{t.setting}</div></>
      }}</Shot>
      <Caption at={15} to={19} lines={t.copy} />
      {/* Both devices in one picture: the code leaves the phone and reaches the PC. */}
      <Shot from={19} to={23}>{() => <>
        <div className="pair-pc"><Tag name={t.yourPc} now={f >= land && t.ready} /><Laptop name="shop.example/login"><Login code={CODE} filled={0} title={t.title} /></Laptop></div>
        <div className="pair-phone"><Tag name={t.yourPhone} now={f >= fly && t.sent} /><Phone title={t.messages} copied={clip}>{sms()}</Phone></div>
        <Travel route={ROUTE} p={ramp(f, fly, land, Easing.linear)} text={CODE} />
      </>}</Shot>
      <Caption at={19} to={23} lines={t.send} />
      <Shot from={23} to={28}>{() => {
        const there = pop(f, b(23)), merge = ramp(f, hit, hit + 5)
        return <><Desk><Login code={CODE} filled={f < hit ? 0 : Math.min(6, f - hit + 1)} title={t.title} done={t.done} /></Desk>
          {f < hit + 5 && <div className="fly" style={{ left: 540, top: 1350 - merge * 230, transform: `translate(-50%,-50%) translateX(${(1 - there) * -1000}px) scale(${1 - merge * 0.5})`, opacity: 1 - merge }}><Note clip={{ kind: "text", text: CODE }} /></div>}
          <Keys names={["Ctrl", "V"]} at={hit} /></>
      }}</Shot>
      <Caption at={23} to={28} lines={t.paste} />

      {/* Other things to copy, each one pasted into the app where people use it */}
      {t.more.map((lines, i) => {
        const from = 28 + i * MORE, to = from + MORE, paste = b(from + 1.2)
        return <Shot key={i} from={from} to={to} light={i === 0 || i === 3}>{() => {
          const on = f >= paste
          if (i === 1 || i === 2) return <div className="desk"><Laptop name="Code editor"><Editor before={['import list from "./data"']} after={["show(ids)"]} code={i === 2 || on ? code : undefined} hit={!on} typing={i === 2 ? "terminal" : "code"} command={i === 2 && on ? "npm test" : undefined} output={t.tests} /></Laptop></div>
          return <Hand title={t.chat}><div className="talk" style={{ "--p": pop(f, paste) } as CSSProperties}><Chat ask={t.ask[i ? 1 : 0]} hint={t.field} offer={i ? { kind: "image" } : link} press={f >= paste - 4 && f < paste + 3} clip={on && (i ? { kind: "image" } : link)} /></div></Hand>
        }}</Shot>
      })}
      {t.more.map((lines, i) => <Caption key={i} at={28 + i * MORE} to={28 + (i + 1) * MORE} lines={lines} />)}

      <Site from={40} />
    </AbsoluteFill>
  )
}
