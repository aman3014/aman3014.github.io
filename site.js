// Resolve the palette in the head so page navigation paints in the chosen theme.
(() => {
  const system = matchMedia("(prefers-color-scheme: dark)");
  let preference = "system";
  let picker;
  const icons = {
    system:
      '<circle cx="12" cy="12" r="9"/><path fill="currentColor" d="M12 3a9 9 0 0 1 0 18Z"/>',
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
    if (picker) {
      const select = picker.querySelector("select");
      select.value = preference;
      picker.querySelector("span").textContent = select.selectedOptions[0].text;
      picker.querySelector("svg").innerHTML = icons[preference];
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
    picker = document.createElement("label");
    picker.className = "theme-picker";
    picker.title = "Colour theme";
    picker.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"></svg>
      <span aria-hidden="true"></span>
      <select aria-label="Colour theme">
        <option value="system">System</option>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>`;
    picker.querySelector("select").onchange = (event) => {
      preference = event.target.value;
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
