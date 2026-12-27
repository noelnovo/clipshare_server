import { Composition, registerRoot } from "remotion"
import { All, ALL } from "./all"
import { Laptops, LAPTOPS } from "./laptops"
import { Phones, PHONES } from "./phones"
import { Reel, LENGTH } from "./reel"
import { TEXT } from "./text"

const size = { width: 1080, height: 1920, fps: 30 }
registerRoot(() => <>{(["en", "es"] as const).map((l) => [
  <Composition key={l} id={`login-code-${l}`} component={Reel} defaultProps={{ t: TEXT[l] }} durationInFrames={LENGTH} {...size} />,
  <Composition key={`p${l}`} id={`phones-${l}`} component={Phones} defaultProps={{ lang: l }} durationInFrames={PHONES} {...size} />,
  <Composition key={`l${l}`} id={`laptops-${l}`} component={Laptops} defaultProps={{ lang: l }} durationInFrames={LAPTOPS} {...size} fps={60} />,
  <Composition key={`a${l}`} id={`everything-${l}`} component={All} defaultProps={{ lang: l }} durationInFrames={ALL} {...size} />,
])}</>)
