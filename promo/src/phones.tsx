/* Two phones: the address is on the work phone and the map is on the personal one. */
import type { CSSProperties } from "react"
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion"
import { MapApp, Phone, Selected, type Clip, type Pick } from "../../site/assets/ui/devices"
import { Hand, Tag, Travel, glow, kit, pop, ramp, type Route } from "./kit"

const T = {
  en: { hook: ["The address is on", "your work phone."], other: ["And the map", "is on yours."], brand: ["One clipboard", "for both"], copy: ["Copy it", "on one phone"], send: ["Pick up", "the other"], paste: ["Paste it", "and go"], place: "42 Olive Street", cal: "Calendar", when: "Today, 10:00", label: "Meeting at", hint: "Where to?", work: "Work phone", mine: "Your phone", sent: "Sent", ready: "Ready to paste", menu: ["Copy", "Share"], setting: "Background capture is on" },
  es: { hook: ["La dirección está en", "el móvil del trabajo."], other: ["Y el mapa,", "en el tuyo."], brand: ["Un portapapeles", "para los dos"], copy: ["Cópiala", "en un móvil"], send: ["Coge", "el otro"], paste: ["Pégala", "y en marcha"], place: "Calle Olivo 42", cal: "Calendario", when: "Hoy, 10:00", label: "Reunión en", hint: "¿A dónde vas?", work: "Móvil del trabajo", mine: "Tu móvil", sent: "Enviado", ready: "Listo para pegar", menu: ["Copiar", "Compartir"], setting: "Captura en segundo plano activada" },
}
const { b, Shot, Caption, Sound, Music, Brand, Site, Finger } = kit(0.535)
const BEATS = 33
export const PHONES = b(BEATS)
const ROUTE: Route = [[272, 1500], [540, 1690], [808, 1500]]

export function Phones({ lang }: { lang: "en" | "es" }) {
  const f = useCurrentFrame(), t = T[lang], PLACE = t.place, clip: Clip = { kind: "text", text: PLACE }
  const tap = b(12), fly = b(15.5), land = b(18.5), hit = b(21)
  const note = (pick?: Pick | false) => <div className="sms wifi"><small>{t.when}</small><p>{t.label}<br />{pick ? <Selected {...pick}>{PLACE}</Selected> : PLACE}</p></div>
  return (
    <AbsoluteFill className="film">
      <Music file="music-872" start={12.343} beats={BEATS} volume={0.95} />
      <Sound at={3} file="message" volume={0.9} /><Sound at={b(4) - 4} file="swoosh" volume={0.5} /><Sound at={b(7) - 4} file="swoosh" volume={0.5} />
      <Sound at={tap} file="tap" volume={0.9} /><Sound at={fly - 2} file="swoosh" /><Sound at={land - 1} file="pop" volume={0.8} />
      <Sound at={hit} file="tap" volume={0.9} /><Sound at={hit + 5} file="pop" volume={0.8} /><Sound at={b(23.4)} file="done" volume={0.8} />

      <Shot from={0} to={4} light>{() => <Hand title={t.cal}>{note()}</Hand>}</Shot>
      <Caption at={0} to={4} lines={t.hook} still />
      <Shot from={4} to={7}>{() => <>
        <div className="pair-phone" style={{ left: 70, top: 760, width: 440, "--u": "13.4px" } as CSSProperties}><Tag name={t.mine} /><Phone title="Maps"><MapApp hint={t.hint} /></Phone></div>
        <div className="pair-phone" style={{ left: 570, top: 760, width: 440, "--u": "13.4px", transform: `translateX(${(1 - pop(f, b(4.6))) * 700}px)` } as CSSProperties}><Tag name={t.work} /><Phone title={t.cal}>{note()}</Phone></div>
      </>}</Shot>
      <Caption at={4} to={7} lines={t.other} />
      <Brand from={7} to={10} lines={t.brand} />
      <Shot from={10} to={15} light>{() => {
        const out = ramp(f, tap + 4, tap + 16, Easing.inOut(Easing.cubic))
        return <><Hand title={t.cal} copied={f >= tap + 6 && clip} style={{ transformOrigin: "50% 0", transform: `scale(${1 - out * 0.44})`, "--c": pop(f, tap + 6) } as CSSProperties}>{note(f >= b(10.8) && f < tap + 12 && { menu: f >= b(11.2), press: f >= tap - 1, copy: t.menu[0], share: t.menu[1] })}</Hand>
          <Finger at={tap} x={255} y={820} /><div className="setting" style={{ opacity: ramp(f, tap + 14, tap + 20) }}>{t.setting}</div></>
      }}</Shot>
      <Caption at={10} to={15} lines={t.copy} />
      <Shot from={15} to={19.5}>{() => <>
        <div className="pair-phone" style={{ left: 80, top: 620, width: 385, "--u": "11.8px", ...glow(f, fly) } as CSSProperties}><Tag name={t.work} now={f >= fly && t.sent} /><Phone title={t.cal} copied={clip}>{note()}</Phone></div>
        <div className="pair-phone" style={{ left: 615, top: 620, width: 385, "--u": "11.8px", ...glow(f, land) } as CSSProperties}><Tag name={t.mine} now={f >= land && t.ready} /><Phone title="Maps"><MapApp hint={t.hint} offer={f >= land && clip} /></Phone></div>
        <Travel route={ROUTE} p={ramp(f, fly, land, Easing.linear)} />
      </>}</Shot>
      <Caption at={15} to={19.5} lines={t.send} />
      <Shot from={19.5} to={25} light>{() => <>
        <Hand title="Maps"><MapApp hint={t.hint} offer={clip} press={f >= hit - 1} query={f >= hit + 4 && PLACE} go={ramp(f, hit + 10, b(23.5), Easing.inOut(Easing.cubic))} /></Hand>
        <Finger at={hit} x={450} y={1435} />
      </>}</Shot>
      <Caption at={19.5} to={25} lines={t.paste} />
      <Site from={25} />
    </AbsoluteFill>
  )
}
