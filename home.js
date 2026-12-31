// Only start the timeout once the visitor opens the dialog.
function loadEmbed(frame) {
  const notice = document.createElement("p");
  notice.className = "embed-error";
  notice.textContent = frame.title + " didn’t load. Refresh to try again.";
  const timer = setTimeout(() => frame.after(notice), 12000);
  function cleanup() {
    clearTimeout(timer);
    notice.remove();
    frame.removeEventListener("load", cleanup);
  }
  frame.addEventListener("load", cleanup);
  frame.src = frame.dataset.src;
  return cleanup;
}

// A cross-origin iframe can fire load even when the player fails to start.
function loadTrack(frame) {
  const status = frame.parentElement.querySelector('[role="status"]');
  status.textContent = "Loading preview…";
  const timer = setTimeout(() => {
    status.textContent =
      "Preview unavailable. You can still listen on Spotify.";
  }, 12000);
  function ready(event) {
    if (
      event.origin !== "https://open.spotify.com" ||
      event.source !== frame.contentWindow ||
      event.data?.type !== "ready"
    )
      return;
    clearTimeout(timer);
    status.textContent = "";
    frame.hidden = false;
  }
  window.addEventListener("message", ready);
  frame.src = frame.dataset.src;
  return () => {
    window.removeEventListener("message", ready);
    clearTimeout(timer);
    frame.hidden = true;
    status.textContent = "";
  };
}

for (const trigger of document.querySelectorAll("[data-dialog]")) {
  const dialog = document.getElementById(trigger.dataset.dialog);
  const frame = dialog.querySelector("iframe");
  let cleanup;
  trigger.hidden = false;
  trigger.addEventListener("click", (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    dialog.showModal();
    dialog.scrollTop = 0;
    if (frame)
      cleanup =
        dialog.id === "track-preview" ? loadTrack(frame) : loadEmbed(frame);
  });
  // Unload the embed on close so playback stops.
  if (frame)
    dialog.addEventListener("close", () => {
      cleanup?.();
      frame.removeAttribute("src");
    });
}

new IntersectionObserver(([entry], observer) => {
  if (!entry.isIntersecting) return;
  entry.target.classList.add("seen");
  observer.disconnect();
}).observe(document.querySelector(".guides"));

const journey = document.querySelector("#journey");
function loadJourneyGlobe(retry = 0) {
  const specifier = "./globe.js?v=journey3" + (retry ? "&retry=" + retry : "");
  const timeout = new Promise((_, reject) =>
    setTimeout(() => reject(new Error("Journey globe timed out")), 15000),
  );
  Promise.race([import(specifier), timeout]).catch((error) => {
    // Surface it: the static map behind the canvas is a backdrop, not a
    // silent substitute for the interactive globe.
    console.error("Journey globe failed to load", error);
    journey.querySelector(".globe-error")?.remove();
    const notice = document.createElement("p");
    notice.className = "globe-error";
    notice.textContent = "Interactive globe couldn’t load. ";
    const button = document.createElement("button");
    button.textContent = "Retry";
    button.onclick = () => {
      notice.remove();
      loadJourneyGlobe(retry + 1);
    };
    notice.append(button);
    journey.append(notice);
  });
}
new IntersectionObserver(
  ([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    loadJourneyGlobe();
  },
  { rootMargin: "500px" },
).observe(journey);
