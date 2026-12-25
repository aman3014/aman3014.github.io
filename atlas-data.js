import { journey } from "./journey.js?v=unified1";
import { routes } from "./route-data.js?v=unified1";

// Globe coordinates mark a featured stop in each country, not a GPS track.
export const countries = [
  ...journey.map(({ code, country, city, lat, lng, description }) => ({
    code,
    name: country,
    lived: true,
    lat,
    lng,
    places: [
      {
        name: city,
        description,
        href: code === "GB" ? "hobbies.html" : "/#journey",
      },
    ],
  })),
  {
    code: "AT",
    name: "Austria",
    lived: false,
    lat: 47.35,
    lng: 9.9,
    places: [
      {
        name: "Vorarlberg",
        kind: "Ride",
        id: "vorarlberg",
        lat: 47.35,
        lng: 9.9,
        description:
          "I crossed into Austria by bike and stopped for a photo at the border sign.",
        href: "hobbies.html",
      },
    ],
  },
  {
    code: "LI",
    name: "Liechtenstein",
    lived: false,
    lat: 47.24,
    lng: 9.55,
    places: [],
  },
  {
    code: "US",
    name: "United States",
    lived: false,
    lat: 37.73,
    lng: -119.56,
    places: [
      {
        name: "Everglades and Death Valley",
        description:
          "Two more stamps in my national park passport, both without a hike.",
        href: "national-parks.html#passport",
      },
    ],
  },
  {
    code: "NO",
    name: "Norway",
    lived: false,
    lat: 69.6,
    lng: 19.5,
    places: [
      {
        name: "Husky sledding",
        kind: "Sledding",
        id: "husky",
        // Regional camera target. No exact trail location recorded here.
        lat: 69.6,
        lng: 19.5,
        description: "A team of huskies on the snowy trails outside Tromsø.",
      },
    ],
  },
  {
    code: "PT",
    name: "Portugal",
    lived: false,
    lat: 38.7,
    lng: -9.1,
    places: [
      {
        name: "Skydiving in the Algarve",
        kind: "Skydiving",
        id: "algarve",
        lat: 37.2,
        lng: -8.2,
        description: "A tandem jump above the southern coast of Portugal.",
      },
    ],
  },
];

// Country centres provide camera targets, not inferred trip locations.
for (const [code, name, lat, lng] of [
  ["EG", "Egypt", 30, 31.1],
  ["TH", "Thailand", 15.9, 101],
  ["AE", "United Arab Emirates", 24, 54],
  ["BE", "Belgium", 50.6, 4.6],
  ["HR", "Croatia", 45.1, 15.2],
  ["CZ", "Czechia", 49.8, 15.5],
  ["DE", "Germany", 51, 10],
  ["HU", "Hungary", 47.2, 19.5],
  ["IT", "Italy", 40.6, 14.6],
  ["MC", "Monaco", 43.73, 7.42],
  ["NL", "Netherlands", 52.2, 5.3],
  ["ES", "Spain", 40.4, -3.7],
  ["VA", "Vatican City", 41.903, 12.453],
])
  countries.push({ code, name, lat, lng, lived: false, places: [] });

for (const [id, { code, kind, name, lat, lng, description }] of Object.entries(
  routes,
)) {
  const page = kind === "Ride" ? "hobbies.html" : "national-parks.html";
  countries
    .find((c) => c.code === code)
    .places.push({
      id,
      kind,
      name,
      lat,
      lng,
      description,
      href: page + "#" + id,
    });
}

