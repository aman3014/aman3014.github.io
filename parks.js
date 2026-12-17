// Each hike links directly to its Strava recording when JavaScript is unavailable.
if (window.L) {
  const map = L.map("map", { scrollWheelZoom: false });
  const caption = document.querySelector("#location");
  const reset = document.querySelector("#overview");
  const activity = document.querySelector("#hike-activity");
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

    document.querySelector("#recording").hidden = !current;
    document.querySelector("#track").hidden = !current;
    if (current) {
      document.querySelector("#recording-title").textContent = current.name;
      document.querySelector("#recording-note").textContent =
        current.link.dataset.note ?? "";
    }
    window.showStravaActivity?.(
      activity,
      current?.link.pathname.split("/").pop(),
      document.querySelector("#strava-link"),
    );
    map.stop();
    if (!current) {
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
    map.flyTo(current.point, 13, {
      duration: 1.35,
      animate: !reducedMotion.matches,
    });
  }
  reset.addEventListener("click", () => selectHike(null));
  selectHike(null);
} else {
  document.querySelector(".atlas").hidden = true;
}
