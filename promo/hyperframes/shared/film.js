/* Small helpers that both reels share. Times are in beats of the music. */
const PLUS = '<svg class="logo" viewBox="3 3 18 18"><path fill="currentColor" d="M19 3H5C3.9 3 3 3.9 3 5v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-2 10h-4v4h-2v-4H7v-2h4V7h2v4h4v2z"/></svg>'
const CHART = '<svg class="chart" viewBox="0 0 120 76"><rect width="120" height="76" fill="#fff1ea"/><path d="M8 8h34v5H8zM8 17h20v3H8z" fill="#14213d"/><path d="M12 52h12v14H12zM32 44h12v22H32zM52 48h12v18H52zM72 34h12v32H72z" fill="#2e5eaa"/><path d="M92 20h16v46H92z" fill="#ff7d55"/><path d="M8 67h104v2H8z" fill="#14213d"/></svg>'
const pc = (name, inside) => `<div class="pc"><div class="screen"><div class="bar">${name}</div>${inside}</div><div class="deck"></div></div>`
const keys = (...names) => `<div class="keys">${names.map((k) => `<b>${k}</b>`).join("")}</div>`
const cap = (...lines) => `<div class="cap" style="font-size:${Math.min(116, 1480 / Math.max(...lines.map((l) => l.length)))}px">${lines.map((l) => `<span>${l}</span>`).join("")}</div>`

/* The same markup as Selected, Copied and Keyboard in site/assets/ui/devices.tsx. android.css draws it. */
const selected = (text, copy, share) => `<span class="sel">${text}<i></i><i></i><span class="menu"><span class="copy">${copy}</span><span>${share}</span><span>⋮</span></span></span>`
const copiedCard = (text) => `<div class="copied"><div><span>${text}</span></div><svg viewBox="0 0 24 24"><path fill="currentColor" d="M3 17.2V21h3.8L17.8 9.9l-3.7-3.7zM20.7 7a1 1 0 0 0 0-1.4l-2.3-2.3a1 1 0 0 0-1.4 0l-1.8 1.8 3.7 3.7z"/></svg></div><i class="gesture"></i>`
const row = (keys, before = "", after = "") => `<div class="keysrow">${before}${[...keys].map((k) => `<i>${k}</i>`).join("")}${after}</div>`
const far = (k) => `<i class="far">${k}</i>`
const keyboard = (offer) => `<div class="kb"><div class="strip"><div class="offer"><svg viewBox="0 0 24 24"><path fill="currentColor" d="M19 3h-4.2a3 3 0 0 0-5.6 0H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zm-7 0a1 1 0 1 1 0 2 1 1 0 0 1 0-2zm7 16H5V5h2v3h10V5h2z"/></svg>${offer}</div></div>${row("qwertyuiop")}${row("asdfghjkl")}${row("zxcvbnm", far("⇧"), far("⌫"))}<div class="keysrow">${far("?123")}<i>,</i><i class="space"></i><i>.</i>${far("↵")}</div></div><i class="gesture"></i>`
const tag = (name, now) => `<div class="tag"><span class="t0">${name}</span><span class="t1">${now}</span></div>`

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
    /* Select, tap Copy in the Android menu, and see the preview in the corner. */
    copy(id, n) {
      this.tap(`#${id} .finger`, n)
      gsap.set(`#${id} .sel`, { backgroundColor: "#b5cdf800", color: "#ffd3c4" }); gsap.set(`#${id} .sel > i, #${id} .menu`, { opacity: 0 })
      tl.set(`#${id} .sel`, { backgroundColor: "#b5cdf8", color: "#14213d" }, at(n - 0.9)).set(`#${id} .sel > i`, { opacity: 1 }, at(n - 0.9)).set(`#${id} .menu`, { opacity: 1 }, at(n - 0.65))
        .set(`#${id} .menu .copy`, { backgroundColor: "#cfdcf5" }, at(n)).set(`#${id} .menu`, { opacity: 0 }, at(n + 0.6))
        .to(`#${id} .phone`, { scale: 0.56, duration: 0.3, ease: "power2.inOut" }, at(n) + 0.1)
      this.pop(`#${id} .copied`, n + 0.45)
    },
    /* Both devices in one picture. The clip goes from one to the other in small tiles (see stream.js). */
    send(id, from, to, go, land, look, html, text, [a, bend, b]) {
      const way = `M${a} Q${bend} ${b}`, o = { p: 0 }, parts = stream.parts(text, text && text.length > 16 ? 540 : 400)
      this.shot(id, from, to, look, `<svg class="route" viewBox="0 0 1080 1920"><path class="pipe" d="${way}"/><path d="${way}"/></svg>${html}<div class="tiles">${parts.map((q) => `<i class="${q.ch ? "" : "bit"}" style="width:${q.w}px;height:${q.h}px;font-size:${(q.f ?? q.w) * 0.86}px">${q.ch ? q.ch : `<span style="width:${q.w * 6}px;left:${-q.col * q.w}px;top:${-q.row * q.h}px">${CHART}</span>`}</i>`).join("")}</div>`, 1.04)
      const tiles = [...document.querySelectorAll(`#${id} .tiles > i`)]
      const put = () => tiles.forEach((el, i) => {
        const q = stream.at(parts[i], i, parts.length, o.p, [a, bend, b])
        el.style.transform = `translate(${q.x}px, ${q.y}px) translate(-50%, -50%) rotate(${q.turn}deg) scale(${q.scale})`
      })
      put()
      gsap.set(`#${id} .t1, #${id} .tiles`, { opacity: 0 })
      tl.to(`#${id} .tiles`, { opacity: 1, duration: 0.12 }, at(go) - 0.12).to(o, { p: 1, duration: at(land - go), ease: "none", onUpdate: put }, at(go))
      const [first, last] = [".from", ".to"].map((c) => `#${id} ${c} .tag`)
      for (const [q, n] of [[first, go], [last, land]]) tl.set(`${q} .t0`, { opacity: 0 }, at(n)).set(`${q} .t1`, { opacity: 1 }, at(n)).set(q, { backgroundColor: "#ff9b7a", color: "#14213d" }, at(n))
    },
    /* The last shot: the address is typed and the real page opens. */
    site(from) {
      const url = "plusboard.noelnovo.dev", o = { n: 0 }
      this.shot("site", from, 99, "", `<div class="address"></div><div class="page"><img src="assets/site.jpg" alt=""></div>`, 1)
      const box = document.querySelector("#site .address")
      tl.to(o, { n: url.length, duration: at(1.8), ease: "none", onUpdate: () => { box.textContent = url.slice(0, Math.round(o.n)) } }, at(from) + 0.1)
      tl.fromTo("#site .page", { y: 1500 }, { y: 0, duration: 0.4, ease: "power3.out" }, at(from + 2.4)).to("#site .page img", { y: -900, duration: at(2.5), ease: "power2.inOut" }, at(from + 4.5))
    },
  }
}
