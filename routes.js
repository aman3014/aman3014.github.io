import { routes } from "./route-data.js?v=unified1";

const section = document.querySelector(".routes");
const list = section.querySelector(".route-list");
const explorer = section.querySelector(".explorer");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const nextRide = document.querySelector("#upcoming");

// The original links stay useful without JavaScript, or with a modifier key.
const stops = [...list.querySelectorAll("a")].map((link, index) => {
  const id = link.dataset.route;
  const route = routes[id];
  const name = link.textContent.trim().replace(/\s+/g, " ");
  const stats = route.distance + " · " + route.ascent + " ascent";
  link.innerHTML = `<span>${String(index + 1).padStart(2, "0")}</span>
    <div><strong>${name}</strong><small>${stats}</small></div>`;
  link.onclick = (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    select(id);
  };
  return { ...route, link, id, name, stats };
});

// Give the orange route a white casing so it stays visible at phone sizes.
explorer.insertAdjacentHTML(
  "beforeend",
  `
  <svg width="0" height="0" aria-hidden="true" style="position:absolute">
    <filter id="route-highlight" color-interpolation-filters="sRGB">
      <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  12 -12 0 0 -3"/>
      <feMorphology operator="dilate" radius="1.4" result="line"/>
      <feMorphology operator="dilate" radius="1.5" result="outline"/>
      <feFlood flood-color="white" flood-opacity=".9"/>
      <feComposite in2="outline" operator="in" result="casing"/>
      <feFlood flood-color="#e2460a"/>
      <feComposite in2="line" operator="in" result="trace"/>
      <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="casing"/><feMergeNode in="trace"/></feMerge>
    </filter>
  </svg>
  <div class="route-picker">
    <button type="button" aria-label="Previous route">←</button>
    <select aria-label="Choose a route"></select>
    <button type="button" aria-label="Next route">→</button>
  </div>
  <div class="route-panel">
    <div id="map" hidden role="region" aria-label="Route locations"></div>
    <div id="recording"></div>
    <div class="route-caption" aria-live="polite">
      <div><strong></strong><span></span></div>
      <div class="route-links"><a id="atlas-link">Atlas →</a><a id="track">Strava ↗</a></div>
    </div>
    <p id="recording-note" hidden></p>
  </div>`,
);
section.querySelector("h2").insertAdjacentHTML(
  "afterend",
  `
  <div class="route-actions">
    <button id="interactive" hidden></button>
    <button id="overview" aria-pressed="false">All locations</button>
  </div>`,
);

const picker = explorer.querySelector("select");
const mapBox = document.querySelector("#map");
const overview = document.querySelector("#overview");
const interactive = document.querySelector("#interactive");
const recording = document.querySelector("#recording");
const caption = document.querySelector(".route-caption");
const track = document.querySelector("#track");
const atlasLink = document.querySelector("#atlas-link");
const note = document.querySelector("#recording-note");

for (const stop of stops) picker.add(new Option(stop.name, stop.id));
picker.onchange = () => select(picker.value);
for (const [index, button] of explorer
  .querySelectorAll(".route-picker button")
  .entries()) {
  button.onclick = () =>
    select(
      stops[
        (picker.selectedIndex + (index ? 1 : -1) + stops.length) % stops.length
      ].id,
    );
}
list.classList.add("enhanced");

const locations = [...stops];
if (nextRide)
  locations.push({ lat: 57.4778, lng: -4.2247, name: "Next ride · Inverness" });
const bounds = locations.map(({ lat, lng }) => [lat, lng]);
let map;
let overviewHint = "Choose a marker to see the route.";

