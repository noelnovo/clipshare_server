/* The board: the hole in the logo is a plus, and each part of it is a room. */
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from "react"
import { Beam, FLIGHT } from "./beam"
import { setClip, useClip } from "./clip"
import { Chat, Editor, Laptop, Lock, Login, MapApp, PairCode, Phone, Router, Selected, Shot, Sms, type Clip } from "./devices"

export type Room = { id: string; col: number; row: number; name: string }
const PC = "MY-DESKTOP"

/* Each room sends its clip once when the page opens, so the board shows what it does.
   Select, copy, travel to the other device, wait in its clipboard, paste into an app. */
const IDLE = 0, SELECT = 1, COPY = 2, FLY = 3, HERE = 4, TAP = 5, FIELD = 6, DONE = 7
const WHEN = [0, 650, 1150, 1150 + FLIGHT * 1000, 1150 + FLIGHT * 1000 + 700, 1150 + FLIGHT * 1000 + 950, 1150 + FLIGHT * 1000 + 1700]
function useSend(first: number, sample: Clip) {
  const [step, setStep] = useState(IDLE), [play, setPlay] = useState(0), [clip, setClipSent] = useState(sample)
  const timers = useRef<number[]>([])
  const stop = () => timers.current.forEach(clearTimeout)
  const send = (next: Clip) => {
    stop(); setStep(IDLE); setClipSent(next)
    timers.current = WHEN.map((ms, i) => window.setTimeout(() => { setStep(i + 1); if (i + 1 === FLY) setPlay((n) => n + 1) }, ms))
  }
  useEffect(() => { timers.current = [window.setTimeout(() => send(sample), first)]; return stop }, [])
  return {
    step, play, clip, send,
    pick: step >= SELECT && step < FLY && { menu: true, press: step === COPY },
    copied: step >= COPY && clip, offer: step >= HERE && clip, tap: step === TAP, draft: step === FIELD && clip, got: step === DONE && clip, pasted: step >= FIELD && clip,
  }
}

/* The name of a device. It also says where the clip is now. */
function Tag({ name, now }: { name: string; now?: string | false }) {
  return <div className={now ? "tag now" : "tag"}>{now || name}</div>
}

function Scene({ children, action, root }: { children: ReactNode; action: ReactNode; root: RefObject<HTMLDivElement | null> }) {
  return <><div className="scene" ref={root}>{children}</div><div className="action">{action}</div></>
}
const LOGIN = "481920"

function Lan() {
  const root = useRef<HTMLDivElement>(null), a = useRef<HTMLDivElement>(null), b = useRef<HTMLDivElement>(null)
  const clip: Clip = { kind: "text", text: LOGIN }, s = useSend(700, clip)
  return (
    <Scene root={root} action={<button className="press" onClick={() => s.send(clip)}>Copy the code</button>}>
      <Beam root={root} from={a} to={b} curve={100} ends={[0.4, 0.88]} play={s.play} reverse />
      <div className={`at-laptop${s.step >= HERE ? " glow" : ""}`}><Tag name="Your PC" now={s.step >= HERE && "Ready to paste"} /><Laptop ref={a} name="Log in"><div aria-live="polite" className={s.pasted ? "pop" : ""}><Login code={LOGIN} filled={s.pasted ? 6 : 0} hit={s.tap} /></div></Laptop></div>
      <div className="at-phone"><Tag name="Your phone" now={s.step >= FLY && "Sent to your PC"} /><Phone ref={b} title="Messages" copied={s.copied}><Sms code={LOGIN} pick={s.pick} /></Phone></div>
    </Scene>
  )
}

function Pair() {
  const root = useRef<HTMLDivElement>(null), a = useRef<HTMLDivElement>(null), b = useRef<HTMLDivElement>(null)
  const [done, setDone] = useState(false)
  return (
    <Scene root={root} action={<button className="press" onClick={() => setDone(!done)}>{done ? "Start again" : "Scan the code"}</button>}>
      <Beam root={root} from={a} to={b} curve={100} play={done ? 1 : 0} reverse />
      <div className="at-laptop"><Laptop ref={a} name={PC}><PairCode /></Laptop></div>
      <div className="at-phone"><Phone ref={b} title={done ? "Connected" : "Scan client secret"}>
        <div className={done ? "finder done" : "finder"} aria-live="polite"><Lock closed={done} /><span>{done ? "Encrypted" : "Not paired"}</span></div>
      </Phone></div>
    </Scene>
  )
}

