/* The scenes: one dark world, one slow camera, and only the copied thing has colour.
   Every scene is a pure function of the frame number (60 per second). The videos and the home page draw the same ones. */
import type { CSSProperties, ReactNode } from "react"

export type Lang = "en" | "es"
export type CaseId = "login" | "command" | "screenshot" | "code" | "address"

const PLUS = "M19 3H5C3.9 3 3 3.9 3 5v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-2 10h-4v4h-2v-4H7v-2h4V7h2v4h4v2z"
export const Logo = () => <svg viewBox="3 3 18 18" aria-hidden="true"><path fill="currentColor" d={PLUS} /></svg>

/* ---- time ---- */
export type Ease = (x: number) => number
const bezier = (a: number, b: number, c: number, d: number): Ease => (x) => {
  const at = (p: number, q: number, t: number) => 3 * p * t * (1 - t) ** 2 + 3 * q * t * t * (1 - t) + t ** 3
  let lo = 0, hi = 1
  for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; if (at(a, c, m) < x) lo = m; else hi = m }
  return at(b, d, (lo + hi) / 2)
}
export const linear: Ease = (x) => x, soft = bezier(0.6, 0, 0.15, 1), out = bezier(0.16, 1, 0.3, 1)
export const mix = (a: number, b: number, p: number) => a + (b - a) * p
export const ramp = (f: number, from: number, to: number, ease = out) => { const p = Math.min(1, Math.max(0, (f - from) / (to - from))); return p <= 0 ? 0 : p >= 1 ? 1 : ease(p) }
export function tween(f: number, xs: number[], ys: number[], ease = linear) {
  if (f <= xs[0]) return ys[0]
  for (let i = 1; i < xs.length; i++) if (f < xs[i]) return mix(ys[i - 1], ys[i], ease((f - xs[i - 1]) / (xs[i] - xs[i - 1])))
  return ys[ys.length - 1]
}

/* ---- camera: where it looks (x, y on the plane), how close it is (z), and the tilt ---- */
export type Cam = { x: number; y: number; z: number; rx: number; ry: number; rz: number }
export const fly = (f: number, keys: [number, Cam][]) => Object.fromEntries((["x", "y", "z", "rx", "ry", "rz"] as const).map((k) => [k, tween(f, keys.map((c) => c[0]), keys.map((c) => c[1][k]), soft)])) as Cam
export function World({ cam, children, focus = [34, 74], blur }: { cam: Cam; children: ReactNode; focus?: [number, number]; blur?: boolean }) {
  const edge = (px: number, grow: number): CSSProperties => ({ backdropFilter: `blur(${px}px)`, maskImage: `linear-gradient(#000 ${focus[0] - 18 - grow}%,#0000 ${focus[0] - grow}%,#0000 ${focus[1] + grow}%,#000 ${focus[1] + 20 + grow}%)` })
  return <>
    <div className="lens"><div className="world" style={{ transform: `translateZ(${cam.z}px) rotateX(${cam.rx}deg) rotateY(${cam.ry}deg) rotateZ(${cam.rz}deg) translate(${-cam.x}px,${-cam.y}px)` }}>{children}</div></div>
    {blur && <><div className="full" style={edge(4, 0)} /><div className="full" style={edge(12, 9)} /></>}
  </>
}

/* ---- things in the world ---- */
export const Win = ({ title, os = "linux", children, style }: { title: string; os?: "windows" | "linux"; children: ReactNode; style: CSSProperties }) => <div className={`win ${os}`} style={style}><header><b>{title}</b><nav>{os === "windows" && <><i className="min" /><i className="max" /></>}<i className="x" /></nav></header>{children}</div>
export const Tel = ({ title, sub, letter, time = "9:41", children }: { title: string; sub?: string; letter?: string; time?: string; children: ReactNode }) => <div className="tel"><div className="stat"><span>{time}</span><i /><svg viewBox="0 0 74 26"><path d="M2 24 26 2v22z" /><rect x="42" y="2" width="28" height="22" rx="6" /></svg></div>{title && <header>{letter && <i>{letter}</i>}<div>{title}{sub && <small>{sub}</small>}</div></header>}{children}</div>
export const At = ({ x, y, w, h, className, children, style }: { x: number; y: number; w?: number; h?: number; className?: string; children?: ReactNode; style?: CSSProperties }) => <div className={className} style={{ position: "absolute", left: x, top: y, width: w, height: h, ...style }}>{children}</div>
export const Caret = ({ on }: { on: boolean }) => <span className="caret" style={{ opacity: on ? 1 : 0 }} />
const Url = ({ children }: { children: ReactNode }) => <div className="urlbar"><i /><i /><p>{children}</p></div>

