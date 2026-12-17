import * as T from "./vendor/three.module.min.js";

// Public domain Natural Earth 1:110m land polygons.
const land = await fetch("./land.json").then((response) => response.json());
const canvas = document.querySelector("#globe");
const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
const scene = new T.Scene();
const camera = new T.OrthographicCamera(-1.12, 1.12, 1.12, -1.12, 0.1, 10);
camera.position.z = 4;
const globe = new T.Group();
scene.add(globe);
function point(lon, lat, r = 1.005) {
  return new T.Vector3().setFromSphericalCoords(
    r,
    T.MathUtils.degToRad(90 - lat),
    T.MathUtils.degToRad(lon),
  );
}
function line(points, color) {
  globe.add(
    new T.Line(
      new T.BufferGeometry().setFromPoints(points),
      new T.LineBasicMaterial({ color }),
    ),
  );
}
globe.add(
  new T.Mesh(
    new T.SphereGeometry(1, 96, 64),
    new T.MeshBasicMaterial({ color: 0x143e33 }),
  ),
);
for (let lon = -180; lon < 180; lon += 15)
  line(
    Array.from({ length: 91 }, (_, i) => point(lon, i * 2 - 90)),
    0x214e41,
  );
for (let lat = -75; lat <= 75; lat += 15)
  line(
    Array.from({ length: 181 }, (_, i) => point(i * 2 - 180, lat)),
    0x214e41,
  );
for (const { geometry } of land.features) {
  for (const ring of geometry.coordinates)
    line(
      ring.map(([lon, lat]) => point(lon, lat)),
      0xb5d3ae,
    );
}
const cities = [
  [72.57, 23.02],
  [5.78, 43.83],
  [6.63, 46.52],
  [-0.13, 51.51],
];
const stops = cities.map(([lon, lat]) => point(lon, lat, 1.02));
const legs = [];
const pins = [];
stops.forEach((position, i) => {
  const endpoint = i === 0 || i === stops.length - 1;
  const pin = new T.Mesh(
    new T.SphereGeometry(endpoint ? 0.021 : 0.012),
    new T.MeshBasicMaterial({ color: endpoint ? 0xffb066 : 0xffe2a8 }),
  );
  pin.position.copy(position);
  globe.add(pin);
  pins.push(pin);
  if (!i) return;
  const start = stops[i - 1];
  const control = start
    .clone()
    .add(position)
    .normalize()
    .multiplyScalar(1.04 + start.distanceTo(position) * 0.38);
  const curve = new T.QuadraticBezierCurve3(start, control, position);
  legs.push(curve);
  line(curve.getPoints(80), 0xffbe70);
});
globe.rotation.order = "XYZ";
globe.rotation.set(0.72, -0.46, 0);
const render = () => renderer.render(scene, camera);
canvas.hidden = false;
new ResizeObserver(() => {
  const size = canvas.clientWidth * Math.min(devicePixelRatio, 2);
  renderer.setSize(size, size, false);
  render();
}).observe(canvas);

const traveler = new T.Mesh(
  new T.SphereGeometry(0.018, 20, 16),
  new T.MeshBasicMaterial({ color: 0xfff7d6 }),
);
globe.add(traveler);
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const toggle = document.querySelector("#globe-toggle");
toggle.hidden = false;
let playing = !reduced.matches;
let visible = false;
let dragging = false;
let elapsed = 0;
let previous = 0;
let offset = 0;
let frame;
let velocity = 0;
let lastX = 0;
let lastMove = 0;
let zoomOut = 0;

// Give the long flight more time, then linger in London before looping.
const times = [0, 4.8, 6.5, 8.4];
function drawJourney() {
  const t = elapsed % 12;
  const phase = (t * Math.PI) / 6;
  const focus =
    (1 - zoomOut) *
    T.MathUtils.smootherstep(t, 3.1, 5.4) *
    (1 - T.MathUtils.smootherstep(t, 9, 12));
  // Centre the European stops before magnifying their short legs.
  globe.rotation.y =
    T.MathUtils.lerp(-0.68 - 0.28 * Math.cos(phase), -0.075, focus) + offset;
  globe.rotation.x = T.MathUtils.lerp(
    0.64 - 0.12 * Math.cos(phase),
    0.83,
    focus,
  );
  camera.zoom = 1 + 3.5 * focus;
  camera.updateProjectionMatrix();
  const markerScale = 1 / Math.sqrt(camera.zoom);
  pins.forEach((pin) => pin.scale.setScalar(markerScale));
  const leg = times.findIndex((end) => end > t) - 1;
  traveler.visible = leg >= 0;
  if (traveler.visible) {
    const fraction = (t - times[leg]) / (times[leg + 1] - times[leg]);
    legs[leg].getPointAt(
      T.MathUtils.smootherstep(fraction, 0, 1),
      traveler.position,
    );
    traveler.scale.setScalar(markerScale * Math.min(1, t * 3, (8.4 - t) * 3));
  }
  render();
}
function animate(now) {
  const dt = previous ? Math.min(now - previous, 80) / 1000 : 0;
  if (Math.abs(velocity) > 0.2) {
    // Integrate exponential friction independently of display refresh rate.
    const decay = Math.exp(-1.35 * dt);
    offset += (velocity * (1 - decay)) / 1.35;
    velocity *= decay;
    zoomOut = T.MathUtils.damp(zoomOut, 1, 6, dt);
  } else {
    velocity = 0;
    // Return by the shortest arc, even after several full turns.
    offset = T.MathUtils.damp(
      Math.atan2(Math.sin(offset), Math.cos(offset)),
      0,
      2.8,
      dt,
    );
    zoomOut = T.MathUtils.damp(zoomOut, 0, 2.8, dt);
    elapsed += dt;
  }
  previous = now;
  drawJourney();
  frame = requestAnimationFrame(animate);
}
function syncPlayback() {
  cancelAnimationFrame(frame);
  previous = 0;
  toggle.textContent = playing ? "Pause globe" : "Play globe";
  if (playing && visible && !dragging && !document.hidden)
    frame = requestAnimationFrame(animate);
}
toggle.onclick = () => {
  velocity = 0;
  playing = !playing;
  syncPlayback();
};
reduced.onchange = () => {
  velocity = 0;
  playing = !reduced.matches;
  syncPlayback();
};
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  syncPlayback();
}).observe(canvas);
document.addEventListener("visibilitychange", syncPlayback);
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  velocity = 0;
  lastX = e.clientX;
  lastMove = e.timeStamp;
  dragging = true;
  syncPlayback();
};
canvas.onpointerup = (e) => {
  if (
    e.timeStamp - lastMove > 85 ||
    !playing ||
    reduced.matches ||
    Math.abs(velocity) < 3
  )
    velocity = 0;
  else velocity = T.MathUtils.clamp(velocity * 2.4, -32, 32);
};
canvas.onpointercancel = () => {
  velocity = 0;
};
canvas.onlostpointercapture = () => {
  dragging = false;
  syncPlayback();
};
canvas.onpointermove = (e) => {
  if (!canvas.hasPointerCapture(e.pointerId)) return;
  const delta =
    ((e.clientX - lastX) * Math.PI) / Math.max(canvas.clientWidth * 0.7, 1);
  const ms = Math.max(5, e.timeStamp - lastMove);
  velocity = T.MathUtils.lerp(
    ms > 85 ? 0 : velocity,
    (delta * 1000) / ms,
    0.65,
  );
  offset += delta / camera.zoom;
  lastX = e.clientX;
  lastMove = e.timeStamp;
  drawJourney();
};
drawJourney();
syncPlayback();