// A null kind keeps a stop in the photo album without an activity marker.
const outings = [
  [
    "US",
    "waikiki",
    "Surf",
    "Surfing in Waikīkī",
    21.276,
    -157.83,
    "A break from ICML on the south shore of Oʻahu in July 2023.",
  ],
  [
    "US",
    "diamond-head",
    "Hike",
    "Diamond Head",
    21.26,
    -157.81,
    "Up the stairs to the crater rim, with Honolulu on one side and the Pacific on the other.",
  ],
  [
    "US",
    "icml-hawaii",
    null,
    "ICML 2023 · Honolulu",
    21.29,
    -157.84,
    "I was in Honolulu for the International Conference on Machine Learning at the Hawaiʻi Convention Center.",
    "https://icml.cc/Conferences/2023",
  ],
  [
    "AT",
    "icml-vienna",
    null,
    "ICML 2024 · Vienna",
    48.217,
    16.41,
    "A year after Honolulu, I went to Vienna for ICML at Messe Wien.",
    "https://icml.cc/Conferences/2024",
  ],
  [
    "EG",
    "sand",
    "Sandboarding",
    "Fayoum dunes",
    29.1,
    30.2,
    "On the dunes with a sandboard as the sun went down.",
  ],
  [
    "GB",
    "skye",
    "Hike",
    "Old Man of Storr",
    57.51,
    -6.18,
    "Up above the Sound of Raasay on the Isle of Skye.",
  ],
  [
    "GB",
    "loch",
    null,
    "Loch Dunvegan",
    57.45,
    -6.6,
    "Out on the water the day after the Storr hike.",
  ],
  [
    "GB",
    "studio",
    null,
    "Leavesden studio tour",
    51.69,
    -0.42,
    "A stop on the platform beside the Hogwarts Express.",
  ],
  [
    "FR",
    "palace",
    null,
    "Palace of Versailles",
    48.8,
    2.12,
    "Inside the Hall of Mirrors on a summer trip to France.",
  ],
  [
    "IN",
    "range",
    "Golf",
    "Golf near Ahmedabad",
    23.1,
    72.5,
    "A morning at the driving range, close to where I grew up.",
  ],
  [
    "CH",
    "lakes",
    "Hike",
    "Lakes above Zermatt",
    46.01,
    7.8,
    "The water was still enough to see the whole Matterhorn twice.",
  ],
  [
    "IT",
    "praiano",
    "Hike",
    "Above Praiano",
    40.62,
    14.5,
    "A stretch of the Amalfi Coast on foot, high above the water.",
  ],
  [
    "IT",
    "faraglioni",
    null,
    "Capri by boat",
    40.55,
    14.22,
    "A day on the water beneath the cliffs of Capri.",
  ],
  [
    "HR",
    "boardwalk",
    null,
    "Plitvice Lakes",
    44.88,
    15.61,
    "Following the wooden walkways past the waterfalls.",
  ],
  [
    "HR",
    "split-boat",
    null,
    "Sunset off Split",
    43.5,
    16.43,
    "An evening on the Adriatic after visiting Plitvice Lakes.",
  ],
  [
    "NL",
    "gardens",
    null,
    "Keukenhof",
    52.27,
    4.55,
    "The view across the tulip fields in April.",
  ],
  [
    "TH",
    "phang-nga",
    "Kayaking",
    "Kayaking in Phang Nga Bay",
    8.22,
    98.5,
    "From the kayak, the limestone cliffs seemed to rise straight out of the water.",
  ],
  [
    "ES",
    "tenerife",
    "Surf",
    "Surfing in Tenerife",
    28.06,
    -16.73,
    "Back on a board at Playa de las Américas, almost two years after Waikīkī.",
  ],
  [
    "AE",
    "dubai",
    null,
    "Palm Jumeirah",
    25.11,
    55.14,
    "Dubai from above, then back down to the waterfront.",
  ],
  [
    "ES",
    "mirador",
    null,
    "Mirador de San Nicolás",
    37.18,
    -3.59,
    "Looking across Granada at the Alhambra, a day before Málaga.",
  ],
];
export const photoNotes = new Map();
for (const [code, id, kind, name, lat, lng, description, href] of outings) {
  if (!kind) {
    photoNotes.set(id, { name, lat, lng, description, href });
    continue;
  }
  countries
    .find((country) => country.code === code)
    .places.push({ id, kind, name, lat, lng, description, href });
}