/* A laptop around a window that starts at 0,0. "top" and "bottom" are how far the screen goes above and below the window's edges. */
const ROWS = [14, 14, 13, 12]
export function Laptop({ kind, h, top = 0, children }: { kind: "work" | "own"; h: number; top?: number; children: ReactNode }) {
  const rim = kind === "work" ? { side: 44, head: 64, foot: 74 } : { side: 22, head: 30, foot: 34 }, w = 1340 + rim.side * 2
  return <div className={`lap ${kind}`}>
    <div className="deck" style={{ left: -rim.side, top: h + rim.foot, width: w }}><div className="kbd">{ROWS.map((n, i) => <div key={i}>{Array.from({ length: n }, (_, k) => <i key={k} style={{ flex: (i === 1 && k === 0) || (i === 2 && (k === 0 || k === n - 1)) || (i === 3 && (k === 0 || k === n - 1)) ? 1.7 : 1 }} />)}</div>)}<div><i /><i /><i /><i style={{ flex: 6 }} /><i /><i /><i /><i /></div></div><div className="pad" /></div>
    <div className="lid" style={{ left: -rim.side, top: -top - rim.head, width: w, height: h + top + rim.head + rim.foot }}><u /></div>
    {children}
  </div>
}

/* Go, coloured only with greys. */
const WORDS = /(\/\/.*$|"[^"]*"|\b(?:package|import|func|for|range|if|return|nil|error|int)\b)/
const Code = ({ children }: { children: string }) => <>{children.split(WORDS).map((w, i) => <span key={i} className={i % 2 ? (w.startsWith("//") ? "c" : w.startsWith('"') ? "s" : "k") : ""}>{w}</span>)}</>

/* A graph that goes up at the deploy ("bad") or down at the deploy. */
export const Graph = ({ width, bad }: { width?: number; bad?: boolean }) => <svg className="graph" viewBox="0 0 640 300" width={width}><text x="28" y="46" fill="#dedee0" fontSize="22" fontWeight="600">{bad ? "checkout p95 latency" : "worker p95 latency"}</text>{[90, 145, 200, 255].map((y) => <path key={y} d={`M28 ${y}H612`} stroke="#fbfbfd14" strokeWidth="1.5" />)}<path transform={bad ? "matrix(-1 0 0 1 640 0)" : undefined} d="M28 150C60 146 80 158 110 140S150 96 180 104 225 78 255 88 300 74 318 92 334 226 362 236 420 232 450 240 520 234 550 241 590 237 612 240" fill="none" stroke="#d2d2d4" strokeWidth="4" /><path d={bad ? "M310 74V262" : "M330 74V262"} stroke="#fbfbfd59" strokeWidth="1.5" strokeDasharray="6 6" /><text x={bad ? 324 : 342} y={bad ? 226 : 90} fill="#a3a3a5" fontSize="18">{bad ? "deploy v84" : "deploy"}</text></svg>

/* What is on the PC when somebody wants to show it to the team. */
export const Checkout = ({ children }: { children?: ReactNode }) => <Win title="checkout" os="windows" style={{ width: 1340, height: 1000 }}><At x={90} y={130} className="stats"><p>p95<b>1.8 s</b></p><p>errors<b>4.1 %</b></p><p>requests<b>312 / s</b></p></At><At x={90} y={330}><Graph width={1000} bad /></At>{children}</Win>

const Taskbar = () => <div className="taskbar"><svg viewBox="0 0 22 22"><path d="M1 1h9v9H1zM12 1h9v9h-9zM1 12h9v9H1zM12 12h9v9h-9z" /></svg><i /><i className="on" /><i /><i /><span>9:41</span></div>

