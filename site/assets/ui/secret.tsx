/* What someone else on the same Wi-Fi can read, with and without the pairing code. */
import { useState } from "react"
import { Switch } from "@base-ui/react/switch"

const HEX = "0123456789abcdef"
function scramble(t: string) {
  let h = 2166136261, out = ""
  for (let i = 0; i < Math.max(t.length, 24); i++) { h = Math.imul(h ^ (t.charCodeAt(i % Math.max(t.length, 1)) + i), 16777619) >>> 0; out += HEX[h & 15] + HEX[(h >> 9) & 15] + (i % 2 ? " " : "") }
  return out.slice(0, 118)
}

export function Secret() {
  const [on, setOn] = useState(true), [value, setValue] = useState("Your login code is 481920"), text = value.trim() || "481920"
  return (
    <div className="secret">
      <label className="switch-row"><Switch.Root className="switch" checked={on} onCheckedChange={setOn}><Switch.Thumb className="thumb" /></Switch.Root>Paired with the code, TLS on</label>
      <label className="mine">Your clip<input value={value} maxLength={60} onChange={(e) => setValue(e.target.value)} /></label>
      <div className="spy"><p>What someone else on the Wi-Fi sees</p><output className={on ? "cipher" : "plain"} aria-live="polite">{on ? <><span className="sr">Unreadable data</span><span aria-hidden="true">{scramble(text)}</span></> : text}</output></div>
    </div>
  )
}