// At world scale, nearby trails would cover each other. Split them as the
// visitor zooms in, and let a tap on a group open any route in it.
function drawMarkers(layer) {
  layer.clearLayers();
  const groups = [];
  for (const stop of locations) {
    const point = map.project(stop);
    const near = groups.find((group) => group.point.distanceTo(point) < 34);
    if (near) near.items.push(stop);
    else groups.push({ point, items: [stop] });
  }
  for (const { items } of groups) {
    const first = items[0];
    const cluster = items.length > 1;
    const label = items.map((item) => item.name).join(" · ");
    const icon = L.divIcon({
      className:
        "route-pin" + (cluster ? " cluster" : first.id ? "" : " upcoming"),
      html: cluster
        ? items.length + "×"
        : first.id
          ? String(stops.indexOf(first) + 1)
          : "↗",
      iconSize: [30, 30],
    });
    const marker = L.marker(first, { icon, title: label });
    marker
      .on("add", () => marker.getElement().setAttribute("aria-label", label))
      .addTo(layer);
    if (!cluster) {
      marker.bindTooltip(label).on("click", () => choose(first));
      continue;
    }
    const menu = document.createElement("div");
    menu.className = "route-options";
    for (const stop of items) {
      const button = document.createElement("button");
      button.textContent = stop.name;
      button.onclick = () => choose(stop);
      menu.append(button);
    }
    marker.bindPopup(menu, { maxWidth: 220, maxHeight: 205 });
  }
}
function choose(stop) {
  map.closePopup();
  if (stop.id) select(stop.id);
  else nextRide.scrollIntoView();
}
function showOverview() {
  if (!map) {
    map = L.map(mapBox, { scrollWheelZoom: false });
    map.zoomControl.setPosition("bottomright");
    const tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
      maxZoom: 19,
    });
    tiles.on("load", () => {
      overviewHint = mapBox.querySelector(".leaflet-tile-loaded")
        ? "Choose a marker to see the route."
        : "Map tiles unavailable. Choose a numbered marker to see a route.";
      if (!mapBox.hidden) caption.querySelector("span").textContent = overviewHint;
    });
    tiles.addTo(map);
    const layer = L.layerGroup().addTo(map);
    map.on("zoomend", () => drawMarkers(layer));
  }
  map.invalidateSize();
  map.fitBounds(bounds, { padding: [30, 30], animate: false });
}

function showRecording(stop, embed = false) {
  interactive.hidden = !stop.interactive;
  interactive.textContent = embed ? "Route preview" : "Strava view";
  interactive.onclick = () => showRecording(stop, !embed);
  if (embed) {
    const frame = document.createElement("iframe");
    frame.title = stop.name + " on Strava";
    frame.loading = "lazy";
    frame.src =
      "https://strava-embeds.com/activity/" +
      stop.link.pathname.split("/").pop() +
      "?style=standard";
    recording.replaceChildren(frame);
    return;
  }
  const link = document.createElement("a");
  link.href = stop.link.href;
  const status = document.createElement("span");
  status.textContent = "Loading route preview…";
  const image = new Image(1200, 630);
  image.onload = () => status.remove();
  image.alt = stop.name + " route on Strava";
  image.onerror = () => {
    if (!link.isConnected) return;
    image.remove();
    status.textContent = "Preview unavailable. Open the route on Strava ↗";
  };
  link.append(status, image);
  recording.replaceChildren(link);
  image.src = "https://d3o5xota0a1fcr.cloudfront.net/v6/maps/" + stop.preview;
  if (!reduced.matches) image.animate([{ opacity: 0.4 }, { opacity: 1 }], 300);
}

function select(id, update = true) {
  const current = stops.find((s) => s.id === id);
  for (const stop of stops) {
    if (stop === current) stop.link.setAttribute("aria-current", "location");
    else stop.link.removeAttribute("aria-current");
  }
  overview.setAttribute("aria-pressed", !current);
  overview.textContent = current ? "All locations" : "Back to route";
  mapBox.hidden = Boolean(current);
  recording.hidden = caption.querySelector(".route-links").hidden = !current;
  note.hidden = !current?.note;
  note.textContent = current?.note ?? "";
  caption.querySelector("strong").textContent =
    current?.name ?? "All locations";
  caption.querySelector("span").textContent = current
    ? [current.date, current.stats].filter(Boolean).join(" · ")
    : overviewHint;
  if (current) {
    picker.value = id;
    atlasLink.href = "atlas.html#" + id;
    track.href = current.link.href;
    showRecording(current);
  } else {
    recording.replaceChildren();
    interactive.hidden = true;
    showOverview();
  }
  if (update) history.replaceState(null, "", "#" + (id ?? section.id));
}

overview.hidden = !window.L;
overview.onclick = () => select(mapBox.hidden ? null : picker.value);
function fromHash() {
  const id = location.hash.slice(1);
  if (stops.some((stop) => stop.id === id)) {
    select(id, false);
    section.scrollIntoView({ block: "start" });
  } else if (id === section.id && window.L) {
    select(null, false);
  } else if (!id || !list.querySelector("[aria-current]"))
    select(section.dataset.default, false);
}
window.addEventListener("hashchange", fromHash);
fromHash();
