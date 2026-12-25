// Each miniature is drawn inside a 100 × 100 circle.
const landscapes = {
  Acadia: {
    ink: "#195563",
    sky: "#d7e6df",
    rock: "#658f94",
    sun: 69,
    art: `<path fill="var(--rock)" d="M0 55 24 47 47 61 87 54 100 58V100H0Z"/>
      <path fill="var(--ink)" d="M0 44 22 47 29 55 40 53 58 69 47 72 69 82 100 87V100H0Z"/>
      <path fill="#fff7df" d="M27 53 30 27H39L42 55Z"/>
      <path fill="var(--ink)" d="M27 27V20L34 15 42 20V27ZM33 35H36V40H33ZM32 46H37V54H32Z"/>
      <path stroke="#fff7df" stroke-width="3" d="M30 23H39M66 63H88M53 67H74M75 72H99M63 77H80"/>
      <path d="M48 34q4 -2 7 2 3 -4 7 -2" fill="none" stroke="var(--ink)" stroke-width="2"/>`,
  },
  "Bryce Canyon": {
    ink: "#914127",
    sky: "#f9e6ba",
    rock: "#d88147",
    sun: 41,
    art: `<path fill="var(--rock)" d="M0 32H15V55L20 61 26 50 29 53 34 70 55 51 63 42 70 44 73 24 84 22 87 38 100 24V100H0Z"/>
      <path fill="var(--ink)" d="M0 55 13 59 19 70 22 63 25 34 21 30 24 24 33 24 36 29 32 35 35 59 38 64 42 46 40 42 46 36 51 41 48 46 51 71 54 74 60 38 57 31 60 27 66 27 70 32 66 40 70 63 74 69 80 55 78 49 85 44 90 49 86 55 89 68 100 64V100H0Z"/>
      <path fill="var(--rock)" d="M27 35 29 35 30 59 25 72ZM45 48 46 57 42 70ZM62 40 64 41 63 64 58 74ZM82 56 85 68 79 76Z"/>`,
  },
  "Death Valley": {
    ink: "#85452d",
    sky: "#fbe4ae",
    rock: "#d58d4b",
    sun: 66,
    art: `<path fill="var(--rock)" d="M0 48 22 27 43 49 56 40 75 54 100 31V100H0Z"/>
      <path fill="#ffce80" d="M0 61Q30 42 57 62T100 58V100H0Z"/>
      <path fill="var(--ink)" d="M0 86Q30 55 78 69Q45 67 40 84L100 73V100H0Z"/>`,
  },
  Everglades: {
    ink: "#17574b",
    sky: "#e7eabf",
    rock: "#76ada0",
    sun: 31,
    art: `<path fill="var(--rock)" d="M0 51H100V100H0Z"/>
      <path fill="var(--ink)" d="M0 49Q19 40 35 51L68 50 66 32Q40 32 56 22Q68 8 84 21Q104 34 73 32L76 50H100V58H0ZM0 72Q40 79 80 65Q54 80 100 78V100H0Z"/>
      <path stroke="#fff4cd" stroke-width="2" d="M19 62H42M25 67H36M49 83H70"/>`,
  },
  Pinnacles: {
    ink: "#754235",
    sky: "#f8e4c4",
    rock: "#c77951",
    sun: 28,
    art: `<path fill="var(--rock)" d="M0 53 17 44 25 48 37 70 51 57 69 47 87 54 100 43V100H0Z"/>
      <path fill="var(--ink)" d="M0 77 21 66 29 52 35 49 39 34 45 31 50 38 51 54 56 49 59 32 68 26 75 29 80 51 85 56 87 48 97 44 100 55V100H0Z"/>
      <path fill="var(--rock)" d="M66 30 72 31 73 54 64 70 67 49 63 43ZM41 36 45 34 47 42 39 61Z"/>
      <path fill="var(--ink)" d="M33 14Q48 14 54 20Q58 14 78 13L63 19 55 25 49 21Z"/>`,
  },
  Sequoia: {
    ink: "#215340",
    sky: "#e9e6bc",
    rock: "#769166",
    sun: 68,
    art: `<path fill="var(--rock)" d="M0 45 12 29 23 53 20 53 30 65 61 70 77 44 73 44 82 26 100 57V100H0Z"/>
      <path fill="var(--ink)" d="M0 84Q28 73 45 79T100 74V100H0ZM39 91 43 52 20 58 29 46 23 47 35 33 29 34 40 20 36 21 47 1 58 20 54 20 65 34 59 33 70 46 64 45 75 58 52 52 56 91Z"/>
      <path fill="var(--rock)" d="M46 49 49 78 45 87ZM19 84 21 67 12 71 22 51 33 71 24 67 26 84ZM79 85 80 62 71 66 83 43 95 66 85 62 88 85Z"/>`,
  },
  Yosemite: {
    ink: "#304c58",
    sky: "#d9e6df",
    rock: "#81999a",
    sun: 26,
    art: `<path fill="var(--rock)" d="M0 42 19 53 26 45 40 48Q42 19 61 17Q85 15 100 59V100H0Z"/>
      <path fill="var(--ink)" d="M0 41 19 48 30 62 41 54 43 33Q46 20 61 17L63 52 76 61 84 53 100 48V100H0Z"/>
      <path fill="var(--rock)" d="M57 24 55 50 44 59 50 43ZM0 60 33 77 55 73 82 64 100 69V100H0Z"/>
      <path fill="var(--ink)" d="M0 82 14 68 10 68 20 49 31 68 26 68 36 82 40 79 45 69 50 80 62 79 73 65 69 65 79 45 89 65 85 65 100 79V100H0Z"/>`,
  },
  Zion: {
    ink: "#873c28",
    sky: "#f7e3bc",
    rock: "#cb7143",
    sun: 51,
    art: `<path fill="var(--rock)" d="M0 25 22 20 30 32 34 48 44 47 51 64 62 54 69 34 82 32 100 25V100H0Z"/>
      <path fill="var(--ink)" d="M0 10 15 12 21 21 25 45 33 48 39 65 52 75 63 66 71 45 76 42 79 20 100 14V100H0Z"/>
      <path fill="var(--rock)" d="M11 20 16 27 19 54 29 60 15 57ZM81 26 87 22 85 48 73 63 79 45Z"/>
      <path fill="#f9d997" d="M54 72Q30 75 53 82T34 100H62Q81 88 59 81T54 72Z"/>`,
  },
};

