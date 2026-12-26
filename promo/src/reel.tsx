/* Vertical promo for Instagram Reels and TikTok, 1080 x 1920.
   The camera moves through the same plus-shaped board as the website. */
import type { CSSProperties, ReactNode } from "react"
import { AbsoluteFill, Audio, Easing, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame } from "remotion"
import "../../site/assets/ui/devices.css"
import "./reel.css"
import { Entry, Laptop, Lock, Note, PairCode, Phone, Photo, Router, type Clip } from "../../site/assets/ui/devices"
import type { Text } from "./text"

const wait = delayRender("font")
new FontFace("M PLUS 1", `url(${staticFile("m-plus-1-latin-wght-normal.woff2")})`, { weight: "100 900" }).load().then((f) => { (document.fonts as unknown as Set<FontFace>).add(f); continueRender(wait) })

export const LENGTH = 765
const W = 1080, H = 1920, TOP = 470 // the square room starts here
const ease = Easing.bezier(0.6, 0, 0.1, 1)
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const
const ramp = (f: number, a: number, b: number, e = ease) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: e })
const pop = (f: number, at: number) => spring({ frame: f - at, fps: 30, config: { damping: 13, stiffness: 190, mass: 0.7 } })

// Camera stops: frame of arrival, column, row, zoom. It leaves 20 frames before the next stop.
const STOPS = [[0, 1, 1, 0.2], [112, 1, 1, 0.2], [140, 1, 1, 1], [292, 1, 2, 1], [386, 0, 1, 1], [482, 2, 1, 1], [580, 1, 0, 1], [676, 1, 1, 0.2]]
function camera(f: number) {
  let i = 0
  while (i < STOPS.length - 1 && f >= STOPS[i + 1][0]) i++
  const a = STOPS[i], b = STOPS[Math.min(i + 1, STOPS.length - 1)]
  const p = ramp(f, b[0] - 24, b[0] || 1), mix = (n: number) => a[n] + (b[n] - a[n]) * p
  const travel = a[3] === 1 && b[3] === 1 ? 0.2 * Math.sin(Math.PI * p) : 0
  const z = Math.exp(Math.log(a[3]) + (Math.log(b[3]) - Math.log(a[3])) * p) - travel
  const cy = interpolate(z, [0.2, 1], [H / 2 - 60, TOP + W / 2], clamp)
  return { x: W / 2 - (mix(1) + 0.5) * W * z, y: cy - (mix(2) + 0.5) * W * z, z }
}

function Beam({ f, at, d, reverse }: { f: number; at: number; d: string; reverse?: boolean }) {
  const p = ramp(f, at, at + 20, Easing.inOut(Easing.quad))
  return (
    <svg className="wire" viewBox="0 0 1080 1080"><path d={d} className="rail" />
      {p > 0 && p < 1 && <path d={d} className="light" pathLength={100} strokeDasharray="22 200" strokeDashoffset={reverse ? -(100 - p * 122) : 22 - p * 122} />}
    </svg>
  )
}
const Drop = ({ f, at, children }: { f: number; at: number; children: ReactNode }) => f < at ? null : <div style={{ transform: `translateY(${(1 - pop(f, at)) * -70}px) scale(${0.88 + 0.12 * pop(f, at)})`, opacity: ramp(f, at, at + 4) }}>{children}</div>
const Key = ({ f, at, children }: { f: number; at: number; children: ReactNode }) => {
  const down = interpolate(f, [at - 4, at, at + 6], [0, 1, 0], clamp)
  return <div className="key" style={{ transform: `translateY(${down * 14}px)`, boxShadow: `0 ${20 - down * 14}px 0 #c9593a` }}>{children}</div>
}
const Room = ({ c, r, f, from, to, children }: { c: number; r: number; f: number; from: number; to: number; children: ReactNode }) =>
  <div className="cell film" style={{ left: c * W, top: r * W, "--u": "10.8px" } as CSSProperties}><div style={{ position: "absolute", inset: 0, opacity: Math.max(ramp(f, from - 14, from - 2) * (1 - ramp(f, to - 4, to + 8)), ramp(f, 662, 676) * (1 - ramp(f, 684, 692))) }}>{children}</div></div>

