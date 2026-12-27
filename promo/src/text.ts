/* The use cases and their texts. The home page reads them from the same file. */
import list from "../../site/data/cases.json"
import type { CaseId, Lang } from "../../site/assets/ui/scene"

type Text = { name: string; way: string; at: string; need: string; done: string }
export const ORDER = list.map((c) => c.id as CaseId)
export const CASES = Object.fromEntries(list.map((c) => [c.id, c])) as unknown as Record<CaseId, Record<Lang, Text>>
