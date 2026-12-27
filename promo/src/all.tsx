/* The video about everything, for anybody. It starts with the chat that everybody has with themselves, and then shows the
   three ways: PC to PC, phone to PC, PC to phone. The cuts are on the beat of a song at 93.7 beats a minute. */
import type { ReactNode } from "react"
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion"
import { At, CaseScene, Caret, Keys, Laptop, SHOP, Taskbar, Tel, Topic, Url, Win, Words, World, fly, mix, out, ramp, soft, tween, type Cam, type CaseId, type Times } from "../../site/assets/ui/scene"
import { Grain, film } from "./film"

/* In beats. "said" are the messages of the first four beats. */
const AT = { said: [-3, -2, -1, 0.5, 1, 2, 2.5, 3], me: 4, gather: 7, pc: 8, login: 16, shot: 22, end: 28, stop: 40 }
const PC = { copy: 1.75, land: 4, paste: 5 } // counted from AT.pc
const CASE = { copy: 1.5, land: 2.7, hit: 3.5, end: 6 }
/* The end, counted from AT.end: the home page comes up, the address is pasted, and the rest of the time is to read it. */
const SITE = { paste: 2, more: 3 }
const { b, Sound, Music, Press } = film("duel", AT.stop)
export const allLength = b(AT.stop)

const SAID: [string, number, boolean?][] = [["test", 0], ["42 Olive Street", 0], ["wifi: sunflower42", 0], ["481920", 0], ["final_v3_REAL.pdf", 0, true], ["asdf", 0], ["milk, eggs, batteries", 0], ["maps.example.com/olive-street", 0]]
const MORE = ["asdf", "481920", "hello?", "IMG_2041.jpg", "docs.example.com/plan", "test 2", "final_v4.pdf", "42 Olive Street", "gate B12, 18:40", "please work", "birthday ideas", "+34 600 000 000", "this one", "recipe.example.com", "call the dentist", "AB12-CD34-EF56", "size 42, black", "photos.example.com", "invoice_march.pdf", "do not forget!!", "room 304", "that song"]
const ROW = 128
/* A small push of the camera that fades out, for every hit. */
const kick = (f: number, hits: number[]) => hits.reduce((z, h) => z + (f >= b(h) ? Math.exp(-(f - b(h)) / 9) : 0), 0)
/* Numbers that look random but are the same in every frame. */
const dice = (n: number) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x) }

function Hook({ f }: { f: number }) {
  const N = 44, born = (i: number) => b(AT.me) + (b(AT.gather) - b(AT.me)) * (1 - (1 - i / N) ** 1.7) // more and more of them
  const back = ramp(f, b(AT.me) - 5, b(AT.me) + 26), p = f / b(AT.me), hits = [...AT.said, AT.me]
  const near: Cam = { x: 440, y: 985, z: mix(420, 600, p), rx: 14, ry: -11, rz: 4 }, whole: Cam = { x: 385, y: 560 - 20 * back, z: mix(-60, -330, ramp(f, b(AT.me), b(AT.gather), soft)), rx: 10, ry: 9, rz: -3 }
  const cam = Object.fromEntries(Object.entries(near).map(([k, v]) => [k, mix(v, whole[k as keyof Cam], back)])) as Cam
  const all = AT.said.map((at) => ramp(f, b(at), b(at) + 11)), gone = ramp(f, b(AT.gather), b(AT.pc) - 3, (x) => x ** 3)
  cam.z += 70 * kick(f, hits)
  return <World blur cam={cam}>
    <div style={{ opacity: 1 - gone }}><Tel title="Me" letter="M" sub="1,204 messages"><div className="pile" style={{ top: 250 }}>{SAID.map(([text, , file], i) => { const up = all.slice(i + 1).reduce((a, c) => a + c, 0); return all[i] > 0 && <div key={i} className="bubble me" style={{ top: 822 - ROW * up, opacity: Math.min(1, all[i] * 2), transform: `scale(${tween(f - b(AT.said[i]), [0, 6, 13, 20], [0.6, 1.07, 0.985, 1])})` }}>{file ? <div className="file3">{text}</div> : text}</div> })}</div><At x={36} y={1200} w={690} h={104} className="field3">Message</At></Tel></div>
    {Array.from({ length: N }, (_, i) => { const on = f - born(i); if (on < 0) return null
      const go = ramp(on, 0, 34, out), a = dice(i) * Math.PI * 2, r = 330 + 620 * dice(i + 90), x = 330 + Math.cos(a) * r * 0.8 * go, y = 640 + Math.sin(a) * r * go, z = (120 + 620 * dice(i + 200)) * go
      return <div key={i} className="bubble me fly3" style={{ left: 0, top: 0, opacity: Math.min(1, on / 5) * (gone < 1 ? 1 : 0), transform: `translate3d(${mix(x, 385, gone)}px,${mix(y, 560, gone)}px,${mix(z, 200, gone)}px) translate(-50%,-50%) rotate(${(dice(i + 40) - 0.5) * 22 * go}deg) scale(${mix(0.4, 1, go) * mix(1, 0.05, gone)})` }}>{MORE[(i * 7) % MORE.length]}</div> })}
  </World>
}

