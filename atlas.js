import { photos } from "./atlas-photos.js?v=unified1";
import { countries, photoNotes } from "./atlas-data.js?v=unified1";

const $ = (selector) => document.querySelector(selector);
const sorted = [...countries].sort((a, b) => a.name.localeCompare(b.name));
const byCode = new Map(countries.map((c) => [c.code, c]));
const pins = countries.flatMap(({ code, places }) =>
  places.filter((p) => p.kind).map((p) => ({ ...p, code })),
);
const byId = new Map(pins.map((p) => [p.id, p]));
// A public landmark or regional stop is enough to place a photo on the globe.
const frames = photos.map((frame) => {
  const { lat, lng } =
    frame.location ??
    photoNotes.get(frame.placeId) ??
    byId.get(frame.placeId) ??
    byCode.get(frame.code);
  return { ...frame, lat, lng };
});
const photoFor = (pin) => frames.find((f) => f.placeId === pin.id);
const albumFor = (code) => frames.filter((f) => f.code === code);
const buttons = new Map();
const strip = $("#strip");
const modal = $("#lightbox");
const directory = $("#directory");
const modes = [...document.querySelectorAll("#modes button")];
const activities = $("#activities");
const mobile = matchMedia("(max-width: 850px)");
let globe,
  active,
  region,
  activeFrame,
  currentPhoto,
  mode = "";

$("#count").textContent =
  countries.length +
  " countries visited · " +
  countries.filter((c) => c.lived).length +
  " lived in";

function revealStory() {
  if (mobile.matches) $(".panel").scrollIntoView({ block: "start" });
  else if ($("main").getBoundingClientRect().top < 0)
    $("main").scrollIntoView({ block: "start" });
}
function revealGlobe() {
  $("main").scrollIntoView({ block: "start" });
}
$("#return").onclick = revealGlobe;

for (const dialog of [directory, modal]) {
  dialog.querySelector(".close").onclick = () => dialog.close();
  dialog.onclick = (e) => {
    if (e.target === dialog) {
      const box = dialog.getBoundingClientRect();
      if (
        e.clientX < box.left ||
        e.clientX > box.right ||
        e.clientY < box.top ||
        e.clientY > box.bottom
      )
        dialog.close();
    }
  };
}
function openPhoto(frame) {
  currentPhoto = frames.indexOf(frame);
  modal.querySelector("small").textContent =
    currentPhoto + 1 + " / " + frames.length;
  modal.querySelector("img").src = frame.src;
  modal.querySelector("img").alt = frame.caption;
  modal.querySelector("p").textContent = [frame.caption, frame.date]
    .filter(Boolean)
    .join(" · ");
  $("#photo-place").textContent =
    "Explore " + byCode.get(frame.code).name + " →";
  if (!modal.open) modal.showModal();
}
$("#photo-place").onclick = () => {
  modal.close();
  selectFrame(frames[currentPhoto]);
};
function stepPhoto(delta) {
  const index = modal.open ? currentPhoto : frames.indexOf(activeFrame);
  const next =
    index < 0 && delta < 0
      ? frames.length - 1
      : (index + delta + frames.length) % frames.length;
  const frame = frames[next];
  if (modal.open) openPhoto(frame);
  else selectFrame(frame, false);
}
for (const [selector, delta] of [
  ["#back", -1],
  ["#forward", 1],
  [".paging button:first-child", -1],
  [".paging button:last-child", 1],
]) {
  $(selector).onclick = () => stepPhoto(delta);
}
modal.onkeydown = (e) => {
  if (e.key === "ArrowRight") stepPhoto(1);
  if (e.key === "ArrowLeft") stepPhoto(-1);
};
let swipe;
modal.ontouchstart = (e) => {
  swipe = e.touches.length === 1 ? e.touches[0] : null;
};
modal.ontouchend = (e) => {
  if (!swipe) return;
  const dx = e.changedTouches[0].clientX - swipe.clientX;
  const dy = e.changedTouches[0].clientY - swipe.clientY;
  if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.5))
    stepPhoto(dx < 0 ? 1 : -1);
  swipe = null;
};