/* The login page on a laptop, with the digits that are already there. "bad" and "ok" go from 0 to 1 when the answer comes. */
export function Login({ digits, caret, lang, ok = 0, bad = 0 }: { digits: string; caret?: boolean; lang: Lang; ok?: number; bad?: number }) {
  const t = say[lang], shake = bad > 0 && bad < 1 ? Math.sin(bad * 22) * 16 * (1 - bad) : 0
  return <Laptop kind="own" h={976}><Win title="Example" os="windows" style={{ width: 1340, height: 900 }}><Url>console.example.com/login</Url><At x={150} y={250} className="big">{t.check}</At><At x={150} y={340} className="mid">{t.sent}</At>
    <At x={150} y={436} className={bad ? "boxes6 bad" : "boxes6"} style={{ transform: `translateX(${shake}px)` }}>{Array.from({ length: 6 }, (_, i) => <i key={i} className={i < digits.length ? "on" : ""}>{digits[i] ?? (i === digits.length ? <Caret on={!!caret} /> : "")}</i>)}</At>
    {bad > 0 && <At x={150} y={666} className="done3 bad" style={{ opacity: Math.min(1, bad * 3) }}>{t.bad}</At>}<At x={150} y={666} className="done3" style={{ opacity: ok, transform: `translateY(${(1 - ok) * 14}px)` }}><svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>{t.ok}</At></Win><Taskbar /></Laptop>
}

/* The keys, small, at the frame they are pressed. */
export function Keys({ names, f, at, stay = 34 }: { names: string[]; f: number; at: number; stay?: number }) {
  const on = ramp(f, at - 26, at - 10) * (1 - ramp(f, at + stay, at + stay + 14, linear))
  return on > 0 ? <div className="keys" style={{ opacity: on }}>{names.map((k, i) => <kbd key={k} style={{ "--d": tween(f, [at - 8 + i * 3, at - 2 + i, at + 12, at + 22], [0, 1, 1, 0]) } as CSSProperties}>{k}</kbd>)}</div> : null
}

/* ---- the use cases ---- */
export type Times = { copy: number; land: number; hit: number; end: number }
type State = { talk?: [string, string];  f: number; t: Times; lang: Lang; blink: boolean; copied: boolean; pasted: boolean; after: number }
type Point = { x: number; y: number }
type Case = {
  wide: { a: [number, number]; b: [number, number]; y: [number, number] } // sizes and heights when both devices are in the picture
  rise?: [number, number] // how much higher the label of each device is, for those that reach above their window
  hosts: [string, string][]
  a: (s: State) => ReactNode; b: (s: State) => ReactNode
  clip: { w: number; h: number; node: (l: Lang) => ReactNode; scale: number; className?: string }
  from: Point; to: Point; camA: Cam; camB: Cam
  keys: [string[] | null, string[] | null]
}
const RETRY = ["// Retry runs fn until it works or n runs out.", "func Retry(n int, fn func() error) (err error) {", "    for i := range n {", "        if err = fn(); err == nil {", "            return nil", "        }", "        time.Sleep(time.Second << i)", "    }", "    return err", "}"]
const WORKER = ["func Run() error {", "    return Retry(5, poll)", "}", ""], AT = 21 // the number of the first line in the picture
const PHONE_A: Cam = { x: 400, y: 640, z: 60, rx: 19, ry: -15, rz: 6 }, PHONE_B: Cam = { x: 385, y: 700, z: 0, rx: 18, ry: 13, rz: -5 }
const PC_A: Cam = { x: 640, y: 500, z: -190, rx: 23, ry: -13, rz: 6 }, PC_B: Cam = { x: 560, y: 560, z: -300, rx: 19, ry: 11, rz: -5 }

/* A long press on a phone: the text is marked, the menu opens, and the finger taps "Copy" or "Paste". */
const Menu = ({ s, at, x, y, words }: { s: State; at: number; x: number; y: number; words: string[] }) => { const on = ramp(s.f, at - 44, at - 28) * (1 - ramp(s.f, at + 8, at + 18, linear)), tap = tween(s.f, [at - 12, at - 2, at + 14], [0, 1, 0]); return on ? <At x={x} y={y} className="menu3" style={{ opacity: on, transform: `translateY(${(1 - on) * 16}px)` }}>{words.map((w) => <span key={w}>{w}</span>)}<u style={{ opacity: tap, transform: `scale(${1.5 - tap * 0.5})` }} /></At> : null }
const COPY = { en: ["Copy", "Share"], es: ["Copiar", "Compartir"] }, PASTE = { en: ["Paste"], es: ["Pegar"] }
const mark = (s: State) => s.f >= s.t.copy - 50

