/* The general video: the usual cases, the encryption and the devices, each one with its own trip. */
import type { CSSProperties, ReactNode } from "react"
import { AbsoluteFill, useCurrentFrame } from "remotion"
import { Chat, Editor, Laptop, Login, Logo, Phone, Shot as Chart, Sms, type Clip } from "../../site/assets/ui/devices"
import { Tag, Travel, kit, pop, ramp, type Route } from "./kit"
import { ROUTE } from "./reel"

const T = {
  en: { hook: ["Copy on one.", "Paste on the other."], brand: ["One clipboard for", "all your devices"], code: ["Login codes"], cmd: ["Commands"], shot: ["Screenshots"], pass: ["Passwords,", "encrypted"], tls: "Pair with a code and turn on TLS", all: ["Phones and PCs,", "any mix"], phone: "Your phone", pc: "Your PC", sent: "Sent", ready: "Ready to paste", messages: "Messages", from: "Shop login", sms: "Your code is", title: "Enter your code", done: "Signed in", chat: "Work", ask: "Got the sales chart?", field: "Message", tests: "12 tests passed", ai: "AI", run: "Run this:", notes: "Notes", sign: "Password", work: "Work phone" },
  es: { hook: ["Copia en uno.", "Pega en el otro."], brand: ["Un portapapeles para", "todos tus dispositivos"], code: ["Códigos de acceso"], cmd: ["Comandos"], shot: ["Capturas"], pass: ["Contraseñas,", "cifradas"], tls: "Empareja con un código y activa TLS", all: ["Móviles y PC,", "como quieras"], phone: "Tu móvil", pc: "Tu PC", sent: "Enviado", ready: "Listo para pegar", messages: "Mensajes", from: "Tienda", sms: "Tu código es", title: "Escribe tu código", done: "Sesión iniciada", chat: "Trabajo", ask: "¿Tienes la gráfica?", field: "Mensaje", tests: "12 tests superados", ai: "IA", run: "Ejecuta esto:", notes: "Notas", sign: "Contraseña", work: "Móvil del trabajo" },
}
const { b, Shot, Caption, Sound, Music, Brand, Site } = kit(0.4933)
const BEATS = 56, CODE = "481920", PASS = "olive-tree-42"
export const ALL = b(BEATS)
const BACK: Route = [[350, 905], [230, 1640], [840, 1400]], SIDE: Route = [[265, 1320], [540, 1990], [805, 920]]
/* Start of each case, in beats: the clip leaves 1 beat later, arrives at 3.4 and is pasted at 4.2. */
const CASES = [9, 15, 21], SAFE = 27, MIX = 35, END = 41

