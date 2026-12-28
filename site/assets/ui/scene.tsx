/* The scenes: one dark world, one slow camera, and only the copied thing has colour.
   Every scene is a pure function of the frame number (60 per second). The videos and the home page draw the same ones. */
import { createContext, useContext, type CSSProperties, type ReactNode } from "react"

export type Lang = "en" | "es"
export type CaseId = "login" | "command" | "screenshot"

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
export const fly = (f: number, keys: [number, Cam][], ease = soft) => Object.fromEntries((["x", "y", "z", "rx", "ry", "rz"] as const).map((k) => [k, tween(f, keys.map((c) => c[0]), keys.map((c) => c[1][k]), ease)])) as Cam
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
export const Url = ({ children }: { children: ReactNode }) => <div className="urlbar"><i /><i /><p>{children}</p></div>

/* The laptop, around a window that starts at 0,0. "top" is how far the screen goes above the window. */
const ROWS = [14, 14, 13, 12]
export function Laptop({ h, top = 0, children }: { h: number; top?: number; children: ReactNode }) {
  const rim = { side: 22, head: 30, foot: 34 }, w = 1340 + rim.side * 2
  return <div className={"lap"}>
    <div className="deck" style={{ left: -rim.side, top: h + rim.foot, width: w }}><div className="kbd">{ROWS.map((n, i) => <div key={i}>{Array.from({ length: n }, (_, k) => <i key={k} style={{ flex: (i === 1 && k === 0) || (i === 2 && (k === 0 || k === n - 1)) || (i === 3 && (k === 0 || k === n - 1)) ? 1.7 : 1 }} />)}</div>)}<div><i /><i /><i /><i style={{ flex: 6 }} /><i /><i /><i /><i /></div></div><div className="pad" /></div>
    <div className="lid" style={{ left: -rim.side, top: -top - rim.head, width: w, height: h + top + rim.head + rim.foot }}><u /></div>
    {children}
  </div>
}

/* What is on the PC when somebody wants to show it to the team: a graph that goes up at the deploy. "Shop" is the same for people who are not programmers. */
const TECH = { app: "checkout", stats: [["p95", "1.8 s"], ["errors", "4.1 %"], ["requests", "312 / s"]], graph: "checkout p95 latency", mark: "deploy v84" }
export const SHOP: typeof TECH = { app: "Sales", stats: [["today", "€12,480"], ["orders", "312"], ["visits", "8,140"]], graph: "Sales this week", mark: "ad goes live" }
export const Topic = createContext(TECH)
export function Graph({ width }: { width: number }) { const t = useContext(Topic); return <svg className="graph" viewBox="0 0 640 300" width={width}><text x="28" y="46" fill="#dedee0" fontSize="22" fontWeight="600">{t.graph}</text>{[90, 145, 200, 255].map((y) => <path key={y} d={`M28 ${y}H612`} stroke="#fbfbfd14" strokeWidth="1.5" />)}<path transform="matrix(-1 0 0 1 640 0)" d="M28 150C60 146 80 158 110 140S150 96 180 104 225 78 255 88 300 74 318 92 334 226 362 236 420 232 450 240 520 234 550 241 590 237 612 240" fill="none" stroke="#d2d2d4" strokeWidth="4" /><path d="M310 74V262" stroke="#fbfbfd59" strokeWidth="1.5" strokeDasharray="6 6" /><text x="324" y="226" fill="#a3a3a5" fontSize="18">{t.mark}</text></svg> }

export function Checkout({ children }: { children?: ReactNode }) { const t = useContext(Topic); return <Laptop h={976}><Win title={t.app} os="windows" style={{ width: 1340, height: 900 }}><At x={90} y={130} className="stats">{t.stats.map(([k, v]) => <p key={k}>{k}<b>{v}</b></p>)}</At><At x={90} y={330}><Graph width={1000}/></At>{children}</Win><Taskbar /></Laptop> }

export const Taskbar = () => <div className="taskbar"><svg viewBox="0 0 22 22"><path d="M1 1h9v9H1zM12 1h9v9h-9zM1 12h9v9H1zM12 12h9v9h-9z" /></svg><i /><i className="on" /><i /><i /><span>9:41</span></div>

