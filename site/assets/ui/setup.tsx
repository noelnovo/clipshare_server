/* "What do you want to connect?": pick two devices, get the files, steps and guide. */
import { useState } from "react"
import { Toggle } from "@base-ui/react/toggle"
import { ToggleGroup } from "@base-ui/react/toggle-group"

type OS = "windows" | "linux" | "android"
export type Files = Record<OS, { name: string; note: string; url: string; more?: { name: string; url: string } }>
export type Guides = Record<"lan" | "linux" | "desktop" | "phones", string>
const NAMES: Record<OS, string> = { windows: "Windows", linux: "Linux", android: "Android" }

const install: Record<OS, string> = {
  windows: "On Windows, run the installer. It opens the firewall for you and makes the pairing code.",
  linux: "On Linux, make the file executable and run it with the word daemon.",
  android: "On Android 8 or later, open the APK and allow notifications.",
}

function plan(a: OS, b: OS): { steps: string[]; guide: keyof Guides } {
  const steps = [...new Set([a, b])].map((o) => install[o])
  if (a === "android" && b === "android") return { steps: [...steps, "Choose Server on one phone and Client on the other.", "Scan the server's client secret with the other phone and turn on TLS on both."], guide: "phones" }
  if (a !== "android" && b !== "android") return { steps: [...steps, "Write each computer's address in the other one's settings.", "Give both a certificate so the clips travel encrypted."], guide: "desktop" }
  const linux = a === "linux" || b === "linux"
  return { steps: [...steps, linux ? "Make a pairing code on the computer." : "Find the pairing code on the computer.", "Scan it with the phone and turn on Client TLS."], guide: linux ? "linux" : "lan" }
}

function Pick({ label, value, set }: { label: string; value: OS; set: (o: OS) => void }) {
  return (
    <ToggleGroup className="pick" aria-label={label} value={[value]} onValueChange={(v) => { if (v[0]) set(v[0] as OS) }}>
      {(Object.keys(NAMES) as OS[]).map((o) => <Toggle key={o} value={o} className="pick-one">{NAMES[o]}</Toggle>)}
    </ToggleGroup>
  )
}

export function Setup({ files, guides }: { files: Files; guides: Guides }) {
  const ua = navigator.userAgent
  const [a, setA] = useState<OS>(/Linux/.test(ua) && !/Android/.test(ua) ? "linux" : "windows"), [b, setB] = useState<OS>("android")
  const p = plan(a, b)
  return (
    <div className="setup">
      <div className="picks"><Pick label="First device" value={a} set={setA} /><svg className="and" viewBox="0 0 10 10" role="img" aria-label="and"><path d="M4 0h2v4h4v2H6v4H4V6H0V4h4z" fill="currentColor" /></svg><Pick label="Second device" value={b} set={setB} /></div>
      <div className="result" aria-live="polite">
        <ul className="files">{[...new Set([a, b])].map((o) => (
          <li key={o}><div><h3>{NAMES[o]}</h3><p>{files[o].note}{files[o].more && <> <a href={files[o].more!.url}>{files[o].more!.name}</a></>}</p></div><a className="btn main" href={files[o].url}>{files[o].name}</a></li>
        ))}</ul>
        <div><ol className="steps">{p.steps.map((s) => <li key={s}>{s}</li>)}</ol><p><a href={guides[p.guide]}>Open the full guide for {a === b ? (a === "android" ? "two phones" : `two ${NAMES[a]} computers`) : `${NAMES[a]} and ${NAMES[b]}`}</a></p></div>
      </div>
    </div>
  )
}
