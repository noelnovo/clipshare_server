/* The clip that follows the visitor through the page. */
import { useSyncExternalStore } from "react"

let text = "git reset --soft HEAD~1"
const listeners = new Set<() => void>()
export const setClip = (t: string) => { text = t; listeners.forEach((f) => f()) }
export const useClip = () => useSyncExternalStore((f) => { listeners.add(f); return () => { listeners.delete(f) } }, () => text)
