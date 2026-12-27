import { Composition, registerRoot } from "remotion"
import { ORDER } from "./text"
import { CaseFilm, caseLength } from "./case"
import { FPS } from "./film"

const size = { width: 1080, height: 1920, fps: FPS }
registerRoot(() => <>{(["en", "es"] as const).flatMap((lang) =>
  ORDER.map((id) => <Composition key={id + lang} id={`${id}-${lang}`} component={CaseFilm} defaultProps={{ id, lang }} durationInFrames={caseLength(id)} {...size} />))}
  {ORDER.map((id) => <Composition key={id} id={`${id}-play-en`} component={CaseFilm} defaultProps={{ id, lang: "en" as const, play: true }} durationInFrames={caseLength(id)} {...size} />)}
  <Composition id="screenshot-clean-en" component={CaseFilm} defaultProps={{ id: "screenshot" as const, lang: "en" as const, clean: true }} durationInFrames={caseLength("screenshot")} {...size} /></>)
