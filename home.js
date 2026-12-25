for (const trigger of document.querySelectorAll("[data-dialog]")) {
  const dialog = document.getElementById(trigger.dataset.dialog);
  const frame = dialog.querySelector("iframe");
  trigger.addEventListener("click", (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    dialog.showModal();
    dialog.scrollTop = 0;
    if (frame) frame.src = frame.dataset.src;
  });
  // Unload the embed on close so playback stops.
  if (frame)
    dialog.addEventListener("close", () => frame.removeAttribute("src"));
}

new IntersectionObserver(([entry], observer) => {
  if (!entry.isIntersecting) return;
  entry.target.classList.add("seen");
  observer.disconnect();
}).observe(document.querySelector(".guides"));

const journey = document.querySelector("#journey");
new IntersectionObserver(
  ([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    import("./globe.js?v=journey2").catch((error) => {
      console.warn("Using the static journey map", error);
    });
  },
  { rootMargin: "500px" },
).observe(journey);
