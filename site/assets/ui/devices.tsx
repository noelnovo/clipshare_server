/* Drawings of the devices. The site and the promo video both use them. */
import type { ReactNode, Ref } from "react"

export type Clip = { kind: "text"; text: string } | { kind: "image" }

export const PLUS = "M19 3H5C3.9 3 3 3.9 3 5v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-2 10h-4v4h-2v-4H7v-2h4V7h2v4h4v2z"

export function Logo({ className = "" }: { className?: string }) {
  return <svg className={className} viewBox="3 3 18 18" aria-hidden="true"><path fill="currentColor" d={PLUS} /></svg>
}

export function Photo() {
  return (
    <svg className="photo" viewBox="0 0 120 76" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Photo of a beach at sunset">
      <rect width="120" height="76" fill="#ffb59d" /><circle cx="78" cy="38" r="15" fill="#fff1ea" />
      <path d="M0 44h120v32H0z" fill="#2e5eaa" /><path d="M58 50h40v2.4H58zM66 56h24v2.4H66zM72 62h12v2.4H72z" fill="#fff1ea" />
      <path d="M0 76V52c18-6 34 2 44 24z" fill="#14213d" />
    </svg>
  )
}

export function Note({ clip, className = "" }: { clip: Clip; className?: string }) {
  return <div className={`note ${className}`}>{clip.kind === "image" ? <Photo /> : clip.text}</div>
}

export function Laptop({ children, name, ref }: { children: ReactNode; name?: string; ref?: Ref<HTMLDivElement> }) {
  return (
    <div className="laptop" ref={ref}>
      <div className="lid">{name && <div className="bar"><i /><span>{name}</span></div>}<div className="lid-in">{children}</div></div>
      <div className="deck" />
    </div>
  )
}

export function Phone({ children, title = "Plusboard", ref }: { children: ReactNode; title?: string; ref?: Ref<HTMLDivElement> }) {
  return (
    <div className="phone" ref={ref}>
      <div className="phone-in"><div className="phone-top">{title}</div>{children}</div>
    </div>
  )
}

export function Entry({ clip, from, sent }: { clip: Clip; from?: string; sent?: boolean }) {
  const img = clip.kind === "image" ? "IMAGE " : ""
  return (
    <div className="entry">
      <small>{sent ? `${img}SENT` : `${img}RECEIVED${from ? ` from ${from}` : ""}`}</small>
      <Note clip={clip} />
    </div>
  )
}

/* A drawing that looks like a pairing code. It is not a code that can be scanned. */
export function PairCode() {
  const cells: ReactNode[] = []
  const eye = (x: number, y: number) => <g key={`e${x}${y}`}><path d={`M${x} ${y}h7v7h-7z`} /><path d={`M${x + 1} ${y + 1}h5v5h-5z`} fill="#fff" /><path d={`M${x + 2} ${y + 2}h3v3h-3z`} /></g>
  for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) {
    const corner = (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12)
    const middle = x > 6 && x < 14 && y > 6 && y < 14
    if (!corner && !middle && (x * 7 + y * 13 + ((x * y) % 5) * 3) % 5 < 2) cells.push(<path key={`${x}-${y}`} d={`M${x} ${y}h1v1h-1z`} />)
  }
  return (
    <svg className="qr" viewBox="-1 -1 23 23" role="img" aria-label="Pairing code">
      <rect x="-1" y="-1" width="23" height="23" fill="#fff" /><g fill="#14213d" shapeRendering="crispEdges">{cells}{eye(0, 0)}{eye(14, 0)}{eye(0, 14)}</g>
      <g transform="translate(7.5 7.5) scale(.333) translate(-3 -3)"><path fill="#2e5eaa" d={PLUS} /></g>
    </svg>
  )
}

export function Lock({ closed }: { closed: boolean }) {
  return (
    <svg className="lock" viewBox="0 0 24 24" aria-hidden="true">
      <path className={closed ? "shackle" : "shackle open"} d="M7.5 11V7.5a4.5 4.5 0 0 1 9 0V11" fill="none" stroke="currentColor" strokeWidth="2.6" />
      <rect x="4" y="10.5" width="16" height="11.5" rx="2.4" fill="currentColor" />
    </svg>
  )
}

export function Router() {
  return (
    <svg className="router" viewBox="0 0 80 52" aria-hidden="true">
      <path d="M16 30V8M64 30V8" stroke="currentColor" strokeWidth="5" strokeLinecap="round" /><rect x="4" y="26" width="72" height="20" rx="5" fill="currentColor" />
      <path d="M6 50 74 4" stroke="#ff9b7a" strokeWidth="6" strokeLinecap="round" />
    </svg>
  )
}
