/* Plays the use cases on the home page, one at a time. The devices are the ones of the videos (scene.tsx). */
import { useEffect, useRef, useState, type CSSProperties } from "react"
import { createPortal } from "react-dom"
import { createRoot } from "react-dom/client"
import { CaseScene, Keys, SCENES, WIDE_HEIGHT, wideWidth, type CaseId, type Times } from "./scene"

const HOLD = 70, PLAIN: Times = { copy: 90, land: 195, hit: 228, end: 410 }, TIMES: Record<CaseId, Times> = { login: PLAIN, command: PLAIN, screenshot: { shot: 80, copy: 420, land: 525, hit: 560, end: 770 } }
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches
type Item = { box: HTMLElement; id: CaseId }
const items: Item[] = [...document.querySelectorAll<HTMLElement>("[data-scene]")].map((box) => ({ box, id: box.dataset.scene as CaseId }))

function Stage({ item: { box, id }, playing, start, onEnd, onSeen, onPress }: { item: Item; playing: boolean; start: number; onEnd: () => void; onSeen: (part: number) => void; onPress: () => void }) {
  const [size, setSize] = useState({ w: 0, h: 0 }), both = size.w > 700, t = TIMES[id], last = t.end, keys = SCENES[id].keys
  const [f, setF] = useState(0), clock = useRef(f)
  useEffect(() => {
    const r = new ResizeObserver(() => setSize({ w: box.clientWidth, h: box.clientHeight })), i = new IntersectionObserver(([e]) => onSeen(e.intersectionRatio), { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] })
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
  const at = Math.min(f, last), scale = both ? size.w / (wideWidth(id) + 200) : Math.min(size.w / 1080, size.h / 1200), h = size.h / scale
  return <>
    <div className={both ? "scene both" : "scene"} aria-hidden="true" style={{ right: "auto", bottom: "auto", width: size.w / scale, height: h, transform: `scale(${scale})`, transformOrigin: "0 0", "--mid": `${both ? WIDE_HEIGHT / 2 + 20 : h / 2}px` } as CSSProperties}>
      <CaseScene id={id} f={at} t={t} view={both ? "wide" : "run"} calm={calm} />
      {!both && <>{keys[0] && <Keys names={keys[0]} f={at} at={t.copy} />}{keys[1] && <Keys names={keys[1]} f={at} at={t.hit} />}</>}
    </div>
    <button className="play" type="button" onClick={onPress} aria-label={`${playing ? "Pause" : "Play"}: ${box.dataset.name}`}>{playing ? "Pause" : "Play"}</button>
  </>
}

function App() {
  const [now, setNow] = useState(-1), [seen, setSeen] = useState<number[]>(items.map(() => 0)), [starts, setStarts] = useState<number[]>([]), [stopped, setStopped] = useState(false)
  const play = (i: number) => { setNow(i); setStarts((s) => { const n = [...s]; n[i] = (n[i] || 0) + 1; return n }) }
  const best = seen.indexOf(Math.max(...seen))
  /* The one that shows most of itself plays, and it keeps playing while most of it is in sight. */
  useEffect(() => { if (!stopped && best !== now && seen[best] >= 0.1 && !(seen[now] >= 0.6)) play(best) }, [seen, stopped])
  /* At the end, the next one in sight, or the same one again. */
  const next = (i: number) => { for (let k = 1; k <= items.length; k++) { const n = (i + k) % items.length; if (seen[n] >= 0.6 || n === i) return play(n) } }
  return <>{items.map((item, i) => createPortal(<Stage item={item} playing={i === now && !stopped && seen[i] > 0} start={starts[i] || 0} onEnd={() => next(i)} onSeen={(v) => setSeen((s) => { const n = [...s]; n[i] = v; return n })}
    onPress={() => { if (i === now && !stopped) setStopped(true); else { setStopped(false); if (i !== now) play(i) } }} />, item.box, item.id))}</>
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