/* The login page on a laptop, with the digits that are already there. "bad" and "ok" go from 0 to 1 when the answer comes. */
export function Login({ digits, caret, lang, ok = 0, bad = 0 }: { digits: string; caret?: boolean; lang: Lang; ok?: number; bad?: number }) {
  const t = say[lang], shake = bad > 0 && bad < 1 ? Math.sin(bad * 22) * 16 * (1 - bad) : 0
  return <Laptop h={976}><Win title="Example" os="windows" style={{ width: 1340, height: 900 }}><Url>console.example.com/login</Url><At x={150} y={250} className="big">{t.check}</At><At x={150} y={340} className="mid">{t.sent}</At>
    <At x={150} y={436} className={bad ? "boxes6 bad" : "boxes6"} style={{ transform: `translateX(${shake}px)` }}>{Array.from({ length: 6 }, (_, i) => <i key={i} className={i < digits.length ? "on" : ""}>{digits[i] ?? (i === digits.length ? <Caret on={!!caret} /> : "")}</i>)}</At>
    {bad > 0 && <At x={150} y={666} className="done3 bad" style={{ opacity: Math.min(1, bad * 3) }}>{t.bad}</At>}<At x={150} y={666} className="done3" style={{ opacity: ok, transform: `translateY(${(1 - ok) * 14}px)` }}><svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>{t.ok}</At></Win><Taskbar /></Laptop>
}

/* The keys, small, at the frame they are pressed. */
export function Keys({ names, f, at, stay = 34 }: { names: string[]; f: number; at: number; stay?: number }) {
  const on = ramp(f, at - 26, at - 10) * (1 - ramp(f, at + stay, at + stay + 14, linear))
  return on > 0 ? <div className="keys" style={{ opacity: on }}>{names.map((k, i) => <kbd key={k} style={{ "--d": tween(f, [at - 8 + i * 3, at - 2 + i, at + 12, at + 22], [0, 1, 1, 0]) } as CSSProperties}>{k}</kbd>)}</div> : null
}

/* ---- the use cases ---- */
/* "shot" is only for the screenshot: the phone takes a photo of the screen before anybody thinks of a screenshot. */
export type Times = { shot?: number; copy: number; land: number; hit: number; end: number }
type State = { talk?: Talk; f: number; t: Times; lang: Lang; blink: boolean; copied: boolean; pasted: boolean; after: number }
/* What Leo writes before and after the screenshot, and the name of the chat. */
type Talk = [string, string, string?]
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

/* The screen as a phone sees it: crooked, washed out, with stripes and the lamp in it. "w" is its width. */
export const Photo = ({ w, h, shake = 0, sent }: { w: number; h: number; shake?: number; sent?: boolean }) => <div className={sent ? "photo3 sent" : "photo3"} style={{ width: w, height: h }}>
  <div style={{ transform: `scale(${w / 1080}) translate(${-150 + shake * 9}px,${-150 - shake * 6}px) rotate(${-7 + shake * 0.5}deg) skewX(-7deg)` }}><Checkout /></div><i className="stripes" /><i className="lamp" /></div>
export const Lens = ({ f, shot }: { f: number; shot: number }) => <><b className="focus" style={{ opacity: f > shot - 50 ? 1 : 0.45 }} /><i className="shut" style={{ transform: `scale(${1 - tween(f, [shot - 8, shot, shot + 10], [0, 1, 0]) * 0.2})` }} /><div className="full" style={{ background: "#fff", opacity: tween(f, [shot, shot + 2, shot + 20], [0, 1, 0]) }} /></>
export const handShake = (f: number) => Math.sin(f / 11) + Math.sin(f / 6.3) * 0.4

