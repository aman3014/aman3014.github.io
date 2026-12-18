import { photos as frames } from "./atlas-photos.js?v=sports1";
import { countries, photoNotes } from "./atlas-data.js?v=sports1";
const $ = (selector) => document.querySelector(selector);
const sorted = [...countries].sort((a, b) => a.name.localeCompare(b.name));
const pins = countries.flatMap(({ code, places }) =>
  places.filter((p) => p.kind).map((p) => ({ ...p, code })),
);
const byId = new Map(pins.map((p) => [p.id, p]));
const photoFor = (pin) => frames.find((f) => f.placeId === pin.id);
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
  show(frame.code, frame, byId.get(frame.placeId));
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
function setMode(kind, filter = "") {
  globe?.setMode(filter || (kind === "Photos" ? "" : kind));
  for (const b of modes)
    b.setAttribute("aria-pressed", b.dataset.kind === kind);
  activities.replaceChildren();
  if (!kind) return;
  if (kind === "Photos") {
    for (const country of sorted) {
      const photos = frames.filter((f) => f.code === country.code);
      if (!photos.length) continue;
      const title = document.createElement("h3");
      title.textContent = country.name;
      activities.append(title, photoGrid(photos));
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
      kind === "More"
        ? filter
          ? p.kind === filter
          : p.kind && !["Ride", "Hike"].includes(p.kind)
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
    const photo = photoFor(place);
    if (photo) {
      const preview = document.createElement("button");
      preview.className = "preview";
      preview.innerHTML = `<img loading="lazy" src="${photo.thumb}" alt="${photo.caption}">`;
      preview.onclick = () => selectPin(byId.get(place.id));
      block.prepend(preview);
    }
    go.textContent = "Show on globe →";
    go.className = "locate";
    go.onclick = () => selectPin(byId.get(place.id));
    block.append(go);
  }
  return block;
}
function selectPin(pin) {
  show(pin.code, photoFor(pin), pin);
  revealStory();
}
function show(code, frame, pin) {
  const countryView = !frame && !pin;
  const album = frames.filter((f) => f.code === code);
  if (!frame) frame = pin ? photoFor(pin) : album[0];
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
      stops.length === 1
        ? stops[0].name + " ↓"
        : `Explore ${stops.length} activities ↓`;
    jump.onclick = () =>
      story.querySelector(".stop").scrollIntoView({ block: "start" });
    story.append(jump);
  }
  const note = photoNotes.get(frame?.placeId);
  if (frame) {
    const cover = document.createElement("button");
    cover.className = "cover";
    cover.setAttribute("aria-label", "Enlarge " + frame.caption);
    cover.innerHTML = `<img src="${frame.src}" alt="${frame.caption}"><span>${frame.caption}<br><small>${frame.date}</small></span>`;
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
  if (album.length > 1 || (!frame && album.length)) {
    const gallery = photoGrid(album, frame);
    story.append(gallery);
  }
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
  const key = countryView
    ? code
    : pin && (!frame || frame === photoFor(pin))
      ? pin.id
      : frame?.id ?? code;
  history.replaceState(null, "", "#" + key);
  const target = pin ?? frame?.location ?? note ?? byId.get(frame?.placeId);
  region =
    countryView && target ? { lat: target.lat, lng: target.lng } : target;
  $("#memory").textContent = pin?.name ?? frame?.caption ?? country.name;
  globe?.focus(code, region);
}
function photoGrid(photos, selected) {
  const gallery = document.createElement("div");
  gallery.className = "album";
  for (const item of photos) {
    const thumb = thumbnail(item);
    thumb.setAttribute("aria-pressed", item === selected);
    gallery.append(thumb);
  }
  return gallery;
}
$("#memory").onclick = () => {
  setMode("");
  revealStory();
};
$("#all-photos").textContent = frames.length + " photos ↗";
$("#all-photos").onclick = () => {
  setMode("Photos");
  $(".panel").scrollIntoView({ block: "start" });
};
function thumbnail(frame) {
  const btn = document.createElement("button");
  btn.dataset.id = frame.id;
  btn.innerHTML = `<img loading="lazy" alt="${frame.caption}" src="${frame.thumb}">`;
  btn.title = frame.caption;
  btn.onclick = () => {
    show(frame.code, frame, byId.get(frame.placeId));
    revealStory();
  };
  return btn;
}
function revealStory() {
  $(".panel").scrollIntoView({ block: "start" });
}
for (const frame of frames) {
  strip.append(thumbnail(frame));
}
for (const country of sorted) {
  const button = document.createElement("button");
  button.textContent = country.name;
  button.onclick = () => {
    show(country.code);
    revealStory();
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
  const { createGlobe } = await import("./atlas-globe.js?v=sports1");
  globe = await createGlobe(
    $("canvas"),
    countries,
    (code, pin) => {
      if (pin) selectPin(pin);
      else {
        show(code);
        revealStory();
      }
    },
    pins,
  );
  globe.focus(active.code, region);
  const mode = $("#modes [aria-pressed=true]").dataset.kind;
  if (mode && mode !== "Photos")
    globe.setMode($("#activities select")?.value || mode);
} catch (error) {
  console.error(error);
  $(".planet").textContent = "Explore destinations using the country list.";
  $("#reset").hidden = true;
}
