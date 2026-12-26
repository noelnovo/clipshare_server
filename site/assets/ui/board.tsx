/* The board: the hole in the logo is a plus, and each part of it is a room. */
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from "react"
import { Beam } from "./beam"
import { setClip, useClip } from "./clip"
import { Entry, Laptop, Lock, Login, PairCode, Phone, Router, Shot, Sms, type Clip } from "./devices"

export type Room = { id: string; col: number; row: number; name: string }
const PC = "MY-DESKTOP"

/* Each room sends its clip once when the page opens, so the board shows what it does. */
function useSend(first: number, sample: Clip, delay = 620) {
  const [play, setPlay] = useState(0), [got, setGot] = useState<Clip | null>(null)
  const timer = useRef(0)
  const send = (clip: Clip) => { setGot(null); setPlay((n) => n + 1); clearTimeout(timer.current); timer.current = window.setTimeout(() => setGot(clip), delay) }
  useEffect(() => { timer.current = window.setTimeout(() => send(sample), first); return () => clearTimeout(timer.current) }, [])
  return { play, got, send }
}

function Scene({ children, action, root }: { children: ReactNode; action: ReactNode; root: RefObject<HTMLDivElement | null> }) {
  return <><div className="scene" ref={root}>{children}</div><div className="action">{action}</div></>
}
const Empty = () => <p className="empty">Nothing yet.</p>
const Got = ({ clip, from }: { clip: Clip | null; from?: string }) => <div aria-live="polite" className="got">{clip ? <div className="pop"><Entry clip={clip} from={from} /></div> : <Empty />}</div>

const LOGIN = "481920"

function Lan() {
  const root = useRef<HTMLDivElement>(null), a = useRef<HTMLDivElement>(null), b = useRef<HTMLDivElement>(null)
  const s = useSend(700, { kind: "text", text: LOGIN })
  return (
    <Scene root={root} action={<button className="press" onClick={() => s.send({ kind: "text", text: LOGIN })}>Copy the code</button>}>
      <Beam root={root} from={a} to={b} curve={100} play={s.play} reverse />
      <div className="at-laptop"><Laptop ref={a} name="Log in"><div aria-live="polite" className={s.got ? "pop" : ""}><Login code={LOGIN} filled={s.got ? 6 : 0} /></div></Laptop></div>
      <div className="at-phone"><Phone ref={b} title="Messages"><Sms code={LOGIN} copied={s.play > 0} /></Phone></div>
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

function NoWifi() {
  const root = useRef<HTMLDivElement>(null), a = useRef<HTMLDivElement>(null), b = useRef<HTMLDivElement>(null)
  const text = useClip(), s = useSend(2300, { kind: "code", text })
  return (
    <Scene root={root} action={<button className="press" onClick={() => s.send({ kind: "code", text: text.trim() || "ls" })}>Send without a router</button>}>
      <Beam root={root} from={a} to={b} curve={-34} play={s.play} reverse />
      <div className="at-router"><Router /></div>
      <div className="at-left"><Phone ref={b} title="Nearby devices"><Got clip={s.got} from={PC} /></Phone></div>
      <div className="at-right"><Laptop ref={a} name={PC}><label className="write"><span>Write a command</span><textarea className="note mono" rows={2} maxLength={70} spellCheck={false} value={text} onChange={(e) => setClip(e.target.value)} /></label></Laptop></div>
    </Scene>
  )
}

function Phones() {
  const root = useRef<HTMLDivElement>(null), a = useRef<HTMLDivElement>(null), b = useRef<HTMLDivElement>(null)
  const clip: Clip = { kind: "text", text: "Guest Wi-Fi: olive-tree-42" }, s = useSend(1500, clip)
  return (
    <Scene root={root} action={<button className="press" onClick={() => s.send(clip)}>Send to the other phone</button>}>
      <Beam root={root} from={a} to={b} curve={0} play={s.play} />
      <div className="at-left big"><Phone ref={a} title="Work"><Entry clip={clip} sent /></Phone></div>
      <div className="at-right big"><Phone ref={b} title="Personal"><Got clip={s.got} /></Phone></div>
    </Scene>
  )
}

function History() {
  const root = useRef<HTMLDivElement>(null), a = useRef<HTMLDivElement>(null), b = useRef<HTMLDivElement>(null)
  const s = useSend(3100, { kind: "image" })
  return (
    <Scene root={root} action={<button className="press" onClick={() => s.send({ kind: "image" })}>Copy the screenshot</button>}>
      <Beam root={root} from={a} to={b} curve={100} play={s.play} />
      <div className="at-laptop"><Laptop ref={a} name={PC}><Shot /></Laptop></div>
      <div className="at-phone"><Phone ref={b} title="Recent">
        <div aria-live="polite">{s.got && <div className="pop"><Entry clip={s.got} /></div>}</div>
        <Entry clip={{ kind: "text", text: LOGIN }} sent />
      </Phone></div>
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