const say = { // small texts inside the drawn apps
  en: { code: "Your Example code is", expires: "It expires in 10 minutes.", messages: "Messages", check: "Check your phone", sent: "Enter the 6-digit code we sent you.", ok: "Signed in", bad: "Wrong code. Try again.", port: "Port 3000 is already in use", why: "Another process is still listening. Stop it by its port:", then: "Then start your server again.", oncall: "On-call", people: "Ana, Leo, you", m1: "checkout feels slow", m2: "what do you see on your side?", m3: "that's the deploy. rolling back", type: "Message", cal: "Calendar", visit: "Client visit", when: "Today, 10:00 to 11:00", place: "42 Olive Street", floor: "Second floor, ask for Leo", search: "Search here", min: "12 min", by: "3.4 km, light traffic" },
  es: { code: "Tu código de Example es", expires: "Caduca en 10 minutos.", messages: "Mensajes", check: "Mira tu móvil", sent: "Escribe el código de 6 cifras.", ok: "Sesión iniciada", bad: "Código incorrecto. Prueba otra vez.", port: "El puerto 3000 ya está en uso", why: "Otro proceso sigue escuchando. Páralo por su puerto:", then: "Y vuelve a arrancar tu servidor.", oncall: "Guardia", people: "Ana, Leo, tú", m1: "el checkout va lento", m2: "¿qué ves tú?", m3: "es el deploy. lo revierto", type: "Mensaje", cal: "Calendario", visit: "Visita a cliente", when: "Hoy, de 10:00 a 11:00", place: "Calle Olivo 42", floor: "Segunda planta, pregunta por Leo", search: "Busca aquí", min: "12 min", by: "3,4 km, poco tráfico" },
}

