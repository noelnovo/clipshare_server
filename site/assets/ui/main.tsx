/* Plays the scenes on the home page. The page is complete without them: they only show what the text says. */
import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { createRoot } from "react-dom/client"
import { CaseScene, ChatScene, Keys, SCENES, ramp, type CaseId } from "./scene"

const T = { copy: 100, land: 205, hit: 238, end: 430 }, LENGTH = 460, CHAT = { beat: 42, length: 480 }
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches

/* "names" are the scenes to play, one after the other. */
function Stage({ box, names, paused }: { box: HTMLElement; names: string[]; paused: boolean }) {
  const [size, setSize] = useState({ w: 0, h: 0 }), [seen, setSeen] = useState(false), length = names[0] === "chat" ? CHAT.length : LENGTH
  const [t, setT] = useState(calm ? (names[0] === "chat" ? length - 40 : T.hit + 150) : 0), clock = useRef(t)
  useEffect(() => {
    const r = new ResizeObserver(() => setSize({ w: box.clientWidth, h: box.clientHeight })), i = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.25 })
    r.observe(box); i.observe(box)
    return () => { r.disconnect(); i.disconnect() }
  }, [box])
  useEffect(() => {
    if (!seen || paused) return
    let last = 0, id = requestAnimationFrame(function tick(now) { clock.current += last ? Math.min(6, (now - last) * 0.06) : 0; last = now; setT(clock.current); id = requestAnimationFrame(tick) })
    return () => cancelAnimationFrame(id)
  }, [seen, paused])
  const n = Math.floor(t / length) % names.length, f = t % length, name = names[n], scale = Math.min(size.w / 1080, size.h / 1180)
  useEffect(() => { document.querySelectorAll<HTMLElement>("[data-case]").forEach((a) => names.length > 1 && a.toggleAttribute("data-now", a.dataset.case === name)) }, [name])
  if (!scale) return null
  const h = size.h / scale, keys = SCENES[name as CaseId]?.keys
  return <div className="scene" style={{ right: "auto", bottom: "auto", width: size.w / scale, height: h, transform: `scale(${scale})`, transformOrigin: "0 0", opacity: calm ? 1 : ramp(f, 0, 24) * (1 - ramp(f, length - 20, length)), "--mid": `${h * 0.47}px`, "--keys": `${h - 150}px` } as React.CSSProperties}>
    {name === "chat" ? <ChatScene f={f} {...CHAT} /> : <CaseScene id={name as CaseId} f={f} t={T} />}
    {keys?.[0] && <Keys names={keys[0]} f={f} at={T.copy} />}{keys?.[1] && <Keys names={keys[1]} f={f} at={T.hit} stay={70} />}
  </div>
}

function App() {
  const [paused, setPaused] = useState(calm)
  return <>
    {[...document.querySelectorAll<HTMLElement>("[data-scene]")].map((box, i) => createPortal(<Stage box={box} names={box.dataset.scene!.split(" ")} paused={paused} />, box, String(i)))}
    {createPortal(<button className="pause" type="button" onClick={() => setPaused(!paused)}>{paused ? "Play the animations" : "Pause the animations"}</button>, document.getElementById("motion")!)}
  </>
}
document.documentElement.classList.add("js")
createRoot(document.createElement("div")).render(<App />)

/* The first button gets the file for this computer or phone. */
const ua = navigator.userAgent, os = /Android/.test(ua) ? "android" : /Windows/.test(ua) ? "windows" : /Linux/.test(ua) ? "linux" : ""
const file = document.querySelector<HTMLAnchorElement>(`#${os || "none"} .btn`), first = document.querySelector<HTMLAnchorElement>("#first")
if (file && first && os !== "linux") { first.href = file.href; first.textContent = file.textContent }
else if (file && first) { first.href = "#linux"; first.textContent = "Install on Linux" }

for (const b of document.querySelectorAll<HTMLButtonElement>("[data-copy]")) b.onclick = async () => {
  await navigator.clipboard.writeText(b.parentElement!.querySelector("code")!.textContent!)
  b.textContent = "Copied"; setTimeout(() => { b.textContent = "Copy" }, 1600)
}
