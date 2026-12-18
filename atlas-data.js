// Globe coordinates mark a featured stop in each country, not a GPS track.
export const countries = [
  {
    code: "IN",
    name: "India",
    lived: true,
    lat: 23.02,
    lng: 72.57,
    places: [
      {
        name: "Ahmedabad",
        description: "I grew up here and lived in India until I was 15.",
        href: "index.html#journey",
      },
    ],
  },
  {
    code: "FR",
    name: "France",
    lived: true,
    lat: 43.83,
    lng: 5.78,
    places: [
      {
        name: "Manosque",
        description:
          "I moved here from Ahmedabad and finished school in southern France.",
        href: "index.html#journey",
      },
    ],
  },
  {
    code: "CH",
    name: "Switzerland",
    lived: true,
    lat: 46.52,
    lng: 6.63,
    places: [
      {
        name: "Lausanne",
        description: "I came to Lausanne to study computer science at EPFL.",
        href: "index.html#journey",
      },
      {
        name: "Lucerne",
        kind: "Ride",
        id: "lucerne",
        lat: 47.05,
        lng: 8.31,
        description:
          "My longest ride so far, just over 100 km with 964 m of climbing.",
        href: "https://www.strava.com/activities/15561991548",
      },
      {
        name: "Zürichsee",
        kind: "Ride",
        id: "zurichsee",
        lat: 47.24,
        lng: 8.68,
        description:
          "I rode 67 km by Lake Zurich the day before my Lucerne ride.",
        href: "https://www.strava.com/activities/15548559549",
      },
    ],
  },
  {
    code: "GB",
    name: "United Kingdom",
    lived: true,
    lat: 51.51,
    lng: -0.13,
    places: [
      {
        name: "London",
        description:
          "Home since 2022, and the starting point for rides out of the city.",
        href: "hobbies.html",
      },
      {
        name: "Beaconsfield / Marlow",
        kind: "Ride",
        id: "beaconsfield-marlow",
        lat: 51.59,
        lng: -0.71,
        description:
          "Rolling through Buckinghamshire in March, with 409 m of climbing.",
        href: "https://www.strava.com/activities/13824714059",
      },
      {
        name: "Windsor",
        kind: "Ride",
        id: "windsor",
        lat: 51.48,
        lng: -0.61,
        description: "A 54 km summer ride from London to Windsor.",
        href: "https://www.strava.com/activities/19555776198",
      },
    ],
  },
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
    places: [
      {
        name: "Rheindamm",
        kind: "Ride",
        id: "rheindamm",
        lat: 47.24,
        lng: 9.55,
        description:
          "Day three on the bike took me along the Rhine, 66 km in all.",
        href: "https://www.strava.com/activities/15570911140",
      },
    ],
  },
  {
    code: "US",
    name: "United States",
    lived: false,
    lat: 37.73,
    lng: -119.56,
    places: [
      {
        name: "Yosemite · Mist and Panorama Trails",
        kind: "Hike",
        id: "mist-panorama",
        lat: 37.73,
        lng: -119.56,
        description:
          "My watch logged 30 km and 2,171 m of climbing before it died.",
        href: "https://www.strava.com/activities/14228978678",
      },
      {
        name: "Cape Cod",
        kind: "Ride",
        id: "cape-cod",
        lat: 41.58,
        lng: -70.63,
        description:
          "A June ride along the Shining Sea Bikeway, 42.71 km in all.",
        href: "https://www.strava.com/activities/19000926751",
      },
      {
        name: "Acadia · Beehive Trail",
        kind: "Hike",
        id: "beehive",
        lat: 44.33,
        lng: -68.19,
        description: "A short, steep 4.58 km hike on the Maine coast.",
        href: "https://www.strava.com/activities/19757519997",
      },
      {
        name: "Zion · Angels Landing",
        kind: "Hike",
        id: "angels-landing",
        lat: 37.2692,
        lng: -112.9469,
        description:
          "I climbed the chained ridge. My watch ran out of power on the way down.",
        href: "https://www.strava.com/activities/15910628864",
      },
      {
        name: "Zion · The Narrows",
        kind: "Hike",
        id: "the-narrows",
        lat: 37.3119,
        lng: -112.9479,
        description:
          "The Virgin River was the trail. GPS struggled in the canyon, so the 15 km estimate is rough.",
        href: "https://www.strava.com/activities/15894349490",
      },
      {
        name: "Bryce Canyon",
        kind: "Hike",
        id: "bryce-canyon",
        lat: 37.593,
        lng: -112.187,
        description:
          "I linked Queens Trail, Navajo Loop and Wall Street in one 6.23 km hike.",
        href: "https://www.strava.com/activities/15882023567",
      },
      {
        name: "Pinnacles",
        kind: "Hike",
        id: "pinnacles",
        lat: 36.4906,
        lng: -121.1825,
        description: "A 22 km day among California’s volcanic spires.",
        href: "https://www.strava.com/activities/20718633039",
      },
      {
        name: "Sequoia · Congress Trail",
        kind: "Hike",
        id: "congress-trail",
        lat: 36.58,
        lng: -118.75,
        description:
          "Nearly seven kilometres on foot among the giant sequoias.",
        href: "https://www.strava.com/activities/20796427984",
      },
      {
        name: "Yosemite · Dead Giant Tunnel Tree",
        kind: "Hike",
        id: "dead-giant",
        lat: 37.76,
        lng: -119.81,
        description:
          "A shorter Yosemite outing, 3.4 km with 216 m of climbing.",
        href: "https://www.strava.com/activities/14236914374",
      },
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
    "ao-nang",
    null,
    "Ao Nang",
    8.03,
    98.82,
    "A break overlooking the limestone cliffs of Krabi.",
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
