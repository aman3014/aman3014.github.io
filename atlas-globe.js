import * as T from "./vendor/three.module.min.js";

// Public-domain Natural Earth 1:50m admin-0 polygons and shaded relief.
// The equirectangular paths use an 8192 × 4096 grid, shared by rendering and picking.
async function geography(countries) {
  const relief = new Image();
  relief.src = new URL("./atlas-relief.jpg", import.meta.url);
  const [paths] = await Promise.all([
    fetch(new URL("./atlas-land.json", import.meta.url)).then((r) => r.json()),
    relief.decode(),
  ]);
  const surface = document.createElement("canvas");
  surface.width = 4096;
  surface.height = 2048;
  const ctx = surface.getContext("2d");
  ctx.scale(0.5, 0.5);
  ctx.fillStyle = "#082838";
  ctx.fillRect(0, 0, 8192, 4096);
  const shapes = new Map(
    Object.entries(paths).map(([code, path]) => [code, new Path2D(path)]),
  );
  for (const [code, path] of shapes) {
    const entry = countries.find((c) => c.code === code);
    ctx.fillStyle = entry ? (entry.lived ? "#ffce83" : "#49d6bd") : "#28505a";
    ctx.fill(path, "evenodd");
  }
  ctx.globalCompositeOperation = "multiply";
  ctx.drawImage(relief, 0, 0, 8192, 4096);
  ctx.globalCompositeOperation = "source-over";
  ctx.strokeStyle = "#aad6ce77";
  ctx.lineWidth = 1.6;
  for (const path of shapes.values()) ctx.stroke(path);
  ctx.strokeStyle = "#0d464b";
  ctx.lineWidth = 2.5;
  for (const { code } of countries)
    if (shapes.has(code)) ctx.stroke(shapes.get(code));
  ctx.beginPath();
  for (let i = 1; i < 24; i++) {
    const v = (i * 8192) / 24;
    ctx.moveTo(v, 0);
    ctx.lineTo(v, 4096);
    if (i < 12) {
      ctx.moveTo(0, v);
      ctx.lineTo(8192, v);
    }
  }
  ctx.strokeStyle = "#9ac9cf32";
  ctx.lineWidth = 1.2;
  ctx.stroke();
  const texture = new T.CanvasTexture(surface);
  texture.anisotropy = 4;
  const pick = (uv) =>
    countries.find(
      (c) =>
        shapes.has(c.code) &&
        ctx.isPointInPath(
          shapes.get(c.code),
          uv.x * 4096,
          (1 - uv.y) * 2048,
          "evenodd",
        ),
    )?.code;
  return { texture, pick };
}

