import { countries } from "./atlas-data.js";
const $ = (selector) => document.querySelector(selector);
const frames = [
  ["NO", "aurora", "Northern lights, Norway", "March 2025"],
  ["PT", "lisbon", "Above the rooftops of Lisbon", "December 2022"],
  ["IT", "amalfi", "Amalfi Coast", "August 2024"],
  ["EG", "eg", "Pyramids of Giza", "December 2025"],
  ["GB", "london", "Tower of London", "March 2025"],
  ["US", "zion", "Zion Canyon, Utah", "September 2025"],
  ["US", "hawaii", "Oʻahu, Hawaii", "July 2023"],
  ["CH", "ch", "Lake Lucerne region", "August 2025"],
  ["LI", "li", "Cycling in Liechtenstein", "August 2025"],
].map(([code, id, caption, date]) => ({
  code,
  id,
  caption,
  date,
  src: "atlas/" + id + ".webp",
}));
const sorted = [...countries].sort((a, b) => a.name.localeCompare(b.name));
const regions = {
  hawaii: { lat: 21.5, lng: -158 },
  zion: { lat: 37.3, lng: -113 },
  ch: { lat: 47, lng: 8.4 },
};
let globe, active, region;
const buttons = new Map();
const strip = $("#strip");
const modal = $("dialog");
$("#count").textContent =
  countries.length +
  " countries visited · " +
  countries.filter((c) => c.lived).length +
  " lived in";
function openPhoto(frame) {
  modal.querySelector("img").src = frame.src;
  modal.querySelector("img").alt = frame.caption;
  modal.querySelector("p").textContent = frame.caption + " · " + frame.date;
  modal.showModal();
}
modal.onclick = () => modal.close();
function show(code, frame = frames.find((f) => f.code === code)) {
  const country = sorted.find((c) => c.code === code);
  if (!country) return;
  active = country;
  const { name, lived, places } = country;
  const story = $("#story");
  story.innerHTML = `<small>${
    lived ? "Lived in" : "Visited"
  } &nbsp; / &nbsp; ${code}</small><h2>${name}</h2>`;
  if (frame) {
    const cover = document.createElement("button");
    cover.className = "cover";
    cover.setAttribute("aria-label", "Enlarge " + frame.caption);
    cover.innerHTML = `<img src="${frame.src}" alt="${frame.caption}"><span>${frame.caption}<br><small>${frame.date}</small></span>`;
    cover.onclick = () => openPhoto(frame);
    story.append(cover);
  }
  for (const place of places) {
    const block = document.createElement("div");
    block.innerHTML = `<h3><a href="${place.href}">${place.name} ↗</a></h3><p>${place.description}</p>`;
    story.append(block);
  }
  for (const [id, b] of buttons) b.setAttribute("aria-pressed", id === code);
  for (const b of strip.children)
    b.setAttribute("aria-pressed", b.dataset.id === frame?.id);
  $("#position").textContent =
    String(sorted.indexOf(country) + 1).padStart(2, "0") +
    " / " +
    sorted.length;
  history.replaceState(null, "", "#" + (frame?.id ?? code));
  region = regions[frame?.id];
  globe?.focus(code, region);
}
for (const frame of frames) {
  const btn = document.createElement("button");
  btn.dataset.id = frame.id;
  btn.innerHTML = `<img alt="${frame.caption}" src="${frame.src}">`;
  btn.title = frame.caption;
  btn.onclick = () => show(frame.code, frame);
  strip.append(btn);
}
for (const country of sorted) {
  const button = document.createElement("button");
  button.textContent = country.name;
  button.onclick = () => {
    show(country.code);
    $(".stage").scrollIntoView({ block: "start" });
  };
  buttons.set(country.code, button);
  $("#countries").append(button);
}
$("input").oninput = (e) => {
  for (const button of buttons.values())
    button.hidden = !button.textContent
      .toLowerCase()
      .includes(e.target.value.trim().toLowerCase());
};
function move(delta) {
  show(
    sorted[(sorted.indexOf(active) + delta + sorted.length) % sorted.length]
      .code,
  );
}
$("#prev").onclick = () => move(-1);
$("#next").onclick = () => move(1);
$("#reset").onclick = () => globe?.reset();
const hash = location.hash.slice(1);
const initial = frames.find((f) => f.id === hash);
show(initial?.code ?? (buttons.has(hash) ? hash : "NO"), initial);
try {
  const { createGlobe } = await import("./atlas-globe.js");
  globe = await createGlobe($("canvas"), countries, (code) => show(code));
  globe.focus(active.code, region);
} catch (error) {
  console.error(error);
  $(".planet").textContent = "Explore destinations using the country list.";
  $("#reset").hidden = true;
}
