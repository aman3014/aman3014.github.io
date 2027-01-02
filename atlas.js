import { photos } from "./atlas-photos.js?v=travel4";
import { countries, photoNotes } from "./atlas-data.js?v=routes4";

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
const albums = $("#albums");
const allPhotos = $("#all-photos");
const mobile = matchMedia("(max-width: 850px)");
const globeView = $("#globe-view");
const routeView = $("#route-view");
const nav = $(".atlas-header nav");
let globe, active, region, activeFrame, currentPhoto;

$("#count").innerHTML =
  `<strong>${countries.length} countries visited</strong> · ` +
  countries.filter((c) => c.lived).length +
  " lived in";

function revealStory() {
  if (mobile.matches) $(".panel").scrollIntoView({ block: "start" });
  else revealGlobe();
}
function revealGlobe() {
  window.scrollTo({ top: 0 });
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
function exploreLabel(country) {
  const article = ["GB", "US", "AE", "NL"].includes(country.code) ? "the " : "";
  return "Explore " + article + country.name + " →";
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
  $("#photo-place").textContent = exploreLabel(byCode.get(frame.code));
  const pin = byId.get(frame.placeId);
  const route = $("#photo-route");
  route.hidden = !pin?.href;
  if (pin?.href) {
    route.href = pin.href;
    route.textContent = routeLabel(pin);
    route.onclick = () => {
      modal.close();
      selectFrame(frame, false);
    };
  }
  if (!modal.open) modal.showModal();
}
$("#photo-place").onclick = () => {
  modal.close();
  const frame = frames[currentPhoto];
  if (byId.has(frame.placeId)) buttons.get(frame.code).click();
  else selectFrame(frame);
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

function showAlbums(open) {
  if (open && !albums.childElementCount) {
    for (const country of sorted) {
      const album = albumFor(country.code);
      if (!album.length) continue;
      const title = document.createElement("h3");
      title.textContent = country.name;
      albums.append(title, photoGrid(album));
    }
  }
  albums.hidden = !open;
  $("#story").hidden = open;
  allPhotos.setAttribute("aria-pressed", open);
  globe?.showPhotos(open);
}
function routeLabel(place) {
  return place.kind === "Ride" ? "View ride →" : "View hike →";
}
function routeLink(place) {
  const link = document.createElement("a");
  link.href = place.href;
  link.textContent = routeLabel(place);
  link.className = "view-route";
  link.setAttribute(
    "aria-label",
    link.textContent.slice(0, -2) + " · " + place.name,
  );
  return link;
}
function placeCard(place) {
  const block = document.createElement("div");
  const route = place.kind && place.href;
  const heading =
    place.href && !route
      ? `<a href="${place.href}">${place.name} →</a>`
      : place.name;
  const stats = place.distance
    ? `<div class="trip-stats">${place.distance} · ${place.ascent} ascent</div>`
    : "";
  block.innerHTML = `<h3>${heading}</h3>${stats}<p>${place.description}</p>`;
  if (route) block.append(routeLink(place));
  if (place.kind) {
    const go = document.createElement("button");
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
function photoCover(frame, caption = true) {
  const cover = document.createElement("button");
  cover.className = "cover";
  cover.style.setProperty("--photo", `url("${frame.thumb}")`);
  cover.setAttribute("aria-haspopup", "dialog");
  const label = caption
    ? `<span>${frame.caption}${frame.date ? `<small>${frame.date}</small>` : ""}</span>`
    : "";
  if (!caption) cover.setAttribute("aria-label", frame.caption);
  cover.innerHTML = `<img src="${frame.src}" alt="">${label}
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/></svg>`;
  cover.onclick = () => openPhoto(frame);
  return cover;
}
function showActivity(story, country, pin, frame) {
  const date = pin.date ?? frame?.date;
  story.innerHTML = `<small>${[pin.kind, date].filter(Boolean).join(" · ")}</small>
    <h2>${pin.name}</h2>
    ${pin.distance ? `<dl>
      <div><dt>Distance</dt><dd>${pin.distance}</dd></div>
      <div><dt>Ascent</dt><dd>${pin.ascent}</dd></div>
    </dl>` : ""}
    <p>${pin.description}</p>`;
  if (pin.href) story.append(routeLink(pin));
  if (frame) {
    const pictures = document.createElement("div");
    pictures.className = "activity-photos";
    const others = frames.filter((f) => f.placeId === pin.id && f !== frame);
    for (const photo of [frame, ...others])
      pictures.append(photoCover(photo, false));
    story.append(pictures);
  }
  const overview = document.createElement("button");
  overview.className = "country-link";
  overview.textContent = exploreLabel(country);
  overview.onclick = () => buttons.get(country.code).click();
  story.append(overview);
}
function showCountry(story, country, album, frame) {
  const { name, places } = country;
  story.innerHTML = `<h2>${name}</h2>`;
  const stops = places.filter((p) => p.kind);
  if (frame) {
    story.append(photoCover(frame));
    const note = photoNotes.get(frame.placeId);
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
  if (stops.length > 1) {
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
    const block = placeCard(place);
    if (place.kind) {
      block.className = "stop";
      const tag = document.createElement("small");
      tag.textContent = place.kind;
      block.prepend(tag);
    }
    story.append(block);
  }
  if (!album.length && !places.length) nearbyAlbums(country, story);
}
function show(code, frame, pin, updateHash = true) {
  const countryView = !frame && !pin;
  const album = albumFor(code);
  if (!frame) frame = pin ? photoFor(pin) : album[0];
  const country = byCode.get(code);
  if (!country) return;
  active = country;
  activeFrame = frame;
  showAlbums(false);
  const story = $("#story");
  story.classList.toggle("activity", Boolean(pin));
  if (pin) showActivity(story, country, pin, frame);
  else showCountry(story, country, album, frame);
  for (const [id, b] of buttons) b.setAttribute("aria-pressed", id === code);
  for (const b of strip.children) {
    b.setAttribute("aria-pressed", b.dataset.id === frame?.id);
    b.tabIndex = b.dataset.id === (frame ?? frames[0]).id ? 0 : -1;
  }
  const selected = strip.querySelector('[aria-pressed="true"]');
  if (selected)
    strip.scrollLeft =
      selected.offsetLeft - (strip.clientWidth - selected.clientWidth) / 2;
  const key = countryView
    ? code
    : pin && (!frame || frame === photoFor(pin))
      ? pin.id
      : (frame?.id ?? code);
  if (updateHash) history.replaceState(null, "", "#" + key);
  nav.querySelector('[data-view="globe"]').hash = key;
  if (pin?.href) rememberRoute(pin.href);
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
  showAlbums(false);
  revealStory();
};
allPhotos.textContent = frames.length + " photos ↗";
allPhotos.onclick = () => {
  showAlbums(albums.hidden);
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
$("#reset").onclick = () => globe?.reset();
$("#in").onclick = () => globe?.zoom(1.35);
$("#out").onclick = () => globe?.zoom(1 / 1.35);
const globeStatus = $(".globe-status");
const browse = globeStatus.querySelector("button");
browse.onclick = () => {
  showAlbums(true);
  revealStory();
};
function withTimeout(promise, ms, label) {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error(label + " timed out")), ms),
    ),
  ]);
}
async function loadGlobe() {
  const status = globeStatus.querySelector("span");
  status.textContent = "Loading globe…";
  browse.hidden = true;
  globeStatus.querySelector(".retry")?.remove();
  try {
    // Start the geography downloads now, alongside the Three.js import
    // below. Previously they only began after atlas-globe.js and Three
    // had downloaded and parsed, serialising ~1.7 MB of assets.
    const relief = new Image();
    relief.src = "./atlas-relief.jpg";
    const assets = {
      paths: fetch("./atlas-land.json", {
        signal: AbortSignal.timeout(15000),
      }).then((r) => {
        if (!r.ok) throw new Error("atlas-land.json: HTTP " + r.status);
        return r.json();
      }),
      relief: relief.decode().then(() => relief),
    };
    assets.paths.catch(() => {});
    assets.relief.catch(() => {});
    const { createGlobe } = await withTimeout(
      import("./atlas-globe.js?v=counts2"),
      20000,
      "Globe module",
    );
    globe = await withTimeout(
      createGlobe(
        $("canvas"),
        countries,
        (code, pin) => {
          if (pin) selectPin(pin);
          else buttons.get(code).click();
        },
        pins,
        frames,
        openPhoto,
        assets,
      ),
      20000,
      "Globe",
    );
    globe.focus(active.code, region);
    if (!albums.hidden) globe.showPhotos(true);
    $(".stage").classList.remove("offline");
    globeStatus.hidden = true;
    $(".controls").hidden = $(".legend").hidden = false;
  } catch (error) {
    console.error("Interactive globe failed to load", error);
    globeReady = null;
    status.textContent = "Globe couldn’t load.";
    const retry = document.createElement("button");
    retry.className = "retry";
    retry.textContent = "Retry";
    retry.onclick = () => {
      globeReady = loadGlobe();
    };
    globeStatus.append(retry);
    browse.hidden = false;
    $(".stage").classList.add("offline");
  }
}

let view, globeReady, routeModule, routeBrowser;

function rememberRoute(hash) {
  const kind = hash.slice(1).split("/")[0];
  nav.querySelector('[data-view="' + kind + '"]').hash = hash;
}

// A hike can have several photographs. Keep the one that opened the route.
function globeTarget(id) {
  return activeFrame?.placeId === id && id ? activeFrame.id : id;
}

function navigate(kind, id) {
  if (kind === "globe") {
    location.hash = globeTarget(id);
    return;
  }
  history.replaceState(null, "", "#" + kind + "/" + id);
  renderView();
}

async function loadRoutes() {
  const [module] = await withTimeout(
    Promise.all([
      import("./travel-routes.js?v=focus1"),
      import("./vendor/leaflet/leaflet.js"),
    ]),
    20000,
    "Routes",
  );
  if (!window.L) throw new Error("Leaflet loaded without exposing window.L");
  return module.mountRoutes(routeView, navigate);
}

async function renderView() {
  const hash = location.hash;
  const [key, id] = hash.slice(1).split("/");
  const next = key === "rides" || key === "hikes" ? key : "globe";
  const switching = view !== next;
  view = next;
  const onGlobe = view === "globe";
  globeView.hidden = !onGlobe;
  routeView.hidden = onGlobe;
  for (const link of nav.children) {
    if (link.dataset.view === view) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  if (switching) {
    window.scrollTo({ top: 0, behavior: "instant" });
    if (modal.open) modal.close();
    if (directory.open) directory.close();
  }
  if (onGlobe) {
    routeBrowser?.destroy();
    const frame = frames.find((f) => f.id === key);
    const pin = byId.get(key) ?? byId.get(frame?.placeId);
    const known = pin || frame || byCode.has(key) || !key || key === "globe";
    show(pin?.code ?? frame?.code ?? (byCode.has(key) ? key : "NO"), frame, pin, false);
    if (!known) {
      // A mistyped/stale deep link must not silently show Norway as if
      // it were the requested place.
      const story = $("#story");
      story.innerHTML = "<h2>Place not found</h2>";
      const note = document.createElement("p");
      note.textContent =
        "No atlas place matches “#" + key + "”. Pick a country from the directory, or start from Norway below.";
      story.append(note);
    }
    globeReady ??= loadGlobe();
    return;
  }

  if (!routeBrowser) {
    routeView.textContent = "Loading routes…";
    try {
      routeModule ??= loadRoutes();
      routeBrowser = await routeModule;
    } catch (error) {
      routeModule = null;
      console.error("Routes failed to load", error);
      routeView.textContent = "Routes couldn’t load. ";
      const retry = document.createElement("button");
      retry.textContent = "Retry";
      retry.onclick = () => renderView();
      routeView.append(retry);
      return;
    }
    if (location.hash !== hash) return;
  }
  const { selected, viewingSection } = routeBrowser.show(view, id, activeFrame);
  rememberRoute("#" + view + "/" + (selected ?? "all"));
  if (selected && !viewingSection)
    nav.querySelector('[data-view="globe"]').hash = globeTarget(selected);
}
nav.addEventListener("click", (event) => {
  if (
    event.target.getAttribute("aria-current") &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  ) {
    event.preventDefault();
    if (
      location.hash === "#hikes/passport" ||
      location.hash === "#hikes/three-peaks" ||
      location.hash === "#rides/upcoming"
    )
      history.replaceState(null, "", event.target.hash);
    window.scrollTo({ top: 0 });
  }
});
window.addEventListener("hashchange", renderView);
renderView();
