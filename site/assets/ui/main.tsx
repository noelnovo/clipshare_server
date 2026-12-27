/* Plays the use cases on the home page, one at a time. They are the stories of the videos (scene.tsx). */
import { useEffect, useRef, useState, type CSSProperties } from "react"
import { createPortal } from "react-dom"
import { createRoot } from "react-dom/client"
import { CaseScene, ChatScene, STORY, Story, WIDE_HEIGHT, wideWidth, type CaseId } from "./scene"

const BEAT = 29.3, HOLD = 70, WIDE = { copy: 130, land: 235, hit: 268, end: 460 }, CHAT = { beat: 42, length: 430 }
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches
type Item = { box: HTMLElement; id: string; wide: boolean; lines: { at: string; need: string; done: string } }
const items: Item[] = [...document.querySelectorAll<HTMLElement>("[data-scene]")].map((box) => ({ box, id: box.dataset.scene!, wide: "wide" in box.dataset, lines: { at: box.dataset.at!, need: box.dataset.need!, done: box.dataset.done! } }))

function Stage({ item: { box, id, wide, lines }, playing, start, onEnd, onSeen, onPress }: { item: Item; playing: boolean; start: number; onEnd: () => void; onSeen: (seen: boolean) => void; onPress: () => void }) {
  const [size, setSize] = useState({ w: 0, h: 0 }), both = wide && size.w > 700, last = id === "chat" ? CHAT.length : both ? WIDE.end : Math.round(STORY.end * BEAT) - 12
  const [f, setF] = useState(calm ? 1e4 : 0), clock = useRef(f)
  useEffect(() => {
    const r = new ResizeObserver(() => setSize({ w: box.clientWidth, h: box.clientHeight })), i = new IntersectionObserver(([e]) => onSeen(e.isIntersecting), { threshold: 0.55 })
    r.observe(box); i.observe(box)
    return () => { r.disconnect(); i.disconnect() }
  }, [])
  useEffect(() => { if (start) { clock.current = 0; setF(0) } }, [start])
  useEffect(() => {
    if (!playing) return
    let before = 0, id = requestAnimationFrame(function tick(now) {
      clock.current += before ? Math.min(6, (now - before) * 0.06) : 0; before = now; setF(clock.current)
      if (clock.current > last + HOLD) onEnd(); else id = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(id)
  }, [playing, start, last])
  if (!size.w) return null
  const at = Math.min(f, last), unit = both ? wideWidth(id as CaseId) + 200 : 1080, scale = Math.min(size.w / unit, both ? 9 : size.h / 1200), h = size.h / scale
  return <>
    <div className={both ? "scene both" : "scene"} aria-hidden="true" style={{ right: "auto", bottom: "auto", width: size.w / scale, height: h, transform: `scale(${scale})`, transformOrigin: "0 0", "--mid": `${both ? (WIDE_HEIGHT / 2) + 20 : id === "chat" ? h * 0.5 : h * 0.5 + 100}px` } as CSSProperties}>
      {id === "chat" ? <ChatScene f={at} {...CHAT} /> : both ? <CaseScene id={id as CaseId} f={at} t={WIDE} view="wide" lines={lines} /> : <Story id={id as CaseId} f={at} beat={BEAT} lines={lines} />}
    </div>
    <button className="play" type="button" onClick={onPress} aria-label={`${playing ? "Pause" : "Play"}: ${box.dataset.name}`}>{playing ? "Pause" : "Play"}</button>
  </>
}

function App() {
  const [now, setNow] = useState(-1), [seen, setSeen] = useState<boolean[]>([]), [starts, setStarts] = useState<number[]>([]), [stopped, setStopped] = useState(calm)
  const play = (i: number) => { setNow(i); setStarts((s) => { const n = [...s]; n[i] = (n[i] || 0) + 1; return n }) }
  /* The next one in sight, or the same one again. */
  const next = (i: number) => { if (calm) return setStopped(true); for (let k = 1; k <= items.length; k++) { const n = (i + k) % items.length; if (seen[n]) return play(n) } setNow(-1) }
  useEffect(() => { if (!stopped && !seen[now]) { const n = seen.indexOf(true); if (n < 0) setNow(-1); else play(n) } }, [seen, stopped])
  return <>{items.map((item, i) => createPortal(<Stage item={item} playing={i === now && !stopped} start={starts[i] || 0} onEnd={() => next(i)} onSeen={(v) => setSeen((s) => { const n = [...s]; n[i] = v; return n })}
    onPress={() => { if (i === now && !stopped) setStopped(true); else { setStopped(false); if (i !== now || calm) play(i) } }} />, item.box, item.id))}</>
}
document.documentElement.classList.add("js")
createRoot(document.createElement("div")).render(<App />)

/* The first button gets the file for this computer or phone. */
const ua = navigator.userAgent, os = /Android/.test(ua) ? "android" : /Windows/.test(ua) ? "windows" : /Linux/.test(ua) ? "linux" : ""
const file = document.querySelector<HTMLAnchorElement>(`#${os || "none"} .btn`), first = document.querySelector<HTMLAnchorElement>("#first")
if (file && first) { first.href = os === "linux" ? "#linux" : file.href; first.textContent = file.dataset.name! }

for (const b of document.querySelectorAll<HTMLButtonElement>("[data-copy]")) b.onclick = async () => {
  await navigator.clipboard.writeText(b.parentElement!.querySelector("code")!.textContent!)
  b.textContent = "Copied"; setTimeout(() => { b.textContent = "Copy" }, 1600)
}