export const SCENES: Record<CaseId, Case> = {
  login: {
    wide: { a: [760, 1360], b: [1340, 976], y: [0, 60] }, hosts: [["phone", "Android"], ["laptop", "Windows"]], keys: [null, ["Ctrl", "V"]],
    clip: { w: 330, h: 104, scale: 1.9, node: () => "481920", className: "digits" },
    from: { x: 76, y: 470 }, to: { x: 150, y: 466 }, camA: { ...PHONE_A, y: 600 }, camB: { ...PC_B, x: 640, y: 570, z: -360 },
    a: (s) => <Tel title="Example" letter="E" sub={say[s.lang].messages}><At x={36} y={370} w={660} h={290} className="bubble in"><p>{say[s.lang].code}</p><p style={{ marginTop: 126 }}>{say[s.lang].expires}</p></At><At x={76} y={470} h={104} className={`digits ${mark(s) ? "hotbg" : ""}`}>481920</At><Menu s={s} at={s.t.copy} x={76} y={346} words={COPY[s.lang]} /></Tel>,
    b: (s) => { const n = s.pasted ? Math.min(6, Math.floor((s.after - 14) / 4) + 1) : 0; return <Login digits={"481920".slice(0, Math.max(0, n))} caret={s.blink && !s.pasted} lang={s.lang} ok={ramp(s.after, 44, 70)} /> },
  },
  command: {
    wide: { a: [760, 1360], b: [1340, 920], y: [0, 200] }, hosts: [["phone", "Android"], ["desktop", "Linux"]], keys: [null, ["Ctrl", "Shift", "V"]],
    clip: { w: 432, h: 62, scale: 0.875, node: () => "npx kill-port 3000", className: "cmd" },
    from: { x: 80, y: 694 }, to: { x: 208, y: 299 }, camA: { ...PHONE_A, y: 660 }, camB: { ...PC_B, x: 545, y: 470, z: -270 },
    a: (s) => <Tel title=""><At x={44} y={150} w={660} className="big t">{say[s.lang].port}</At><At x={44} y={440} w={650} className="mid">{say[s.lang].why}</At><At x={36} y={650} w={688} h={150} className="codebox" /><At x={80} y={694} h={62} className={`cmd ${mark(s) ? "hotbg" : ""}`}>npx kill-port 3000</At><At x={44} y={860} w={650} className="mid">{say[s.lang].then}</At><Menu s={s} at={s.t.copy} x={80} y={566} words={COPY[s.lang]} /></Tel>,
    b: (s) => { const run = Math.floor((s.after - 62) / 3), P = <span className="ps">~/app $ </span>; return <Win title="~/app" style={{ width: 1340, height: 920 }}><div className="tty">{P}npm run dev{"\n"}<span className="w">Error: listen EADDRINUSE: address already in use :::3000</span>{"\n\n"}{P}{s.pasted ? <span className="hot">npx kill-port 3000</span> : <Caret on={s.blink} />}{s.after > 30 && <>{"\n"}Process on port 3000 killed{"\n"}{P}{"npm run dev".slice(0, Math.max(0, run))}{run < 13 && <Caret on />}</>}{s.after > 112 && <>{"\n"}<span className="w">ready on http://localhost:3000</span></>}</div></Win> },
  },
  screenshot: {
    wide: { a: [1340, 1000], b: [760, 1360], y: [100, 0] }, hosts: [["desktop", "Windows"], ["phone", "Android"]], keys: [["Win", "Shift", "S"], null],
    clip: { w: 1000, h: 469, scale: 0.58, node: () => <Graph width={1000} bad />, className: "pic" },
    from: { x: 90, y: 330 }, to: { x: 136, y: 610 }, camA: { ...PC_A, x: 620, y: 540, z: -210 }, camB: { ...PHONE_B, y: 790 },
    a: (s) => { const p = ramp(s.f, s.t.copy - 46, s.t.copy - 8, soft), flash = tween(s.f, [s.t.copy - 1, s.t.copy, s.t.copy + 12], [0, 0.35, 0]); return <Checkout>{p > 0 && s.f < s.t.copy + 16 && <At x={90} y={330} w={1000 * p} h={469 * p} className="crop3" />}<div className="full" style={{ background: "#fff", opacity: flash }} /></Checkout> },
    b: (s) => { const p = ramp(s.after, 6, 34), r = ramp(s.after, 78, 100); return <Tel title={say[s.lang].oncall} letter="O" sub={say[s.lang].people}>{s.talk ? <At x={36} y={350} className="bubble in"><small>Leo</small>{s.talk[0]}</At> : <><At x={36} y={310} className="bubble in"><small>Ana</small>{say[s.lang].m1}</At><At x={36} y={460} className="bubble in">{say[s.lang].m2}</At></>}{s.pasted && <At x={124} y={598} w={604} h={296} className="bubble me" style={{ opacity: p, padding: 12 }}><Graph width={580} bad /></At>}<At x={36} y={930} className="bubble in" style={{ opacity: r, transform: `translateY(${(1 - r) * 24}px)` }}><small>{s.talk ? "Leo" : "Ana"}</small>{s.talk?.[1] ?? say[s.lang].m3}</At><At x={36} y={1120} w={690} h={104} className="field3">{say[s.lang].type}</At><Menu s={s} at={s.t.hit} x={80} y={1000} words={PASTE[s.lang]} /></Tel> },
  },
  code: {
    wide: { a: [1340, 976], b: [1340, 1020], y: [70, 90] }, rise: [70, 100], hosts: [["work laptop", "Windows"], ["your laptop", "Linux"]], keys: [["Ctrl", "C"], ["Ctrl", "V"]],
    clip: { w: 1104, h: 620, scale: 1, node: () => RETRY.map((l, i) => <div key={i}><Code>{l}</Code></div>), className: "lines" },
    from: { x: 122, y: 242 }, to: { x: 122, y: 366 }, camA: { ...PC_A, x: 660, y: 640, z: -400, rx: 20 }, camB: { ...PC_B, x: 640, y: 640, z: -400, rx: 18 },
    a: (s) => { const n = Math.floor(ramp(s.f, s.t.copy - 80, s.t.copy - 22, linear) * RETRY.length + 0.001); return <Laptop kind="work" h={976}><Win title="retry.go" os="windows" style={{ width: 1340, height: 900 }}><div className="code3">{["package worker", "", ...RETRY].map((l, i) => <div key={i}><em>{i + 1}</em><span className={i >= 2 && i < 2 + n ? "hotbg" : ""}><Code>{l}</Code></span></div>)}</div></Win><Taskbar /></Laptop> },
    b: (s) => <Laptop kind="own" h={1020} top={56}><div className="topbar"><span>worker</span><b>9:41</b><svg viewBox="0 0 74 26"><path d="M2 24 26 2v22z" /><rect x="42" y="2" width="28" height="22" rx="6" /></svg></div><Win title="worker.go" style={{ width: 1340, height: 1020 }}><div className="code3">{WORKER.map((l, i) => <div key={i}><em>{AT + i}</em>{i === 1 ? <>{"    "}<Code>return </Code>{s.after < 24 ? <u>Retry</u> : "Retry"}{"(5, poll)"}</> : <Code>{l}</Code>}</div>)}{s.after >= 18 ? RETRY.map((l, i) => <div key={i}><em>{AT + 4 + i}</em><Code>{l}</Code></div>) : <div><em>{AT + 4}</em><Caret on={s.blink} /></div>}</div></Win></Laptop>,
  },
  address: {
    wide: { a: [760, 1360], b: [760, 1360], y: [0, 0] }, hosts: [["work phone", "Android"], ["your phone", "Android"]], keys: [null, null],
    clip: { w: 380, h: 68, scale: 0.86, node: (l) => say[l].place, className: "place" },
    from: { x: 60, y: 560 }, to: { x: 104, y: 148 }, camA: { ...PHONE_A, y: 600 }, camB: { ...PHONE_B, y: 670 },
    a: (s) => <Tel title={say[s.lang].cal} letter="C"><At x={60} y={330} className="big">{say[s.lang].visit}</At><At x={60} y={440} className="mid">{say[s.lang].when}</At><At x={60} y={560} h={68} className={`place ${mark(s) ? "hotbg" : ""}`}>{say[s.lang].place}</At><At x={60} y={670} className="mid">{say[s.lang].floor}</At><Menu s={s} at={s.t.copy} x={60} y={436} words={COPY[s.lang]} /></Tel>,
    b: (s) => { const go = ramp(s.after, 30, 100, soft); return <Tel title=""><svg className="map3" viewBox="0 0 760 1360"><g stroke="#313134" strokeWidth="16" fill="none"><path d="M-20 330 780 250M-20 610 780 540M-20 900 780 850M-20 1150 780 1120M130 180 190 1400M400 180 430 1400M640 180 640 1400" /></g><path d="M-20 1010C200 960 260 760 480 700S700 420 790 400" stroke="#28292b" strokeWidth="54" fill="none" /><path d="M170 990 164 880 420 872 408 585 560 568" fill="none" stroke="#e2e2e4" strokeWidth="14" strokeLinejoin="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - go} /><circle cx="170" cy="990" r="17" fill="#fff" />{go > 0.9 && <g transform={`translate(560 568) scale(${ramp(s.after, 92, 116)})`}><path d="M0 0C-44-56-52-76-52-98a52 52 0 0 1 104 0C52-76 44-56 0 0Z" fill="#4a86ee" /><circle cy="-98" r="18" fill="#202022" /></g>}</svg><At x={36} y={128} w={688} h={108} className="field3 top">{s.pasted ? <span className="hot">{say[s.lang].place}</span> : say[s.lang].search}</At><Menu s={s} at={s.t.hit} x={90} y={262} words={PASTE[s.lang]} /><At x={0} y={1050} w={760} h={400} className="sheet3" style={{ transform: `translateY(${(1 - ramp(s.after, 100, 130)) * 260}px)` }}><b>{say[s.lang].min}</b>{say[s.lang].by}</At></Tel> },
  },
}
type Lines = { at: string; need: string; done: string }
/* "a" and "b" show one device at rest. "run" follows the clip from the first device to the second.
   "wide" keeps the camera still with both devices in the picture, each with its line above it. */
export function CaseScene({ id, f, t, lang = "en", view = "run", blur, lines, talk }: { talk?: [string, string];  id: CaseId; f: number; t: Times; lang?: Lang; view?: "a" | "b" | "run" | "wide"; blur?: boolean; lines?: Lines }) {
  const c = SCENES[id], s: State = { talk, f, t, lang, blink: f % 60 < 34, copied: f >= t.copy, pasted: f >= t.hit, after: f - t.hit }, wide = view === "wide", moves = wide || view === "run"
  const A = wide ? { x: 0, y: c.wide.y[0] } : { x: 0, y: 0 }, B = wide ? { x: c.wide.a[0] + GAP, y: c.wide.y[1] } : { x: 3000, y: 320 } // where the devices stand
  const far = (cam: Cam, z: number, x = 0): Cam => ({ ...cam, z: cam.z + z, x: cam.x + x }), camB = { ...c.camB, x: c.camB.x + B.x, y: c.camB.y + B.y }
  const lift = t.copy + 8, go = ramp(f, lift + 12, t.land, soft)
  const cam = wide ? { x: wideWidth(id) / 2, y: WIDE_HEIGHT / 2 - 130, z: 0, rx: 7, ry: tween(f, [t.copy, t.land], [-5, 5], soft), rz: 0 } : view === "run" ? fly(f, [[t.copy - 110, far(c.camA, -90, -40)], [t.copy, c.camA], [lift + 12, far(c.camA, -60)], [t.land, far(camB, -50, -30)], [t.hit, camB], [t.end, far(camB, 70, 20)]]) : (() => { const p = f / 300, k = view === "a" ? c.camA : camB; return far(k, -60 + 90 * p, view === "a" ? -40 + 40 * p : 30 - 30 * p) })()
  const up = ramp(f, lift, lift + 30) * (1 - ramp(f, t.land - 20, t.hit + 6, soft)), size = mix(1, c.clip.scale, go)
  const top = (i: number) => { const at = i ? B : A; return wide && lines ? <div className="says" style={{ left: at.x + 4, top: at.y - 104 - (c.rise?.[i] ?? 0) }}>{i ? <><span style={{ opacity: 1 - ramp(s.after, 40, 54) }}>{lines.need}</span><span style={{ opacity: ramp(s.after, 50, 70) }}>{lines.done}</span></> : <span>{lines.at}</span>}</div> : <div className="host" style={{ left: at.x + 6, top: at.y - 56 - (c.rise?.[i] ?? 0) }}><b>{c.hosts[i][0]}</b> · {c.hosts[i][1]}</div> }
  const keys = (i: number, at: number) => wide && c.keys[i] && <div className="corner" style={{ top: -(c.rise?.[i] ?? 0), width: c.wide[i ? "b" : "a"][0], height: c.wide[i ? "b" : "a"][1] }}><Keys names={c.keys[i]!} f={f} at={at} stay={50} /></div>
  const away = wide ? 1 : view === "run" ? 1 - ramp(f, t.land - 6, t.land + 10, linear) : view === "a" ? 1 : 0, near = wide ? 1 : view === "a" ? 0 : view === "b" ? 1 : f > lift ? 1 : 0
  return <World cam={cam} blur={blur}>
    {away > 0 && <>{top(0)}<div className="spot" style={{ left: A.x, top: A.y }}>{c.a(s)}{keys(0, t.copy)}</div></>}
    {near > 0 && <>{top(1)}<div className="spot" style={{ left: B.x, top: B.y }}>{c.b(s)}{keys(1, t.hit)}</div></>}
    {moves && f >= lift && f < t.hit + 46 && <div className={`clip3 ${c.clip.className}`} style={{ left: mix(c.from.x + A.x, c.to.x + B.x, go), top: mix(c.from.y + A.y, c.to.y + B.y, go), width: c.clip.w, height: c.clip.h, opacity: 1 - ramp(f, t.hit + 4, t.hit + 20, linear), transform: `translateZ(${up * (id === "code" ? 150 : 300) + 2}px) scale(${size})` }}><i style={{ opacity: ramp(f, lift, lift + 14) }} /><div>{c.clip.node(lang)}</div></div>}
  </World>
}
const GAP = 240
export const WIDE_HEIGHT = 1280, wideWidth = (id: CaseId) => SCENES[id].wide.a[0] + GAP + SCENES[id].wide.b[0]

/* Words come into focus one after the other, and go after "length" frames. "still" is for a first frame that is also the cover. */
export function Words({ f, length, text, more, still }: { f: number; length: number; text: string; more?: string; still?: boolean }) {
  if (f < 0 || f >= length) return null
  const word = (w: string, i: number, dim?: boolean) => { const p = still ? 1 : ramp(f, i * 5, i * 5 + 30); return [<span key={i} className={dim ? "dim" : ""} style={{ opacity: p, filter: p < 1 ? `blur(${(1 - p) * 14}px)` : undefined, transform: `translateY(${(1 - p) * 18}px)` }}>{w}</span>, " "] }
  const a = text.split(" ")
  return <div className="line" style={{ opacity: 1 - ramp(f, length - 10, length, linear) }}><div>{a.map((w, i) => word(w, i))}</div>{more && <div>{more.split(" ").map((w, i) => word(w, a.length + i, true))}</div>}</div>
}

/* One use case as a story: where the thing is, where you need it, copy, paste, done. "beat" is the length of a beat in frames. */
export const STORY = { need: 3.5, run: 6.5, copy: 3, land: 7, hit: 8.5, end: 21 }
const DO = { en: ["Copy.", "Paste."], es: ["Copia.", "Pega."] }, NEVER: Times = { copy: 1e6, land: 2e6, hit: 3e6, end: 4e6 }
export function Story({ id, f, beat, lang = "en", lines, blur, talk }: { talk?: [string, string]; id: CaseId; f: number; beat: number; lang?: Lang; lines: Lines; blur?: boolean }) {
  const b = (n: number) => Math.round(n * beat), run = b(STORY.run), g = f - run, t: Times = { copy: b(STORY.copy), land: b(STORY.land), hit: b(STORY.hit), end: b(STORY.end - STORY.run) }, keys = SCENES[id].keys
  const line = (from: number, to: number, text: string, still?: boolean) => <Words f={f - b(from)} length={b(to) - b(from)} text={text} still={still} />
  return <>
    {f < b(STORY.need) ? <CaseScene blur={blur} id={id} f={f} t={NEVER} lang={lang} view="a" /> : g < 0 ? <CaseScene blur={blur} id={id} f={f - b(STORY.need)} t={NEVER} lang={lang} view="b" /> : <CaseScene blur={blur} id={id} f={g} t={t} lang={lang} talk={talk} />}
    <div className="full shade" />
    {line(0, STORY.need, lines.at, true)}{line(STORY.need, STORY.run, lines.need)}{line(STORY.run + 0.6, STORY.run + 6, DO[lang][0])}{line(STORY.run + 7, STORY.run + 10.4, DO[lang][1])}{line(STORY.run + 10.5, STORY.end, lines.done)}
    {keys[0] && <Keys names={keys[0]} f={g} at={t.copy} />}{keys[1] && <Keys names={keys[1]} f={g} at={t.hit} />}
  </>
}

/* ---- the chat with yourself ---- */
const TALK = {
  en: { you: "You", self: "Message yourself", todo: "todo: rename that function", wrong: "wrong one", vpn: "ask infra why staging needs the VPN and prod does not", post: "Postmortem draft: the worker retried with no backoff, so every pod hit the database at the same second and", more: "Read more", real: "this one, for real" },
  es: { you: "Tú", self: "Envíate un mensaje", todo: "pendiente: renombrar esa función", wrong: "ese no era", vpn: "preguntar a infra por qué staging necesita VPN y prod no", post: "Borrador del postmortem: el worker reintentaba sin esperar, así que todos los pods golpearon la base de datos en el mismo segundo y", more: "Leer más", real: "este, el bueno" },
}
export const CHAT_BEATS = [1, 2.5, 4, 5, 6]
/* "beat" is the length of a beat in frames. The first messages are already there. */
export function ChatScene({ f, beat, lang = "en", length, blur }: { f: number; beat: number; lang?: Lang; length: number; blur?: boolean }) {
  const t = TALK[lang], p = f / length
  const list: [number, number, ReactNode, string][] = [
    [-1, 96, <code>nvm use 22</code>, "08:41"], [-1, 96, <code>192.168.1.20</code>, "08:57"], [-1, 96, t.todo, "09:03"], [-1, 96, <a>github.com/you/api/pull/482</a>, "09:12"], [-1, 96, "481 920", "09:14"], [-1, 96, t.wrong, "09:14"], [-1, 96, "481 902", "09:14"], [-1, 150, t.vpn, "09:26"],
    [1, 308, <pre>{RETRY.slice(2, 7).map((l) => l.slice(4)).join("\n")}</pre>, "09:31"], [2.5, 150, <code>kubectl logs -f deploy/worker --tail=20</code>, "09:40"], [4, 370, <Graph width={640} />, "09:41"], [5, 246, <>{t.post}… <em>{t.more}</em></>, "09:52"], [6, 96, t.real, "09:53"],
  ]
  const grow = (n: number) => (n < 0 ? 1 : ramp(f, n * beat, n * beat + 22)), used = list.reduce((s, m) => s + (m[1] + 14) * grow(m[0]), 0)
  return <World blur={blur} focus={[30, 78]} cam={{ x: 500, y: 740 - 20 * p, z: mix(-90, 10, p), rx: 17, ry: -12, rz: 5 }}><div className="chat3"><header><i>{t.you[0]}</i><div>{t.you}<small>{t.self}</small></div></header><div className="talks" style={{ top: 1300 - used }}>{list.map(([n, h, text, time], i) => { const g = grow(n); return g > 0 && <div key={i} style={{ height: (h + 14) * g - 14 * g, flex: "none" }}><div className="msg" style={{ height: h, opacity: g, transform: `scale(${mix(0.94, 1, g)}) translateY(${(1 - g) * 40}px)` }}>{text}<time>{time}</time></div></div> })}</div></div></World>
}