function setMode(kind, filter = "") {
  mode = kind;
  globe?.setMode(filter || kind);
  for (const b of modes)
    b.setAttribute("aria-pressed", b.dataset.kind === kind);
  activities.replaceChildren();
  if (!kind) return;
  if (kind === "Photos") {
    for (const country of sorted) {
      const album = albumFor(country.code);
      if (!album.length) continue;
      const title = document.createElement("h3");
      title.textContent = country.name;
      activities.append(title, photoGrid(album));
    }
    return;
  }
  if (kind === "More") {
    const picker = document.createElement("select");
    picker.setAttribute("aria-label", "Activity type");
    picker.add(new Option("All other activities", ""));
    const labels = {
      Surf: "Surfing",
      Golf: "Golf",
      Sledding: "Husky sledding",
      Sandboarding: "Sandboarding",
      Skydiving: "Skydiving",
    };
    for (const [key, label] of Object.entries(labels))
      picker.add(new Option(label, key));
    picker.value = filter;
    picker.onchange = () => setMode("More", picker.value);
    activities.append(picker);
  }
  for (const country of sorted) {
    const stops = country.places.filter((p) =>
      kind === "More" && !filter
        ? p.kind && !["Ride", "Hike"].includes(p.kind)
        : p.kind === (filter || kind),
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
for (const b of modes)
  b.onclick = () => {
    setMode(b.dataset.kind);
    if (mobile.matches && $("main").getBoundingClientRect().top < 0)
      revealGlobe();
    else if (!mobile.matches) revealStory();
  };
function placeCard(place, locate = false) {
  const block = document.createElement("div");
  const heading = place.href
    ? `<a href="${place.href}">${place.name} →</a>`
    : place.name;
  block.innerHTML = `<h3>${heading}</h3><p>${place.description}</p>`;
  if (locate) {
    const go = document.createElement("button");
    const photo = photoFor(place);
    if (photo && mode) {
      const preview = document.createElement("button");
      preview.className = "preview";
      preview.innerHTML = `<img loading="lazy" src="${photo.thumb}" alt="${photo.caption}">`;
      preview.onclick = () => selectPin(byId.get(place.id));
      block.prepend(preview);
    }
    go.textContent = "Show on globe →";
    go.className = "locate";
    go.onclick = () => selectPin(byId.get(place.id), true);
    block.append(go);
  }
  return block;
}
function selectPin(pin, locate = false) {
  show(pin.code, photoFor(pin), pin);
  if (locate && mobile.matches) revealGlobe();
  else revealStory();
}
function selectFrame(frame, reveal = true) {
  show(frame.code, frame, byId.get(frame.placeId));
  if (reveal) revealStory();
}
function show(code, frame, pin) {
  const countryView = !frame && !pin;
  const album = albumFor(code);
  if (!frame) frame = pin ? photoFor(pin) : album[0];
  const country = byCode.get(code);
  if (!country) return;
  active = country;
  activeFrame = frame;
  setMode("");
  const { name, lived, places } = country;
  const story = $("#story");
  story.innerHTML = `<h2>${name}</h2>`;
  const stops = places.filter((p) => p.kind);
  const note = photoNotes.get(frame?.placeId);
  if (frame) {
    const cover = document.createElement("button");
    cover.className = "cover";
    cover.style.setProperty("--photo", `url("${frame.thumb}")`);
    cover.setAttribute("aria-label", "Enlarge " + frame.caption);
    cover.innerHTML = `<img src="${frame.src}" alt="${frame.caption}"><span>${
      frame.caption
    }${frame.date ? `<small>${frame.date}</small>` : ""}</span>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/></svg>`;
    cover.onclick = () => openPhoto(frame);
    story.append(cover);
    if (note) {
      const caption = document.createElement("p");
      caption.textContent = note.description;
      if (note.href) {
        const link = document.createElement("a");
        link.href = note.href;
        link.textContent = note.name + " ↗";
        caption.append(" ", link);
      }
      story.append(caption);
    }
  }
  if (pin) {
    const feature = placeCard(pin);
    feature.className = "feature";
    story.append(feature);
  } else if (stops.length > 1) {
    const jump = document.createElement("button");
    jump.className = "jump";
    jump.textContent = `Explore ${stops.length} activities ↓`;
    jump.onclick = () =>
      story.querySelector(".stop").scrollIntoView({ block: "start" });
    story.append(jump);
  }
  const others = album.filter((photo) => photo !== frame);
  if (others.length) story.append(photoGrid(others));
  for (const place of places) {
    if (pin && pin.id === place.id) continue;
    const block = placeCard(place, Boolean(place.kind));
    if (place.kind) {
      block.className = "stop";
      const tag = document.createElement("small");
      tag.textContent = place.kind;
      block.prepend(tag);
    }
    story.append(block);
  }
  if (!album.length && !places.length) nearbyAlbums(country, story);
  for (const [id, b] of buttons) b.setAttribute("aria-pressed", id === code);
  for (const b of strip.children) {
    b.setAttribute("aria-pressed", b.dataset.id === frame?.id);
    b.tabIndex = b.dataset.id === (frame ?? frames[0]).id ? 0 : -1;
  }
  const selected = strip.querySelector('[aria-pressed="true"]');
  if (selected)
    strip.scrollLeft =
      selected.offsetLeft - (strip.clientWidth - selected.clientWidth) / 2;
  const number = String(sorted.indexOf(country) + 1).padStart(2, "0");
  $("#position").textContent = `${
    lived ? "Lived in" : "Visited"
  } · ${number} / ${sorted.length}`;
  const key = countryView
    ? code
    : pin && (!frame || frame === photoFor(pin))
      ? pin.id
      : frame?.id ?? code;
  history.replaceState(null, "", "#" + key);
  region = pin ?? (frame && { lat: frame.lat, lng: frame.lng });
  $("#memory").textContent = pin?.name ?? country.name;
  globe?.focus(code, region);
}
// Offer the closest albums when the selected country has no photos yet.
function nearbyAlbums(country, story) {
  const distance = (c) =>
    Math.hypot(
      c.lat - country.lat,
      (c.lng - country.lng) * Math.cos((country.lat * Math.PI) / 180),
    );
  const nearby = countries
    .filter((c) => albumFor(c.code).length)
    .sort((a, b) => distance(a) - distance(b))
    .slice(0, 3);
  const heading = document.createElement("h3");
  heading.textContent = "Nearby albums";
  story.append(heading);
  for (const c of nearby) {
    const btn = document.createElement("button");
    btn.className = "nearby";
    btn.innerHTML = `<img src="${albumFor(c.code)[0].thumb}" alt="">${
      c.name
    } →`;
    btn.onclick = () => buttons.get(c.code).click();
    story.append(btn);
  }
}
function photoGrid(photos) {
  const gallery = document.createElement("div");
  gallery.className = "album";
  for (const item of photos) gallery.append(thumbnail(item));
  return gallery;
}
$("#memory").onclick = () => {
  setMode("");
  revealStory();
};
$("#all-photos").textContent = frames.length + " photos ↗";
$("#all-photos").onclick = () => {
  setMode("Photos");
  revealStory();
};
function thumbnail(frame) {
  const btn = document.createElement("button");
  btn.dataset.id = frame.id;
  btn.innerHTML = `<img loading="lazy" alt="${frame.caption}" src="${frame.thumb}">`;
  btn.title = frame.caption;
  btn.onclick = () => selectFrame(frame);
  return btn;
}
for (const frame of frames) strip.append(thumbnail(frame));
strip.onkeydown = (event) => {
  const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  if (!direction) return;
  event.preventDefault();
  stepPhoto(direction);
  strip.querySelector('[tabindex="0"]').focus({ preventScroll: true });
};
for (const country of sorted) {
  const button = document.createElement("button");
  button.textContent = country.name;
  button.onclick = () => {
    if (directory.open) directory.close();
    show(country.code);
    revealStory();
  };
  buttons.set(country.code, button);
  $("#countries").append(button);
}
const search = $("#directory input");
function filterCountries() {
  const query = search.value.trim().toLowerCase();
  for (const button of buttons.values())
    button.hidden = !button.textContent.toLowerCase().includes(query);
  $("#empty").hidden = Boolean($("#countries button:not([hidden])"));
}
search.oninput = filterCountries;
search.onkeydown = (event) => {
  if (event.key !== "Enter" || event.isComposing) return;
  event.preventDefault();
  $("#countries button:not([hidden])")?.click();
};
$("#find").onclick = () => {
  search.value = "";
  filterCountries();
  directory.showModal();
  directory.scrollTop = 0;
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
$("#in").onclick = () => globe?.zoom(1.35);
$("#out").onclick = () => globe?.zoom(1 / 1.35);
const hash = location.hash === "#lisbon" ? "PT" : location.hash.slice(1);
// Older links to former activity markers now open the corresponding photo.
const initial = frames.find(
  (f) => f.id === hash || (photoNotes.has(hash) && f.placeId === hash),
);
const initialPin = byId.get(hash) ?? byId.get(initial?.placeId);
show(
  initialPin?.code ?? initial?.code ?? (buttons.has(hash) ? hash : "NO"),
  initial,
  initialPin,
);
try {
  const { createGlobe } = await import("./atlas-globe.js?v=unified1");
  globe = await createGlobe(
    $("canvas"),
    countries,
    (code, pin) => {
      if (pin) selectPin(pin);
      else buttons.get(code).click();
    },
    pins,
    frames,
    openPhoto,
  );
  globe.focus(active.code, region);
  if (mode) globe.setMode($("#activities select")?.value || mode);
} catch (error) {
  console.error(error);
  $(".planet").textContent = "Explore destinations using the country list.";
  $(".controls").hidden = true;
}
