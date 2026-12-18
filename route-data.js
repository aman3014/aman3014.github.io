// Shared by the travel globe and route explorers. The coordinates are regional
// map markers. The preview keys refer to the public recordings on Strava.
export const routes = {
  windsor: {
    name: "Windsor",
    kind: "Ride",
    lat: 51.48,
    lng: -0.61,
    description: "A 54 km summer ride from London to Windsor.",
    code: "GB",
    distance: "54.17 km",
    ascent: "203 m",
    date: "1 Aug 2026",
    preview:
      "QY53DN5DVON2LFENCZHV3W6QRLPNHKTZDT4W4GZL23ACBCTCCKBD6JD3C6WINNYC7IKZKUEFSNWS3VN7MY7BUKQ=",
  },
  "cape-cod": {
    name: "Cape Cod",
    kind: "Ride",
    lat: 41.58,
    lng: -70.63,
    description: "A June ride along the Shining Sea Bikeway, 42.71 km in all.",
    code: "US",
    distance: "42.71 km",
    ascent: "110 m",
    date: "20 Jun 2026",
    preview:
      "4M26HRTNZRAEGCHNELCTXZPF343YCEKMELWIHGCUVZDYPREWI3AJQ5KA7HOZNNKXSZ3PQHER7AKWNMDAL4RP5GA=",
  },
  rheindamm: {
    name: "Rheindamm",
    kind: "Ride",
    lat: 47.24,
    lng: 9.55,
    description: "Day three on the bike took me along the Rhine, 66 km in all.",
    code: "LI",
    distance: "65.92 km",
    ascent: "555 m",
    date: "24 Aug 2025",
    preview:
      "TYLDYCVDKSRDJ7FFXQUSYSDE75DBRADDMUVZVWY2S256L54247TIVOSEUIQVW3QLARHLZVRDNT6XJLPA5RPUG===",
    interactive: true,
  },
  lucerne: {
    name: "Lucerne",
    kind: "Ride",
    lat: 47.05,
    lng: 8.31,
    description:
      "My longest ride so far, just over 100 km with 964 m of climbing.",
    code: "CH",
    distance: "100.58 km",
    ascent: "964 m",
    date: "23 Aug 2025",
    preview:
      "LAP2LCINEXDESX6FN6XTQZVUJ3ESCCY3M5S47PMVZICMDZLQWVUCBK3TU7ELVTPPP2CIKGXDQNDI52YXMNX7G===",
    interactive: true,
  },
  zurichsee: {
    name: "Zürichsee",
    kind: "Ride",
    lat: 47.24,
    lng: 8.68,
    description: "I rode 67 km by Lake Zurich the day before my Lucerne ride.",
    code: "CH",
    distance: "67.01 km",
    ascent: "225 m",
    date: "22 Aug 2025",
    preview:
      "JT272JYQITJTAWHI7TYRG7POOTJT2PJCBR723SIRPQVX4WQ6GOTUQVUVYYIOMCMY6YKNBSOZZBGQ5MZVF6Y76===",
    interactive: true,
  },
  "beaconsfield-marlow": {
    name: "Beaconsfield / Marlow",
    kind: "Ride",
    lat: 51.59,
    lng: -0.71,
    description:
      "Rolling through Buckinghamshire in March, with 409 m of climbing.",
    code: "GB",
    distance: "54.2 km",
    ascent: "409 m",
    date: "8 Mar 2025",
    // The public share card is unavailable, so use the map from the embed.
    preview:
      "TIPYDAXJITDE4AXWDRFSL3R3GIIYWBDVTLDSOE2T7UGES5JWIWSWAU4NG4MKCVUE7BPHPYSA7YUI4ZHZHLD7K===",

    interactive: true,
  },
  "congress-trail": {
    name: "Sequoia · Congress Trail",
    kind: "Hike",
    lat: 36.58,
    lng: -118.75,
    description: "Nearly seven kilometres on foot among the giant sequoias.",
    code: "US",
    distance: "6.88 km",
    ascent: "148 m",
    preview:
      "ZKCPKNYUR6HN72Q3TXQIXV2CMSESLV5N3XEJ2DXODHLEMF6WN7Z33Q6JJ4NJGD52XHWLVTD57V52I7OHKGCGZOQ=",
  },
  pinnacles: {
    name: "Pinnacles",
    kind: "Hike",
    lat: 36.4906,
    lng: -121.1825,
    description: "A 22 km day among California’s volcanic spires.",
    code: "US",
    distance: "22.09 km",
    ascent: "682 m",
    preview:
      "DVBI2FUITHIRCSO6C47CBCQI4M7KWGLRWMEFFKZIIW7BESY4QRFWU6IJHWOJRT4U3CAGVCP5HCYFCGRQPEH3IUH4",
  },
  beehive: {
    name: "Acadia · Beehive Trail",
    kind: "Hike",
    lat: 44.33,
    lng: -68.19,
    description: "A short, steep 4.58 km hike on the Maine coast.",
    code: "US",
    distance: "4.58 km",
    ascent: "173 m",
    preview:
      "DDTPEFEBXATJPBDKKOLFUXVP4XAB3L6D5TRJI4XRJIBQHSMHDP3WEOQTCHX5I3KWG5OU3J7DPTU36TVX3X3B3CA=",
  },
  "angels-landing": {
    name: "Zion · Angels Landing",
    kind: "Hike",
    lat: 37.2692,
    lng: -112.9469,
    description:
      "I climbed the chained ridge. My watch ran out of power on the way down.",
    code: "US",
    distance: "6.94 km",
    ascent: "489 m",
    note: "My watch died on the way back, so the recording ends early.",
    preview:
      "RXQ632JF2LZLKQFVZNWBLTPPRHVJVWAIKLLHWWUXHBW4W7R2TOQD6PTFKAGM7Z6EYMWZG2V4MERB2RK46JFTA===",
  },
  "the-narrows": {
    name: "Zion · The Narrows",
    kind: "Hike",
    lat: 37.3119,
    lng: -112.9479,
    description:
      "The Virgin River was the trail. GPS struggled in the canyon, so the 15 km estimate is rough.",
    code: "US",
    distance: "15.09 km",
    ascent: "154 m",
    note: "GPS reception was unreliable in the canyon. The recorded route and distance are approximate.",
    preview:
      "KXJSUG5A7DXCU55RZ5PPYOJTHUNG77X6OSED3P65XYPBA2JG4J2PFHASGUC6Y3SO3NZ75ZGY43LVGP6CP2WBI===",
  },
  "bryce-canyon": {
    name: "Bryce Canyon",
    kind: "Hike",
    lat: 37.593,
    lng: -112.187,
    description:
      "I linked Queens Trail, Navajo Loop and Wall Street in one 6.23 km hike.",
    code: "US",
    distance: "6.23 km",
    ascent: "278 m",
    preview:
      "INXBCP4NTK4AOJQQA5Z5PJR3IPM4UHTE7N5FLCA6DTW4Z5YITIPVEAWKGMDYMDXS63UHLBRJ2AYRGMGD4S3F2===",
  },
  "dead-giant": {
    name: "Yosemite · Dead Giant Tunnel Tree",
    kind: "Hike",
    lat: 37.76,
    lng: -119.81,
    description: "A shorter Yosemite outing, 3.4 km with 216 m of climbing.",
    code: "US",
    distance: "3.40 km",
    ascent: "216 m",
    preview:
      "YC4FWADJIVW5OPAKOTINGZGFVM5JO6SRCTKC4YKOAOIBLR4YWAS35DTXROAOFZ7EVEQKHHBBRPVHTTSVQQRX6===",
  },
  "mist-panorama": {
    name: "Yosemite · Mist and Panorama Trails",
    kind: "Hike",
    lat: 37.73,
    lng: -119.56,
    description:
      "My watch logged 30 km and 2,171 m of climbing before it died.",
    code: "US",
    distance: "30 km",
    ascent: "2,171 m",
    note: "My watch died during this hike, so the recording is incomplete.",
    preview:
      "N7YN2JY5TVGSSG3ARTEBCVIIQWOODOFDMHLWSLIPJ42UASSWLI6DYZHC6D7SBLHTSYGALWXKU6SF6EUFC6NUC===",
  },
};