const rad = T.MathUtils.degToRad;
export async function createGlobe(canvas, countries, onSelect) {
  const { texture, pick } = await geography(countries);
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
  camera.position.z = 4;
  const scene = new T.Scene();
  const world = new T.Group();
  scene.add(world);
  // The texture palette is already sRGB. Shade it in display space to retain
  // contrast in the dark ocean while keeping the far coastline legible.
  const sphere = new T.Mesh(
    new T.SphereGeometry(1, 160, 96).rotateY(-Math.PI / 2),
    new T.ShaderMaterial({
      uniforms: { atlas: { value: texture } },
      vertexShader: `varying vec2 coord; varying vec3 n;
       void main(){coord=uv;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform sampler2D atlas; varying vec2 coord; varying vec3 n;
       void main(){
         vec3 normal=normalize(n);
         float light=clamp(dot(normal,normalize(vec3(-.55,.65,.8))),0.,1.);
         vec3 color=texture2D(atlas,coord).rgb*(.60+.55*light);
         float rim=pow(1.-max(normal.z,0.),3.0);
         gl_FragColor=vec4(color+vec3(.19,.55,.58)*rim,1.);
       }`,
    }),
  );
  world.add(sphere);
  const halo = new T.Mesh(
    new T.PlaneGeometry(2.4, 2.4),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `varying vec2 p; void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 p;void main(){float d=max(0.,length(p)-1.);gl_FragColor=vec4(.22,.86,.88,.30*exp(-d*30.));}`,
    }),
  );
  halo.position.z = -1.1;
  scene.add(halo);

  const pins = countries.map((country) => {
    const anchor = new T.Group();
    const position = new T.Vector3().setFromSphericalCoords(
      1.003,
      rad(90 - country.lat),
      rad(country.lng),
    );
    const dot = new T.Mesh(
      new T.CircleGeometry(0.012, 24),
      new T.MeshBasicMaterial({ color: 0xffdc94 }),
    );
    const backing = new T.Mesh(
      new T.CircleGeometry(0.018, 24),
      new T.MeshBasicMaterial({ color: 0x123536 }),
    );
    backing.position.z = -0.001;
    const ring = new T.Mesh(
      new T.RingGeometry(0.035, 0.042, 48),
      new T.MeshBasicMaterial({ color: 0xffffee }),
    );
    anchor.add(backing, dot, ring);
    scene.add(anchor);
    return { country, anchor, position, ring };
  });
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  const home = new T.Vector3(-0.32, 0.54, 1);
  const view = home.clone(),
    target = home.clone();
  let active, frame, lastTime;
  function render(now) {
    frame = 0;
    const dt = Math.min(0.05, (now - lastTime) / 1000 || 0.016);
    lastTime = now;
    view.lerp(target, reduced.matches ? 1 : 1 - Math.exp(-6 * dt));
    world.rotation.set(view.y, view.x, 0);
    camera.zoom = view.z;
    camera.updateProjectionMatrix();
    for (const { country, anchor, position, ring } of pins) {
      const selected = country.code === active;
      anchor.position.copy(position).applyQuaternion(world.quaternion);
      anchor.visible =
        anchor.position.z > 0.05 &&
        (selected || country.places?.length > 0 || view.z > 2);
      anchor.position.z += 0.06;
      anchor.scale.setScalar((selected ? 1.35 : 0.88) / view.z);
      ring.visible = selected;
    }
    renderer.render(scene, camera);
    if (view.distanceTo(target) > 0.0001) invalidate();
  }
  function invalidate() {
    if (!frame) frame = requestAnimationFrame(render);
  }
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    const scale = 1.085 / Math.min(w, h);
    camera.right = w * scale;
    camera.left = -camera.right;
    camera.top = h * scale;
    camera.bottom = -camera.top;
    cancelAnimationFrame(frame);
    render(performance.now());
  }
  resize();
  new ResizeObserver(resize).observe(canvas);

  function focus(code, location) {
    const country = location ?? countries.find((c) => c.code === code);
    if (!country) return;
    active = code;
    pins
      .find((pin) => pin.country.code === code)
      .position.setFromSphericalCoords(
        1.003,
        rad(90 - country.lat),
        rad(country.lng),
      );
    const yaw = -rad(country.lng);
    const turns = Math.round((view.x - yaw) / (2 * Math.PI));
    target.set(yaw + turns * 2 * Math.PI, rad(country.lat), 1.0);
    invalidate();
  }
  function reset() {
    active = null;
    target.copy(home);
    target.x += 2 * Math.PI * Math.round((view.x - home.x) / (2 * Math.PI));
    invalidate();
  }
  const ray = new T.Raycaster();
  function hit(e) {
    const rect = canvas.getBoundingClientRect();
    const pointer = new T.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      1 - ((e.clientY - rect.top) / rect.height) * 2,
    );
    ray.setFromCamera(pointer, camera);
    const contact = ray.intersectObject(sphere)[0];
    if (!contact) return;
    let nearest,
      limit = ((12 * 2 * camera.top) / (rect.height * camera.zoom)) ** 2;
    for (const { country, anchor } of pins) {
      if (!anchor.visible) continue;
      const d =
        (contact.point.x - anchor.position.x) ** 2 +
        (contact.point.y - anchor.position.y) ** 2;
      if (d < limit) {
        limit = d;
        nearest = country.code;
      }
    }
    return nearest ?? pick(contact.uv);
  }
  let drag;
  const touches = new Map();
  let pinch;
  function span() {
    const [a, b] = touches.values();
    return Math.max(
      1,
      Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY),
    );
  }
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    touches.set(e.pointerId, e);
    if (touches.size === 2) {
      pinch = { start: span(), zoom: view.z };
      drag = null;
    }
    if (!e.isPrimary) return;
    target.copy(view);
    drag = { x: e.clientX, y: e.clientY, origin: view.clone(), moved: false };
  };
  canvas.onpointermove = (e) => {
    if (touches.has(e.pointerId)) touches.set(e.pointerId, e);
    if (pinch && touches.size === 2) {
      target.z = T.MathUtils.clamp(
        (pinch.zoom * span()) / pinch.start,
        0.85,
        5,
      );
      invalidate();
      return;
    }
    if (!e.isPrimary) return;
    if (!drag) {
      canvas.style.cursor = hit(e) ? "pointer" : "grab";
      return;
    }
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) > 4) drag.moved = true;
    if (!drag.moved) return;
    canvas.style.cursor = "grabbing";
    const speed =
      2.6 / Math.min(canvas.clientWidth, canvas.clientHeight) / view.z;
    target.x = drag.origin.x + dx * speed;
    target.y = T.MathUtils.clamp(
      drag.origin.y + dy * speed,
      -Math.PI / 2,
      Math.PI / 2,
    );
    view.copy(target);
    invalidate();
  };
  canvas.onpointerup = (e) => {
    if (!e.isPrimary || !drag) return;
    if (!drag.moved) {
      const code = hit(e);
      if (code) onSelect(code);
    }
    drag = null;
    canvas.style.cursor = "grab";
  };
  canvas.onlostpointercapture = (e) => {
    touches.delete(e.pointerId);
    pinch = null;
    drag = null;
  };
  canvas.addEventListener(
    "wheel",
    (e) => {
      const zoom = T.MathUtils.clamp(
        target.z * Math.exp(-e.deltaY * 0.0016),
        0.85,
        5,
      );
      if (zoom === target.z) return;
      e.preventDefault();
      target.z = zoom;
      invalidate();
    },
    { passive: false },
  );
  return { focus, reset };
}
