export const TEXT = {
  en: {
    hook: ["Still texting", "yourself links?"], me: "Me", mine: "My phone", theirs: "Ana's phone",
    msgs: ["Dinner at 21:00, Carrer de Sants 48", "wifi: guest-floor2", "that link from before"],
    copy: "Copy on this,", paste: "paste on that", clip: "Dinner at 21:00, Carrer de Sants 48", key: "Copy", empty: "Nothing yet.",
    images: ["Photos", "work too"], phones: ["Phone", "to phone"], router: ["No router?", "They connect directly"], pair: ["Scan once", "and it's encrypted"],
    scan: "Scan the code", locked: "Encrypted", open: "Not paired",
    end: ["Free for Windows,", "Linux and Android"],
  },
  es: {
    hook: ["¿Aún te envías", "enlaces por chat?"], me: "Yo", mine: "Mi móvil", theirs: "Móvil de Ana",
    msgs: ["Cena a las 21:00, Carrer de Sants 48", "wifi: invitados-p2", "el enlace de antes"],
    copy: "Copia aquí,", paste: "pega allí", clip: "Cena a las 21:00, Carrer de Sants 48", key: "Copiar", empty: "Nothing yet.",
    images: ["También", "con fotos"], phones: ["De móvil", "a móvil"], router: ["¿Sin router?", "Se conectan directos"], pair: ["Escanea una vez", "y va cifrado"],
    scan: "Escanea el código", locked: "Cifrado", open: "Sin emparejar",
    end: ["Gratis para Windows,", "Linux y Android"],
  },
}
export type Text = (typeof TEXT)["en"]
