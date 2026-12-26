import { createRoot } from "react-dom/client"
import { MotionConfig } from "motion/react"
import { Board } from "./board"
import { Secret } from "./secret"
import { Setup } from "./setup"

const data = JSON.parse(document.getElementById("site-data")!.textContent!)
const mount = (id: string, node: React.ReactNode) => createRoot(document.getElementById(id)!).render(<MotionConfig reducedMotion="user">{node}</MotionConfig>)
document.documentElement.classList.add("js")
mount("board", <Board rooms={data.rooms} hero={document.getElementById("top")!} />)
mount("setup", <Setup files={data.files} guides={data.guides} />)
mount("secret", <Secret />)
