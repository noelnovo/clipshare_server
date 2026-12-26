/* The general video. Each case is told slowly: look at the thing, copy it, follow it, paste it. */
import type { CSSProperties, ReactNode } from "react"
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion"
import { Chat, Editor, Laptop, Lock, Login, Logo, PairCode, Phone, Selected, Shot as Chart, Sms, type Clip } from "../../site/assets/ui/devices"
import { Camera, Tag, Travel, clamp, glow, kit, pop, ramp, type Route } from "./kit"

const T = {
  en: { hook: ["Copy on one.", "Paste on the other."], brand: ["One clipboard for", "all your devices"], code: [["A login code", "on your phone"], ["Already", "on your PC"]], shot: [["A screenshot", "on your PC"], ["Already", "in your chat"]], cmd: [["A command", "on your phone"], ["Already in", "your terminal"]], scan: ["Scan once"], safe: ["And everything", "goes encrypted"], tls: "TLS is on", all: ["Phones and PCs,", "any mix"], phone: "Your phone", pc: "Your PC", sent: "Sent", ready: "Ready to paste", messages: "Messages", from: "Shop login", sms: "Your code is", title: "Enter your code", done: "Signed in", chat: "Work", ask: "Got the sales chart?", thanks: "Perfect!", field: "Message", tests: "12 tests passed", ai: "AI", run: "Run this:", menu: ["Copy", "Share"], look: "Scan the code", paired: "Paired" },
  es: { hook: ["Copia en uno.", "Pega en el otro."], brand: ["Un portapapeles para", "todos tus dispositivos"], code: [["Un código", "en tu móvil"], ["Ya está", "en tu PC"]], shot: [["Una captura", "en tu PC"], ["Ya está", "en tu chat"]], cmd: [["Un comando", "en tu móvil"], ["Ya está en", "tu terminal"]], scan: ["Escaneas una vez"], safe: ["Y todo viaja", "cifrado"], tls: "TLS activado", all: ["Móviles y PC,", "como quieras"], phone: "Tu móvil", pc: "Tu PC", sent: "Enviado", ready: "Listo para pegar", messages: "Mensajes", from: "Tienda", sms: "Tu código es", title: "Escribe tu código", done: "Sesión iniciada", chat: "Trabajo", ask: "¿Tienes la gráfica?", thanks: "¡Perfecto!", field: "Mensaje", tests: "12 tests superados", ai: "IA", run: "Ejecuta esto:", menu: ["Copiar", "Compartir"], look: "Escanea el código", paired: "Emparejado" },
}
const { b, Shot, Caption, Sound, Music, Brand, Site, Finger } = kit(0.4933)
const CODE = "481920", CMD = "npm test"
/* Beats. A case lasts 12: copied at 3, sent at 5.4, arrives at 7.2, pasted at 8.8. */
const CASES = [8, 20, 32], SAFE = 44, MIX = 54, END = 60, BEATS = 69
export const ALL = b(BEATS)
const ROUTE: Route = [[800, 1620], [330, 1700], [350, 1120]], BACK: Route = [[350, 1120], [330, 1700], [800, 1620]]
type Keys = [number, number, number, number][]

