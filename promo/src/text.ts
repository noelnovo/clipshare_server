export const TEXT = {
  en: {
    pc: ["Logging in", "on your PC?"], phone: ["The code is on", "your phone. Again."], back: ["Look. Type.", "Look again."], wrong: ["And it's", "wrong."],
    answer: ["There's a Ctrl+V", "for that"], copy: ["Copy it", "on your phone"], paste: ["Paste it", "on your PC"],
    from: "Shop login", sms: "Your code is", menu: ["Copy", "Share"], send: ["Plusboard sends it", "to your PC"], yourPhone: "Your phone", yourPc: "Your PC", sent: "Sent to your PC", ready: "Ready to paste", title: "Enter your code", bad: "Wrong code", done: "Signed in", expires: "Code expires in",
    setting: "Background capture is on", messages: "Messages",
  },
  es: {
    pc: ["¿Inicias sesión", "en el PC?"], phone: ["El código está en", "el móvil. Otra vez."], back: ["Miras. Tecleas.", "Vuelves a mirar."], wrong: ["Y encima", "está mal."],
    answer: ["Para eso existe", "Ctrl+V"], copy: ["Cópialo", "en el móvil"], paste: ["Pégalo", "en el PC"],
    from: "Tienda", sms: "Tu código es", menu: ["Copiar", "Compartir"], send: ["Plusboard lo envía", "a tu PC"], yourPhone: "Tu móvil", yourPc: "Tu PC", sent: "Enviado a tu PC", ready: "Listo para pegar", title: "Escribe tu código", bad: "Código incorrecto", done: "Sesión iniciada", expires: "El código caduca en",
    setting: "Captura en segundo plano activada", messages: "Mensajes",
  },
}
export type Text = (typeof TEXT)["en"]