const COMMAND = "npm test"

/* The snippet goes into the editor and the command goes into the terminal. */
function NoWifi() {
  const root = useRef<HTMLDivElement>(null), a = useRef<HTMLDivElement>(null), b = useRef<HTMLDivElement>(null)
  const text = useClip(), s = useSend(2300, { kind: "code", text })
  const [into, setInto] = useState<"code" | "terminal">("code"), [code, setCode] = useState<string>()
  useEffect(() => { if (into === "code" && s.pasted && s.pasted.kind === "code") setCode(s.pasted.text) }, [s.pasted])
  const copy = (to: "code" | "terminal") => { setInto(to); if (to === "code") setCode(undefined); s.send({ kind: "code", text: to === "code" ? text.trim() || "// TODO" : COMMAND }) }
  return (
    <Scene root={root} action={<><button className="press" onClick={() => copy("code")}>Copy the code</button><button className="press" onClick={() => copy("terminal")}>Copy the command</button></>}>
      <Beam root={root} from={a} to={b} curve={80} ends={[0.88, 0.4]} play={s.play} />
      <div className="at-router"><Router /></div>
      <div className="at-left"><Tag name="Your phone" now={s.step >= FLY && "Sent to your PC"} /><Phone ref={a} title="Snippets" copied={s.copied}>
        <div className="write"><label><span>Change this code</span><textarea className="note mono" rows={4} maxLength={60} spellCheck={false} value={text} onChange={(e) => setClip(e.target.value)} /></label>
          {s.pick && into === "code" && <div className="note mono ghost" aria-hidden="true"><Selected {...s.pick}>{text.trim() || "// TODO"}</Selected></div>}</div>
        <div className="note mono command">{s.pick && into === "terminal" ? <Selected {...s.pick}>{COMMAND}</Selected> : COMMAND}</div></Phone></div>
      <div className={`at-right${s.step >= HERE ? " glow" : ""}`}><Tag name="Your PC" now={s.step >= HERE && "Ready to paste"} /><Laptop ref={b} name="Code editor"><div aria-live="polite"><Editor before={['import list from "./data"']} after={["show(ids)"]} code={code} hit={s.tap} typing={into} command={into === "terminal" && s.pasted ? COMMAND : undefined} output="12 tests passed" /></div></Laptop></div>
    </Scene>
  )
}

function Phones() {
  const root = useRef<HTMLDivElement>(null), a = useRef<HTMLDivElement>(null), b = useRef<HTMLDivElement>(null)
  const place = "42 Olive Street", clip: Clip = { kind: "text", text: place }, s = useSend(1500, clip)
  return (
    <Scene root={root} action={<button className="press" onClick={() => s.send(clip)}>Copy on the work phone</button>}>
      <Beam root={root} from={a} to={b} curve={40} ends={[0.88, 0.6]} play={s.play} />
      <div className="at-left big"><Tag name="Work phone" now={s.step >= FLY && "Sent"} /><Phone ref={a} title="Calendar" copied={s.copied}><div className="sms"><small>Today, 10:00</small><p>Meeting at <br />{s.pick ? <Selected {...s.pick}>{place}</Selected> : place}</p></div></Phone></div>
      <div className={`at-right big${s.step >= HERE ? " glow" : ""}`}><Tag name="Personal phone" now={s.step >= HERE && "Ready to paste"} /><Phone ref={b} title="Maps"><div aria-live="polite" className="got"><MapApp query={s.pasted && place} offer={s.offer} press={s.tap} go={s.pasted ? 1 : 0} /></div></Phone></div>
    </Scene>
  )
}

function History() {
  const root = useRef<HTMLDivElement>(null), a = useRef<HTMLDivElement>(null), b = useRef<HTMLDivElement>(null)
  const clip: Clip = { kind: "image" }, s = useSend(3100, clip)
  return (
    <Scene root={root} action={<button className="press" onClick={() => s.send(clip)}>Copy the screenshot</button>}>
      <Beam root={root} from={a} to={b} curve={100} ends={[0.4, 0.62]} play={s.play} />
      <div className="at-laptop"><Tag name="Your PC" now={s.step >= FLY && "Sent to your phone"} /><Laptop ref={a} name={PC}><div className={s.pick ? "snip on" : "snip"}><Shot /></div><span className={s.step === COPY ? "state hit" : "state"}>Ctrl + C</span></Laptop></div>
      <div className={`at-phone${s.step >= HERE ? " glow" : ""}`}><Tag name="Your phone" now={s.step >= HERE && "Ready to paste"} /><Phone ref={b} title="Team chat"><div aria-live="polite" className="got"><Chat ask="Got the sales chart?" offer={s.offer} press={s.tap} draft={s.draft} clip={s.got} /></div></Phone></div>
    </Scene>
  )
}