function passportStamp(name) {
  const { ink, sky, rock, sun, art } = landscapes[name];
  const id = name.replaceAll(" ", "-");
  return `<svg aria-hidden="true" viewBox="-23 -23 146 146" style="--ink:${ink};--rock:${rock}">
    <defs>
      <clipPath id="scene-${id}"><circle cx="50" cy="50" r="50"/></clipPath>
      <path id="arc-${id}" d="M-6 50a56 56 0 0 1 112 0"/>
    </defs>
    <g fill="none" stroke="${ink}">
      <circle cx="50" cy="50" r="70" stroke-width="3"/>
      <circle cx="50" cy="50" r="66.5"/>
      <circle cx="50" cy="50" r="51.5" stroke-width="1.5"/>
    </g>
    <g fill="${ink}" font-family="Arial, sans-serif" font-weight="bold" font-size="9" letter-spacing="1.6" text-anchor="middle">
      <text><textPath href="#arc-${id}" startOffset="50%">★ NATIONAL PARK ★</textPath></text>
      <path id="bottom-${id}" d="M-12 50a62 62 0 0 0 124 0" fill="none"/>
      <text><textPath href="#bottom-${id}" startOffset="50%">— VISITED —</textPath></text>
    </g>
    <g clip-path="url(#scene-${id})">
      <rect width="100" height="100" fill="${sky}"/>
      <circle cx="${sun}" cy="29" r="12" fill="#eea345"/>
      ${art}
    </g>
  </svg>`;
}

