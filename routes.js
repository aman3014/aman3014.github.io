export function createExplorer(root, kind, stops, onNavigate) {
  const section = root.querySelector(".routes");
  const list = section.querySelector(".route-list");
  const explorer = section.querySelector(".explorer");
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
  explorer.insertAdjacentHTML(
    "beforeend",
    `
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

  let embedTimer;
  function resizeEmbed(event) {
    const frame = recording.querySelector("iframe");
    if (
      event.origin !== "https://strava-embeds.com" ||
      !frame ||
      event.source !== frame.contentWindow ||
      !Array.isArray(event.data)
    )
      return;
    const [, type, height] = event.data;
    if (
      type === "BROADCAST_IFRAME_HEIGHT" &&
      Number.isFinite(height) &&
      height > 0 &&
      height <= 1200
    )
      frame.style.height = Math.ceil(height) + "px";
  }
  window.addEventListener("message", resizeEmbed);

  function showRecording(stop) {
    if (!stop.strava) {
      const link = document.createElement("a");
      localLink(link, "globe", stop.id);
      link.className = "outing-photo";
      link.innerHTML = `<img src="${stop.photo.src}" alt="${stop.photo.caption}">`;
      link.style.setProperty("--photo", "url(" + stop.photo.thumb + ")");
      recording.replaceChildren(link);
      return;
    }
    // Strava's official embed. The previous preview used undocumented,
    // tokenised CloudFront map URLs copied from share cards; those keys
    // rotate/expire, which is why previews started failing.
    const frame = document.createElement("iframe");
    frame.title = stop.name + " on Strava";
    frame.loading = "lazy";
    frame.src =
      "https://strava-embeds.com/activity/" + stop.activityId + "?style=standard";
    // Cross-origin embeds give no reliable error event; if load never
    // fires, say so and link out instead of leaving a blank box.
    embedTimer = setTimeout(() => {
      if (frame.parentElement !== recording) return;
      const notice = document.createElement("p");
      notice.className = "embed-error";
      const link = document.createElement("a");
      link.href = stop.strava;
      link.textContent = "Strava embed didn’t load — view on Strava ↗";
      notice.append(link);
      recording.append(notice);
    }, 12000);
    frame.onload = () => {
      if (frame.parentElement !== recording) return;
      clearTimeout(embedTimer);
      recording.querySelector(".embed-error")?.remove();
    };
    recording.replaceChildren(frame);
  }

  const thumb = caption.querySelector(".route-thumb");
  let shown;
  function show(id, preserveSelection) {
    if (preserveSelection && shown !== undefined) return shown?.id;
    const found = stops.find((stop) => stop.id === id);
    if (id && id !== "all" && !found) {
      // Unknown deep link: report it, don't silently show the default route.
      shown = undefined;
      clearTimeout(embedTimer);
      for (const stop of stops) stop.link.removeAttribute("aria-current");
      mapBox.hidden = true;
      recording.hidden = false;
      caption.querySelector(".route-links").hidden = true;
      note.hidden = true;
      thumb.hidden = true;
      picker.selectedIndex = -1;
      pickerLabel.textContent = "Choose a route";
      caption.querySelector("strong").textContent = "Route not found";
      caption.querySelector("span").textContent =
        "No " + kind.slice(0, -1) + " matches “" + id + "”. Choose one from the list.";
      recording.replaceChildren();
      return id;
    }
    const current =
      id === "all" && window.L ? null : (found ?? defaultRoute);
    if (shown === current) return current?.id;
    clearTimeout(embedTimer);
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
      showOverview();
    }
    return current?.id;
  }

  overview.hidden = !window.L;
  overview.onclick = () => select(mapBox.hidden ? "all" : lastRoute.id);
  return {
    show,
    destroy() {
      clearTimeout(embedTimer);
      window.removeEventListener("message", resizeEmbed);
      map?.remove();
    },
  };
}
