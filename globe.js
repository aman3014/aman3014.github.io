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
stops.forEach((position, i) => {
  const endpoint = i === 0 || i === stops.length - 1;
  const pin = new T.Mesh(
    new T.SphereGeometry(endpoint ? 0.021 : 0.012),
    new T.MeshBasicMaterial({ color: endpoint ? 0xffb066 : 0xffe2a8 }),
  );
  pin.position.copy(position);
  globe.add(pin);
  if (!i) return;
  const start = stops[i - 1];
  const control = start
    .clone()
    .add(position)
    .normalize()
    .multiplyScalar(1.04 + start.distanceTo(position) * 0.38);
  line(
    new T.QuadraticBezierCurve3(start, control, position).getPoints(80),
    0xffbe70,
  );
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
canvas.onpointerdown = (e) => canvas.setPointerCapture(e.pointerId);
canvas.onpointermove = (e) => {
  if (!canvas.hasPointerCapture(e.pointerId)) return;
  globe.rotation.y += e.movementX * 0.01;
  render();
};
