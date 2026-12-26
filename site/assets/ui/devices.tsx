/* Drawings of the devices. The site and the promo video both use them. */
import type { ReactNode, Ref } from "react"

export type Clip = { kind: "text" | "code"; text: string } | { kind: "image" }

export const PLUS = "M19 3H5C3.9 3 3 3.9 3 5v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-2 10h-4v4h-2v-4H7v-2h4V7h2v4h4v2z"

export function Logo({ className = "" }: { className?: string }) {
  return <svg className={className} viewBox="3 3 18 18" aria-hidden="true"><path fill="currentColor" d={PLUS} /></svg>
}

/* A screenshot of a chart, the kind of thing people paste into a chat. */
export function Shot() {
  return (
    <svg className="photo" viewBox="0 0 120 76" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Screenshot of a sales chart">
      <rect width="120" height="76" fill="#fff1ea" /><path d="M8 8h34v5H8zM8 17h20v3H8z" fill="#14213d" />
      <path d="M12 52h12v14H12zM32 44h12v22H32zM52 48h12v18H52zM72 34h12v32H72z" fill="#2e5eaa" /><path d="M92 20h16v46H92z" fill="#ff7d55" /><path d="M8 67h104v2H8z" fill="#14213d" />
    </svg>
  )
}

export function Note({ clip, className = "" }: { clip: Clip; className?: string }) {
  return <div className={`note ${clip.kind === "code" ? "mono" : ""} ${className}`}>{clip.kind === "image" ? <Shot /> : clip.text}</div>
}

export function Laptop({ children, name, ref }: { children: ReactNode; name?: string; ref?: Ref<HTMLDivElement> }) {
  return (
    <div className="laptop" ref={ref}>
      <div className="lid">{name && <div className="bar"><i /><span>{name}</span></div>}<div className="lid-in">{children}</div></div>
      <div className="deck" />
    </div>
  )
}

export function Phone({ children, title = "Plusboard", copied, ref }: { children: ReactNode; title?: string; copied?: Clip | false; ref?: Ref<HTMLDivElement> }) {
  return (
    <div className="phone" ref={ref}>
      <div className="phone-in"><div className="phone-top">{title}</div>{children}</div>
      {copied && <Copied clip={copied} />}<i className="gesture" />
    </div>
  )
}

/* Selected text on Android, with its two handles and the small menu. */
export type Pick = { menu?: boolean; press?: boolean; copy?: string; share?: string }
export function Selected({ children, menu, press, copy = "Copy", share = "Share" }: Pick & { children: ReactNode }) {
  return <span className="sel">{children}<i /><i />{menu && <span className="menu" aria-hidden="true"><span className={press ? "hit" : ""}>{copy}</span><span>{share}</span><span>⋮</span></span>}</span>
}

/* The preview that Android 13 and later show in the corner after a copy. */
export function Copied({ clip }: { clip: Clip }) {
  return (
    <div className="copied" aria-hidden="true"><div>{clip.kind === "image" ? <Shot /> : <span>{clip.text}</span>}</div>
      <svg viewBox="0 0 24 24"><path fill="currentColor" d="M3 17.2V21h3.8L17.8 9.9l-3.7-3.7zM20.7 7a1 1 0 0 0 0-1.4l-2.3-2.3a1 1 0 0 0-1.4 0l-1.8 1.8 3.7 3.7z" /></svg>
    </div>
  )
}

