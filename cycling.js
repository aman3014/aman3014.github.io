if (window.L) {
  // Strava’s public map previews preserve the visible portion of each ride.
  const stops = [
    {
      location: [51.48, -0.61],
      name: "Windsor",
      distance: "54.17 km",
      ascent: "203 m",
      date: "1 Aug 2026",
      activityId: "19555776198",
      route:
        "https://d3o5xota0a1fcr.cloudfront.net/v6/maps/QY53DN5DVON2LFENCZHV3W6QRLPNHKTZDT4W4GZL23ACBCTCCKBD6JD3C6WINNYC7IKZKUEFSNWS3VN7MY7BUKQ=",
    },
    {
      location: [41.58, -70.63],
      name: "Cape Cod",
      distance: "42.71 km",
      ascent: "110 m",
      date: "20 Jun 2026",
      activityId: "19000926751",
      route:
        "https://d3o5xota0a1fcr.cloudfront.net/v6/maps/4M26HRTNZRAEGCHNELCTXZPF343YCEKMELWIHGCUVZDYPREWI3AJQ5KA7HOZNNKXSZ3PQHER7AKWNMDAL4RP5GA=",
    },
    {
      location: [47.24, 9.55],
      name: "Liechtenstein",
      detail:
        "Liechtenstein und Rheindamm · 65.92 km · 555 m ascent · 24 Aug 2025",
      activityId: "15570911140",
      route:
        "https://d3o5xota0a1fcr.cloudfront.net/v6/maps/TYLDYCVDKSRDJ7FFXQUSYSDE75DBRADDMUVZVWY2S256L54247TIVOSEUIQVW3QLARHLZVRDNT6XJLPA5RPUG===",
    },
    {
      location: [47.05, 8.31],
      name: "Lucerne",
      detail: "100.58 km · 964 m ascent · 23 Aug 2025",
      activityId: "15561991548",
      route:
        "https://d3o5xota0a1fcr.cloudfront.net/v6/maps/LAP2LCINEXDESX6FN6XTQZVUJ3ESCCY3M5S47PMVZICMDZLQWVUCBK3TU7ELVTPPP2CIKGXDQNDI52YXMNX7G===",
    },
    {
      location: [47.24, 8.68],
      name: "Zürichsee",
      detail: "Zürichsee · 67.01 km · 225 m ascent · 22 Aug 2025",
      activityId: "15548559549",
      route:
        "https://d3o5xota0a1fcr.cloudfront.net/v6/maps/JT272JYQITJTAWHI7TYRG7POOTJT2PJCBR723SIRPQVX4WQ6GOTUQVUVYYIOMCMY6YKNBSOZZBGQ5MZVF6Y76===",
    },
    {
      location: [51.59, -0.71],
      name: "Beaconsfield / Marlow",
      detail: "54.2 km · 409 m ascent · 8 Mar 2025",
      activityId: "13824714059",
      route:
        "https://d3o5xota0a1fcr.cloudfront.net/v6/maps/Q7D25LITP4CWVBDFNKEGDT5ZIZRXDPZLGY67VIZI75HU6H5UMYEBLG3PDFRLRKM54GYJKJVBQ43CO2GT5FC3Q===",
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
  const route = document.querySelector("#route");
  const preview = route.querySelector("img");
  preview.onerror = () => {
    preview.hidden = true;
    route.querySelector("span").hidden = false;
  };
  function select(stop, button) {
    for (const item of controls.children)
      item.setAttribute("aria-pressed", item === button);
    const info = document.getElementById("ride-info");
    const embedded = window.showStravaActivity(
      document.getElementById("activity"),
      stop?.activityId,
      route,
    );
    info.hidden = Boolean(embedded || stop?.route);
    info.textContent =
      stop?.detail ?? "Choose a ride to see its route and stats.";
    map.stop();
    container.hidden = Boolean(stop?.route);
    route.hidden = embedded || !stop?.route;
    if (embedded) return;
    if (stop?.route) {
      route.querySelector("strong").textContent = stop.name;
      route.querySelector("time").textContent = stop.date;
      route.querySelector(".distance").textContent = stop.distance;
      route.querySelector(".ascent").textContent = stop.ascent;
      preview.hidden = false;
      route.querySelector("span").hidden = true;
      preview.alt = stop.name + " cycling route as shared on Strava";
      preview.src = stop.route;
      if (!reduced.matches)
        preview.animate([{ opacity: 0.4 }, { opacity: 1 }], 350);
      return;
    }
    map.invalidateSize();
    const motion = { animate: !reduced.matches, duration: 1.1 };
    if (stop) map.flyTo(stop.location, 10, motion);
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
  controls.children[
    stops.findIndex((stop) => stop.name === "Beaconsfield / Marlow") + 1
  ].click();
}
