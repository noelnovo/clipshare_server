/* The video about everything, for anybody. It starts with a question, one word on each beat, and the answer on
   the drop of the song. Then the three ways: PC to PC, phone to PC, PC to phone. The cuts are for 94 beats a minute, the speed of "Back In Black". */
import type { ReactNode } from "react"
import { AbsoluteFill, useCurrentFrame } from "remotion"
import { At, CaseScene, Caret, Keys, Laptop, SHOP, Taskbar, Tel, Topic, Url, Win, World, fly, mix, out, ramp, soft, tween, type Cam, type Times } from "../../site/assets/ui/scene"
import { Grain, film } from "./film"

/* In beats. "ask" is the question word by word, "chat" the chat that nobody has a name for yet, and "drop" the answer. "said" are the messages. */
const AT = { ask: [0, 0.5, 1, 1.5, 2, 2.5], all: 3, chat: 4, said: [2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5], drop: 6, me: 6.5, gather: 8.25, pc: 9, login: 15, shot: 20, end: 26, stop: 37 }
const PC = { copy: 1, land: 3, paste: 4 } // counted from AT.pc
const CASE = { login: { copy: 1, land: 2.25, hit: 3, end: 5 }, screenshot: { copy: 1, land: 2.4, hit: 3, end: 6 } }
const { b, Sound, Music, Press, End } = film("rock", AT.stop)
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
  const back = ramp(f, b(AT.me) - 5, b(AT.me) + 26), p = ramp(f, b(AT.chat), b(AT.drop), (x) => x), hits = [...AT.said, AT.me]
  const near: Cam = { x: 440, y: 985, z: mix(400, 760, p), rx: 14, ry: -11, rz: 4 }, whole: Cam = { x: 385, y: 560 - 20 * back, z: mix(-60, -330, ramp(f, b(AT.me), b(AT.gather), soft)), rx: 10, ry: 9, rz: -3 }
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

/* Words almost as big as the screen, high enough to stay clear of the buttons that TikTok and Instagram put on the right. Each one lands hard, and the colours change with the beat. */
const ASK = [["WHO", 360], ["DO", 470], ["YOU", 375], ["TEXT", 340], ["THE", 410], ["MOST?", 245]] as const
const LOOK = ["dark", "light", "light", "dark", "blue", "blue"]
const land = (f: number) => { const p = ramp(f, 0, 7), s = Math.exp(-f / 5); return { opacity: Math.min(1, (f + 1) / 2), transform: `translate(${Math.sin(f * 2.3) * 16 * s}px,${Math.cos(f * 2.9) * 12 * s}px) scale(${mix(1.55, 1, p) + f * 0.0012}) rotate(${-2.5 * s}deg)` } }
function Ask({ f }: { f: number }) {
  if (f >= b(AT.drop)) return <div className="full huge blue"><p style={{ fontSize: 154, ...land(f - b(AT.drop)) }}>YOURSELF.</p></div>
  if (f >= b(AT.all)) return <div className="full huge dark"><p style={{ fontSize: 158, ...land(f - b(AT.all)) }}>WHO DO<br />YOU TEXT<br />THE<br /><u>MOST?</u></p></div>
  const i = AT.ask.filter((n) => f >= b(n)).length - 1
  return <div className={`full huge ${LOOK[i]}`}><p key={i} style={{ fontSize: ASK[i][1], ...(i ? land(f - b(AT.ask[i])) : land(f + 3)) }}>{ASK[i][0]}</p></div>
}
/* The title of a use case, and a jolt of the picture when it starts. */
const Title = ({ f, text }: { f: number; text: string }) => { const p = ramp(f, 0, 9); return f < 0 ? null : <div className="title3" style={{ opacity: Math.min(1, (f + 1) / 3), transform: `scale(${mix(1.5, 1, p)})` }}>{text}</div> }
const Jolt = ({ f, children }: { f: number; children: ReactNode }) => { const s = Math.exp(-f / 6); return <div className="full" style={{ transform: `scale(${1 + 0.16 * s})`, transformOrigin: "50% 45%", filter: s > 0.05 ? `blur(${s * 9}px)` : undefined }}>{children}</div> }

export function AllFilm({ music, play }: { music: boolean; play?: boolean }) {
  const f = useCurrentFrame(), since = (n: number) => f - b(n), at = (n: number, m: number) => b(n + m)
  const one = (id: "login" | "screenshot", from: number) => { const c = CASE[id], t: Times = { copy: at(from, c.copy) - b(from), land: at(from, c.land) - b(from), hit: at(from, c.hit) - b(from), end: at(from, c.end) - b(from) }; return <CaseScene blur id={id} f={since(from)} t={t} talk={["how are sales this week?", "wow, look at that!", "Team"]} /> }
  const press = (names: string[], n: number) => <Keys names={names} f={f} at={b(n)} stay={22} />
  const start = f < b(AT.login) ? AT.pc : f < b(AT.shot) ? AT.login : AT.shot, words = f < b(AT.chat) || (f >= b(AT.drop) && f < b(AT.drop + 1))
  return <Topic.Provider value={SHOP}><AbsoluteFill className="dark all3">{music && <Music />}
    {f < b(AT.end) + 30 && !words && <div className="scene">
      {f < b(AT.pc) ? <Hook f={f} /> : <Jolt f={since(start)}>{start === AT.pc ? <Computers f={since(AT.pc)} /> : start === AT.login ? one("login", AT.login) : one("screenshot", AT.shot)}</Jolt>}
      <div className="full shade" />
      {press(["Ctrl", "C"], AT.pc + PC.copy)}{press(["Ctrl", "V"], AT.pc + PC.paste)}{press(["Ctrl", "V"], AT.login + CASE.login.hit)}{press(["Win", "Shift", "S"], AT.shot + CASE.screenshot.copy)}
      {f < b(AT.drop) ? <Title f={99} text="Who?" /> : f < b(AT.gather) ? <Title f={99} text="Yourself." /> : f < b(AT.pc) || f >= b(AT.end) ? null : <Title f={since(start)} text={start === AT.pc ? "PC to PC" : start === AT.login ? "Phone to PC" : "PC to phone"} />}
    </div>}
    {words && <Ask f={f} />}
    {[...AT.ask, AT.all, AT.pc, AT.login, AT.shot].map((n) => <Sound key={n} at={b(n)} file="punch" volume={0.6} />)}<Sound at={b(AT.drop) - 180} file="impact" volume={0.6} />
    {AT.said.filter((n) => n > AT.chat).map((n) => <Sound key={n} at={b(n)} file="message" volume={0.6} />)}{[7, 7.5, 7.75, 8].map((n) => <Sound key={n} at={b(n)} file="message" volume={0.35} />)}
    <Sound at={b(AT.pc + PC.copy) + 6} file="whoosh" volume={0.35} /><Press at={b(AT.pc + PC.copy)} /><Press at={b(AT.pc + PC.paste)} /><Sound at={b(AT.login + CASE.login.copy)} file="tap" volume={0.8} /><Press at={b(AT.login + CASE.login.hit)} /><Sound at={b(AT.shot + CASE.screenshot.copy)} file="shutter" volume={0.5} /><Sound at={b(AT.shot + CASE.screenshot.hit)} file="tap" volume={0.8} />
    <Grain /><End from={AT.end} play={play} /></AbsoluteFill></Topic.Provider>
}