/* Two computers in one picture: the link is copied on the first one, flies over, and opens on the other. */
const LINK = "trip.example.com/lisbon", A = { x: 0, y: 0, z: 0 }, B = { x: 760, y: -1010, z: -420 }
function Computers({ f }: { f: number }) {
  const copy = b(PC.copy), land = b(PC.land), paste = b(PC.paste), lift = copy + 8, load = f - paste - 12, end = b(AT.login - AT.pc)
  const onA: Cam = { x: 610, y: 520, z: -230, rx: 14, ry: -11, rz: 4 }, both: Cam = { x: 1050, y: -60, z: -2150, rx: 9, ry: -3, rz: 1 }, onB: Cam = { x: B.x + 640, y: B.y + 520, z: 60, rx: 12, ry: 9, rz: -3 }
  const cam = fly(f, [[0, { ...onA, z: -330 }], [copy, onA], [copy + 46, both], [land - 14, { ...both, z: -2080 }], [paste - 4, onB], [end, { ...onB, z: 130, ry: 6 }]])
  cam.z += 60 * (f >= paste ? Math.exp(-(f - paste) / 9) : 0)
  const go = ramp(f, lift + 14, land + 12, soft), up = ramp(f, lift, lift + 26) * (1 - ramp(f, land, paste, soft)), here = 1 - ramp(f, land - 4, land + 18), page = ramp(load, 6, 26), size = mix(mix(1, 0.95, go), 1.9, up)
  return <World blur cam={cam}>
    <At x={B.x + 6} y={B.y - 116} className="host" style={{ transform: `translateZ(${B.z}px)` }}><b>home PC</b> · Linux</At>
    <div style={{ left: B.x, top: B.y, transform: `translateZ(${B.z}px)` }}><Laptop h={920} top={56}><div className="topbar"><span>Browser</span><b>9:41</b><svg viewBox="0 0 74 26"><path d="M2 24 26 2v22z" /><rect x="42" y="2" width="28" height="22" rx="6" /></svg></div>
      <Win title="New tab" style={{ width: 1340, height: 920 }}><div style={{ position: "relative", height: 836 }}><Url>{f >= paste ? <span style={{ color: "#e9e9eb" }}>{LINK}</span> : <Caret on={f % 60 < 34} />}</Url><At x={180} y={330} className="tab3">{[0, 1, 2, 3].map((i) => <i key={i} />)}</At>
        {page > 0 && <div className="trip" style={{ opacity: page, transform: `translateY(${(1 - page) * 40}px)` }}><b>Lisbon in 3 days</b><p>12 places, 2 trams, 1 map</p><div><svg viewBox="0 0 1200 460" preserveAspectRatio="none"><circle cx="930" cy="120" r="52" fill="#fff" /><path d="M0 268V210h70v-40h60v50h80v-80h50v-30l40-30 40 30v110h90v-50h110v60h70v-90h80v70h120v-40h90v60h100v-80h70v50h130v68z" fill="#16181d" /></svg></div></div>}</div></Win></Laptop></div>
    <At x={6} y={-56} className="host" style={{ opacity: here }}><b>work PC</b> · Windows</At>
    <div style={{ opacity: here }}><Laptop h={976}><Win title="Mail" os="windows" style={{ width: 1340, height: 900 }}><At x={110} y={170} className="mail"><b>Our trip</b><small>From Ana, 9:38</small></At><At x={110} y={380} className="mail">Look at this, I found the best plan:</At><At x={110} y={478} h={62} className={`cmd ${f >= copy - 34 ? "hotbg" : "hot"}`} style={{ fontSize: 52 }}>{LINK}</At><At x={110} y={610} className="mail">Tell me what you think!</At></Win><Taskbar /></Laptop></div>
    {f >= lift && f < paste + 24 && <div className="clip3 cmd" style={{ left: mix(110, B.x + 162, go) - 190 * up * go, top: mix(478, B.y + 116, go), width: 720, height: 62, fontSize: 52, opacity: 1 - ramp(f, paste + 2, paste + 14), transform: `translateZ(${mix(0, B.z, go) + 4 + up * 420}px) scale(${size})` }}><i style={{ opacity: ramp(f, lift, lift + 12) }} /><div>{LINK}</div></div>}
  </World>
}