const ARC = "M 370 560 Q 620 -90 860 480"

function Caption({ f, from, to, lines, dark, low }: { f: number; from: number; to: number; lines: [string, number][]; dark?: boolean; low?: boolean }) {
  if (f < from || f > to + 8) return null
  const longest = Math.max(...lines.map(([l]) => l.length))
  return (
    <div className="caption" style={{ color: dark ? "#14213d" : "#fff", opacity: 1 - ramp(f, to, to + 7), fontSize: Math.min(128, 1640 / longest), ...(low ? { top: 1500 } : { bottom: H - TOP + 36 }) }}>
      {lines.map(([l, at]) => <div key={l} style={{ opacity: ramp(f, at, at + 5), transform: `translateY(${(1 - pop(f, at)) * 60}px)` }}>{l}</div>)}
    </div>
  )
}

/* Turns the wide plus of the map into the plus of the real logo. */
function Mark({ m, size }: { m: number; size: number }) {
  const mix = (a: number, b: number) => a + (b - a) * m, L = mix(260.9, 166.7), T = mix(87, 33.3)
  return (
    <svg width={size} height={size} viewBox="0 0 300 300"><rect width="300" height="300" rx={mix(30, 33.3)} fill="#fff" />
      <path fill="#2e5eaa" d={`M${150 - T / 2} ${150 - L / 2}h${T}v${(L - T) / 2}h${(L - T) / 2}v${T}h${-(L - T) / 2}v${(L - T) / 2}h${-T}v${-(L - T) / 2}h${-(L - T) / 2}v${-T}h${(L - T) / 2}z`} /></svg>
  )
}

