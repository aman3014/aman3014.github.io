// Each hike links directly to its Strava recording when JavaScript is unavailable.
if (window.L) {
  const map = L.map("map", { scrollWheelZoom: false });
  const caption = document.querySelector("#location");
  const reset = document.querySelector("#overview");
  const trail = document.querySelector("#trail");
  const track = document.querySelector("#track");
  const note = document.querySelector("#recording-note");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
    maxZoom: 19,
  }).addTo(map);

  const hikes = Array.from(
    document.querySelectorAll(".hike"),
    (link, index) => {
      const point = L.latLng(+link.dataset.lat, +link.dataset.lng);
      const name = link.querySelector("strong").textContent;
      const icon = L.divIcon({
        className: "hike-pin",
        html: String(index + 1),
        iconSize: [30, 30],
      });
      const marker = L.marker(point, { icon, title: name }).addTo(map);
      marker.on("click", () => selectHike(index));
      link.addEventListener("click", (event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
          return;
        event.preventDefault();
        selectHike(index);
      });
      return { link, point, name, marker };
    },
  );

  function selectHike(index) {
    const current = hikes[index];
    hikes.forEach((hike) => {
      const selected = hike === current;
      if (selected) hike.link.setAttribute("aria-current", "location");
      else hike.link.removeAttribute("aria-current");
      hike.marker.getElement()?.classList.toggle("active", selected);
      hike.marker.setZIndexOffset(selected ? 1000 : 0);
    });
    caption.textContent = current?.name ?? "All hike locations";
    reset.hidden = !current;

    map.getContainer().hidden = Boolean(current);
    trail.hidden = track.hidden = !current;
    note.textContent = current?.link.dataset.note ?? "";
    note.hidden = !note.textContent;
    map.stop();
    if (!current) {
      map.invalidateSize();
      map.fitBounds(
        hikes.map((hike) => hike.point),
        { padding: [24, 24], animate: false },
      );
      return;
    }
    const list = current.link.parentElement;
    if (list.scrollWidth > list.clientWidth) {
      list.scrollLeft +=
        current.link.getBoundingClientRect().left -
        list.getBoundingClientRect().left;
    }
    trail.href = track.href = current.link.href;
    const image = new Image();
    image.alt = current.name + " — recorded route on Strava";
    image.src = current.link.dataset.route;
    trail.replaceChildren(image);
    if (!reducedMotion.matches)
      image.animate([{ opacity: 0 }, { opacity: 1 }], 350);
  }
  reset.addEventListener("click", () => selectHike(null));
  selectHike(0);
} else {
  document.querySelector(".atlas").hidden = true;
}
