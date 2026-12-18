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
        description:
          "My longest ride so far, just over 100 km with 964 m of climbing.",
        href: "https://www.strava.com/activities/15561991548",
      },
      {
        name: "Zürichsee",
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
          "Home since 2022. I work on reinforcement learning at Microsoft AI.",
        href: "index.html#work",
      },
      {
        name: "Beaconsfield / Marlow",
        description:
          "A March ride through Buckinghamshire, with 409 m of climbing over 54 km.",
        href: "https://www.strava.com/activities/13824714059",
      },
      {
        name: "Windsor",
        description: "I rode 54 km from London to Windsor in August 2026.",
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
        description:
          "The day after Lucerne, I rode another 66 km through Liechtenstein and along the Rhine.",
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
        name: "Yosemite",
        description:
          "I hiked the Mist and Panorama Trails. My watch recorded 30 km before it died.",
        href: "https://www.strava.com/activities/14228978678",
      },
      {
        name: "Zion",
        description:
          "Two very different hikes in one park, up to Angels Landing and through the Narrows.",
        href: "national-parks.html#hikes",
      },
      {
        name: "Cape Cod",
        description: "A June ride on the Shining Sea Bikeway, 42.71 km in all.",
        href: "https://www.strava.com/activities/19000926751",
      },
      {
        name: "National park passport",
        description:
          "Eight parks visited, with hikes in six of them. I also visited the Everglades and Death Valley.",
        href: "national-parks.html#passport",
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
  ["NO", "Norway", 69, 19],
  ["PT", "Portugal", 38.7, -9.1],
  ["ES", "Spain", 40.4, -3.7],
  ["VA", "Vatican City", 41.903, 12.453],
])
  countries.push({ code, name, lat, lng, lived: false, places: [] });