export function All({ lang }: { lang: "en" | "es" }) {
  const f = useCurrentFrame(), t = T[lang], image: Clip = { kind: "image" }
  const at = (from: number, go = 1, land = 3.4, put = 4.2) => ({ p: ramp(f, b(from + go), b(from + land), (x) => x), gone: ramp(f, b(from + put) - 4, b(from + put)), went: f >= b(from + go), here: f >= b(from + land), done: f >= b(from + put), since: b(from + put) })
  const pc = (now: string | false, name: string, inside: ReactNode) => <div className="pair-pc"><Tag name={t.pc} now={now} /><Laptop name={name}>{inside}</Laptop></div>
  const phone = (now: string | false, title: string, inside: ReactNode, copied?: Clip) => <div className="pair-phone"><Tag name={t.phone} now={now} /><Phone title={title} copied={copied}>{inside}</Phone></div>
  const side = (left: number, name: string, now: string | false, title: string, inside: ReactNode, copied?: Clip) => <div className="pair-phone" style={{ left, top: 610, width: 385, "--u": "11.8px" } as CSSProperties}><Tag name={name} now={now} /><Phone title={title} copied={copied}>{inside}</Phone></div>
  const sms = <Sms code={CODE} from={t.from} text={t.sms} />
  const login = (s: { done: boolean; since: number }) => <Login code={CODE} filled={s.done ? Math.min(6, f - s.since + 1) : 0} title={t.title} done={t.done} />
  const spots: [number, number][] = [[260, 830], [855, 830], [215, 1400], [820, 1390]]
  const ends = spots.map((spot, i): Route => [spot, [540, 1110], spots[3 - i]])
  return (
    <AbsoluteFill className="film">
      <Music file="music-130" start={10.274} beats={BEATS} />
      {[-0.3, ...CASES.map((n) => n + 1), SAFE + 1.2].map((n) => <Sound key={n} at={b(n) - 2} file="swoosh" />)}
      {[2.4, ...CASES.map((n) => n + 3.4), SAFE + 5].map((n) => <Sound key={n} at={b(n) - 1} file="pop" volume={0.8} />)}
      {[3.4, 13.2, 19.2].map((n) => <Sound key={n} at={b(n) - 2} file="key" volume={0.9} />)}<Sound at={b(25.2)} file="tap" volume={0.9} /><Sound at={b(SAFE + 6)} file="done" volume={0.5} />
      {[0, 1, 2, 3].map((i) => <Sound key={i} at={b(MIX + i * 0.5)} file="pop" volume={0.6} />)}

      {/* The first picture already shows the trip. */}
      <Shot from={0} to={5}>{() => { const s = at(0, 0, 2.6, 3.4); return <>{pc(s.here && t.ready, "shop.example/login", login(s))}{phone(s.went && t.sent, t.messages, sms, { kind: "text", text: CODE })}<Travel route={ROUTE} p={Math.max(0.05, s.p)} text={CODE} gone={s.gone} /></> }}</Shot>
      <Caption at={0} to={5} lines={t.hook} still />
      <Brand from={5} to={9} lines={t.brand} />

      <Shot from={CASES[0]} to={CASES[1]}>{() => { const s = at(CASES[0]); return <>{pc(s.here && t.ready, "shop.example/login", login(s))}{phone(s.went && t.sent, t.messages, sms, { kind: "text", text: CODE })}<Travel route={ROUTE} p={s.p} text={CODE} gone={s.gone} /></> }}</Shot>
      <Caption at={CASES[0]} to={CASES[1]} lines={t.code} />
      <Shot from={CASES[1]} to={CASES[2]} light>{() => { const s = at(CASES[1]); return <>{pc(s.here && t.ready, "Terminal", <Editor before={['import list from "./data"']} after={["show(list)"]} typing="terminal" hit={s.done && f < s.since + 6} command={s.done ? "npm test" : undefined} output={f > s.since + 10 ? t.tests : undefined} />)}{phone(s.went && t.sent, t.ai, <div className="sms wifi"><p>{t.run}</p><div className="note mono">npm test</div></div>, { kind: "text", text: "npm test" })}<Travel route={ROUTE} p={s.p} text="npm test" gone={s.gone} /></> }}</Shot>
      <Caption at={CASES[1]} to={CASES[2]} lines={t.cmd} />
      <Shot from={CASES[2]} to={SAFE}>{() => { const s = at(CASES[2]); return <>{pc(s.went && t.sent, "report.xlsx", <Chart />)}{phone(s.here && t.ready, t.chat, <Chat ask={t.ask} hint={t.field} offer={s.here && image} press={s.done && f < s.since + 6} clip={s.done && f >= s.since + 4 && image} />)}<Travel route={BACK} p={s.p} text={null} width={400} gone={ramp(f, b(CASES[2] + 3.4), b(CASES[2] + 3.4) + 6)} /></> }}</Shot>
      <Caption at={CASES[2]} to={SAFE} lines={t.shot} />

      {/* On the way, the password cannot be read. */}
      <Shot from={SAFE} to={MIX} light>{() => { const s = at(SAFE, 1.2, 5, 6); return <>
        {side(80, t.work, s.went && t.sent, t.notes, <div className="sms wifi"><small>{t.sign}</small><p>{PASS}</p></div>, { kind: "text", text: PASS })}
        {side(615, t.phone, s.here && t.ready, "Shop", <div className="signin"><p>{t.sign}</p><div className={s.done ? "on" : ""}>{s.done ? "•".repeat(PASS.length) : ""}</div>{s.done && <span className="state ok">{t.done}</span>}</div>)}
        <Travel route={SIDE} p={s.p} text={PASS} width={400} gone={s.gone} secure /><div className="setting" style={{ top: 1665 }}>{t.tls}</div></> }}</Shot>
      <Caption at={SAFE} to={MIX} lines={t.pass} />

      {/* Every device talks to the others. */}
      <Shot from={MIX} to={END}>{() => <>
        {ends.map((route, i) => { const n = b(MIX + [1.3, 2.1, 3.3, 2.9][i]); return <Travel key={i} route={route} p={ramp(f, n, n + 36, (x) => x)} text={["481920", "npm test", "maps", "WIFI"][i]} width={230} gone={ramp(f, n + 35, n + 41)} /> })}
        {[["Windows", 0], ["Android", 1], ["Android", 2], ["Linux", 3]].map(([name, n]) => { const i = n as number, big = i === 0 || i === 3, p = pop(f, b(MIX + i * 0.5)); return <div key={i} className={big ? "pair-pc" : "pair-phone"} style={{ left: big ? (i ? 610 : 50) : i === 1 ? 740 : 100, top: i < 2 ? (big ? 700 : 620) : big ? 1240 : 1160, width: big ? 420 : 230, "--u": big ? "7px" : "7px", transform: `scale(${p})` } as CSSProperties}><Tag name={name as string} />{big ? <Laptop><div className="glyph"><Logo /></div></Laptop> : <Phone title=""><div className="glyph"><Logo /></div></Phone>}</div> })}
        <div className="hub" style={{ transform: `translate(-50%,-50%) scale(${pop(f, b(MIX)) * (1 + 0.04 * Math.sin(f / 4))})` }}><Logo /></div>
      </>}</Shot>
      <Caption at={MIX} to={END} lines={t.all} />
      <Site from={END} />
    </AbsoluteFill>
  )
}
