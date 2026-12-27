import { Composition, registerRoot } from "remotion"
import { ORDER } from "./text"
import { CaseFilm, caseLength } from "./case"
import { EVERYTHING, Everything } from "./everything"
import { FPS } from "./film"

const size = { width: 1080, height: 1920, fps: FPS }
registerRoot(() => <>{(["en", "es"] as const).flatMap((lang) => [
  <Composition key={lang} id={`everything-${lang}`} component={Everything} defaultProps={{ lang }} durationInFrames={EVERYTHING} {...size} />,
  ...ORDER.map((id) => <Composition key={id + lang} id={`${id}-${lang}`} component={CaseFilm} defaultProps={{ id, lang }} durationInFrames={caseLength(id)} {...size} />),
])}
  <Composition id="screenshot-clean-en" component={CaseFilm} defaultProps={{ id: "screenshot" as const, lang: "en" as const, clean: true }} durationInFrames={caseLength("screenshot")} {...size} /></>)