/* The keyboard. It offers what is in the clipboard above the keys. */
export function Keyboard({ offer, press }: { offer?: Clip | null | false; press?: boolean }) {
  return (
    <div className="kb" aria-hidden="true">
      <div className="strip">{offer ? <div className={press ? "offer hit" : "offer"}>
        <svg viewBox="0 0 24 24"><path fill="currentColor" d="M19 3h-4.2a3 3 0 0 0-5.6 0H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zm-7 0a1 1 0 1 1 0 2 1 1 0 0 1 0-2zm7 16H5V5h2v3h10V5h2z" /></svg>
        {offer.kind === "image" ? <Shot /> : <span>{offer.text}</span>}</div> : <><i /><i /><i /></>}</div>
      {["qwertyuiop", "asdfghjkl", "zxcvbnm"].map((row, n) => <div key={row} className="keysrow">{n === 2 && <i className="far">⇧</i>}{[...row].map((k) => <i key={k}>{k}</i>)}{n === 2 && <i className="far">⌫</i>}</div>)}
      <div className="keysrow"><i className="far">?123</i><i>,</i><i className="space" /><i>.</i><i className="far">↵</i></div>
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

/* A text message with a login code, and the page that asks for it. */
export function Sms({ code, from = "Shop login", text = "Your login code is", pick }: { code: string; from?: string; text?: string; pick?: Pick | false }) {
  return <div className="sms"><small>{from}</small><p>{text} <b>{pick ? <Selected {...pick}>{code}</Selected> : code}</b></p></div>
}

export function Login({ code, filled, title = "Enter your code", done = "Signed in", hit }: { code: string; filled: number; title?: string; done?: string; hit?: boolean }) {
  const ok = filled >= code.length
  return (
    <div className="login"><p>{title}</p>
      <div className="boxes">{[...code].map((c, i) => <i key={i} className={i < filled ? "on" : ""}>{i < filled ? c : ""}</i>)}</div>
      <span className={ok ? "state ok" : hit ? "state hit" : "state"}>{ok ? done : "Ctrl + V"}</span>
    </div>
  )
}

/* A chat. The keyboard offers the clip, one tap puts it in the field, and then it is sent. */
export function Chat({ ask, offer, press, draft, send, clip, reply, hint = "Message" }: { ask: string; reply?: string | false; offer?: Clip | null | false; press?: boolean; draft?: Clip | null | false; send?: boolean; clip?: Clip | null | false; hint?: string }) {
  return (
    <div className="chat-app">
      <p className="in">{ask}</p>
      {clip && <div className="out pop"><Note clip={clip} /></div>}
      {reply && <p className="in">{reply}</p>}
      <div className={draft ? "field full" : "field"}>{draft ? (draft.kind === "image" ? <Shot /> : <span>{draft.text}</span>) : hint}
        <svg className={send ? "send hit" : "send"} viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 20.500 21 12 3 3.500V10l11 2-11 2z" /></svg></div><Keyboard offer={offer} press={press} />
    </div>
  )
}

/* A map. Paste an address in the search field and the way there appears. */
export function MapApp({ query, hint = "Where to?", offer, press, go = 0, time = "12 min" }: { query?: string | false; hint?: string; offer?: Clip | null | false; press?: boolean; go?: number; time?: string }) {
  return (
    <div className="maps">
      <div className={query ? "to on" : "to"}>{query || hint}</div>
      <svg viewBox="0 0 100 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="100" height="150" fill="#dce6f7" /><path d="M58 84h50v40H58z" fill="#cfe6d4" /><path d="M-5 108 30 150H-5z" fill="#b5cdf8" />
        <path d="M-5 60 105 42M-5 128 105 92M24-5v160M72-5 60 155M-5 20h110" stroke="#fff" strokeWidth="7" fill="none" />
        <path className="way" d="M24 118V56L69 49" pathLength={1} strokeDasharray={`${go} 2`} fill="none" stroke="#2e5eaa" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="24" cy="118" r="4.5" fill="#2e5eaa" stroke="#fff" strokeWidth="2" />
        {!!query && <path className="pin" d="M69 49c-6-7-9-10-9-15a9 9 0 0 1 18 0c0 5-3 8-9 15zm0-12a3.2 3.2 0 1 0 0-6.400 3.200 3.200 0 0 0 0 6.400z" fill="#ff7d55" fillRule="evenodd" />}
      </svg>
      {query ? <div className="eta" style={{ opacity: go }}>{time}</div> : <Keyboard offer={offer} press={press} />}
    </div>
  )
}

/* A code editor with a terminal. Whatever was pasted gets its own colour. */
export function Editor({ file = "cart.js", before, after, code, hit, command, output, typing }: { file?: string; before: string[]; after: string[]; code?: string; hit?: boolean; command?: string; output?: string; typing?: "code" | "terminal" }) {
  const pasted = code ? code.split("\n") : [""], lines = [...before, ...pasted, ...after]
  const isNew = (i: number) => i >= before.length && i < before.length + pasted.length
  return (
    <div className="ide">
      <div className="tabs"><b>{file}</b><span>api.js</span></div>
      <ol>{lines.map((l, i) => <li key={i} className={isNew(i) ? (code ? "new" : typing === "terminal" ? "" : "here") : ""}>{l || "\u00a0"}</li>)}</ol>
      <div className={typing === "terminal" ? "term on" : "term"}><p><i>$</i> {command ? <mark>{command}</mark> : typing === "terminal" && <b />}</p>{command && output && <p className="ok">{output}</p>}</div>
      <span className={hit ? "state hit" : "state"}>{typing === "terminal" ? "Ctrl + Shift + V" : "Ctrl + V"}</span>
    </div>
  )
}