/* One phone: it takes the photo, sends it, hears about it, and then gets the screenshot. */
const PHOTO_LIST = 290 // how far the chat scrolls for the screenshot
function PhotoPhone({ s, shot }: { s: State; shot: number }) {
  const show = (at: number, up = 24): CSSProperties => { const p = ramp(s.f, at, at + 22); return { opacity: p, transform: `translateY(${(1 - p) * up}px)` } }, chat = ramp(s.f, shot + 40, shot + 66, linear)
  return <><Tel title="Leo" letter="L"><div className="list3"><div style={{ transform: `translateY(${-PHOTO_LIST * ramp(s.after, -30, 6, soft)}px)` }}>
    <At x={144} y={22} className="bubble me" style={{ padding: 12, ...show(shot + 100, 60) }}><Photo sent w={556} h={300} /></At>
    <At x={36} y={372} className="bubble in" style={show(shot + 165)}>what is this??</At><At x={36} y={496} className="bubble in" style={show(shot + 215)}>can't see a thing</At>
    <At x={124} y={358 + PHOTO_LIST} w={604} h={296} className="bubble me" style={{ opacity: ramp(s.after, 6, 34), padding: 12 }}><Graph width={580} /></At>
    <At x={36} y={680 + PHOTO_LIST} className="bubble in" style={show(s.t.hit + 78)}>oh, it's the deploy. thanks!</At></div></div>
    <At x={36} y={1064} w={690} h={104} className="field3">Message</At><Menu s={s} at={s.t.hit} x={80} y={946} words={PASTE.en} /></Tel>
    {chat < 1 && <div className="shoot" style={{ opacity: 1 - chat }}><div><Photo w={1130} h={740} shake={handShake(Math.min(s.f, shot))} /><Lens f={s.f} shot={shot} /></div></div>}</>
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
    wide: { a: [760, 1360], b: [1340, 920], y: [0, 110] }, rise: [0, 60], hosts: [["phone", "Android"], ["laptop", "Linux"]], keys: [null, ["Ctrl", "Shift", "V"]],
    clip: { w: 432, h: 62, scale: 0.875, node: () => "npx kill-port 3000", className: "cmd" },
    from: { x: 80, y: 694 }, to: { x: 208, y: 299 }, camA: { ...PHONE_A, y: 660 }, camB: { ...PC_B, x: 575, y: 520, z: -380 },
    a: (s) => <Tel title=""><At x={44} y={150} w={660} className="big t">{say[s.lang].port}</At><At x={44} y={440} w={650} className="mid">{say[s.lang].why}</At><At x={36} y={650} w={688} h={150} className="codebox" /><At x={80} y={694} h={62} className={`cmd ${mark(s) ? "hotbg" : ""}`}>npx kill-port 3000</At><At x={44} y={860} w={650} className="mid">{say[s.lang].then}</At><Menu s={s} at={s.t.copy} x={80} y={566} words={COPY[s.lang]} /></Tel>,
    b: (s) => { const run = Math.floor((s.after - 62) / 3), P = <span className="ps">~/app $ </span>; return <Laptop h={920} top={56}><div className="topbar"><span>Terminal</span><b>9:41</b><svg viewBox="0 0 74 26"><path d="M2 24 26 2v22z" /><rect x="42" y="2" width="28" height="22" rx="6" /></svg></div><Win title="~/app" style={{ width: 1340, height: 920 }}><div className="tty">{P}npm run dev{"\n"}<span className="w">Error: listen EADDRINUSE: address already in use :::3000</span>{"\n\n"}{P}{s.pasted ? <span className="hot">npx kill-port 3000</span> : <Caret on={s.blink} />}{s.after > 30 && <>{"\n"}Process on port 3000 killed{"\n"}{P}{"npm run dev".slice(0, Math.max(0, run))}{run < 13 && <Caret on />}</>}{s.after > 112 && <>{"\n"}<span className="w">ready on http://localhost:3000</span></>}</div></Win></Laptop> },
  },
  screenshot: {
    wide: { a: [1340, 976], b: [760, 1360], y: [60, 0] }, hosts: [["laptop", "Windows"], ["phone", "Android"]], keys: [["Win", "Shift", "S"], null],
    clip: { w: 1000, h: 469, scale: 0.58, node: () => <Graph width={1000} />, className: "pic" },
    from: { x: 90, y: 330 }, to: { x: 136, y: 610 }, camA: { ...PC_A, x: 650, y: 560, z: -340 }, camB: { ...PHONE_B, y: 790 },
    a: (s) => { const p = ramp(s.f, s.t.copy - 46, s.t.copy - 8, soft), flash = tween(s.f, [s.t.copy - 1, s.t.copy, s.t.copy + 12], [0, 0.35, 0]); return <Checkout>{p > 0 && s.f < s.t.copy + 16 && <At x={90} y={330} w={1000 * p} h={469 * p} className="crop3" />}<div className="full" style={{ background: "#fff", opacity: flash }} /></Checkout> },
    b: (s) => { if (s.t.shot !== undefined) return <PhotoPhone s={s} shot={s.t.shot} />; const p = ramp(s.after, 6, 34), r = ramp(s.after, 78, 100), up = s.talk ? 88 : 0; return <Tel title={s.talk?.[2] ?? say[s.lang].oncall} letter="O" sub={say[s.lang].people}>{s.talk ? <At x={36} y={350 - up} className="bubble in"><small>Leo</small>{s.talk[0]}</At> : <><At x={36} y={310} className="bubble in"><small>Ana</small>{say[s.lang].m1}</At><At x={36} y={460} className="bubble in">{say[s.lang].m2}</At></>}{s.pasted && <At x={124} y={598 - up} w={604} h={296} className="bubble me" style={{ opacity: p, padding: 12 }}><Graph width={580}/></At>}<At x={36} y={930 - up} className="bubble in" style={{ opacity: r, transform: `translateY(${(1 - r) * 24}px)` }}><small>{s.talk ? "Leo" : "Ana"}</small>{s.talk?.[1] ?? say[s.lang].m3}</At><At x={36} y={1120} w={690} h={104} className="field3">{say[s.lang].type}</At><Menu s={s} at={s.t.hit} x={80} y={1000 - up} words={PASTE[s.lang]} /></Tel> },
  },
}
type Lines = { at: string; need: string; done: string }
/* "a" and "b" show one device at rest. "run" follows the clip from the first device to the second.
   "wide" keeps the camera still with both devices in the picture.
   "calm" is for people who turned animations off: things change place at once instead of flying there. */
export function CaseScene({ id, f, t, lang = "en", view = "run", blur, talk, calm }: { calm?: boolean;  id: CaseId; f: number; t: Times; lang?: Lang; view?: "a" | "b" | "run" | "wide"; blur?: boolean; talk?: Talk }) {
  const c = SCENES[id], s: State = { talk, f, t, lang, blink: f % 60 < 34, copied: f >= t.copy, pasted: f >= t.hit, after: f - t.hit }, wide = view === "wide", moves = wide || view === "run", shot = t.shot
  const A = wide ? { x: 0, y: c.wide.y[0] } : { x: 0, y: 0 }, B = wide ? { x: c.wide.a[0] + GAP, y: c.wide.y[1] } : { x: shot === undefined ? 3000 : 1900, y: 320 } // where the devices stand
  const far = (cam: Cam, z: number, x = 0): Cam => ({ ...cam, z: cam.z + z, x: cam.x + x }), camB = { ...c.camB, x: c.camB.x + B.x, y: c.camB.y + B.y }
  const move: Ease = calm ? (x) => (x < 0.5 ? 0 : 1) : soft
  const lift = t.copy + 8, go = ramp(f, lift + 12, t.land, move)
  const before: [number, Cam][] = shot === undefined ? [[t.copy - 330, far(c.camA, -150, -70)], [t.copy - 110, far(c.camA, -90, -40)]] : [[0, far(c.camA, -60)], [shot + 20, c.camA], [shot + 84, camB], [t.copy - 130, far(camB, 30)], [t.copy - 70, far(c.camA, -40)]]
  const cam = wide ? { x: wideWidth(id) / 2, y: WIDE_HEIGHT / 2 - 90, z: 0, rx: 7, ry: calm ? 0 : tween(f, [t.copy, t.land], [-5, 5], soft), rz: 0 } : view === "run" ? fly(f, [...before, [t.copy, c.camA], [lift + 12, far(c.camA, -60)], [t.land, far(camB, -50, -30)], [t.hit, camB], [t.end, calm ? camB : far(camB, 70, 20)]], move) : (() => { const p = f / 300, k = view === "a" ? c.camA : camB; return far(k, -60 + 90 * p, view === "a" ? -40 + 40 * p : 30 - 30 * p) })()
  const up = calm ? 0 : ramp(f, lift, lift + 30) * (1 - ramp(f, t.land - 20, t.hit + 6, soft)), size = mix(1, c.clip.scale, go)
  const top = (i: number) => { const at = i ? B : A; return blur && <div className="host" style={{ left: at.x + 6, top: at.y - 56 - (c.rise?.[i] ?? 0) }}><b>{c.hosts[i][0]}</b> · {c.hosts[i][1]}</div> }
  const keys = (i: number, at: number) => wide && c.keys[i] && <div className="corner" style={{ top: -(c.rise?.[i] ?? 0), width: c.wide[i ? "b" : "a"][0], height: c.wide[i ? "b" : "a"][1] }}><Keys names={c.keys[i]!} f={f} at={at} stay={50} /></div>
  const both = wide || shot !== undefined, away = both ? 1 : view === "run" ? 1 - ramp(f, t.land - 6, t.land + 10, linear) : view === "a" ? 1 : 0, near = both ? 1 : view === "a" ? 0 : view === "b" ? 1 : f > lift ? 1 : 0
  /* The phone that takes the photo is held in front of the laptop, on its side, and then goes to its place. */
  const held = shot === undefined ? 0 : 1 - ramp(f, shot + 26, shot + 84, move), shake = calm || shot === undefined ? 0 : handShake(Math.min(f, shot))
  const hold = held ? `translate3d(${(A.x + 690 - B.x - 380) * held + shake * 7 * held}px,${(A.y + 560 - B.y - 680) * held - shake * 5 * held}px,${230 * held}px) rotate(${(-94 + shake * 0.4) * held}deg) scale(${1 - 0.36 * held})` : undefined
  return <World cam={cam} blur={blur}>
    {away > 0 && <>{top(0)}<div className="spot" style={{ left: A.x, top: A.y }}>{c.a(s)}{keys(0, t.copy)}</div></>}
    {near > 0 && <>{top(1)}<div className="spot" style={{ left: B.x, top: B.y, width: held ? 760 : undefined, height: held ? 1360 : undefined, transform: hold }}>{c.b(s)}{keys(1, t.hit)}</div></>}
    {moves && f >= lift && f < t.hit + 46 && <div className={`clip3 ${c.clip.className}`} style={{ left: mix(c.from.x + A.x, c.to.x + B.x, go), top: mix(c.from.y + A.y, c.to.y + B.y, go), width: c.clip.w, height: c.clip.h, opacity: 1 - ramp(f, t.hit + 4, t.hit + 20, linear), transform: `translateZ(${up * 300 + 2}px) scale(${size})` }}><i style={{ opacity: ramp(f, lift, lift + 14) }} /><div>{c.clip.node(lang)}</div></div>}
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

/* One use case as a story: where the thing is, where you need it, copy, paste, done. "beat" is the length of a beat in frames.
   "say" is when the words come and go: copy, paste, done. Everything between "run" and "end" counts from "run". */
export const STORY = { need: 3.5, run: 6.5, copy: 3, land: 7, hit: 8.5, end: 21, say: [0.6, 6, 7, 10.4, 10.5] }
const DO = { en: ["Copy.", "Paste."], es: ["Copia.", "Pega."] }, NEVER: Times = { copy: 1e6, land: 2e6, hit: 3e6, end: 4e6 }
export const storyTimes = (beat: number, pace = STORY): Times => { const b = (n: number) => Math.round(n * beat); return { copy: b(pace.copy), land: b(pace.land), hit: b(pace.hit), end: b(pace.end - pace.run) } }
export function Story({ id, f, beat, lang = "en", lines, blur, talk, pace = STORY }: { pace?: typeof STORY; talk?: [string, string]; id: CaseId; f: number; beat: number; lang?: Lang; lines: Lines; blur?: boolean }) {
  const b = (n: number) => Math.round(n * beat), run0 = pace.run, run = b(run0), g = f - run, t = storyTimes(beat, pace), say = (i: number) => run0 + pace.say[i], keys = SCENES[id].keys
  const line = (from: number, to: number, text: string, still?: boolean) => <Words f={f - b(from)} length={b(to) - b(from)} text={text} still={still} />
  return <>
    {f < b(STORY.need) ? <CaseScene blur={blur} id={id} f={f} t={NEVER} lang={lang} view="a" /> : g < 0 ? <CaseScene blur={blur} id={id} f={f - b(STORY.need)} t={NEVER} lang={lang} view="b" /> : <CaseScene blur={blur} id={id} f={g} t={t} lang={lang} talk={talk} />}
    <div className="full shade" />
    {line(0, STORY.need, lines.at, true)}{line(STORY.need, STORY.run, lines.need)}{line(say(0), say(1), DO[lang][0])}{line(say(2), say(3), DO[lang][1])}{line(say(4), pace.end, lines.done)}
    {keys[0] && <Keys names={keys[0]} f={g} at={t.copy} />}{keys[1] && <Keys names={keys[1]} f={g} at={t.hit} />}
  </>
}
