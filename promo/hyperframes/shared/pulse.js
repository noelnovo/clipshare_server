/* The clip on its way is a short light that runs along a thin line. Both tools use this file.
   p goes from 0 to 1; the values are for a path with pathLength 1. */
globalThis.pulse = (p) => {
  const e = p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p), length = 0.05 + 0.2 * Math.sin(p * Math.PI)
  const from = Math.max(0, e * 1.05 - length), to = Math.min(1, e * 1.05)
  return { dash: `0 ${from} ${Math.max(0, to - from)} 2`, light: Math.min(1, p * 8, (1 - p) * 8), line: Math.min(1, p * 5) }
}
