export function createExplorer(root, kind, stops, onNavigate) {
  const section = root.querySelector(".routes");
  const list = section.querySelector(".route-list");
  const explorer = section.querySelector(".explorer");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const nextRide = root.querySelector("#upcoming");
  const select = (id) => onNavigate(kind, id);
  function localLink(link, view, id) {
    link.href = view === "globe" ? "#" + id : "#" + view + "/" + id;
    link.onclick = (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
        return;
      event.preventDefault();
      onNavigate(view, id);
    };
  }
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
    <label><span aria-hidden="true"></span><select aria-label="Choose a route"></select></label>
    <button type="button" aria-label="Next route">→</button>
  </div>
  <div class="route-panel">
    <div id="map" hidden role="region" aria-label="Route locations"></div>
    <div id="recording"></div>
    <div class="route-caption" aria-live="polite">
      <a class="route-thumb" hidden></a><div><strong></strong><span></span></div>
      <div class="route-links"><a id="atlas-link">← Show on globe</a><a id="track">Strava ↗</a></div>
    </div>
    <p id="recording-note" hidden></p>
  </div>`,
  );

  const picker = explorer.querySelector("select");
  const pickerLabel = explorer.querySelector(".route-picker span");
  const mapBox = root.querySelector("#map");
  const overview = root.querySelector("#overview");
  const interactive = root.querySelector("#interactive");
  const recording = root.querySelector("#recording");
  const caption = root.querySelector(".route-caption");
  const track = root.querySelector("#track");
  const atlasLink = root.querySelector("#atlas-link");
  const note = root.querySelector("#recording-note");

  for (const [index, stop] of stops.entries()) {
    const link = document.createElement("a");
    localLink(link, kind, stop.id);
    link.dataset.route = stop.id;
    link.innerHTML = `<span>${String(index + 1).padStart(2, "0")}</span>
    <div><strong>${stop.name}</strong><small>${stop.stats}</small></div>`;
    list.append(link);
    stop.link = link;
    picker.append(new Option(stop.name, stop.id));
  }
  const defaultRoute =
    kind === "rides" ? stops.find((stop) => stop.id === "lucerne") : stops[0];
  let lastRoute = defaultRoute;
  picker.onchange = () => select(picker.value);
  for (const [index, button] of explorer
    .querySelectorAll(".route-picker button")
    .entries()) {
    button.onclick = () =>
      select(
        stops[
          (stops.indexOf(lastRoute) + (index ? 1 : -1) + stops.length) %
            stops.length
        ].id,
      );
  }

  const locations = [...stops];
  if (nextRide)
    locations.push({
      lat: 57.4778,
      lng: -4.2247,
      name: "Next ride · Inverness",
    });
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
        html: cluster || first.id ? String(items.length) : "↗",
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
    else select("upcoming");
  }
  function showOverview() {
    if (!map) {
      map = L.map(mapBox, { scrollWheelZoom: false });
      map.zoomControl.setPosition("bottomright");
      const tiles = L.tileLayer(
        "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
          maxZoom: 19,
        },
      );
      tiles.on("load", () => {
        overviewHint = mapBox.querySelector(".leaflet-tile-loaded")
          ? "Choose a marker to see the route."
          : "Map tiles unavailable. Choose a numbered marker to see a route.";
        if (!mapBox.hidden)
          caption.querySelector("span").textContent = overviewHint;
      });
      tiles.addTo(map);
      const layer = L.layerGroup().addTo(map);
      map.on("zoomend", () => drawMarkers(layer));
    }
    map.invalidateSize();
    map.fitBounds(bounds, { padding: [30, 30], animate: false });
  }

  function showRecording(stop, embed = false) {
    if (!stop.strava) {
      interactive.hidden = true;
      const link = document.createElement("a");
      localLink(link, "globe", stop.id);
      link.className = "outing-photo";
      link.innerHTML = `<img src="${stop.photo.src}" alt="${stop.photo.caption}">`;
      link.style.setProperty("--photo", "url(" + stop.photo.thumb + ")");
      recording.replaceChildren(link);
      return;
    }
    interactive.hidden = !stop.interactive;
    interactive.textContent = embed ? "Route preview" : "Strava view";
    interactive.onclick = () => showRecording(stop, !embed);
    if (embed) {
      const frame = document.createElement("iframe");
      frame.title = stop.name + " on Strava";
      frame.loading = "lazy";
      frame.src =
        "https://strava-embeds.com/activity/" +
        stop.activityId +
        "?style=standard";
      recording.replaceChildren(frame);
      return;
    }
    const link = document.createElement("a");
    link.href = stop.strava;
    const status = document.createElement("span");
    status.textContent = "Loading route preview…";
    const image = new Image(1200, 630);
    image.onload = () => status.remove();
    image.alt = stop.name + " route on Strava";
    image.onerror = () => {
      if (!link.isConnected) return;
      // Strava preview tokens can expire; fall back to the trip photo
      // (still linking to Strava) instead of a blank unavailable panel.
      if (stop.photo?.src) {
        image.onerror = () => {
          image.remove();
          status.textContent = "Preview unavailable. Open the route on Strava ↗";
        };
        image.alt = stop.photo.caption || stop.name;
        image.classList.add("preview-fallback");
        status.textContent = "Route preview unavailable — open on Strava ↗";
        image.src = stop.photo.src;
      } else {
        image.remove();
        status.textContent = "Preview unavailable. Open the route on Strava ↗";
      }
    };
    link.append(status, image);
    recording.replaceChildren(link);
    image.src = "https://d3o5xota0a1fcr.cloudfront.net/v6/maps/" + stop.preview;
    if (!reduced.matches)
      image.animate([{ opacity: 0.4 }, { opacity: 1 }], 300);
  }

  const thumb = caption.querySelector(".route-thumb");
  let shown;
  function show(id, preserveSelection) {
    if (preserveSelection && shown !== undefined) return shown?.id;
    const current =
      id === "all" && window.L
        ? null
        : (stops.find((stop) => stop.id === id) ?? defaultRoute);
    if (shown === current) return current?.id;
    shown = current;
    for (const stop of stops) {
      if (stop === current) stop.link.setAttribute("aria-current", "location");
      else stop.link.removeAttribute("aria-current");
    }
    overview.setAttribute("aria-pressed", !current);
    overview.textContent = current ? "All locations" : "Back to route";
    mapBox.hidden = Boolean(current);
    recording.hidden = caption.querySelector(".route-links").hidden = !current;
    note.hidden = !current;
    note.textContent = current?.description ?? "";
    caption.querySelector("strong").textContent =
      current?.name ?? "All locations";
    caption.querySelector("span").textContent = current
      ? [current.date ?? current.photo?.date, current.stats]
          .filter(Boolean)
          .join(" · ")
      : overviewHint;
    thumb.hidden = !(current?.strava && current.photo);
    if (!thumb.hidden) {
      localLink(thumb, "globe", current.photo.id);
      thumb.innerHTML = `<img src="${current.photo.thumb}" alt="${current.photo.caption}">`;
    }
    if (current) {
      lastRoute = current;
      picker.value = current.id;
      pickerLabel.textContent = current.name;
      localLink(atlasLink, "globe", current.id);
      track.hidden = !current.strava;
      if (current.strava) track.href = current.strava;
      showRecording(current);
      if (list.scrollHeight > list.clientHeight) {
        const row = current.link.getBoundingClientRect();
        const box = list.getBoundingClientRect();
        if (row.top < box.top || row.bottom > box.bottom)
          list.scrollTop += row.top - box.top - (box.height - row.height) / 2;
      }
    } else {
      picker.selectedIndex = -1;
      pickerLabel.textContent = "Choose a route";
      recording.replaceChildren();
      interactive.hidden = true;
      showOverview();
    }
    return current?.id;
  }

  overview.hidden = !window.L;
  overview.onclick = () => select(mapBox.hidden ? "all" : lastRoute.id);
  return {
    show,
    destroy() {
      map?.remove();
    },
  };
}