export function Reel({ t }: { t: Text }) {
  const f = useCurrentFrame(), cam = camera(f)
  const clip: Clip = { kind: "text", text: t.clip }, photo: Clip = { kind: "image" }
  const board = W * 3 * 1.15 * 0.2 // size of the board when it is fully in view
  const opening = f < 116, ending = f >= 688
  const hookOut = ramp(f, 66, 84, Easing.in(Easing.cubic))
  const lift = ramp(f, 692, 712)
  const paired = f >= 624
  return (
    <AbsoluteFill className="film" style={{ background: "#2e5eaa", "--u": "10.8px" } as CSSProperties}>
      <Audio src={staticFile("track.wav")} />

      {!opening && !ending && <div className="world" style={{ transform: `translate(${cam.x}px, ${cam.y}px) scale(${cam.z})` }}>
        <div className="sheet" />
        <Room c={1} r={1} f={f} from={132} to={270}>
          <Beam f={f} at={184} d={ARC} />
          <div className="pc"><Laptop name="MY-DESKTOP"><Note clip={clip} className="big" /></Laptop></div>
          <div className="ph"><Phone>{f < 202 ? <p className="empty">{t.empty}</p> : <Drop f={f} at={202}><Entry clip={clip} from="MY-DESKTOP" /></Drop>}</Phone></div>
          <Key f={f} at={180}>{t.key}</Key>
        </Room>
        <Room c={1} r={2} f={f} from={284} to={364}>
          <Beam f={f} at={306} d={ARC} />
          <div className="pc"><Laptop name="MY-DESKTOP"><Photo /></Laptop></div>
          <div className="ph"><Phone><Drop f={f} at={323}><Entry clip={photo} from="MY-DESKTOP" /></Drop><Entry clip={clip} from="MY-DESKTOP" /></Phone></div>
          <Key f={f} at={303}>{t.key}</Key>
        </Room>
        <Room c={0} r={1} f={f} from={378} to={460}>
          <Beam f={f} at={404} d="M 325 330 Q 540 -120 755 330" />
          <div className="ph a"><Phone title={t.mine}><Entry clip={clip} sent /></Phone></div>
          <div className="ph b"><Phone title={t.theirs}>{f < 421 ? <p className="empty">{t.empty}</p> : <Drop f={f} at={421}><Entry clip={clip} from={t.mine} /></Drop>}</Phone></div>
        </Room>
        <Room c={2} r={1} f={f} from={474} to={558}>
          <div className="rt" style={{ transform: `rotate(${interpolate(f, [492, 496, 500, 504, 508], [0, -7, 6, -3, 0], clamp)}deg)` }}><Router /></div>
          <Beam f={f} at={506} d="M 800 560 Q 500 -120 225 420" />
          <div className="ph l"><Phone title="Plusboard">{f < 524 ? <p className="empty">{t.empty}</p> : <Drop f={f} at={524}><Entry clip={photo} from="MY-DESKTOP" /></Drop>}</Phone></div>
          <div className="pc r"><Laptop name="MY-DESKTOP"><Photo /></Laptop></div>
        </Room>
        <Room c={1} r={0} f={f} from={572} to={650}>
          <Beam f={f} at={600} d={ARC} reverse />
          <div className="pc"><Laptop name="MY-DESKTOP"><PairCode /></Laptop></div>
          <div className="ph"><Phone title={paired ? "Plusboard" : t.scan}><div className={paired ? "finder done" : "finder"}><div style={{ transform: `scale(${paired ? 0.7 + 0.3 * pop(f, 624) : 1})` }}><Lock closed={paired} /></div><span>{paired ? t.locked : t.open}</span></div></Phone></div>
        </Room>
      </div>}

      {/* Hook: a chat with yourself. The messages fall into the plus. */}
      {f < 90 && <div className="chat" style={{ transform: `translateY(${ramp(f, 72, 88, Easing.in(Easing.quad)) * 1500}px)` }}><Phone title={t.me}>{t.msgs.map((m, i) => { const at = [-20, 14, 32][i]; return f < at ? null :
        <div key={m} className="msg" style={{ opacity: ramp(f, at, at + 3), transform: `translate(${(1 - pop(f, at)) * 90}px, ${-hookOut * 0}px)` }}><Note clip={{ kind: "text", text: m }} /></div> })}</Phone></div>}
      <Caption f={f} from={0} to={68} lines={[[t.hook[0], -20], [t.hook[1], -20]]} />

      {(opening && f >= 78 || ending) && <div className="mark" style={{ top: H / 2 - 60 - board / 2 - lift * 170, left: (W - board) / 2, transform: `scale(${opening ? pop(f, 78) : 1})` }}><Mark size={board} m={opening ? 1 - ramp(f, 100, 115) : ramp(f, 690, 706)} /></div>}
      {opening && <div className="name" style={{ top: 1330, opacity: ramp(f, 84, 90) * (1 - ramp(f, 102, 110)) }}>Plusboard</div>}

      <Caption f={f} from={146} to={262} lines={[[t.copy, 148], [t.paste, 200]]} />
      <Caption f={f} from={288} to={358} lines={[[t.images[0], 290], [t.images[1], 296]]} />
      <Caption f={f} from={384} to={454} dark lines={[[t.phones[0], 386], [t.phones[1], 392]]} />
      <Caption f={f} from={480} to={552} dark lines={[[t.router[0], 482], [t.router[1], 506]]} />
      <Caption f={f} from={580} to={648} low lines={[[t.pair[0], 582], [t.pair[1], 624]]} />

      {ending && <>
        <div className="name" style={{ top: 1190, opacity: ramp(f, 700, 706), transform: `translateY(${(1 - pop(f, 700)) * 60}px)` }}>Plusboard</div>
        <div className="sub" style={{ top: 1360, opacity: ramp(f, 709, 715) }}>{t.end.map((l) => <div key={l}>{l}</div>)}</div>
        <div className="url" style={{ top: 1520, opacity: ramp(f, 718, 724), transform: `scale(${0.9 + 0.1 * pop(f, 718)})` }}>plusboard.noelnovo.dev</div>
      </>}
    </AbsoluteFill>
  )
}
