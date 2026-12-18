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
// Keep icon sizes in CSS pixels, independent of globe scale and pixel density.
const symbols = {
  Cluster: '<path d="m3 8 9-5 9 5-9 5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
  Boat: '<path d="M12 2v13M12 3 3 14h9m3-9 6 9h-6ZM2 17h20l-3 4H5Z"/>',
  Golf: '<path d="M8 18V2l12 4-12 4M5 15c-5 1-4 6 3 6 3 0 5-.5 6-1"/><circle cx="19" cy="17" r="2.5"/>',
  Walk: '<circle cx="13" cy="3.5" r="1.9"/><path d="M4 12l3-4 5-1 4 5 4 1m-8-6-2 7 5 3 1 5M9 16l-4 6"/>',
  Visit: '<path d="M3 20h18M5 17h14M3 8l9-5 9 5H3Zm3 3v6m6-6v6m6-6v6"/>',
  Surf: '<path d="M2 19c8 0 6-14 15-14 3 0 5 2 5 5-4-3-8 0-7 4 1 3 4 5 7 5H2Zm3 3h14"/><path d="m5 13 4-7 4-3-1 5"/>',
  Conference:
    '<rect x="4" y="5" width="16" height="16" rx="3"/><path d="M10 2h4v5h-4zM8 17q4-5 8 0"/><circle cx="12" cy="11.5" r="2"/>',
  Swim: '<circle cx="18" cy="9" r="2.5"/><path d="m3 14 10-5-5-5 3-2m-9 14q2 2 5 0t5 0 5 0 5 0M2 21q2 2 5 0t5 0 5 0 5 0"/>',
  Ride: '<circle cx="5" cy="16" r="4"/><circle cx="19" cy="16" r="4"/><path d="M5 16l5-8 4 8H5m9 0 3-9m-9 0h4m3-3h3l1 12"/>',
  Hike: '<path d="m2 19 8-15 5 9 3-5 5 11ZM7 10l3 2 2-3m1 10 2-6"/>',
  Sandboarding:
    '<circle cx="14" cy="4" r="2"/><path d="m5 7 7 1 5 4 4-1M12 8l-3 5 6 1 1 5m-7-6-4 2M2 14q0 2 3 3l13 5q3 1 4-2"/>',
  Skydiving:
    '<path d="M2 11a10 10 0 0 1 20 0H2Zm0 0 10 9 10-9m-10 9L8 11a16 16 0 0 1 4-10 16 16 0 0 1 4 10l-4 9Zm0 0v3"/>',
  Sledding:
    '<circle cx="9" cy="4" r="2"/><path d="m8 8 3 5h5l3 5M5 13l11 5M3 16l14 5q5 1 5-3M7 15l-1 2m7 0-1 2"/>',
};
const accents = {
  Cluster: "#ddf6ef",
  Boat: "#83d7ff",
  Golf: "#c3e987",
  Walk: "#ffafa3",
  Visit: "#ecd0ff",
  Surf: "#58e4fc",
  Conference: "#d3b1ff",
  Swim: "#94f1fa",
  Ride: "#ffcd87",
  Hike: "#70efce",
  Sledding: "#b8daff",
  Skydiving: "#ffab9c",
  Sandboarding: "#ffcf59",
};
function icon(kind) {
  return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="${accents[kind]}" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.9" aria-hidden="true">${symbols[kind]}</svg>`;
}

