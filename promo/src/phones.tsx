/* Two phones: the Wi-Fi password is on the work phone and the chat is on the personal one. */
import type { CSSProperties } from "react"
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion"
import { Chat, Phone, Selected, type Clip, type Pick } from "../../site/assets/ui/devices"
import { Hand, Tag, Travel, kit, pop, ramp, type Route } from "./kit"

const T = {
  en: { hook: ["They ask", "for the Wi-Fi."], other: ["It's on your", "other phone."], brand: ["One clipboard", "for both"], copy: ["Copy it", "on one phone"], send: ["Plusboard takes it", "to the other"], paste: ["Paste it", "with one tap"], ask: "What is the Wi-Fi?", thanks: "I'm in, thanks!", chat: "Family", notes: "Notes", office: "Office", label: "Guest Wi-Fi:", work: "Work phone", mine: "Your phone", sent: "Sent", ready: "Ready to paste", menu: ["Copy", "Share"], field: "Message", setting: "Background capture is on" },
  es: { hook: ["Te piden", "el Wi-Fi."], other: ["Y está en el", "otro móvil."], brand: ["Un portapapeles", "para los dos"], copy: ["Cópialo", "en un móvil"], send: ["Plusboard lo lleva", "al otro"], paste: ["Pégalo", "con un toque"], ask: "¿Cuál es el Wi-Fi?", thanks: "¡Ya estoy, gracias!", chat: "Familia", notes: "Notas", office: "Oficina", label: "Wi-Fi de invitados:", work: "Móvil del trabajo", mine: "Tu móvil", sent: "Enviado", ready: "Listo para pegar", menu: ["Copiar", "Compartir"], field: "Mensaje", setting: "Captura en segundo plano activada" },
}
const { b, Shot, Caption, Sound, Music, Brand, Site, Finger } = kit(0.535)
const BEATS = 33, WIFI = "olive-tree-42"
export const PHONES = b(BEATS)
const ROUTE: Route = [[265, 1330], [540, 1900], [805, 1215]]

export function Phones({ lang }: { lang: "en" | "es" }) {
  const f = useCurrentFrame(), t = T[lang], clip: Clip = { kind: "text", text: WIFI }
  const tap = b(12), fly = b(15.5), land = b(18.5), hit = b(21)
  const note = (pick?: Pick | false) => <div className="sms wifi"><small>{t.office}</small><p>{t.label}<br />{pick ? <Selected {...pick}>{WIFI}</Selected> : WIFI}</p></div>
  return (
    <AbsoluteFill className="film">
      <Music file="music-872" start={12.343} beats={BEATS} volume={0.95} />
      <Sound at={3} file="message" volume={0.9} /><Sound at={b(4) - 4} file="swoosh" volume={0.5} /><Sound at={b(7) - 4} file="swoosh" volume={0.5} />
      <Sound at={tap} file="tap" volume={0.9} /><Sound at={fly - 2} file="swoosh" /><Sound at={land - 1} file="pop" volume={0.8} />
      <Sound at={hit} file="tap" volume={0.9} /><Sound at={hit + 5} file="pop" volume={0.8} /><Sound at={b(23)} file="message" volume={0.8} />

      <Shot from={0} to={4} light>{() => <Hand title={t.chat}><div className="talk" style={{ transform: `translateX(${Math.sin(f * 2.4) * 8 * Math.exp(-f / 6)}px)` }}><Chat ask={t.ask} hint={t.field} /></div></Hand>}</Shot>
      <Caption at={0} to={4} lines={t.hook} still />
      <Shot from={4} to={7}>{() => <>
        <div className="pair-phone" style={{ left: 70, top: 760, width: 440, "--u": "13.4px" } as CSSProperties}><Tag name={t.mine} /><Phone title={t.chat}><Chat ask={t.ask} hint={t.field} /></Phone></div>
        <div className="pair-phone" style={{ left: 570, top: 760, width: 440, "--u": "13.4px", transform: `translateX(${(1 - pop(f, b(4.6))) * 700}px)` } as CSSProperties}><Tag name={t.work} /><Phone title={t.notes}>{note()}</Phone></div>
      </>}</Shot>
      <Caption at={4} to={7} lines={t.other} />
      <Brand from={7} to={10} lines={t.brand} />
      <Shot from={10} to={15} light>{() => {
        const out = ramp(f, tap + 4, tap + 16, Easing.inOut(Easing.cubic))
        return <><Hand title={t.notes} copied={f >= tap + 6 && clip} style={{ transformOrigin: "50% 0", transform: `scale(${1 - out * 0.44})`, "--c": pop(f, tap + 6) } as CSSProperties}>{note(f >= b(10.8) && f < tap + 12 && { menu: f >= b(11.2), press: f >= tap - 1, copy: t.menu[0], share: t.menu[1] })}</Hand>
          <Finger at={tap} x={255} y={820} /><div className="setting" style={{ opacity: ramp(f, tap + 14, tap + 20) }}>{t.setting}</div></>
      }}</Shot>
      <Caption at={10} to={15} lines={t.copy} />
      <Shot from={15} to={19.5}>{() => <>
        <div className="pair-phone" style={{ left: 80, top: 620, width: 385, "--u": "11.8px" } as CSSProperties}><Tag name={t.work} now={f >= fly && t.sent} /><Phone title={t.notes} copied={clip}>{note()}</Phone></div>
        <div className="pair-phone" style={{ left: 615, top: 620, width: 385, "--u": "11.8px" } as CSSProperties}><Tag name={t.mine} now={f >= land && t.ready} /><Phone title={t.chat}><Chat ask={t.ask} hint={t.field} offer={f >= land && clip} /></Phone></div>
        <Travel route={ROUTE} p={ramp(f, fly, land, Easing.linear)} text={WIFI} width={400} gone={ramp(f, land, land + 7)} />
      </>}</Shot>
      <Caption at={15} to={19.5} lines={t.send} />
      <Shot from={19.5} to={25} light>{() => <>
        <Hand title={t.chat}><div className="talk" style={{ "--p": pop(f, hit + 5) } as CSSProperties}><Chat ask={t.ask} hint={t.field} offer={clip} press={f >= hit - 1 && f < hit + 7} clip={f >= hit + 5 && clip} reply={f >= b(23) && t.thanks} /></div></Hand>
        <Finger at={hit} x={470} y={1320} />
      </>}</Shot>
      <Caption at={19.5} to={25} lines={t.paste} />
      <Site from={25} />
    </AbsoluteFill>
  )
}
