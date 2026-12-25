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
    name: "Liechtenstein · Rheindamm",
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
    date: "30 Oct 2026",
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
    date: "24 Oct 2026",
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
    date: "15 Aug 2026",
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
    date: "22 Sep 2025",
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
    date: "21 Sep 2025",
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
    date: "20 Sep 2025",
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
    date: "20 Apr 2025",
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
    date: "19 Apr 2025",
    preview:
      "N7YN2JY5TVGSSG3ARTEBCVIIQWOODOFDMHLWSLIPJ42UASSWLI6DYZHC6D7SBLHTSYGALWXKU6SF6EUFC6NUC===",
  },
  "seven-sisters": {
    name: "Seven Sisters",
    kind: "Hike",
    lat: 50.76,
    lng: 0.18,
    description:
      "From Seaford to Eastbourne along the chalk cliffs, with a detour inland to cross the Cuckmere at Exceat.",
    code: "GB",
    distance: "21.52 km",
    ascent: "609 m",
    date: "25 Aug 2024",
    preview:
      "MAQVVJW6YL33DUMO7L5QKOEXVDBGJ4KPP2VYZVOXUWOLYI2IZ55W262FOYUBEZDPXXDUFER4DT2P3DTWLY23I===",
  },
  "franconia-ridge": {
    name: "Franconia Ridge · Mount Lafayette",
    kind: "Hike",
    lat: 44.16,
    lng: -71.64,
    description:
      "The Franconia Ridge Loop in New Hampshire’s White Mountains took me over Mount Lafayette.",
    code: "US",
    distance: "18.38 km",
    ascent: "1,269 m",
    date: "14 Jun 2026",
    preview:
      "6KD4Z5J5GCVJZ4W3NFCIIBMATGM7GYQGXCHA5BJEMU6JSXN62Y4B2N4ZAMHFRFQAHTB5IMONVA7UNLT4WJCVUCY=",
  },
  snowdon: {
    name: "Snowdon (Yr Wyddfa)",
    kind: "Hike",
    lat: 53.07,
    lng: -4.08,
    description:
      "The last peak on the itinerary. By the time I got to Wales, I’d stopped watching the clock.",
    code: "GB",
    distance: "15.03 km",
    ascent: "979 m",
    date: "28 Jul 2025",
    preview:
      "RCAOUBITAEYFOMTHYKRT2MISNBCZTBUO2CNZII4MG4WJ6FK7VT77A54TNO6SZRQBVX22YEKX7SDIGSHOAANDI===",
  },
  "ben-nevis": {
    name: "Ben Nevis",
    kind: "Hike",
    lat: 56.8,
    lng: -5,
    description:
      "The first climb of my Three Peaks attempt. I twisted my ankle on the way down.",
    code: "GB",
    distance: "14.43 km",
    ascent: "1,116 m",
    date: "27 Jul 2025",
    preview:
      "KRNLFVBJYDL7YNHYY2K42SGUBLJH3NORXMS2CWSKVFBAYYS7JEOUTPMYQUA57BFRDRNEMNAT4MCDYJQNUOFC2===",
  },
  "ouse-valley": {
    name: "Ouse Valley Viaduct",
    kind: "Hike",
    lat: 51.03,
    lng: -0.11,
    description:
      "A spring walk through West Sussex to the brick arches of the Ouse Valley Viaduct.",
    code: "GB",
    distance: "11.68 km",
    ascent: "359 m",
    date: "12 Apr 2025",
    preview:
      "LJJXNPMFKU4OPCIQCFZ6NQHUZTJZTR4VYCG6WYF4RNFOG3C3VFMKKP24XPITEOHAN7E23RT4LCPYQWHH3JWYK===",
  },
  lakes: {
    name: "Zermatt · Five Lakes Trail",
    kind: "Hike",
    lat: 46.01,
    lng: 7.8,
    description:
      "The water was still enough to see the whole Matterhorn twice.",
    code: "CH",
    distance: "11.39 km",
    ascent: "264 m",
    date: "28 Sep 2026",
    preview:
      "GKVVLNRFQ3WJQQJ4ZJMI4LVNA6COSZBUVOLHKEAQWU4MDX6SP6QMRL4NMBTG5FXZJ3F3YY7X6DIOQA3V3G7QBSY=",
  },
  praiano: {
    name: "Amalfi Coast · Path of the Gods",
    kind: "Hike",
    lat: 40.62,
    lng: 14.5,
    description: "A stretch of the Amalfi Coast on foot, high above Praiano.",
    code: "IT",
    distance: "11.00 km",
    ascent: "498 m",
    date: "3 Aug 2024",
    preview:
      "IRD5NNOQQCLUMPWQQCN2MP4CK6X2W4KEVGXRWICLBTPSJEJJWLWLV5L5ESG227HLWI5SUZBMGCUQ3MPW27HYU===",
  },
  "box-hill": {
    name: "Box Hill",
    kind: "Hike",
    lat: 51.25,
    lng: -0.31,
    description:
      "A February walk in the Surrey Hills, with 432 metres of climbing around Box Hill.",
    code: "GB",
    distance: "10.71 km",
    ascent: "432 m",
    date: "16 Feb 2025",
    preview:
      "U66HK6SBUGCA5KIHIKDPGZR24PEFU27ODHC2Z5SRUXOV7B2BWKHU7IYH4I2J4JDUJTIVWAPRXJSRXG4KHJ5M4===",
  },
  "matterhorn-trails": {
    name: "Zermatt · Below the Matterhorn",
    kind: "Hike",
    lat: 46,
    lng: 7.72,
    description:
      "My first of two days hiking above Zermatt, a day before the Five Lakes Trail.",
    code: "CH",
    distance: "9.84 km",
    ascent: "520 m",
    date: "27 Sep 2026",
    preview:
      "PBNKHJX6RBPNEOWOKMQ63AZ5QJN3USMVCX4VXNQULQUCSGQTFCVYFMOMSPUOQOZGP2ZNHIQPC3UCCFPRDDYRH2Y=",
  },
};
