/* Adapted from "Animated Beam" by Magic UI (MIT, see THIRD-PARTY.md).
   Changes: positions come from layout offsets, so the beam stays aligned inside
   the scaled board; it plays when `play` changes; the clip itself travels along it; and it has no Tailwind classes. */
import { useEffect, useId, useState, type RefObject } from "react"
import { motion, useReducedMotion } from "motion/react"
import { Note, type Clip } from "./devices"

function point(el: HTMLElement, root: HTMLElement, down: number) {
  let x = el.offsetWidth / 2, y = el.offsetHeight * down
  for (let n: HTMLElement | null = el; n && n !== root; n = n.offsetParent as HTMLElement | null) { x += n.offsetLeft; y += n.offsetTop }
  return [x, y]
}

export const FLIGHT = 1.2 // seconds

export function Beam({ root, from, to, curve = 0, ends = [0.5, 0.5], play, clip, reverse = false }: {
  root: RefObject<HTMLElement | null>; from: RefObject<HTMLElement | null>; to: RefObject<HTMLElement | null>
  curve?: number; ends?: [number, number]; play: number; clip?: Clip; reverse?: boolean
}) {
  const id = useId(), still = useReducedMotion()
  const [g, setG] = useState({ d: "", w: 0, h: 0, a: 0, b: 0 })
  useEffect(() => {
    const el = root.current
    if (!el) return
    const measure = () => {
      if (!from.current || !to.current) return
      const [ax, ay] = point(from.current, el, ends[0]), [bx, by] = point(to.current, el, ends[1])
      const c = (curve * el.offsetHeight) / 100
      setG({ d: `M ${ax},${ay} Q ${(ax + bx) / 2},${(ay + by) / 2 - c} ${bx},${by}`, w: el.offsetWidth, h: el.offsetHeight, a: ax, b: bx })
    }
    const ro = new ResizeObserver(measure)
    ro.observe(el); measure()
    return () => ro.disconnect()
  }, [root, from, to, curve])
  const span = g.b - g.a, p = (n: number) => g.a + span * n
  const run = reverse ? { x1: [p(1.7), p(-0.1)], x2: [p(1.1), p(-0.7)] } : { x1: [p(-0.7), p(1.1)], x2: [p(-0.1), p(1.7)] }
  const way = reverse ? ["100%", "0%"] : ["0%", "100%"]
  return (<>
    <svg className="beam" aria-hidden="true" width={g.w} height={g.h} viewBox={`0 0 ${g.w} ${g.h}`} fill="none">
      <path className="beam-rail" d={g.d} />
      {play > 0 && !still && <>
        <path className="beam-light" d={g.d} stroke={`url(#${id})`} />
        <defs>
          <motion.linearGradient key={play} id={id} gradientUnits="userSpaceOnUse" y1={0} y2={0}
            initial={{ x1: run.x1[0], x2: run.x2[0] }} animate={run} transition={{ duration: FLIGHT, ease: [0.45, 0, 0.25, 1] }}>
            <stop stopColor="#ffb59d" stopOpacity="0" /><stop offset=".5" stopColor="#ffb59d" /><stop offset="1" stopColor="#ffb59d" stopOpacity="0" />
          </motion.linearGradient>
        </defs>
      </>}
    </svg>
    {clip && play > 0 && !still && <motion.div key={play} className="parcel" aria-hidden="true" style={{ offsetPath: `path("${g.d}")`, offsetRotate: "0deg" }}
      initial={{ offsetDistance: way[0], scale: 0.6, opacity: 0 }} animate={{ offsetDistance: way[1], scale: [0.6, 1.15, 1.15, 0.6], opacity: [0, 1, 1, 0] }}
      transition={{ duration: FLIGHT, ease: [0.45, 0, 0.25, 1], scale: { duration: FLIGHT, times: [0, 0.25, 0.75, 1] }, opacity: { duration: FLIGHT, times: [0, 0.12, 0.9, 1] } }}><Note clip={clip} /></motion.div>}
  </>)
}
