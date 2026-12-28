import { Composition, registerRoot } from "remotion"
import { ORDER } from "./text"
import { CaseFilm, caseLength } from "./case"
import { AllFilm, allLength } from "./all"
import { FPS } from "./film"

const size = { width: 1080, height: 1920, fps: FPS }
registerRoot(() => <>{(["en", "es"] as const).flatMap((lang) =>
  ORDER.map((id) => <Composition key={id + lang} id={`${id}-${lang}`} component={CaseFilm} defaultProps={{ id, lang }} durationInFrames={caseLength(id)} {...size} />))}
  {ORDER.map((id) => <Composition key={id} id={`${id}-play-en`} component={CaseFilm} defaultProps={{ id, lang: "en" as const, play: true }} durationInFrames={caseLength(id)} {...size} />)}
  {ORDER.map((id) => <Composition key={id} id={`${id}-nomusic-en`} component={CaseFilm} defaultProps={{ id, lang: "en" as const, music: false }} durationInFrames={caseLength(id)} {...size} />)}
  <Composition id="all-en" component={AllFilm} defaultProps={{ music: true }} durationInFrames={allLength} {...size} />
  <Composition id="all-play-en" component={AllFilm} defaultProps={{ music: true, play: true }} durationInFrames={allLength} {...size} />
  <Composition id="all-nomusic-en" component={AllFilm} defaultProps={{ music: false }} durationInFrames={allLength} {...size} />
  <Composition id="screenshot-clean-en" component={CaseFilm} defaultProps={{ id: "screenshot" as const, lang: "en" as const, clean: true }} durationInFrames={caseLength("screenshot")} {...size} /></>)
