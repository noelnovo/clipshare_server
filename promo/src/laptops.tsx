/* Two computers: a link goes from the work PC (Windows) to the laptop at home (Linux). */
import type { CSSProperties, ReactNode } from "react"
import { AbsoluteFill, useCurrentFrame } from "remotion"
import { Laptop, Shot as Chart } from "../../site/assets/ui/devices"
import { Desk, Tag, Travel, glow, kit, pop, ramp, type Route } from "./kit"

const T = {
  en: { hook: ["You email", "links to yourself?"], me: "Me", mails: ["link", "the good link", "this one, really", "(no subject)"], inbox: "Inbox", brand: ["Ctrl+C here,", "Ctrl+V there"], copy: ["Copy it", "on one PC"], send: ["Plusboard takes it", "to the other"], paste: ["Paste it", "and keep going"], doc: "Notes", title: "Sales report", from: "Windows", to: "Linux", sent: "Sent", ready: "Ready to paste", type: "Type an address" },
  es: { hook: ["¿Te mandas enlaces", "a ti mismo?"], me: "Yo", mails: ["enlace", "enlace bueno", "este sí que sí", "(sin asunto)"], inbox: "Recibidos", brand: ["Ctrl+C aquí,", "Ctrl+V allí"], copy: ["Cópialo", "en un PC"], send: ["Plusboard lo lleva", "al otro"], paste: ["Pégalo", "y sigues"], doc: "Notas", title: "Informe de ventas", from: "Windows", to: "Linux", sent: "Enviado", ready: "Listo para pegar", type: "Escribe una dirección" },
}
const { b, Shot, Caption, Sound, Music, Brand, Site, Keys } = kit(0.4884)
const BEATS = 33, LINK = "docs.example/q4"
export const LAPTOPS = b(BEATS)
const ROUTE: Route = [[270, 1090], [540, 1640], [810, 1090]]

export const Doc = ({ title, children, on }: { title: string; children: ReactNode; on?: boolean }) => <div className="doc"><b>{title}</b><s /><s /><span className={on ? "on" : ""}>{children}</span><s /></div>
export const Tab = ({ url, hint, open }: { url: string; hint: string; open?: number }) => <div className="web"><div className={url ? "go full" : "go"}>{url || hint}</div>{!!open && <div style={{ transform: `translateY(${(1 - open) * 60}%)`, opacity: Math.min(1, open * 1.5) }}><Chart /></div>}</div>

export function Laptops({ lang }: { lang: "en" | "es" }) {
  const f = useCurrentFrame(), t = T[lang], cut = b(10.5), fly = b(14), land = b(17), hit = b(20.5)
  return (
    <AbsoluteFill className="film">
      <Music file="music-744" start={12.068} beats={BEATS} volume={0.6} />
      {[0, 1, 2, 3].map((i) => <Sound key={i} at={b(i) + 2} file="pop" volume={0.7} />)}<Sound at={b(5) - 4} file="swoosh" />
      {[0, 3].map((d) => <Sound key={d} at={cut - 4 + d} file="key" volume={0.95} />)}<Sound at={fly - 2} file="swoosh" /><Sound at={land - 1} file="pop" volume={0.8} />
      {[0, 3].map((d) => <Sound key={d} at={hit - 4 + d} file="key" volume={0.95} />)}<Sound at={hit + 10} file="done" volume={0.5} />

      <Shot from={0} to={5}>{() => <Desk name={t.inbox}><div className="mails">{t.mails.map((m, i) => ({ m, i })).reverse().map(({ m, i }) => f >= b(i) && <p key={m} style={{ transform: `scale(${0.7 + 0.3 * (i ? pop(f, b(i)) : 1)})` }}><b>{t.me}</b>{m}</p>)}</div></Desk>}</Shot>
      <Caption at={0} to={5} lines={t.hook} still />
      <Brand from={5} to={8} lines={t.brand} />
      <Shot from={8} to={13}>{() => <><Desk name={t.doc}><Doc title={t.title} on={f >= b(9)}>{LINK}</Doc></Desk><Keys names={["Ctrl", "C"]} at={cut} /></>}</Shot>
      <Caption at={8} to={13} lines={t.copy} />
      <Shot from={13} to={18}>{() => <>
        <div className="pair-pc" style={{ left: 25, top: 740, width: 500, "--u": "8.4px", ...glow(f, fly) } as CSSProperties}><Tag name={t.from} now={f >= fly && t.sent} /><Laptop name={t.doc}><Doc title={t.title} on>{LINK}</Doc></Laptop></div>
        <div className="pair-pc" style={{ left: 555, top: 740, width: 500, "--u": "8.4px", ...glow(f, land) } as CSSProperties}><Tag name={t.to} now={f >= land && t.ready} /><Laptop name="Web"><Tab url="" hint={t.type} /></Laptop></div>
        <Travel route={ROUTE} p={ramp(f, fly, land, (x) => x)} />
      </>}</Shot>
      <Caption at={13} to={18} lines={t.send} />
      <Shot from={18} to={25}>{() => <><Desk name="Web"><Tab url={f >= hit ? LINK : ""} hint={t.type} open={f >= hit + 8 ? pop(f, hit + 8) : 0} /></Desk><Keys names={["Ctrl", "V"]} at={hit} /></>}</Shot>
      <Caption at={18} to={25} lines={t.paste} />
      <Site from={25} />
    </AbsoluteFill>
  )
}
