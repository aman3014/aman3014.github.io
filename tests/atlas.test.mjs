import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { countries, photoNotes } from "../atlas-data.js";
import { photos } from "../atlas-photos.js";
import { routes } from "../route-data.js";

const pins = countries.flatMap(({ code, places }) =>
  places.filter((place) => place.kind).map((place) => ({ ...place, code })),
);
const pinsById = new Map(pins.map((pin) => [pin.id, pin]));

test("each trip has a unique globe marker and opens the right view", () => {
  assert.equal(pinsById.size, pins.length);
  for (const pin of pins) {
    if (!["Ride", "Hike"].includes(pin.kind)) continue;
    const view = pin.kind === "Ride" ? "rides" : "hikes";
    assert.equal(pin.href, "#" + view + "/" + pin.id);
    assert.ok(
      routes[pin.id] || photos.some((photo) => photo.placeId === pin.id),
      pin.id,
    );
  }
});

test("each recording has a unique Strava activity and matching marker", () => {
  const ids = new Set();
  for (const [id, route] of Object.entries(routes)) {
    assert.match(route.activityId, /^\d+$/, id);
    assert.ok(!ids.has(route.activityId), id);
    ids.add(route.activityId);
    assert.equal(pinsById.get(id)?.code, route.code, id);
    assert.equal(pinsById.get(id)?.kind, route.kind, id);
    assert.equal(pinsById.get(id)?.date, route.date, id);
  }
});

test("photo links resolve to a destination, a full image and a thumbnail", () => {
  assert.equal(new Set(photos.map((photo) => photo.id)).size, photos.length);
  for (const { code, id, placeId, src, thumb } of photos) {
    assert.ok(
      countries.some((country) => country.code === code),
      id,
    );
    if (placeId && !photoNotes.has(placeId)) {
      assert.equal(pinsById.get(placeId)?.code, code, id);
    }
    for (const asset of [src, thumb]) {
      assert.ok(existsSync(new URL("../" + asset, import.meta.url)), asset);
    }
  }
});
