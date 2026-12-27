/* Two computers. You send things to yourself in a chat; then the same things go from the desktop to the laptop with
   Ctrl+C and Ctrl+V. Everything technical on screen is real: the code runs and the last shot is the output of the app. */
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion"
import { Code, Grain, Win, World, film, fly, mix, ramp, soft, type Cam } from "./film"

const T = {
  en: { ask: ["Still messaging", "yourself?"], not: ["That's not", "a clipboard."], copy: ["Copy on the desktop.", ""], paste: ["Paste on the laptop.", ""], link: ["Links.", ""], cmd: ["Commands.", ""], shot: ["Screenshots.", ""], safe: ["Device to device.", "No cloud. No account."], end: ["Copy here.", "Paste there."],
    you: "You", self: "Message yourself", wrong: "wrong one", real: "this one, for real", more: "Read more", todo: "todo: rename that function", post0: "ask infra why staging needs the VPN and prod does not", post: "Postmortem draft: the worker retried with no backoff, so every pod hit the database at the same second and", title: "Add backoff to the worker", open: "Open", wants: "wants to merge into", comment: "p95 after the fix:" },
  es: { ask: ["¿Aún te escribes", "a ti mismo?"], not: ["Eso no es", "un portapapeles."], copy: ["Copia en el PC.", ""], paste: ["Pega en el portátil.", ""], link: ["Enlaces.", ""], cmd: ["Comandos.", ""], shot: ["Capturas.", ""], safe: ["De equipo a equipo.", "Sin nube. Sin cuenta."], end: ["Copia aquí.", "Pega allí."],
    you: "Tú", self: "Envíate un mensaje", wrong: "ese no era", real: "este, el bueno", more: "Leer más", todo: "pendiente: renombrar esa función", post0: "preguntar a infra por qué staging necesita VPN y prod no", post: "Borrador del postmortem: el worker reintentaba sin esperar, así que todos los pods golpearon la base de datos en el mismo segundo y", title: "Add backoff to the worker", open: "Open", wants: "wants to merge into", comment: "p95 después del arreglo:" },
}
const BEATS = 41
const { b, Shot, Line, Sound, Music, Press, End } = film(0.4884, BEATS)
export const LAPTOPS = b(BEATS)
const URL = "github.com/you/api/pull/482", CMD = "kubectl logs -f deploy/worker --tail=20"
const RETRY = ["// Retry runs fn until it works or n runs out.", "func Retry(n int, fn func() error) (err error) {", "\tfor i := range n {", "\t\tif err = fn(); err == nil {", "\t\t\treturn nil", "\t\t}", "\t\ttime.Sleep(time.Second << i)", "\t}", "\treturn err", "}"].map((l) => l.replace(/\t/g, "    "))
const WORKER = ["package worker", "", "func Run(ctx context.Context) error {", "    return Retry(5, func() error {", "        return poll(ctx)", "    })", "}", ""]
const ROW = 62, TOP = 84 + 34, LEFT = 122

const Graph = ({ width }: { width?: number }) => <svg className="graph" viewBox="0 0 640 300" width={width}><text x="28" y="46" fill="#dbe2f1" fontSize="22" fontWeight="600">worker p95 latency</text>{[90, 145, 200, 255].map((y) => <path key={y} d={`M28 ${y}H612`} stroke="#ffffff14" strokeWidth="1.5" />)}<path d="M28 150C60 146 80 158 110 140S150 96 180 104 225 78 255 88 300 74 318 92 334 226 362 236 420 232 450 240 520 234 550 241 590 237 612 240" fill="none" stroke="#c9d6f5" strokeWidth="4" /><path d="M330 74V262" stroke="#ffffff59" strokeWidth="1.5" strokeDasharray="6 6" /><text x="342" y="90" fill="#9aa6bf" fontSize="18">deploy</text></svg>

