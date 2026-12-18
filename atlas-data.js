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
        description:
          "My longest ride so far, just over 100 km with 964 m of climbing.",
        href: "https://www.strava.com/activities/15561991548",
      },
      {
        name: "Zürichsee",
        kind: "Ride",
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
        description:
          "Rolling through Buckinghamshire in March, with 409 m of climbing.",
        href: "https://www.strava.com/activities/13824714059",
      },
      {
        name: "Windsor",
        kind: "Ride",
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
        description:
          "My watch logged 30 km and 2,171 m of climbing before it died.",
        href: "https://www.strava.com/activities/14228978678",
      },
      {
        name: "Cape Cod",
        kind: "Ride",
        description:
          "A June ride along the Shining Sea Bikeway, 42.71 km in all.",
        href: "https://www.strava.com/activities/19000926751",
      },
      {
        name: "Acadia · Beehive Trail",
        kind: "Hike",
        description: "A short, steep 4.58 km hike on the Maine coast.",
        href: "https://www.strava.com/activities/19757519997",
      },
      {
        name: "Zion · Angels Landing",
        kind: "Hike",
        description:
          "I climbed the chained ridge. My watch ran out of power on the way down.",
        href: "https://www.strava.com/activities/15910628864",
      },
      {
        name: "Zion · The Narrows",
        kind: "Hike",
        description:
          "The Virgin River was the trail. GPS struggled in the canyon, so the 15 km estimate is rough.",
        href: "https://www.strava.com/activities/15894349490",
      },
      {
        name: "Bryce Canyon",
        kind: "Hike",
        description:
          "I linked Queens Trail, Navajo Loop and Wall Street in one 6.23 km hike.",
        href: "https://www.strava.com/activities/15882023567",
      },
      {
        name: "Pinnacles",
        kind: "Hike",
        description: "A 22 km day among California’s volcanic spires.",
        href: "https://www.strava.com/activities/20718633039",
      },
      {
        name: "Sequoia · Congress Trail",
        kind: "Hike",
        description:
          "Nearly seven kilometres on foot among the giant sequoias.",
        href: "https://www.strava.com/activities/20796427984",
      },
      {
        name: "Yosemite · Dead Giant Tunnel Tree",
        kind: "Hike",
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
