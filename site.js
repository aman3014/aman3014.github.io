// Resolve the palette in the head so page navigation paints in the chosen theme.
(() => {
  const system = matchMedia("(prefers-color-scheme: dark)");
  let preference = "system";
  let slider;
  const modes = ["light", "system", "dark"];
  const icons = {
    system:
      '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 17v3m-4 0h8"/>',
    light:
      '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19"/>',
    dark: '<path d="M20.7 14A9 9 0 0 1 10 3.3 9 9 0 1 0 20.7 14Z"/>',
  };
  function applyTheme() {
    const root = document.documentElement;
    const theme =
      preference === "system"
        ? system.matches
          ? "dark"
          : "light"
        : preference;
    if (root.dataset.theme !== theme) {
      root.dataset.theme = theme;
      window.dispatchEvent(new Event("themechange"));
    }
    if (slider) {
      const position = modes.indexOf(preference);
      slider.value = position;
      slider.setAttribute(
        "aria-valuetext",
        preference === "system" ? "System (" + theme + ")" : preference,
      );
      slider.parentElement.style.setProperty("--position", position);
      slider.parentElement.dataset.mode = preference;
    }
  }
  function readTheme() {
    try {
      const stored = localStorage.getItem("theme");
      preference = ["light", "dark"].includes(stored) ? stored : "system";
    } catch {
      /* Storage is optional. */
    }
    applyTheme();
  }
  readTheme();
  system.addEventListener("change", applyTheme);
  window.addEventListener("storage", (e) => {
    if (e.key === "theme" || e.key === null) readTheme();
  });
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) readTheme();
  });
  document.addEventListener("DOMContentLoaded", () => {
    const picker = document.createElement("div");
    picker.className = "theme-picker";
    picker.innerHTML =
      modes
        .map(
          (mode) =>
            `<svg class="${mode}" viewBox="0 0 24 24" aria-hidden="true">${icons[mode]}</svg>`,
        )
        .join("") +
      `<input type="range" min="0" max="2" step="1" aria-label="Colour theme" title="Light · System · Dark">`;
    slider = picker.querySelector("input");
    slider.oninput = () => {
      preference = modes[slider.valueAsNumber];
      try {
        if (preference === "system") localStorage.removeItem("theme");
        else localStorage.setItem("theme", preference);
      } catch {
        /* Still apply this choice for the current page. */
      }
      applyTheme();
    };
    const header = document.querySelector(".atlas-header");
    if (header) header.append(picker);
    else document.querySelector("main").before(picker);
    applyTheme();
    const main = document.querySelector("main");
    const homeLink = document.querySelector(".mark");
    if (homeLink) {
      homeLink.insertAdjacentHTML(
        "beforebegin",
        '<a class="skip" href="#main">Skip to content</a>',
      );
    }

    const footer = document.querySelector(".site-footer");
    footer.insertAdjacentHTML(
      "afterbegin",
      `
  <span>© ${new Date().getFullYear()} Aman Bansal</span>
  <div class="site-social">
    <a href="https://linkedin.com/in/aman3014">LinkedIn ↗</a>
    <a href="https://github.com/aman3014">GitHub ↗</a>
    <a href="https://x.com/amanbansll">X ↗</a>
  </div>`,
    );

    // Preserve the selected route or atlas photo in the URL when moving around a page.
    function scrollToContent(link, target) {
      link.onclick = (event) => {
        event.preventDefault();
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: "start" });
      };
    }
    if (homeLink) scrollToContent(document.querySelector(".skip"), main);
    scrollToContent(footer.querySelector('[href="#top"]'), homeLink ?? main);
  });
})();
