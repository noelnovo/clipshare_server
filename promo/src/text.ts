/* The words of the videos. */
import type { CaseId, Lang } from "../../site/assets/ui/scene"

type Text = { name: string; way: string; at: string; need: string; done: string }
export const CASES: Record<CaseId, Record<Lang, Text>> = {
  login: {
    en: { name: "Login codes", way: "Phone to laptop", at: "The code is on your phone.", need: "The login is on your laptop.", done: "Signed in." },
    es: { name: "Códigos de acceso", way: "Del móvil al portátil", at: "El código está en tu móvil.", need: "El login, en tu portátil.", done: "Ya estás dentro." },
  },
  command: {
    en: { name: "Commands", way: "Phone to terminal", at: "The fix is on your phone.", need: "The error is on your laptop.", done: "It runs." },
    es: { name: "Comandos", way: "Del móvil al terminal", at: "La solución está en tu móvil.", need: "El error, en tu portátil.", done: "Ya arranca." },
  },
  screenshot: {
    en: { name: "Screenshots", way: "Laptop to phone", at: "The graph is on your laptop.", need: "The team is on your phone.", done: "They see it too." },
    es: { name: "Capturas", way: "Del portátil al móvil", at: "La gráfica está en tu portátil.", need: "El equipo, en tu móvil.", done: "Ya la ven todos." },
  },
}
export const ORDER = Object.keys(CASES) as CaseId[]
