// Landing page demo: shows the copied text on the phone. Nothing is sent anywhere.
const clip = document.getElementById("clip");
const paste = document.getElementById("paste");
const send = () => {
  paste.textContent = clip.value.trim() || "Type something to copy";
  paste.classList.remove("arrive");
  void paste.offsetWidth; // restart the animation
  paste.classList.add("arrive");
};
document.getElementById("copy").addEventListener("click", () => {
  navigator.clipboard?.writeText(clip.value).catch(() => {});
  send();
});
clip.addEventListener("copy", send);
