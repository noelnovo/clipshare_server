/* How the login video starts: the code arrives by SMS, somebody types it by hand, and gets it wrong. */
import { At, CaseScene, Login, STORY, Tel, Words, World, mix, ramp, soft, tween, type Cam, type Lang, type Times } from "../../site/assets/ui/scene"

const T = {
  en: { lines: ["Stop typing codes by hand.", "Wrong one. Again.", "Do this instead."], app: "Messages", now: "now", sms: ["Your Example code is ", ". It expires in 10 minutes."] },
  es: { lines: ["Deja de copiar códigos a mano.", "Mal. Otra vez.", "Haz esto."], app: "Mensajes", now: "ahora", sms: ["Tu código de Example es ", ". Caduca en 10 minutos."] },
}
/* In beats of the music: the SMS, the camera moving back to the laptop, each key, the answer, and where the story of the other videos goes on. */
export const HAND = { sms: 0.5, back: 2.6, keys: [4, 4.6, 5.2, 6, 6.7, 7.2], wrong: 8, instead: 11, end: 13 }
/* After the mistake everything goes quickly, on the beat: copy, paste, signed in. */
export const QUICK: typeof STORY = { ...STORY, copy: 1, land: 3, hit: 4, end: STORY.run + 9, say: [0, 2.4, 3, 5.2, 5.3] }
const TYPED = "481902"

export function HandIntro({ f, b, lang, then }: { then: Times; f: number; b: (n: number) => number; lang: Lang }) {
  const t = T[lang], line = (from: number, to: number, text: string, still?: boolean) => <Words f={f - b(from)} length={b(to) - b(from)} text={text} still={still} />
  const on = f - b(HAND.sms), come = ramp(on, 0, 16), pop = tween(on, [0, 12, 22, 32], [0.82, 1.05, 0.985, 1]), away = ramp(f, b(HAND.back), b(HAND.keys[0]) - 8, soft), buzz = tween(f, [b(HAND.sms), b(HAND.sms) + 3, b(HAND.sms) + 24], [0, 1, 0]) * Math.sin(f * 2.1) * 7, p = f / b(HAND.instead)
  /* First only the phone, close, and the laptop out of focus behind it. */
  const near = { x: 885, y: 1085, z: 330 + f / 3, rx: 9, ry: -7, rz: -3 }, far = { x: 650, y: 690, z: mix(-400, -330, p), rx: 15, ry: 9, rz: -3 }
  const cam = Object.fromEntries(Object.entries(near).map(([k, v]) => [k, mix(v, far[k as keyof typeof far], away)])) as Cam
  return <>{f < b(HAND.instead) ? <World blur cam={cam}>
    <div style={{ filter: away < 1 ? `blur(${(1 - away) * 9}px) brightness(${0.35 + 0.65 * away})` : undefined }}><Login digits={TYPED.slice(0, HAND.keys.filter((k) => f >= b(k)).length)} caret={f % 60 < 34} lang={lang} bad={ramp(f, b(HAND.wrong), b(HAND.wrong) + 40)} /></div>
    <div className="near" style={{ transform: `translateZ(250px) translate(${buzz}px,0) rotate(5deg) scale(.78)` }}><Tel title=""><div className="apps">{Array.from({ length: 16 }, (_, i) => <i key={i} />)}</div>
      <At x={24} y={92} w={692} className="note3" style={{ opacity: come, transform: `translateY(${(1 - come) * -120}px) scale(${pop})` }}><header><i>M</i><b>{t.app}</b><span>{t.now}</span></header><p>{t.sms[0]}<b>481920</b>{t.sms[1]}</p></At></Tel></div>
  </World> : <CaseScene blur id="login" f={f - b(HAND.end)} t={then} lang={lang} />}
    <div className="full shade" />{line(0, HAND.wrong, t.lines[0], true)}{line(HAND.wrong, HAND.instead, t.lines[1])}{line(HAND.instead, HAND.end, t.lines[2])}</>
}
