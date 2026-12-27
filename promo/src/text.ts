/* The words of the videos. */
import type { CaseId, Lang } from "../../site/assets/ui/scene"

type Text = { at: string; need: string; done: string }
export const CASES: Record<CaseId, Record<Lang, Text>> = {
  login: {
    en: { at: "The code is on your phone.", need: "The login is on your laptop.", done: "Signed in." },
    es: { at: "El código está en tu móvil.", need: "El login, en tu portátil.", done: "Ya estás dentro." },
  },
  command: {
    en: { at: "The fix is on your phone.", need: "The error is on your laptop.", done: "It runs." },
    es: { at: "La solución está en tu móvil.", need: "El error, en tu portátil.", done: "Ya arranca." },
  },
  screenshot: {
    en: { at: "The graph is on your laptop.", need: "The team is on your phone.", done: "They see it too." },
    es: { at: "La gráfica está en tu portátil.", need: "El equipo, en tu móvil.", done: "Ya la ven todos." },
  },
}
export const ORDER = Object.keys(CASES) as CaseId[]
