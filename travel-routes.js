import { countries } from "./atlas-data.js?v=hikes2";
import { photos } from "./atlas-photos.js?v=travel2";
import { routes } from "./route-data.js?v=hikes2";
import { createExplorer } from "./routes.js?v=hikes1";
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
        <section class="routes" aria-labelledby="route-title">
          <h2 id="route-title">${rides ? "Selected rides" : "Hikes"}</h2>
          <div class="explorer">
            <div class="route-list" role="group" aria-labelledby="route-title"></div>
          </div>
        </section>
        ${rides ? upcoming : ""}`;
      if (!rides) mountPassport(root);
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