const ADDRESS = "plusboard.noelnovo.dev"
function Visit({ f }: { f: number }) {
  const paste = b(SITE.paste), up = ramp(f, 0, 30), open = ramp(f, b(SITE.more), b(SITE.more) + 28) * 430, come = ramp(f, 14, 42), go = ramp(f, paste - 24, paste, soft), hit = f >= paste ? Math.exp(-(f - paste) / 9) : 0
  const pulse = [6, 9].reduce((s, n) => s + tween(f, [b(n), b(n) + 8, b(n) + 34], [0, 1, 0], soft), 0)
  return <AbsoluteFill className="visit" style={{ transform: `translateY(${(1 - up) * 1920}px)` }}>
    <Img src={staticFile("site.jpg")} style={{ position: "absolute", left: 0, top: 440 + open, width: 1080 }} />
    <div className="band" style={{ height: open }}><b>Copy here.<br />Paste there.</b><span>Free for Windows, Linux and Android</span></div>
    <div className="bar"><div className="address" style={{ transform: `scale(${1 + hit * 0.035 + pulse * 0.03})` }}><svg viewBox="0 0 24 24"><rect x="4" y="10.5" width="16" height="10" rx="1.5" /><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5" /></svg>{f >= paste ? ADDRESS : <i style={{ opacity: f % 60 < 34 ? 1 : 0 }} />}</div></div>
    {f >= 14 && f < paste + 22 && <div className="drop" style={{ opacity: Math.min(1, come * 2) * (1 - ramp(f, paste + 4, paste + 22)), transform: `translate(${mix(0, 26, go)}px,${mix(980 + (1 - come) * 300, 348, go)}px) translate(-50%,-50%) rotate(${mix(-4, 0, go)}deg) scale(${mix(1.12, 1, go)})` }}>{ADDRESS}</div>}
  </AbsoluteFill>
}

export function AllFilm({ music }: { music: boolean }) {
  const f = useCurrentFrame(), line = (from: number, to: number, text: string, still?: boolean) => <Words f={f - b(from)} length={b(to) - b(from)} text={text} still={still} />
  const t: Times = { copy: b(CASE.copy), land: b(CASE.land), hit: b(CASE.hit), end: b(CASE.end) }
  const one = (id: CaseId, from: number, keys: ReactNode) => <><CaseScene blur id={id} f={f - b(from)} t={t} talk={["how are sales this week?", "wow, look at that!", "Team"]} />{keys}</>
  const press = (names: string[], from: number, at: number) => <Keys names={names} f={f - b(from)} at={at} stay={26} />
  return <Topic.Provider value={SHOP}><AbsoluteFill className="dark">{music && <Music />}
    {f < b(AT.end) + 30 && <div className="scene">
      {f < b(AT.pc) ? <Hook f={f} /> : f < b(AT.login) ? <Computers f={f - b(AT.pc)} /> : f < b(AT.shot) ? one("login", AT.login, press(["Ctrl", "V"], AT.login, t.hit)) : one("screenshot", AT.shot, press(["Win", "Shift", "S"], AT.shot, t.copy))}
      <div className="full shade" />
      {f >= b(AT.pc) && f < b(AT.login) && <>{press(["Ctrl", "C"], AT.pc, b(PC.copy))}{press(["Ctrl", "V"], AT.pc, b(PC.paste))}</>}
      {line(0, AT.me, "Who do you text the most?", true)}{line(AT.me, AT.gather + 0.6, "Yourself.")}{line(AT.pc, AT.login, "PC to PC.", true)}{line(AT.login, AT.shot, "Phone to PC.", true)}{line(AT.shot, AT.end, "PC to phone.", true)}
      <div className="full flash" style={{ opacity: tween(f, [b(AT.pc) - 1, b(AT.pc), b(AT.pc) + 14], [0, 0.55, 0]) }} />
    </div>}
    {AT.said.filter((n) => n > 0).map((n) => <Sound key={n} at={b(n)} file="message" volume={0.6} />)}{[4, 4.5, 5, 5.5, 6, 6.25, 6.5, 6.75].map((n) => <Sound key={n} at={b(n)} file="message" volume={0.35} />)}
    <Sound at={b(AT.pc) - 180} file="impact" volume={0.55} /><Sound at={b(AT.pc + PC.copy) + 12} file="whoosh" volume={0.35} />
    <Press at={b(AT.pc + PC.copy)} /><Press at={b(AT.pc + PC.paste)} /><Sound at={b(AT.login) + t.copy} file="tap" volume={0.8} /><Press at={b(AT.login) + t.hit} /><Sound at={b(AT.shot) + t.copy} file="shutter" volume={0.5} /><Sound at={b(AT.shot) + t.hit} file="tap" volume={0.8} />
    <Sound at={b(AT.end) - 28} file="whoosh" volume={0.45} /><Press at={b(AT.end + SITE.paste)} /><Sound at={b(AT.end + SITE.more) - 36} file="whoosh" volume={0.3} /><Grain />{f >= b(AT.end) && <Visit f={f - b(AT.end)} />}</AbsoluteFill></Topic.Provider>
}