export function mountPassport(root) {
  root.insertAdjacentHTML(
    "beforeend",
    `<section id="passport" aria-labelledby="passport-title">
  <span class="eyebrow">US national parks</span>
  <h2 id="passport-title">Park <em>passport</em></h2>
  <p>I hiked in six of the eight parks I visited. Death Valley and the Everglades were the exceptions. Pick a linked stamp to see the trail.</p>
  <div class="passport-progress">
    <progress
      max="63"
      value="8"
      aria-label="National parks visited"
    ></progress>
    <span>8 of 63 visited</span>
  </div>
  <div class="passport-tools" hidden>
    <div role="group" aria-label="Filter parks">
      <button type="button" data-filter="all" aria-pressed="false">
        All
      </button>
      <button type="button" data-filter="visited" aria-pressed="true">
        Visited
      </button>
      <button type="button" data-filter="remaining" aria-pressed="false">
        To go
      </button>
    </div>
    <input
      type="search"
      placeholder="Find a park"
      aria-label="Find a park"
    />
  </div>
  <p class="passport-results" role="status"></p>
  <ul class="passport-list">
    <li data-state="ME" class="visited" data-hike="beehive">Acadia</li>
    <li data-state="AS">American Samoa</li>
    <li data-state="UT">Arches</li>
    <li data-state="SD">Badlands</li>
    <li data-state="TX">Big Bend</li>
    <li data-state="FL">Biscayne</li>
    <li data-state="CO">Black Canyon of the Gunnison</li>
    <li data-state="UT" class="visited" data-hike="bryce-canyon">Bryce Canyon</li>
    <li data-state="UT">Canyonlands</li>
    <li data-state="UT">Capitol Reef</li>
    <li data-state="NM">Carlsbad Caverns</li>
    <li data-state="CA">Channel Islands</li>
    <li data-state="SC">Congaree</li>
    <li data-state="OR">Crater Lake</li>
    <li data-state="OH">Cuyahoga Valley</li>
    <li data-state="CA" class="visited">Death Valley</li>
    <li data-state="AK">Denali</li>
    <li data-state="FL">Dry Tortugas</li>
    <li data-state="FL" class="visited">Everglades</li>
    <li data-state="AK">Gates of the Arctic</li>
    <li data-state="MO">Gateway Arch</li>
    <li data-state="MT">Glacier</li>
    <li data-state="AK">Glacier Bay</li>
    <li data-state="AZ">Grand Canyon</li>
    <li data-state="WY">Grand Teton</li>
    <li data-state="NV">Great Basin</li>
    <li data-state="CO">Great Sand Dunes</li>
    <li data-state="TN · NC">Great Smoky Mountains</li>
    <li data-state="TX">Guadalupe Mountains</li>
    <li data-state="HI">Haleakalā</li>
    <li data-state="HI">Hawaiʻi Volcanoes</li>
    <li data-state="AR">Hot Springs</li>
    <li data-state="IN">Indiana Dunes</li>
    <li data-state="MI">Isle Royale</li>
    <li data-state="CA">Joshua Tree</li>
    <li data-state="AK">Katmai</li>
    <li data-state="AK">Kenai Fjords</li>
    <li data-state="CA">Kings Canyon</li>
    <li data-state="AK">Kobuk Valley</li>
    <li data-state="AK">Lake Clark</li>
    <li data-state="CA">Lassen Volcanic</li>
    <li data-state="KY">Mammoth Cave</li>
    <li data-state="CO">Mesa Verde</li>
    <li data-state="WA">Mount Rainier</li>
    <li data-state="WV">New River Gorge</li>
    <li data-state="WA">North Cascades</li>
    <li data-state="WA">Olympic</li>
    <li data-state="AZ">Petrified Forest</li>
    <li data-state="CA" class="visited" data-hike="pinnacles">Pinnacles</li>
    <li data-state="CA">Redwood</li>
    <li data-state="CO">Rocky Mountain</li>
    <li data-state="AZ">Saguaro</li>
    <li data-state="CA" class="visited" data-hike="congress-trail">Sequoia</li>
    <li data-state="VA">Shenandoah</li>
    <li data-state="ND">Theodore Roosevelt</li>
    <li data-state="VI">Virgin Islands</li>
    <li data-state="MN">Voyageurs</li>
    <li data-state="NM">White Sands</li>
    <li data-state="SD">Wind Cave</li>
    <li data-state="AK">Wrangell–St. Elias</li>
    <li data-state="WY · MT · ID">Yellowstone</li>
    <li data-state="CA" class="visited" data-hike="mist-panorama">Yosemite</li>
    <li data-state="UT" class="visited" data-hike="angels-landing">Zion</li>
  </ul>
</section>`,
  );
  const passport = root.querySelector("#passport");
  const parkList = passport.querySelector("ul");
  const entries = [...parkList.children].map((item) => {
    const name = item.textContent.trim();
    const visited = item.classList.contains("visited");
    if (item.dataset.hike) {
      const link = document.createElement("a");
      link.href = "#hikes/" + item.dataset.hike;
      link.innerHTML = passportStamp(name) + name;
      item.replaceChildren(link);
    } else if (visited)
      item.insertAdjacentHTML("afterbegin", passportStamp(name));
    const state = document.createElement("small");
    state.textContent = item.dataset.state;
    item.append(state);
    const status = document.createElement("span");
    status.className = "passport-status";
    status.textContent = visited ? "Visited" : "Not yet visited";
    item.append(status);
    return { item, name, visited };
  });
  // Keep the stamp collection together, then list the remaining parks alphabetically.
  const visits = entries.filter((entry) => entry.visited);
  parkList.prepend(...visits.map((entry) => entry.item));
  const progress = passport.querySelector("progress");
  progress.max = entries.length;
  progress.value = visits.length;
  progress.nextElementSibling.textContent = `${visits.length} of ${entries.length} visited`;
  const controls = passport.querySelector(".passport-tools");
  const buttons = controls.querySelectorAll("button");
  const search = controls.querySelector("input");
  const results = passport.querySelector(".passport-results");
  let filter = "visited";
  function showParks() {
    let count = 0;
    const query = search.value.trim().toLowerCase();
    for (const { item, name, visited } of entries) {
      const matches = filter === "all" || (filter === "visited") === visited;
      item.hidden = !matches || !name.toLowerCase().includes(query);
      if (!item.hidden) count++;
    }
    parkList.scrollTop = 0;
    results.textContent =
      !query && filter === "visited"
        ? ""
        : count === 0
          ? "No parks found. Try another name or filter."
          : count + (count === 1 ? " park" : " parks");
  }
  for (const button of buttons) {
    button.addEventListener("click", () => {
      filter = button.dataset.filter;
      buttons.forEach((other) =>
        other.setAttribute("aria-pressed", String(other === button)),
      );
      showParks();
    });
  }
  search.addEventListener("input", showParks);
  controls.hidden = false;
  showParks();
}
