import { countries } from "./atlas-data.js?v=33cfc6a";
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
  ["AT", "ride2", "Crossing into Vorarlberg", "Austria"],
  ["GB", "ride1", "Group ride near London", "United Kingdom"],
  ["US", "half-dome", "Half Dome", "Yosemite National Park"],
  ["GB", "gb", "St Paul’s at night", "London"],
  ["NO", "no", "Aurora through the trees", "Norway"],
].map(([code, id, caption, date]) => ({
  code,
  id,
  caption,
  date,
  src: id.startsWith("ride") ? id + ".jpg" : "atlas/" + id + ".webp",
}));
const sorted = [...countries].sort((a, b) => a.name.localeCompare(b.name));
const pins = countries.flatMap(({ code, places }) =>
  places.filter((p) => p.kind).map((p) => ({ ...p, code })),
);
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
let currentPhoto;
function openPhoto(frame) {
  currentPhoto = frames.indexOf(frame);
  modal.querySelector("small").textContent =
    currentPhoto + 1 + " / " + frames.length;
  modal.querySelector("img").src = frame.src;
  modal.querySelector("img").alt = frame.caption;
  modal.querySelector("p").textContent = frame.caption + " · " + frame.date;
  if (!modal.open) modal.showModal();
}
modal.onclick = (e) => {
  if (e.target === modal || e.target.closest("[aria-label='Close photo']"))
    modal.close();
};
function stepPhoto(delta) {
  const frame = frames[(currentPhoto + delta + frames.length) % frames.length];
  show(frame.code, frame);
  openPhoto(frame);
}
modal.querySelector(".paging button:first-child").onclick = () => stepPhoto(-1);
modal.querySelector(".paging button:last-child").onclick = () => stepPhoto(1);
modal.onkeydown = (e) => {
  if (e.key === "ArrowRight") stepPhoto(1);
  if (e.key === "ArrowLeft") stepPhoto(-1);
};
const modes = [...document.querySelectorAll("#modes button")];
const activities = $("#activities");
function setMode(kind) {
  globe?.setMode(kind === "More" ? "" : kind);
  for (const b of modes)
    b.setAttribute("aria-pressed", b.dataset.kind === kind);
  activities.replaceChildren();
  if (!kind) return;
  for (const country of sorted) {
    const stops = country.places.filter((p) =>
      kind === "More"
        ? p.kind && !["Ride", "Hike"].includes(p.kind)
        : p.kind === kind,
    );
    if (!stops.length) continue;
    const group = document.createElement("section");
    const title = document.createElement("button");
    title.textContent = country.name + "  ·  " + stops.length + " →";
    title.onclick = () => buttons.get(country.code).click();
    group.append(title);
    for (const stop of stops) group.append(placeCard(stop, true));
    activities.append(group);
  }
}
for (const b of modes) b.onclick = () => setMode(b.dataset.kind);
function placeCard(place, locate = false) {
  const block = document.createElement("div");
  const heading = place.href
    ? `<a href="${place.href}">${place.name} ↗</a>`
    : place.name;
  block.innerHTML = `<h3>${heading}</h3><p>${place.description}</p>`;
  if (locate) {
    const go = document.createElement("button");
    go.textContent = "Show on globe →";
    go.onclick = () => selectPin(pins.find((p) => p.id === place.id));
    block.append(go);
  }
  return block;
}
function selectPin(pin) {
  show(pin.code, undefined, pin);
  $(".stage").scrollIntoView({ block: "start" });
}
function show(code, frame = frames.find((f) => f.code === code), pin) {
  const country = sorted.find((c) => c.code === code);
  if (!country) return;
  active = country;
  setMode("");
  const { name, lived, places } = country;
  const story = $("#story");
  story.innerHTML = `<small>${
    lived ? "Lived in" : "Visited"
  } &nbsp; / &nbsp; ${code}</small><h2>${name}</h2>`;
  const stops = places.filter((p) => p.kind);
  if (pin) {
    const feature = placeCard(pin);
    feature.className = "feature";
    story.append(feature);
  } else if (stops.length) {
    const jump = document.createElement("button");
    jump.className = "jump";
    jump.textContent =
      [...new Set(stops.map((p) => p.kind))]
        .map((k) => {
          const n = stops.filter((p) => p.kind === k).length;
          if (["Skydiving", "Sledding"].includes(k)) return k;
          return n + " " + k.toLowerCase() + (n === 1 ? "" : "s");
        })
        .join(" · ") + " ↓";
    jump.onclick = () =>
      story.querySelector(".stop").scrollIntoView({ block: "start" });
    story.append(jump);
  }
  if (frame) {
    const cover = document.createElement("button");
    cover.className = "cover";
    cover.setAttribute("aria-label", "Enlarge " + frame.caption);
    cover.innerHTML = `<img src="${frame.src}" alt="${frame.caption}"><span>${frame.caption}<br><small>${frame.date}</small></span>`;
    cover.onclick = () => openPhoto(frame);
    story.append(cover);
  }
  for (const place of places) {
    if (pin && pin.id === place.id) continue;
    const block = placeCard(place);
    if (place.kind) {
      block.className = "stop";
      const tag = document.createElement("small");
      tag.textContent = place.kind;
      block.prepend(tag);
    }
    story.append(block);
  }
  for (const [id, b] of buttons) b.setAttribute("aria-pressed", id === code);
  for (const b of strip.children)
    b.setAttribute("aria-pressed", b.dataset.id === frame?.id);
  const selected = strip.querySelector('[aria-pressed="true"]');
  if (selected)
    strip.scrollLeft =
      selected.offsetLeft - (strip.clientWidth - selected.clientWidth) / 2;
  $("#position").textContent =
    String(sorted.indexOf(country) + 1).padStart(2, "0") +
    " / " +
    sorted.length;
  history.replaceState(null, "", "#" + (pin?.id ?? frame?.id ?? code));
  region = pin ?? regions[frame?.id];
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
const initialPin = pins.find((p) => p.id === hash);
show(
  initialPin?.code ?? initial?.code ?? (buttons.has(hash) ? hash : "NO"),
  initial,
  initialPin,
);
try {
  const { createGlobe } = await import("./atlas-globe.js?v=33cfc6a");
  globe = await createGlobe(
    $("canvas"),
    countries,
    (code, pin) => (pin ? selectPin(pin) : show(code)),
    pins,
  );
  globe.focus(active.code, region);
} catch (error) {
  console.error(error);
  $(".planet").textContent = "Explore destinations using the country list.";
  $("#reset").hidden = true;
}
