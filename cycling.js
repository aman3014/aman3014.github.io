if (window.L) {
  // Add activityId to a completed ride to display its public Strava embed.
  const stops = [
    {
      location: [51.48, -0.61],
      name: "Windsor",
      detail: "London Windsor · 54.17 km · 203 m ascent · 1 Aug 2026",
      activityId: "19555776198",
    },
    {
      location: [41.58, -70.63],
      name: "Cape Cod",
      detail: "Shining Sea Bikeway · 42.71 km · 110 m ascent · 20 Jun 2026",
      activityId: "19000926751",
    },
    {
      location: [47.24, 9.55],
      name: "Liechtenstein",
      detail:
        "Liechtenstein und Rheindamm · 65.92 km · 555 m ascent · 24 Aug 2025",
      activityId: "15570911140",
    },
    {
      location: [46.82, 8.23],
      name: "Switzerland",
      detail:
        "Grass is greener in Switzerland · 100.58 km · 964 m ascent · 23 Aug 2025",
      activityId: "15561991548",
      zoom: 7,
    },
    {
      location: [47.24, 8.68],
      name: "Zürichsee",
      detail: "Zürichsee · 67.01 km · 225 m ascent · 22 Aug 2025",
      activityId: "15548559549",
    },
    {
      location: [57.4778, -4.2247],
      name: "Inverness",
      detail: "Upcoming · Etape Loch Ness, 25 April 2027",
      upcoming: true,
    },
  ];
  const container = document.getElementById("map");
  container.replaceChildren();
  const map = L.map(container, { scrollWheelZoom: false });
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
  }).addTo(map);
  const controls = document.getElementById("places");
  const bounds = stops.map((stop) => stop.location);
  const padding = { padding: [30, 45] };
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function select(stop, button) {
    for (const item of controls.children)
      item.setAttribute("aria-pressed", item === button);
    document.getElementById("ride-info").textContent = stop
      ? stop.name + " · " + stop.detail
      : "Select a ride to see its distance, elevation and Strava activity.";
    window.showStravaActivity(
      document.getElementById("activity"),
      stop?.activityId,
    );
    map.stop();
    const motion = { animate: !reduced.matches, duration: 1.1 };
    if (stop) map.flyTo(stop.location, stop.zoom ?? 10, motion);
    else map.flyToBounds(bounds, { ...padding, ...motion });
  }
  function addButton(label, stop) {
    const button = document.createElement("button");
    button.textContent = label;
    button.addEventListener("click", () => select(stop, button));
    button.setAttribute("aria-pressed", !stop);
    controls.append(button);
    return button;
  }
  addButton("Overview");
  for (const stop of stops) {
    const label = stop.upcoming ? "Next · " + stop.name : stop.name;
    const button = addButton(label, stop);
    const marker = L.circleMarker(stop.location, {
      radius: 9,
      color: "#fff",
      weight: 3,
      fillColor: stop.upcoming ? "#b95524" : "#205a43",
      fillOpacity: 1,
    }).addTo(map);
    marker.bindTooltip(label).on("click", () => select(stop, button));
  }
  map.fitBounds(bounds, padding);
}
