import { countries } from "./atlas-data.js?v=hikes2";
import { photos } from "./atlas-photos.js?v=travel2";
import { routes } from "./route-data.js?v=hikes2";
import { createExplorer } from "./routes.js?v=peaks1";
import { mountPassport } from "./passport.js?v=travel1";

const activities = {
  "seven-sisters": "12241181401",
  "franconia-ridge": "18920973930",
  snowdon: "15261595745",
  "ben-nevis": "15252602375",
  "ouse-valley": "14157410316",
  lakes: "20362529995",
  praiano: "12057947542",
  "box-hill": "13645265033",
  "matterhorn-trails": "20350080200",
  windsor: "19555776198",
  "cape-cod": "19000926751",
  rheindamm: "15570911140",
  lucerne: "15561991548",
  zurichsee: "15548559549",
  "beaconsfield-marlow": "13824714059",
  "congress-trail": "20796427984",
  pinnacles: "20718633039",
  beehive: "19757519997",
  "angels-landing": "15910628864",
  "the-narrows": "15894349490",
  "bryce-canyon": "15882023567",
  "dead-giant": "14236914374",
  "mist-panorama": "14228978678",
};

function outings(kind) {
  const activity = kind === "rides" ? "Ride" : "Hike";
  const trips = Object.entries(routes)
    .filter(([, route]) => route.kind === activity)
    .map(([id, route]) => ({
      ...route,
      id,
      strava: "https://www.strava.com/activities/" + activities[id],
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
    trip.photo = photos.find((photo) => photo.placeId === trip.id);
  return trips;
}

function summary(rides, trips) {
  return rides
    ? `<div><b>26</b><span>rides on <a href="https://www.strava.com/athletes/18685383">Strava ↗</a></span></div>
       <div><b>754 km</b><span>total distance</span></div>
       <div><b>100.58 km</b><span>longest ride</span></div>`
    : `<div><b>${trips.length}</b><span>hikes</span></div>
       <div><b id="hike-count">${trips.filter((t) => t.strava).length}</b><span>recorded routes</span></div>
       <div><b id="park-count"></b><span><a href="#hikes/passport">US parks visited ↓</a></span></div>`;
}

const threePeaks = `<section class="three-peaks" aria-labelledby="peaks-title">
  <div>
    <span class="eyebrow">National Three Peaks Challenge · July 2025</span>
    <h2 id="peaks-title">Two out of <em>three</em></h2>
    <p>The plan was to climb the highest mountains in Scotland, England and Wales in 24 hours. I twisted my ankle on the way down from Ben Nevis and sat out Scafell Pike. That was the end of the challenge. The next day I climbed Snowdon at my usual pace.</p>
  </div>
  <div class="peaks">
    <a href="#hikes/ben-nevis">
      <svg viewBox="0 0 160 90" aria-hidden="true">
        <path d="M1 84 21 72 31 58 43 52 51 37 58 35 65 19 77 17 85 13 98 16 103 24 115 37 120 50 133 57 145 75 159 84Z"/>
        <path class="ridge" d="M9 84 42 61 53 42 61 39 68 22 83 17 73 29 76 34 64 58 68 46 55 55 40 76 45 65ZM65 84 85 57 89 38 96 29 98 41 94 39 91 60Z"/>
        <circle cx="85" cy="6" r="4"/>
      </svg>
      Ben Nevis ↘<small>27 July</small>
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
      Snowdon ↘<small>28 July</small>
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
  function show(kind, id) {
    if (kind !== active) {
      destroy();
      active = kind;
      const rides = kind === "rides";
      const trips = outings(kind);
      root.innerHTML = `
        <div class="stats">${summary(rides, trips)}</div>
        ${rides ? "" : threePeaks}
        <section class="routes" aria-labelledby="route-title">
          <h2 id="route-title">${rides ? "Selected rides" : "Hikes"}</h2>
          <div class="explorer">
            <div class="route-list" role="group" aria-labelledby="route-title"></div>
          </div>
        </section>
        ${rides ? upcoming : ""}`;
      if (!rides) {
        mountPassport(root);
        for (const link of root.querySelectorAll(".peaks a")) {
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
            root.querySelector(".routes").scrollIntoView({ block: "start" });
          };
        }
      }
      explorer = createExplorer(root, kind, trips, onNavigate);
    }
    explorer.show(id);
    if (id === "passport" || id === "upcoming")
      root
        .querySelector("#" + id)
        ?.scrollIntoView({ block: "start", behavior: "instant" });
    return root.querySelector("[data-route][aria-current]")?.dataset.route;
  }
  return { show, destroy };
}