export function All({ lang }: { lang: "en" | "es" }) {
  const f = useCurrentFrame(), t = T[lang], image: Clip = { kind: "image" }
  const at = (from: number) => ({ from, copy: b(from + 3), go: b(from + 5.4), land: b(from + 7.2), put: b(from + 8.8), p: ramp(f, b(from + 5.4), b(from + 7.2), Easing.linear) })
  type Step = ReturnType<typeof at>
  const pc = (name: string, inside: ReactNode, now: string | false = false, light = -99) => <div className="pair-pc" style={glow(f, light)}><Tag name={t.pc} now={now} /><Laptop name={name}>{inside}</Laptop></div>
  const phone = (title: string, inside: ReactNode, now: string | false = false, light = -99, copied?: Clip | false, since = 0) => <div className="pair-phone" style={{ ...glow(f, light), "--c": pop(f, since) } as CSSProperties}><Tag name={t.phone} now={now} /><Phone title={title} copied={copied}>{inside}</Phone></div>
  const pick = (s: Step) => f >= b(s.from + 1.6) && f < s.copy + 12 && { menu: f >= b(s.from + 2), press: f >= s.copy - 1, copy: t.menu[0], share: t.menu[1] }
  /* From the phone to the PC: the text, the preview in the corner, both devices, the PC. */
  const toPc = (s: Step, y: number): Keys => [[b(s.from), 837, y + 40, 1.9], [b(s.from + 1.2), 837, y, 2.2], [s.copy + 6, 837, y, 2.2], [s.copy + 20, 820, 1450, 1.9], [s.go - 6, 820, 1450, 1.9], [s.go + 14, 540, 1120, 1], [s.land - 6, 540, 1120, 1], [s.land + 14, 360, 935, 1.55], [b(s.from + 12), 360, 935, 1.66]]
  const toPhone = (s: Step): Keys => [[b(s.from), 360, 935, 1.5], [s.go - 6, 360, 935, 1.6], [s.go + 14, 540, 1120, 1], [s.land - 6, 540, 1120, 1], [s.land + 14, 837, 1165, 1.75], [b(s.from + 12), 837, 1160, 1.8]]
  const code = at(CASES[0]), shot = at(CASES[1]), cmd = at(CASES[2]), scan = b(SAFE + 2.6), safe = [0, 1].map((i) => ramp(f, b(SAFE + 5 + i * 2.3), b(SAFE + 7 + i * 2.3), Easing.linear))
  const typed = Math.floor(ramp(f, cmd.put, cmd.put + 8, Easing.linear) * CMD.length)
  const spots: [number, number][] = [[260, 830], [855, 830], [215, 1400], [820, 1390]]
  const hello = ramp(f, b(1.7), b(3.1), Easing.linear)
  return (
    <AbsoluteFill className="film">
      <Music file="music-130" start={10.274} beats={BEATS} />
      {[b(1), code.copy, cmd.copy].map((n) => <Sound key={n} at={n} file="tap" volume={0.9} />)}<Sound at={shot.copy} file="shutter" volume={0.7} /><Sound at={shot.put} file="tap" volume={0.9} />
      {[code, shot, cmd].map((s) => <Sound key={s.go} at={s.go} file="swoosh" volume={0.35} />)}{[code, cmd].flatMap((s) => [-4, -1].map((d) => <Sound key={s.put + d} at={s.put + d} file="key" volume={0.95} />))}
      <Sound at={b(CASES[0]) + 6} file="message" volume={0.7} /><Sound at={code.put + 14} file="done" volume={0.5} /><Sound at={shot.put + 24} file="pop" volume={0.7} /><Sound at={cmd.put + 26} file="done" volume={0.45} /><Sound at={scan} file="done" volume={0.5} />
      {[0, 1, 2, 3].map((i) => <Sound key={i} at={b(MIX + i * 0.5)} file="pop" volume={0.6} />)}

      {/* Two devices and one light between them */}
      <Shot from={0} to={5}>{() => <><Travel route={ROUTE} p={hello} />{pc("shop.example/login", <Login code={CODE} filled={f >= b(3.5) ? Math.min(6, Math.floor((f - b(3.5)) / 2) + 1) : 0} title={t.title} done={t.done} />, false, b(3.1))}{phone(t.messages, <Sms code={CODE} from={t.from} text={t.sms} pick={f < b(1) + 6 && { menu: f >= 4, press: f >= b(1) - 1, copy: t.menu[0], share: t.menu[1] }} />, false, b(1.7), f >= b(1) + 6 && { kind: "text", text: CODE }, b(1) + 6)}<Finger at={b(1)} x={665} y={900} size={0.5} /></>}</Shot>
      <Caption at={0} to={5} lines={t.hook} still />
      <Brand from={5} to={CASES[0]} lines={t.brand} />

      <Shot from={CASES[0]} to={CASES[1]}>{() => <Camera keys={toPc(code, 1010)}><Travel route={ROUTE} p={code.p} />
        {pc("shop.example/login", <Login code={CODE} filled={f >= code.put ? Math.min(6, Math.floor((f - code.put) / 2) + 1) : 0} hit={f >= code.put - 4} title={t.title} done={t.done} />, f >= code.land && t.ready, code.land)}
        {phone(t.messages, <div style={{ transform: `translateY(${(1 - pop(f, b(CASES[0]) + 5)) * -60}px)`, opacity: ramp(f, b(CASES[0]) + 3, b(CASES[0]) + 8) }}><Sms code={CODE} from={t.from} text={t.sms} pick={pick(code)} /></div>, f >= code.go && t.sent, code.go, f >= code.copy + 6 && { kind: "text", text: CODE }, code.copy + 6)}
        <Finger at={code.copy} x={665} y={900} size={0.5} /></Camera>}</Shot>
      <Caption at={CASES[0]} to={CASES[0] + 7} lines={t.code[0]} /><Caption at={CASES[0] + 7} to={CASES[1]} lines={t.code[1]} />

      <Shot from={CASES[1]} to={CASES[2]} light>{() => { const cut = ramp(f, b(CASES[1] + 1.2), b(CASES[1] + 2.7), Easing.inOut(Easing.cubic)), done = f >= shot.put + 24; return <Camera keys={toPhone(shot)}><Travel route={BACK} p={shot.p} />
        {pc("report.xlsx", <><Chart /><div className="crop" style={{ width: `${cut * 91}%`, height: `${cut * 86}%`, opacity: cut && f < shot.go ? 1 : 0 }} />{f >= shot.copy - 4 && f < shot.go && <span className="state hit snapkey">Win + Shift + S</span>}<div className="flash" style={{ opacity: interpolate(f, [shot.copy - 1, shot.copy, shot.copy + 9], [0, 0.9, 0], clamp) }} /></>, f >= shot.go && t.sent, shot.go)}
        {phone(t.chat, <div className="grow" style={{ "--p": pop(f, shot.put + 24) } as CSSProperties}><Chat ask={t.ask} hint={t.field} offer={f >= shot.land && image} press={f >= shot.put - 1 && f < shot.put + 7} draft={f >= shot.put + 5 && !done && image} send={f >= shot.put + 19 && f < shot.put + 26} clip={done && image} /></div>, f >= shot.land && t.ready, shot.land)}
        {f < shot.put + 9 ? <Finger at={shot.put} x={762} y={1330} size={0.5} /> : <Finger at={shot.put + 22} x={905} y={1185} size={0.5} />}</Camera> }}</Shot>
      <Caption at={CASES[1]} to={CASES[1] + 7} lines={t.shot[0]} /><Caption at={CASES[1] + 7} to={CASES[2]} lines={t.shot[1]} />

      <Shot from={CASES[2]} to={SAFE}>{() => <Camera keys={toPc(cmd, 1010)}><Travel route={ROUTE} p={cmd.p} />
        {pc("Terminal", <Editor before={['import list from "./data"']} after={["show(list)"]} typing="terminal" hit={f >= cmd.put - 4 && f < cmd.put + 8} command={typed ? CMD.slice(0, typed) : undefined} output={f >= cmd.put + 24 ? t.tests : undefined} />, f >= cmd.land && t.ready, cmd.land)}
        {phone(t.ai, <div className="sms wifi"><p>{t.run}</p><div className="note mono">{pick(cmd) ? <Selected {...(pick(cmd) || {})}>{CMD}</Selected> : CMD}</div></div>, f >= cmd.go && t.sent, cmd.go, f >= cmd.copy + 6 && { kind: "text", text: CMD }, cmd.copy + 6)}
        <Finger at={cmd.copy} x={685} y={905} size={0.5} /></Camera>}</Shot>
      <Caption at={CASES[2]} to={CASES[2] + 7} lines={t.cmd[0]} /><Caption at={CASES[2] + 7} to={SAFE} lines={t.cmd[1]} />

      {/* Pairing: the phone scans the code, the lock closes, and then the light goes through it. */}
      <Shot from={SAFE} to={MIX} light>{() => { const on = f >= scan, sweep = (Math.sin((f - b(SAFE)) / 5) + 1) / 2; return <Camera keys={[[b(SAFE), 540, 1100, 1], [b(SAFE + 1.2), 540, 1080, 1.06], [b(SAFE + 3.6), 540, 1080, 1.06], [b(SAFE + 4.6), 540, 1100, 1], [b(MIX), 540, 1095, 1.03]]}>
        {on && <Travel route={ROUTE} p={safe[1] > 0 ? 1 - safe[1] : safe[0]} />}
        {pc(t.pc, <PairCode />, false, scan)}
        {phone(on ? t.paired : t.look, <div className={on ? "finder done" : "finder"} style={{ position: "relative" }}><Lock closed={on} />{!on && <u className="sweep" style={{ top: `${10 + sweep * 80}%` }} />}</div>, false, scan)}
        {on && <div className="padlock" style={{ left: 345, top: 1440, transform: `scale(${pop(f, scan + 8)})` }}><Lock closed /></div>}
        {on && <div className="setting" style={{ left: 345, top: 1585, opacity: ramp(f, scan + 14, scan + 20) }}>{t.tls}</div>}</Camera> }}</Shot>
      <Caption at={SAFE} to={SAFE + 4} lines={t.scan} /><Caption at={SAFE + 4} to={MIX} lines={t.safe} />

      {/* Every device talks to the others. */}
      <Shot from={MIX} to={END}>{() => <>
        {spots.map((spot, i) => { const n = b(MIX + [1.6, 2.4, 3.4, 4][i]); return <Travel key={i} route={[spot, [540, 1110], spots[3 - i]]} p={ramp(f, n, n + 34, Easing.linear)} /> })}
        {["Windows", "Android", "Android", "Linux"].map((name, i) => { const big = i === 0 || i === 3, p = pop(f, b(MIX + i * 0.4)), from = b(MIX + [1.6, 2.4, 3.4, 4][3 - i]); return <div key={i} className={big ? "pair-pc" : "pair-phone"} style={{ left: big ? (i ? 610 : 50) : i === 1 ? 740 : 100, top: i < 2 ? (big ? 700 : 620) : big ? 1240 : 1160, width: big ? 420 : 230, "--u": "7px", transform: `scale(${p})`, ...glow(f, from + 32) } as CSSProperties}><Tag name={name} />{big ? <Laptop><div className="glyph"><Logo /></div></Laptop> : <Phone title=""><div className="glyph"><Logo /></div></Phone>}</div> })}
        <div className="hub" style={{ transform: `translate(-50%,-50%) scale(${pop(f, b(MIX)) * (1 + 0.03 * Math.sin(f / 6))})` }}><Logo /></div>
      </>}</Shot>
      <Caption at={MIX} to={END} lines={t.all} />
      <Site from={END} />
    </AbsoluteFill>
  )
}
