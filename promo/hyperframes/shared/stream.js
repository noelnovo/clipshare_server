/* How a clip travels: it breaks into small tiles, they follow a curve one after another,
   and they line up again at the other end. Remotion and HyperFrames both use this file. */
globalThis.stream = {
  /* The tiles of a text (one for each letter, or for three letters when it is long) or of an image (a grid). */
  parts(text, width = 600) {
    if (text === null) {
      const w = width / 6, h = (w * 6 * 76) / 120 / 4
      return Array.from({ length: 24 }, (_, i) => ({ w, h, col: i % 6, row: Math.floor(i / 6), x: ((i % 6) - 2.5) * w, y: (Math.floor(i / 6) - 1.5) * h }))
    }
    const lines = text.split("\n"), w = Math.min(84, width / Math.max(...lines.map((l) => l.length))), h = w * 1.28, all = []
    const from = Math.min(...lines.map((l) => l.search(/\S/))), wide = Math.max(...lines.map((l) => l.length)) - from
    const c = wide > 16 ? 3 : 1
    lines.forEach((l, row) => { for (let i = from; i < l.length; i += c) { const ch = l.slice(i, i + c); if (ch.trim()) all.push({ w: w * c, h, f: w, ch, x: (i - from - (wide - c) / 2) * w, y: (row - (lines.length - 1) / 2) * h }) } })
    return all
  },
  /* Where tile i of n is when the whole trip is at p (0 to 1). In the middle of a secure trip it cannot be read. */
  at(part, i, n, p, [a, bend, b], secure) {
    // The letter in front depends on the direction, so the text can be read on the way.
    const late = 0.6, turn = b[0] > a[0] ? n - 1 - i : i, t = Math.max(0, Math.min(1, p * (1 + late) - (late * turn) / Math.max(1, n - 1)))
    const e = t * t * (3 - 2 * t), q = 1 - e, on = (k) => q * q * a[k] + 2 * q * e * bend[k] + e * e * b[k]
    const line = Math.max(0, 1 - Math.min(t, 1 - t) / 0.18), hidden = !!secure && e > 0.16 && e < 0.8
    const small = part.ch ? Math.max(1, Math.min(2, 58 / part.f)) : 0.66
    return { x: on(0) + part.x * line, y: on(1) + part.y * line, scale: 1 + (small - 1) * (1 - line), turn: (1 - line) * Math.sin(i * 2.4 + e * 6) * 9, hidden, ch: hidden && part.f === part.w ? "#%&@$*?+="[(i * 7 + Math.floor(p * 45)) % 9] : part.ch }
  },
}
