import { Composition, registerRoot } from "remotion"
import { Reel, LENGTH } from "./reel"
import { TEXT } from "./text"

registerRoot(() => <>
  {(["en", "es"] as const).map((l) => <Composition key={l} id={`reel-${l}`} component={Reel} defaultProps={{ t: TEXT[l] }} width={1080} height={1920} fps={30} durationInFrames={LENGTH} />)}
</>)
