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
