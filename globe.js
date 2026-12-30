import { journey } from "./journey.js?v=unified1";
import * as T from "./vendor/three.module.min.js";

// Public domain Natural Earth 1:110m land polygons.
const land = await fetch("./land.json", {
  signal: AbortSignal.timeout(15000),
}).then((response) => {
  if (!response.ok) throw new Error("land.json: HTTP " + response.status);
  return response.json();
});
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
const stops = journey.map(({ lat, lng }) => point(lng, lat, 1.02));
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
const labels = [...document.querySelectorAll(".journey-globe .city")];
const locations = stops.map((stop, index) => [stop, labels[index]]);
const projected = new T.Vector3();
function render() {
  if (renderer.getContext().isContextLost()) return;
  renderer.render(scene, camera);
  for (const [stop, label] of locations) {
    projected.copy(stop).applyMatrix4(globe.matrixWorld);
    const behind = projected.z <= 0;
    projected.project(camera);
    label.hidden =
      behind || Math.abs(projected.x) > 0.8 || Math.abs(projected.y) > 0.76;
    if (label.hidden) continue;
    label.style.left = (projected.x + 1) * 50 + "%";
    label.style.top = (1 - projected.y) * 50 + "%";
    if (label.classList.contains("start"))
      label.style.translate = projected.x < -0.28 ? "50% 0" : "none";
    // The two nearby European labels sit on opposite sides of their pins.
    if (label.classList.contains("manosque") && projected.x < -0.4)
      label.hidden = true;
    if (label.classList.contains("lausanne") && projected.x > 0.4)
      label.hidden = true;
  }
}
const container = canvas.parentElement;
canvas.addEventListener("webglcontextlost", () => {
  container.classList.remove("ready");
  for (const [, label] of locations) {
    label.hidden = false;
    label.removeAttribute("style");
  }
});
canvas.addEventListener("webglcontextrestored", () => {
  render();
  container.classList.add("ready");
});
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
let intro = !reduced.matches;
let visible = false;
let dragging = false;
let elapsed = 0;
let previous = 0;

let frame;
let velocity = 0;
let lastX = 0;
let lastMove = 0;

// Give the long flight more time, then linger in London before handing over control.
const times = [0, 4.8, 6.5, 8.4];
function drawJourney() {
  const t = elapsed;
  // Start and finish on the same four-city view as the static globe.
  // Pan towards Europe before zooming so Manosque stays inside the left edge.
  const zoomOut = T.MathUtils.smootherstep(t, 9, 12);
  const pan = T.MathUtils.smootherstep(t, 0, 5.4) * (1 - zoomOut);
  const focus = T.MathUtils.smootherstep(t, 3.1, 5.4) * (1 - zoomOut);
  globe.rotation.y = T.MathUtils.lerp(-0.46, -0.075, pan);
  globe.rotation.x = T.MathUtils.lerp(0.72, 0.83, pan);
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
function finishIntro() {
  intro = false;
  elapsed = 12;
  drawJourney();
  canvas.style.cursor = "grab";
  canvas.tabIndex = 0;
}

function animate(now) {
  const dt = previous ? Math.min(now - previous, 80) / 1000 : 0;
  previous = now;
  if (intro) {
    elapsed += dt;
    if (elapsed >= 12) return finishIntro();
    drawJourney();
  } else {
    const decay = Math.exp(-1.35 * dt);
    globe.rotation.y += (velocity * (1 - decay)) / 1.35;
    velocity *= decay;
    render();
    if (Math.abs(velocity) < 0.025) {
      velocity = 0;
      return;
    }
  }
  frame = requestAnimationFrame(animate);
}
function syncPlayback() {
  cancelAnimationFrame(frame);
  previous = 0;
  if ((intro || velocity) && visible && !dragging && !document.hidden)
    frame = requestAnimationFrame(animate);
}
reduced.onchange = () => {
  if (!reduced.matches) return;
  velocity = 0;
  if (intro) finishIntro();
  syncPlayback();
};
new IntersectionObserver((entries) => {
  visible = entries.at(-1).isIntersecting;
  syncPlayback();
}).observe(canvas);
document.addEventListener("visibilitychange", syncPlayback);
canvas.onpointerdown = (e) => {
  if (intro || dragging) return;
  canvas.setPointerCapture(e.pointerId);
  canvas.style.cursor = "grabbing";
  velocity = 0;
  lastX = e.clientX;
  lastMove = e.timeStamp;
  dragging = true;
  syncPlayback();
};
canvas.onpointerup = (e) => {
  if (!dragging || !canvas.hasPointerCapture(e.pointerId)) return;
  if (e.timeStamp - lastMove > 85 || reduced.matches || Math.abs(velocity) < 3)
    velocity = 0;
  else velocity = T.MathUtils.clamp(velocity * 2.4, -32, 32);
};
canvas.onpointercancel = () => {
  velocity = 0;
};
canvas.onlostpointercapture = () => {
  dragging = false;
  canvas.style.cursor = "grab";
  syncPlayback();
};
canvas.onpointermove = (e) => {
  if (!dragging || !canvas.hasPointerCapture(e.pointerId)) return;
  const delta =
    ((e.clientX - lastX) * Math.PI) / Math.max(canvas.clientWidth * 0.7, 1);
  const ms = Math.max(5, e.timeStamp - lastMove);
  velocity = T.MathUtils.lerp(
    ms > 85 ? 0 : velocity,
    (delta * 1000) / ms,
    0.65,
  );
  globe.rotation.y += delta;
  lastX = e.clientX;
  lastMove = e.timeStamp;
  render();
};
canvas.onkeydown = (e) => {
  if (intro || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
  e.preventDefault();
  velocity = 0;
  globe.rotation.y += e.key === "ArrowLeft" ? -0.15 : 0.15;
  render();
};
if (intro) {
  canvas.style.cursor = "default";
  drawJourney();
} else finishIntro();

container.classList.add("ready");
