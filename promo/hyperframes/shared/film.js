/* Small helpers that both reels share. Times are in beats of the music. */
const PLUS = '<svg class="logo" viewBox="3 3 18 18"><path fill="currentColor" d="M19 3H5C3.9 3 3 3.9 3 5v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-2 10h-4v4h-2v-4H7v-2h4V7h2v4h4v2z"/></svg>'
const CHART = '<svg class="chart" viewBox="0 0 120 76"><rect width="120" height="76" fill="#fff1ea"/><path d="M8 8h34v5H8zM8 17h20v3H8z" fill="#14213d"/><path d="M12 52h12v14H12zM32 44h12v22H32zM52 48h12v18H52zM72 34h12v32H72z" fill="#2e5eaa"/><path d="M92 20h16v46H92z" fill="#ff7d55"/><path d="M8 67h104v2H8z" fill="#14213d"/></svg>'
const pc = (name, inside) => `<div class="pc"><div class="screen"><div class="bar">${name}</div>${inside}</div><div class="deck"></div></div>`
const keys = (...names) => `<div class="keys">${names.map((k) => `<b>${k}</b>`).join("")}</div>`
const cap = (...lines) => `<div class="cap" style="font-size:${Math.min(116, 1480 / Math.max(...lines.map((l) => l.length)))}px">${lines.map((l) => `<span>${l}</span>`).join("")}</div>`

function film(beat, tl) {
  const root = document.getElementById("root"), at = (n) => n * beat
  return {
    at,
    /* A shot is visible from one beat to another and moves slowly closer. */
    shot(id, from, to, look, html, zoom = 1.05) {
      root.insertAdjacentHTML("beforeend", `<div class="shot ${look}" id="${id}" style="visibility:hidden"><div class="cam">${html}</div></div>`)
      tl.set(`#${id}`, { visibility: "visible" }, at(from))
      if (to < 99) tl.set(`#${id}`, { visibility: "hidden" }, at(to))
      tl.fromTo(`#${id} > .cam`, { scale: 1 }, { scale: zoom, duration: at(Math.min(to, from + 12) - from), ease: "none" }, at(from))
      if (from > 0 && html.includes('class="cap"')) tl.fromTo(`#${id} .cap span`, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, stagger: 0.12, ease: "back.out(1.8)" }, at(from))
    },
    pop: (q, n, from = {}) => tl.fromTo(q, { scale: 0.6, opacity: 0, ...from }, { scale: 1, opacity: 1, x: 0, y: 0, rotation: 0, duration: 0.32, ease: "back.out(1.9)" }, at(n)),
    press: (q, n) => tl.to(q, { y: 18, boxShadow: "0 8px 0 #c9593a", duration: 0.08, stagger: 0.09 }, at(n) - 0.17).to(q, { y: 0, boxShadow: "0 26px 0 #c9593a", duration: 0.2 }, at(n) + 0.1),
    tap: (q, n) => tl.fromTo(q, { x: 260, y: 420, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 0.45, ease: "power3.out" }, at(n) - 0.55).to(q, { scale: 0.75, duration: 0.08 }, at(n) - 0.08).to(q, { scale: 1, opacity: 0, duration: 0.25 }, at(n) + 0.08),
    end(from, t) {
      this.shot("end", from, 99, "end", `${PLUS}<div class="name">Plusboard</div><div class="sub">${t.end.join("<br>")}</div><div class="url"><small>${t.get}</small>plusboard.noelnovo.dev</div>`, 1)
      this.pop("#end .logo", from); this.pop("#end .name", from + 0.4, { y: 40 }); this.pop("#end .sub", from + 1, { y: 40 }); this.pop("#end .url", from + 2)
      for (let n = from + 4; n < from + 9; n += 2) tl.to("#end .url", { scale: 1.03, duration: 0.1, yoyo: true, repeat: 1 }, at(n))
    },
  }
}
