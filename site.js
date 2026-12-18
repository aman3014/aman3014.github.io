// Keep the page links and current-page state in one place across the static site.
const pages = [
  ["/#work", "Work"],
  ["/rl.html", "RL lab"],
  ["/#journey", "About"],
  ["/atlas.html", "Atlas"],
  ["/hobbies.html", "Cycling"],
  ["/national-parks.html", "National parks"],
  ["/cv.html", "CV"],
];

const header = document.querySelector(".site-header");
header.insertAdjacentHTML(
  "beforebegin",
  '<a class="skip" href="#main">Skip to content</a>',
);
header.insertAdjacentHTML(
  "beforeend",
  `
  <button class="menu" aria-controls="site-nav" aria-expanded="false">Menu</button>
  <nav class="site-nav" id="site-nav" aria-label="Main">
    ${pages.map(([url, label]) => `<a href="${url}">${label}</a>`).join("")}
  </nav>`,
);
const menu = header.querySelector(".menu");
const nav = header.querySelector("nav");
function closeMenu() {
  menu.setAttribute("aria-expanded", "false");
}
menu.onclick = () =>
  menu.setAttribute(
    "aria-expanded",
    menu.getAttribute("aria-expanded") !== "true",
  );
header.addEventListener("click", (e) => {
  if (e.target.closest("a")) closeMenu();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    closeMenu();
    menu.focus();
  }
});
function markCurrent() {
  const path = location.pathname.replace(/index\.html$/, "");
  for (const link of nav.querySelectorAll("a")) {
    if (link.pathname === path && (!link.hash || link.hash === location.hash))
      link.setAttribute("aria-current", link.hash ? "location" : "page");
    else link.removeAttribute("aria-current");
  }
}
markCurrent();
window.addEventListener("hashchange", markCurrent);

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
for (const [link, target] of [
  [document.querySelector(".skip"), document.querySelector("main")],
  [footer.querySelector('[href="#top"]'), header.querySelector(".mark")],
]) {
  link.onclick = (event) => {
    event.preventDefault();
    target.focus({ preventScroll: true });
    (target.closest("header") ?? target).scrollIntoView({ block: "start" });
  };
}