// Try short leaders first. Dense destinations share a picker when all nearby
// slots are occupied, so no activity is lost or drawn on top of another.
const offsets = [];
for (const radius of [36, 49, 65]) {
  const count = radius < 60 ? 8 : 16;
  for (let i = 0; i < count; i++) {
    const angle = (i * 2 * Math.PI) / count;
    offsets.push([Math.sin(angle) * radius, -Math.cos(angle) * radius]);
  }
}
function layoutBadges(groups, w, h) {
  const placed = [];
  for (const group of groups) {
    const { x, y, items } = group;
    const room = 33;
    const slot = offsets.find(([dx, dy]) => {
      const left = x + dx,
        top = y + dy;
      if (left < room || left > w - room || top < 21 || top > h - 21)
        return false;
      return !placed.some(
        (p) =>
          Math.abs(p.left - left) < p.room + room + 5 &&
          Math.abs(p.top - top) < 44,
      );
    });
    if (slot) {
      placed.push({ ...group, room, left: x + slot[0], top: y + slot[1] });
      continue;
    }
    const distance = (p) => Math.hypot(x - p.x, y - p.y);
    if (!placed.length) continue;
    const nearest = placed.reduce((a, b) =>
      distance(a) < distance(b) ? a : b,
    );
    nearest.items.push(...items);
  }
  return placed;
}
function activityOverlay(canvas, activities, onSelect) {
  const stops = activities.map((activity) => ({
    activity,
    point: new T.Vector3().setFromSphericalCoords(
      1,
      rad(90 - activity.lat),
      rad(activity.lng),
    ),
  }));
  const layer = document.createElement("div");
  layer.className = "sport-pins";
  layer.innerHTML = `<style>
    .sport-pins{position:absolute;inset:0;pointer-events:none}
    .sport-pins button{pointer-events:auto;display:flex;align-items:center;gap:6px;color:white;font:600 13px system-ui}
    .sport-pins .badge{position:absolute;transform:translate(-50%,-50%);background:#082126f5;padding:7px;border:1.5px solid var(--accent);border-radius:32px;box-shadow:0 2px 8px #02171faa}
    .sport-pins .badge:hover,.sport-pins .badge:focus-visible,.sport-pins .badge[aria-expanded=true]{background:#195052;outline:2px solid #fff;outline-offset:2px;z-index:1}
    .sport-pins .badge span{padding-right:3px}
    .sport-pins .leader{position:absolute;width:1.25px;opacity:.78;transform-origin:top;background:var(--accent);filter:drop-shadow(0 0 2px #112b33)}
    .sport-pins .leader::after{content:"";position:absolute;left:-2px;bottom:-3px;width:6px;height:6px;border-radius:50%;background:var(--accent);outline:1px solid #07252b}
    .sport-pins .choices{position:absolute;z-index:3;width:max-content;max-width:min(280px,96%);max-height:80%;overflow:auto;pointer-events:auto;background:#051c20fa;color:#fff;border:1px solid #679c96;border-radius:12px;box-shadow:0 6px 20px #00151666;padding:5px}
    .sport-pins .choices button{text-align:left;width:100%;padding:8px;border-radius:7px}
    .sport-pins .choices button:hover,.sport-pins .choices button:focus-visible{background:#164446}
    .sport-pins .choices svg{flex:none}
  </style>`;
  const menu = document.createElement("div");
  menu.className = "choices";
  menu.hidden = true;
  layer.append(menu);
  canvas.after(layer);
  let kind = "",
    expanded;
  const badges = new Map();
  function close() {
    menu.hidden = true;
    expanded?.setAttribute("aria-expanded", "false");
    expanded = null;
  }
  function choose(item) {
    close();
    onSelect(item.code, item);
  }
  function open(b, items) {
    if (expanded === b) {
      close();
      return;
    }
    close();
    if (items.length === 1) {
      choose(items[0]);
      return;
    }
    expanded = b;
    b.setAttribute("aria-expanded", "true");
    menu.replaceChildren(
      ...items.map((item) => {
        const option = document.createElement("button");
        option.innerHTML = icon(item.kind);
        option.append(item.name);
        option.onclick = () => choose(item);
        return option;
      }),
    );
    menu.hidden = false;
    menu.style.left =
      T.MathUtils.clamp(
        b.offsetLeft - menu.offsetWidth / 2,
        0,
        layer.clientWidth - menu.offsetWidth,
      ) + "px";
    const y = b.offsetTop + 24;
    menu.style.top =
      T.MathUtils.clamp(
        y + menu.offsetHeight > layer.clientHeight
          ? b.offsetTop - menu.offsetHeight - 24
          : y,
        0,
        layer.clientHeight - menu.offsetHeight,
      ) + "px";
    menu.firstChild.focus({ preventScroll: true });
  }
  layer.onkeydown = (e) => {
    if (e.key === "Escape") {
      expanded?.focus({ preventScroll: true });
      close();
    }
  };
  canvas.addEventListener("pointerdown", close);
  layer.onfocusout = (e) => {
    if (!layer.contains(e.relatedTarget)) close();
  };
  function makeBadge(items) {
    const b = document.createElement("button");
    const type = items.every((i) => i.kind === items[0].kind)
      ? items[0].kind
      : "Cluster";
    b.className = "badge";
    b.style.setProperty("--accent", accents[type]);
    b.innerHTML =
      icon(type) + (items.length > 1 ? `<span>${items.length}</span>` : "");
    b.title = items.map((item) => item.name).join(" · ");
    b.setAttribute(
      "aria-label",
      items.map((item) => item.kind + ": " + item.name).join(", "),
    );
    if (items.length > 1) b.setAttribute("aria-expanded", "false");
    b.onclick = () => open(b, items);
    const line = document.createElement("span");
    line.className = "leader";
    line.style.setProperty("--accent", accents[type]);
    layer.prepend(line);
    layer.append(b);
    return { b, line };
  }
  const sightseeing = new Set(["Visit", "Walk", "Boat"]);
  function draw(rotation, camera) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    const scale = (h * camera.zoom) / (2 * camera.top);
    const groups = [];
    for (const { activity, point } of stops) {
      if (kind === "More") {
        if (activity.kind === "Ride" || activity.kind === "Hike") continue;
      } else if (kind && kind !== activity.kind) continue;
      const p = point.clone().applyQuaternion(rotation);
      if (p.z < 0.12) continue;
      const x = w / 2 + p.x * scale,
        y = h / 2 - p.y * scale;
      if (x < 0 || x > w || y < 0 || y > h) continue;
      // Group by projected distance so nearby trails split apart when zoomed.
      const group = groups.find(
        (g) =>
          (g.items[0].kind === activity.kind ||
            (sightseeing.has(g.items[0].kind) &&
              sightseeing.has(activity.kind))) &&
          Math.abs(g.x - x) < 56 &&
          Math.abs(g.y - y) < 43,
      );
      if (group) group.items.push(activity);
      else groups.push({ x, y, items: [activity] });
    }
    const visible = new Set();
    for (const { x, y, items, left, top } of layoutBadges(groups, w, h)) {
      const key = items.map((a) => a.id).join("/");
      visible.add(key);
      if (!badges.has(key)) badges.set(key, makeBadge(items));
      const { b, line } = badges.get(key);
      b.style.left = left + "px";
      b.style.top = top + "px";
      line.style.left = b.style.left;
      line.style.top = b.style.top;
      line.style.transform = "rotate(" + Math.atan2(left - x, y - top) + "rad)";
      line.style.height = Math.hypot(x - left, y - top) + "px";
    }
    for (const [key, { b, line }] of badges)
      if (!visible.has(key)) {
        if (expanded === b) close();
        b.remove();
        line.remove();
        badges.delete(key);
      }
  }
  return {
    draw,
    close,
    filter(value) {
      kind = value;
      close();
    },
  };
}

export async function createGlobe(
  canvas,
  countries,
  onSelect,
  activities = [],
) {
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
  const markers = activityOverlay(canvas, activities, onSelect);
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
    markers.draw(world.quaternion, camera);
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
    markers.close();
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
    target.set(
      yaw + turns * 2 * Math.PI,
      rad(country.lat),
      location?.id ? 1.55 : 1,
    );
    invalidate();
  }
  function reset() {
    markers.close();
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
  return {
    focus,
    reset,
    setMode(kind) {
      markers.filter(kind);
      invalidate();
    },
  };
}
