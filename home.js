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
function loadJourneyGlobe(retry = 0) {
  const specifier =
    "./globe.js?v=journey3" + (retry ? "&retry=" + retry : "");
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

// Cross-origin embeds give no reliable error event. If load never fires
// after the src is set, replace the blank box with a labelled notice.
for (const frame of document.querySelectorAll("iframe")) {
  let timer;
  const arm = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (frame.dataset.embedError) return;
      frame.dataset.embedError = "1";
      const notice = document.createElement("p");
      notice.className = "embed-error";
      notice.textContent =
        (frame.title || "Embed") + " didn’t load. Refresh to try again.";
      frame.after(notice);
    }, 12000);
  };
  frame.addEventListener("load", () => {
    clearTimeout(timer);
    delete frame.dataset.embedError;
    frame.parentElement?.querySelector(".embed-error")?.remove();
  });
  new MutationObserver(arm).observe(frame, {
    attributes: true,
    attributeFilter: ["src"],
  });
  if (frame.src) arm();
}
