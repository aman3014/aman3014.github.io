import { countries } from "./atlas-data.js?v=routes3";
import { photos } from "./atlas-photos.js?v=travel2";
import { routes } from "./route-data.js?v=routes3";
import { createExplorer } from "./routes.js?v=fallback1";
import { mountPassport } from "./passport.js?v=walks1";

function outings(kind, activePhoto) {
  const activity = kind === "rides" ? "Ride" : "Hike";
  const trips = Object.entries(routes)
    .filter(([, route]) => route.kind === activity)
    .map(([id, route]) => ({
      ...route,
      id,
      strava: "https://www.strava.com/activities/" + route.activityId,
      stats: route.distance + " · " + route.ascent + " ascent",
    }));
  if (kind === "hikes")
    trips.sort((a, b) => parseFloat(b.distance) - parseFloat(a.distance));
  for (const country of countries) {
    for (const place of country.places) {
      if (place.kind === activity && !routes[place.id])
        trips.push({ ...place, stats: country.name });
    }
  }
  for (const trip of trips)
    trip.photo =
      activePhoto?.placeId === trip.id
        ? activePhoto
        : photos.find((photo) => photo.placeId === trip.id);
  return trips;
}

// Totals from Strava’s My Activities, December 2026, including unfeatured trips.
const totals = {
  rides: { count: 26, distance: 754, longest: 100.58, gain: 4226 },
  hikes: { count: 18, distance: 219, longest: 30, gain: 10382 },
};

function routeStats(kind) {
  const { count, distance, longest, gain } = totals[kind];
  return `<div class="stats">
    <div><b>${count}</b><span>${kind} on <a href="https://www.strava.com/athletes/18685383">Strava ↗</a></span></div>
    <div><b>${distance} km</b><span>total distance</span></div>
    <div><b>${longest} km</b><span>longest ${kind === "rides" ? "ride" : "hike"}</span></div>
    <div><b>${gain.toLocaleString("en-GB")} m</b><span>elevation gain</span></div>
  </div>`;
}

const threePeaks = `<section id="three-peaks" aria-labelledby="peaks-title">
  <div>
    <span class="eyebrow">National Three Peaks Challenge · July 2025</span>
    <h2 id="peaks-title">Two out of <em>three</em></h2>
    <p>The plan was to climb the highest mountains in Scotland, England and Wales in 24 hours. I twisted my ankle on the way down from Ben Nevis and sat out Scafell Pike. That was the end of the challenge. The next day I climbed Snowdon without rushing.</p>
  </div>
  <div class="peaks">
    <a href="#hikes/ben-nevis">
      <svg viewBox="0 0 160 90" aria-hidden="true">
        <path d="M1 84 21 72 31 58 43 52 51 37 58 35 65 19 77 17 85 13 98 16 103 24 115 37 120 50 133 57 145 75 159 84Z"/>
        <path class="ridge" d="M9 84 42 61 53 42 61 39 68 22 83 17 73 29 76 34 64 58 68 46 55 55 40 76 45 65ZM65 84 85 57 89 38 96 29 98 41 94 39 91 60Z"/>
        <circle cx="85" cy="6" r="4"/>
      </svg>
      Ben Nevis ↑<small>27 July</small>
    </a>
    <div>
      <svg viewBox="0 0 160 90" aria-hidden="true">
        <path d="M1 84 24 71 32 58 43 60 55 49 62 38 75 34 81 29 93 32 108 48 113 47 121 60 130 63 138 75 159 84Z" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="5 4" stroke-linejoin="round"/>
      </svg>
      Scafell Pike<small>Sat out</small>
    </div>
    <a href="#hikes/snowdon">
      <svg viewBox="0 0 160 90" aria-hidden="true">
        <path d="M1 84 18 76 33 60 39 61 52 47 64 43 76 29 82 24 91 35 101 39 112 54 120 57 132 72 149 79 159 84Z"/>
        <path class="ridge" d="M12 84 35 65 42 65 56 50 65 47 81 29 75 46 68 51 56 72 59 59 43 70 38 77ZM79 84 90 60 89 41 95 54 97 52 112 75 98 61Z"/>
        <circle cx="82" cy="17" r="4"/>
      </svg>
      Snowdon ↑<small>28 July</small>
    </a>
  </div>
</section>`;

const upcoming = `<aside id="upcoming">
  <div>
    <small class="eyebrow">Next ride · 25 April 2027</small>
    <h2>Etape Loch Ness</h2>
  </div>
  <p>Starting in Inverness, I’ll ride 66 miles (106 km) around Loch Ness on closed roads.</p>
</aside>`;

export function mountRoutes(root, onNavigate) {
  let active, explorer;
  function destroy() {
    explorer?.destroy();
    explorer = active = null;
    root.replaceChildren();
  }
  function show(kind, id, activePhoto) {
    if (kind !== active) {
      destroy();
      active = kind;
      const rides = kind === "rides";
      const trips = outings(kind, activePhoto);
      root.innerHTML = `
        ${routeStats(kind)}
        <section class="routes ${kind}" tabindex="-1" aria-labelledby="route-title">
          <h2 id="route-title">Selected ${kind}</h2>
          <div class="route-actions">
            ${rides ? "" : `<a href="#hikes/three-peaks">Three Peaks ↓</a><a href="#hikes/passport">Park passport ↓</a>`}
            <button id="interactive" hidden></button>
            <button id="overview" aria-pressed="false">All locations</button>
          </div>
          <div class="explorer">
            <div class="route-list" role="group" aria-labelledby="route-title"></div>
          </div>
        </section>
        ${rides ? upcoming : `<div class="hike-notes">${threePeaks}</div>`}`;
      if (!rides) {
        mountPassport(root.querySelector(".hike-notes"));
        for (const link of root.querySelectorAll(
          ".hike-notes a, .route-actions a",
        )) {
          link.onclick = (event) => {
            if (
              event.metaKey ||
              event.ctrlKey ||
              event.shiftKey ||
              event.altKey
            )
              return;
            event.preventDefault();
            onNavigate("hikes", link.hash.split("/")[1]);
            if (link.closest(".hike-notes")) {
              const routes = root.querySelector(".routes");
              routes.focus({ preventScroll: true });
              routes.scrollIntoView({ block: "start" });
            }
          };
        }
      }
      explorer = createExplorer(root, kind, trips, onNavigate);
    }
    const target =
      ["passport", "three-peaks", "upcoming"].includes(id) &&
      root.querySelector("#" + id);
    const selected = explorer.show(id, Boolean(target));
    if (target) {
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: "start", behavior: "instant" });
    }
    return { selected, viewingSection: Boolean(target) };
  }
  return { show, destroy };
}