const SCENES: Record<string, () => ReactNode> = { lan: Lan, pair: Pair, nowifi: NoWifi, history: History, phones: Phones }
const ARROWS: Record<string, [number, number]> = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }

export function Board({ rooms, hero }: { rooms: Room[]; hero: HTMLElement }) {
  const [open, setOpen] = useState<string | null>(null)
  const stage = useRef<HTMLDivElement>(null)
  const focus = useRef("")
  const room = rooms.find((r) => r.id === open)
  useEffect(() => { if (focus.current) hero.querySelector<HTMLElement>(focus.current)?.focus({ preventScroll: true }); focus.current = "" }, [open])

  const go = (id: string | null, then = "") => {
    focus.current = then
    setOpen(id)
    hero.dataset.room = id ?? "home"
    hero.querySelectorAll<HTMLElement>(".panel").forEach((p) => { p.inert = p.dataset.panel !== (id ?? "home") && !(p.dataset.panel === "home" && matchMedia("(max-width:62rem)").matches) })
  }

  // The text next to the board is plain HTML with data-go buttons.
  useEffect(() => {
    go(null)
    const click = (e: MouseEvent) => {
      const b = (e.target as Element).closest<HTMLElement>("[data-go]")
      if (!b) return
      const id = b.dataset.go!
      go(id === "home" ? null : id, id === "home" ? ".enter" : `[data-panel="${id}"] h2`)
      const r = stage.current!.getBoundingClientRect()
      if (r.top < 0 || r.bottom > innerHeight) stage.current!.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" })
    }
    document.addEventListener("click", click)
    return () => document.removeEventListener("click", click)
  }, [])

  const near = (dx: number, dy: number) => room && rooms.find((r) => r.col === room.col + dx && r.row === room.row + dy)

  // Arrow keys move between the parts of the plus. Elsewhere they keep scrolling the page.
  const keys = (e: KeyboardEvent) => {
    if (e.key === "Escape" && open) { go(null, `[data-enter="${open}"]`); return }
    const d = ARROWS[e.key], el = e.target as HTMLElement
    if (!d || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return
    if (open) {
      if (!el.matches(".door")) return
      const next = near(...d)
      if (next) { e.preventDefault(); go(next.id, ".door") }
    } else {
      const from = rooms.find((r) => r.id === el.dataset.enter)
      const next = from && rooms.find((r) => r.col === from.col + d[0] && r.row === from.row + d[1])
      if (next) { e.preventDefault(); stage.current?.querySelector<HTMLElement>(`[data-enter="${next.id}"]`)?.focus() }
    }
  }

  const z = room ? 0.86 : 0.29
  const at = (n: number) => ((room ? (1 - z) / 2 - n * z : (1 - 3 * z) / 2) / 3) * 100
  const camera = `translate(${at(room?.col ?? 0)}%, ${at(room?.row ?? 0)}%) scale(${z})`
  const doors = ([["up", 0, -1], ["down", 0, 1], ["left", -1, 0], ["right", 1, 0]] as const).map(([side, dx, dy]) => ({ side, to: near(dx, dy) }))

  return (
    <div className={room ? "stage in" : "stage"} ref={stage} onKeyDown={keys} role="group" aria-label="Explore Plusboard">
      <div className="world" style={{ transform: camera }}>
        <div className="sheet" />
        {rooms.map((r) => { const S = SCENES[r.id]; return (
          <div key={r.id} className={`room${r.id === open ? " on" : ""}`} style={{ gridColumn: r.col + 1, gridRow: r.row + 1 }} inert={r.id !== open}><S /></div>
        ) })}
      </div>
      <div className="enters" inert={!!room}>
        {rooms.map((r) => <button key={r.id} className="enter" data-enter={r.id} style={{ gridColumn: r.col + 1, gridRow: r.row + 1 }} onClick={() => go(r.id, ".room.on .press")}><span>{r.name}</span></button>)}
      </div>
      {room && doors.map(({ side, to }) => to && (
        <button key={side} className={`door ${side}`} onClick={() => go(to.id, ".room.on .press")}><i aria-hidden="true" /><span>{to.name}</span></button>
      ))}
    </div>
  )
}