export function Laptops({ lang }: { lang: "en" | "es" }) {
  const f = useCurrentFrame(), t = T[lang]
  const copy = b(12.5), lift = copy + 10, land = b(17), hit = b(18.5), blink = f % 60 < 34
  /* The messages. Each one pushes the talk up by its height. */
  const talk: [number, number, React.ReactNode, string][] = [
    [-1, 96, <code>nvm use 22</code>, "08:41"], [-1, 96, <code>192.168.1.20</code>, "08:57"], [-1, 96, t.todo, "09:03"], [-1, 96, <a>{URL}</a>, "09:12"], [-1, 96, "481 920", "09:14"], [-1, 96, t.wrong, "09:14"], [-1, 96, "481 902", "09:14"], [-1, 150, t.post0, "09:26"],
    [1, 308, <pre>{RETRY.slice(2, 7).map((l) => l.slice(4)).join("\n")}</pre>, "09:31"], [2.5, 150, <code>{CMD}</code>, "09:40"],
    [4, 370, <Graph width={640} />, "09:41"], [5, 246, <>{t.post}… <em>{t.more}</em></>, "09:52"], [6, 96, t.real, "09:53"],
  ]
  const grow = (n: number) => (n < 0 ? 1 : ramp(f, b(n), b(n) + 22)), used = talk.reduce((s, m) => s + (m[1] + 14) * grow(m[0]), 0)

  const A: Cam = { x: 640, y: 480, z: -190, rx: 24, ry: -13, rz: 7 }, B = { x: 3560, y: 760 }
  const path = fly(f, [[b(9), { ...A, x: 560, y: 420, z: -420 }], [b(11.6), A], [lift + 14, { ...A, z: -240 }], [land, { x: B.x + 560, y: B.y + 640, z: -330, rx: 20, ry: 12, rz: -6 }], [hit, { x: B.x + 570, y: B.y + 650, z: -270, rx: 19, ry: 12, rz: -6 }], [b(22), { x: B.x + 590, y: B.y + 560, z: -340, rx: 17, ry: 10, rz: -5 }]])
  const go = ramp(f, lift + 14, land, soft), up = ramp(f, lift, lift + 30) * (1 - ramp(f, hit, hit + 18, soft)), put = ramp(f, hit, hit + 22, soft)
  const picked = Math.floor(ramp(f, b(10.4), b(11.9), Easing.inOut(Easing.quad)) * RETRY.length + 0.001)
  const from = { x: LEFT, y: TOP + 2 * ROW }, to = { x: B.x + LEFT, y: B.y + TOP + 8 * ROW }
  /* A quick shot: the same kind of tilt every time, moving very slowly. */
  const quick = (at: number, end: number, x: number, y: number, side = 1): Cam => { const p = ramp(f, b(at), b(end), Easing.linear); return { x: x + 30 * p * side, y, z: mix(120, 220, p), rx: 20, ry: -11 * side, rz: 5 * side } }
  const L = 22, C = 25.5, G = 29, S = 32.5, E = 37
  const typed = (at: number) => f >= at

  return (
    <AbsoluteFill className="dark">
      <Music file="music-744" start={12.068} />
      {talk.filter((m) => m[0] > 0).map((m) => <Sound key={m[0]} at={b(m[0])} file="message" volume={0.28} />)}
      {[copy, hit, b(L + 1), b(C + 1), b(G + 1)].flatMap((n) => [-4, 2].map((d) => <Sound key={n + d} at={n + d} file="key" volume={0.8} />))}

      <Shot from={0} to={9}>{() => {
        const p = ramp(f, 0, b(9), Easing.linear), away = ramp(f, b(6.6), b(7.6), soft)
        return <AbsoluteFill style={{ filter: away ? `blur(${away * 9}px) brightness(${1 - away * 0.62})` : undefined }}><World focus={[16, 74]} cam={{ x: 500, y: 740 - 20 * p, z: mix(-90, 10, p) - away * 160, rx: 17, ry: -12, rz: 5 }}>
          <div className="chat" style={{ left: 0, top: 0, height: 1420 }}><header><i>{t.you[0]}</i><div>{t.you}<small>{t.self}</small></div></header>
            <div className="talks" style={{ top: 1300 - used }}>{talk.map(([n, h, text, time], i) => { const g = grow(n); return g > 0 && <div key={i} style={{ height: (h + 14) * g - 14 * g, flex: "none", display: "flex", justifyContent: "flex-end" }}><div className="msg" style={{ height: h, opacity: g, transform: `scale(${mix(0.94, 1, g)}) translateY(${(1 - g) * 40}px)` }}>{text}<time>{time}</time></div></div> })}</div></div>
        </World></AbsoluteFill>
      }}</Shot>
      <Line at={0} to={6.6} text={t.ask[0]} more={t.ask[1]} still /><Line at={6.8} to={9} text={t.not[0]} more={t.not[1]} />

      {/* One shot: the function leaves the desktop, the camera follows it, and it lands in the laptop. */}
      <Shot from={9} to={L}>{() => <World cam={path}>
        <div className="dots" style={{ left: -400, top: -700, transform: "translateZ(-420px)" }} />
        <div className="host" style={{ left: 6, top: -52 }}><b>desktop</b> · Windows</div>
        <Win title="retry.go" os="windows" style={{ left: 0, top: 0, width: 1340 }}><div className="code">{["package worker", "", ...RETRY, ""].map((l, i) => { const on = i >= 2 && i < 2 + picked; return <div key={i}><em>{i + 1}</em><span className={on ? "sel" : ""} style={{ display: "inline-block" }}><Code>{l}</Code></span></div> })}</div></Win>
        <div className="host" style={{ left: B.x + 6, top: B.y - 52 }}><b>laptop</b> · Linux</div>
        <Win title="worker.go" os="linux" style={{ left: B.x, top: B.y, width: 1340, height: 84 + 68 + ROW * 19 }}><div className="code">{WORKER.map((l, i) => <div key={i}><em>{i + 1}</em>{i === 3 ? <>{"    "}<Code>return </Code>{f < hit + 24 ? <u>Retry</u> : "Retry"}<Code>(5, func() error {"{"}</Code></> : <Code>{l}</Code>}</div>)}
          {f >= hit + 18 ? RETRY.map((l, i) => <div key={i}><em>{i + 9}</em><Code>{l}</Code></div>) : <div><em>9</em>{blink && <span className="caret" />}</div>}</div></Win>
        {f >= lift && f < hit + 60 && <div className="clip" style={{ left: mix(from.x, to.x, go), top: mix(from.y, to.y, go), opacity: 1 - ramp(f, hit + 22, hit + 58, Easing.linear), transform: `translateZ(${up * 150 + 2}px)` }}><i style={{ opacity: f < hit ? ramp(f, lift, lift + 16) : 1 - put * 0.55 }} /><div>{RETRY.map((l, i) => <div key={i}><Code>{l}</Code></div>)}</div><p className="wire" style={{ opacity: ramp(f, lift + 30, lift + 60) * (1 - ramp(f, land - 12, land + 6, Easing.linear)) }}>wss:// · mutual TLS · peer to peer</p></div>}
      </World>}</Shot>
      <Press names={["Ctrl", "C"]} at={copy} /><Press names={["Ctrl", "V"]} at={hit} />
      <Line at={9.6} to={14.6} text={t.copy[0]} /><Line at={16.4} to={L} text={t.paste[0]} />

      <Shot from={L} to={C}>{() => { const at = b(L + 1), p = ramp(f, at + 10, at + 36); return <World cam={quick(L, C, 480, 560)}><Win title={f < at + 10 ? "New tab" : `${t.title} · #482`} os="linux" style={{ left: 0, top: 0, width: 1240, height: 1150 }}>
        <div className="urlbar"><i /><i /><p>{typed(at) ? <span className="hot">{URL}</span> : blink && <span className="caret" />}</p></div>
        <div className="pr" style={{ opacity: p, transform: `translateY(${(1 - p) * 24}px)` }}><h2>{t.title} <span>#482</span></h2><span className="open">{t.open}</span>sam {t.wants} <code>main</code><hr /><div className="diff"><div className="del">{"-  return poll(ctx)"}</div><div className="add">{"+  return Retry(5, func() error {"}</div><div className="add">{"+      return poll(ctx)"}</div><div className="add">{"+  })"}</div><div>{" "}</div><div className="add">{"+  // Retry runs fn until it works or n runs out."}</div><div className="add">{"+  func Retry(n int, fn func() error) (err error) {"}</div><div className="add">{"+      for i := range n {"}</div></div></div></Win></World> }}</Shot>
      <Press names={["Ctrl", "V"]} at={b(L + 1)} stay={34} /><Line at={L} to={C} text={t.link[0]} />

      <Shot from={C} to={G}>{() => { const at = b(C + 1), logs = ["poll ok            jobs=12", "poll failed        retry in 1s", "poll failed        retry in 2s", "poll ok            jobs=31", "poll ok            jobs=8", "poll ok            jobs=17"], n = Math.floor((f - at - 16) / 9); return <World cam={quick(C, G, 490, 500, -1)}><Win title="~/api" os="linux" style={{ left: 0, top: 0, width: 1240, height: 1050 }}><div className="tty"><span className="ps">~/api $ </span>{typed(at) && <span className="hot">{CMD}</span>}{f < at + 14 && blink && <span className="caret" />}{"\n"}{logs.slice(0, Math.max(0, n)).map((l, i) => <div key={i} className={l.includes("failed") ? "w" : ""}><span className="d">10:4{i < 3 ? 1 : 2}:{["07", "12", "13", "15", "20", "25"][i]}  </span>{l}</div>)}</div></Win></World> }}</Shot>
      <Press names={["Ctrl", "Shift", "V"]} at={b(C + 1)} stay={34} /><Line at={C} to={G} text={t.cmd[0]} />

      <Shot from={G} to={S}>{() => { const at = b(G + 1), p = ramp(f, at, at + 26); return <World cam={quick(G, S, 540, 560)}><Win title={`${t.title} · #482`} os="linux" style={{ left: 0, top: 0, width: 1240, height: 1100 }}><div className="pr"><h2>{t.title} <span>#482</span></h2><div className="reply" style={{ height: 740 }}>{t.comment}{!typed(at) && blink && <span className="caret" style={{ marginLeft: 8 }} />}{typed(at) && <div style={{ width: "max-content", marginTop: 26, padding: 5, borderRadius: 19, background: `rgba(255,155,122,${1 - 0.55 * ramp(f, at + 40, at + 80)})`, opacity: p, transform: `scale(${mix(0.96, 1, p)})`, transformOrigin: "0 0" }}><Graph width={1010} /></div>}</div></div></Win></World> }}</Shot>
      <Press names={["Ctrl", "V"]} at={b(G + 1)} stay={34} /><Line at={G} to={S} text={t.shot[0]} />

      <Shot from={S} to={E}>{() => <World cam={quick(S, E, 520, 500, -1)}><Win title="~" os="linux" style={{ left: 0, top: 0, width: 1240, height: 900 }}><div className="tty"><span className="ps">~ $ </span><span className="w">{"plusboard status".slice(0, Math.max(0, Math.floor((f - b(S) - 8) / 3)))}</span>{f < b(S + 2) ? <span className="caret" /> : <>{"\n"}{"device:   laptop\nversion:  2.3.0-alpha\nuptime:   6h12m40s\ntoken:    false\n"}<span className="w">tls:      true</span>{"\nmode:     discover\n"}<span className="w">peers:    1 connected</span>{"\n  - desktop (desktop v2.3.0-alpha) 10.0.0.4\n"}<span className="ps">~ $ </span>{blink && <span className="caret" />}</>}</div></Win></World>}</Shot>
      <Line at={S + 0.4} to={E} text={t.safe[0]} more={t.safe[1]} />

      <End from={E} line={t.end[0]} dim={t.end[1]} />
      <Grain />
    </AbsoluteFill>
  )
}
