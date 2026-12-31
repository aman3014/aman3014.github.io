import * as T from "./vendor/three.module.min.js";

// Public-domain Natural Earth 1:50m admin-0 polygons and shaded relief.
// The equirectangular paths use an 8192 × 4096 grid, shared by rendering and picking.
async function geography(countries, width, assets) {
  // Downloads start in atlas.js, in parallel with the Three.js import,
  // instead of waiting for this module (and Three) to load and parse.
  const [paths, relief] = await Promise.all([assets.paths, assets.relief]);
  const surface = document.createElement("canvas");
  surface.width = width;
  surface.height = width / 2;
  const ctx = surface.getContext("2d");
  ctx.scale(width / 8192, width / 8192);
  const shapes = new Map(
    Object.entries(paths).map(([code, path]) => [code, new Path2D(path)]),
  );
  const texture = new T.CanvasTexture(surface);
  texture.anisotropy = 4;
  function paint(dark) {
    const land = dark ? "#28505a" : "#eee4cb";
    const visited = dark ? "#49d6bd" : "#54956e";
    const lived = dark ? "#ffce83" : "#e6a45c";
    ctx.fillStyle = dark ? "#082838" : "#bfdfdf";
    ctx.fillRect(0, 0, 8192, 4096);
    for (const [code, path] of shapes) {
      const entry = countries.find((c) => c.code === code);
      ctx.fillStyle = entry ? (entry.lived ? lived : visited) : land;
      ctx.fill(path, "evenodd");
    }
    ctx.globalCompositeOperation = "multiply";
    ctx.drawImage(relief, 0, 0, 8192, 4096);
    ctx.globalCompositeOperation = "source-over";
    ctx.strokeStyle = dark ? "#aad6ce77" : "#7c806f99";
    ctx.lineWidth = 1.6;
    for (const path of shapes.values()) ctx.stroke(path);
    ctx.strokeStyle = dark ? "#0d464b" : "#275a46";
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
    ctx.strokeStyle = dark ? "#9ac9cf32" : "#345c613b";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    texture.needsUpdate = true;
  }
  const pick = (uv) =>
    countries.find(
      (c) =>
        shapes.has(c.code) &&
        ctx.isPointInPath(
          shapes.get(c.code),
          uv.x * surface.width,
          (1 - uv.y) * surface.height,
          "evenodd",
        ),
    )?.code;
  return { texture, paint, pick };
}

const rad = T.MathUtils.degToRad;
// Keep icon sizes in CSS pixels, independent of globe scale and pixel density.
const symbols = {
  Cluster: '<path d="m3 8 9-5 9 5-9 5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
  Golf: '<path d="M8 18V2l12 4-12 4M5 15c-5 1-4 6 3 6 3 0 5-.5 6-1"/><circle cx="19" cy="17" r="2.5"/>',
  Kayaking:
    '<circle cx="12" cy="5" r="2"/><path d="m8 13 3-4 5 2 3-2M3 6l4 2m0 0 10 7m0 0 4 3M2 14q10 3 20 0l-4 5H6z"/>',
  Surf: '<path d="M2 19c8 0 6-14 15-14 3 0 5 2 5 5-4-3-8 0-7 4 1 3 4 5 7 5H2Zm3 3h14"/><path d="m5 13 4-7 4-3-1 5"/>',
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
  Cluster: ["#283e36", "#ddf6ef"],
  Golf: ["#506725", "#c3e987"],
  Kayaking: ["#145f7c", "#79dfff"],
  Surf: ["#00676d", "#58e4fc"],
  Ride: ["#984421", "#ffcd87"],
  Hike: ["#20563f", "#70efce"],
  Sledding: ["#35558c", "#b8daff"],
  Skydiving: ["#a33332", "#ffab9c"],
  Sandboarding: ["#88570b", "#ffcf59"],
};
function icon(kind) {
  return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--pin-${kind})" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.9" aria-hidden="true">${symbols[kind]}</svg>`;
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
function activityOverlay(canvas, activities, onSelect, photos, onPhoto) {
  const project = (activity) => ({
    activity,
    point: new T.Vector3().setFromSphericalCoords(
      1,
      rad(90 - activity.lat),
      rad(activity.lng),
    ),
  });
  const stops = activities.map(project);
  const shots = photos
    .filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lng))
    .map(project);
  const layer = document.createElement("div");
  layer.className = "sport-pins";
  const menu = document.createElement("div");
  menu.className = "choices";
  menu.hidden = true;
  const peek = document.createElement("div");
  peek.className = "peek";
  peek.hidden = true;
  peek.setAttribute("aria-hidden", "true");
  layer.append(menu, peek);
  canvas.after(layer);
  let photoMode = false,
    expanded,
    previewAnchor;
  const badges = new Map();
  function hidePreview() {
    previewAnchor = null;
    peek.hidden = true;
  }
  function close() {
    hidePreview();
    menu.hidden = true;
    expanded?.setAttribute("aria-expanded", "false");
    expanded = null;
  }
  function choose(item) {
    close();
    if (photoMode) onPhoto(item);
    else onSelect(item.code, item);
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
        if (photoMode) option.append(thumbnail(item), item.caption);
        else {
          option.innerHTML = icon(item.kind);
          option.append(item.name);
        }
        option.onclick = () => choose(item);
        return option;
      }),
    );
    menu.hidden = false;
    positionPopup(menu, b);
    menu.firstChild.focus({ preventScroll: true });
  }
  function positionPopup(menu, b) {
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
  }
  layer.onkeydown = (e) => {
    if (e.key === "Escape") {
      expanded?.focus({ preventScroll: true });
      close();
    }
  };
  canvas.addEventListener("pointerdown", close);
  // Safari moves focus outside the picker on mouse down, dismissing it
  // before the button receives its click. Keep focus until selection.
  layer.onmousedown = (e) => {
    if (expanded && e.button === 0 && e.target.closest("button"))
      e.preventDefault();
  };
  layer.onfocusout = (e) => {
    if (!layer.contains(e.relatedTarget)) close();
  };
  function thumbnail(photo) {
    const image = new Image();
    image.alt = "";
    image.src = photo.thumb;
    return image;
  }
  function makeDot(items) {
    const b = document.createElement("button");
    const label =
      items[0].caption +
      (items.length > 1 ? " + " + (items.length - 1) + " more" : "");
    b.className = "pearl";
    b.setAttribute("aria-label", label);
    if (items.length > 1) b.setAttribute("aria-expanded", "false");
    function preview() {
      if (expanded) return;
      previewAnchor = b;
      peek.replaceChildren(thumbnail(items[0]), label);
      peek.hidden = false;
      positionPopup(peek, b);
    }
    b.onpointerenter = (e) => {
      if (e.pointerType !== "touch") preview();
    };
    b.onfocus = preview;
    b.onpointerleave = b.onblur = () => {
      if (previewAnchor === b) hidePreview();
    };
    b.onclick = () => open(b, items);
    layer.append(b);
    return { b };
  }
  function makeBadge(items) {
    const b = document.createElement("button");
    const type = items.every((i) => i.kind === items[0].kind)
      ? items[0].kind
      : "Cluster";
    b.className = "badge";
    b.style.setProperty("--accent", `var(--pin-${type})`);
    b.innerHTML =
      icon(type) + (items.length > 1 ? `<span>${items.length}</span>` : "");
    b.title = items.map((item) => item.name).join(" · ");
    b.setAttribute(
      "aria-label",
      (items.length > 1 ? items.length + " activities, " : "") +
        items.map((item) => item.kind + ": " + item.name).join(", "),
    );
    if (items.length > 1) b.setAttribute("aria-expanded", "false");
    b.onclick = () => open(b, items);
    const line = document.createElement("span");
    line.className = "leader";
    line.style.setProperty("--accent", `var(--pin-${type})`);
    layer.prepend(line);
    layer.append(b);
    return { b, line };
  }
  function draw(rotation, camera) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    const scale = (h * camera.zoom) / (2 * camera.top);
    const groups = [];
    for (const { activity, point } of photoMode ? shots : stops) {
      const p = point.clone().applyQuaternion(rotation);
      if (p.z < 0.12) continue;
      const x = w / 2 + p.x * scale,
        y = h / 2 - p.y * scale;
      const inset = photoMode ? 12 : 4;
      if (x < inset || x > w - inset || y < inset || y > h - inset) continue;
      // Group by projected distance so nearby trails split apart when zoomed.
      const group = groups.find((g) =>
        photoMode
          ? Math.hypot(g.x - x, g.y - y) < 28
          : g.items[0].kind === activity.kind &&
            Math.abs(g.x - x) < 56 &&
            Math.abs(g.y - y) < 43,
      );
      if (group) group.items.push(activity);
      else groups.push({ x, y, items: [activity] });
    }
    const visible = new Set();
    const positioned = photoMode ? groups : layoutBadges(groups, w, h);
    for (const { x, y, items, left = x, top = y } of positioned) {
      const key =
        (photoMode ? "photo:" : "sport:") + items.map((a) => a.id).join("/");
      visible.add(key);
      if (!badges.has(key))
        badges.set(key, photoMode ? makeDot(items) : makeBadge(items));
      const { b, line } = badges.get(key);
      b.style.left = left + "px";
      b.style.top = top + "px";
      if (!line) continue;
      line.style.left = b.style.left;
      line.style.top = b.style.top;
      line.style.transform = "rotate(" + Math.atan2(left - x, y - top) + "rad)";
      line.style.height = Math.hypot(x - left, y - top) + "px";
    }
    for (const [key, { b, line }] of badges)
      if (!visible.has(key)) {
        if (expanded === b || previewAnchor === b) close();
        b.remove();
        line?.remove();
        badges.delete(key);
      }
    if (previewAnchor) {
      if (previewAnchor.matches(":hover, :focus-visible"))
        positionPopup(peek, previewAnchor);
      else hidePreview();
    }
    if (expanded) positionPopup(menu, expanded);
  }
  return {
    layer,
    draw,
    close,
    get photoMode() {
      return photoMode;
    },
    showPhotos(value) {
      photoMode = value;
      close();
    },
  };
}

export async function createGlobe(
  canvas,
  countries,
  onSelect,
  activities = [],
  photos = [],
  onPhoto = (photo) => onSelect(photo.code),
  assets,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  const width = canvas.clientWidth <= 620 ? 2048 : 4096;
  const { texture, paint, pick } = await geography(
    countries,
    Math.min(width, renderer.capabilities.maxTextureSize),
    assets,
  );
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
  camera.position.z = 4;
  const scene = new T.Scene();
  const world = new T.Group();
  scene.add(world);
  const dark = { value: false };
  const sphere = new T.Mesh(
    new T.SphereGeometry(1, 160, 96).rotateY(-Math.PI / 2),
    new T.ShaderMaterial({
      uniforms: { atlas: { value: texture }, dark },
      vertexShader: `varying vec2 coord; varying vec3 n;
       void main(){coord=uv;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform bool dark; uniform sampler2D atlas; varying vec2 coord; varying vec3 n;
       void main(){
         vec3 normal=normalize(n);
         float rim=pow(1.-max(normal.z,0.),3.0);
         vec3 color=texture2D(atlas,coord).rgb;
         if (dark) {
           float light=clamp(dot(normal,normalize(vec3(-.55,.65,.8))),0.,1.);
           color=color*(.60+.55*light)+vec3(.19,.55,.58)*rim;
         } else {
           // Flat areas of the relief are 80% gray. Restore the light palette.
           float light=dot(normal,normalize(vec3(-.35,.4,1.)));
           float shade=smoothstep(-.55,1.,light);
           color*=mix(vec3(.73,.82,.82),vec3(1.02),shade)/.8;
           color=mix(color,vec3(.23,.47,.46),.45*rim);
         }
         gl_FragColor=vec4(color,1.);
       }`,
    }),
  );
  world.add(sphere);
  const halo = new T.Mesh(
    new T.PlaneGeometry(2.4, 2.4),
    new T.ShaderMaterial({
      uniforms: { dark },
      transparent: true,
      depthWrite: false,
      vertexShader: `varying vec2 p; void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform bool dark; varying vec2 p;
       void main(){
         float d=max(0.,length(p)-1.);
         gl_FragColor=dark ? vec4(.22,.86,.88,.30*exp(-d*30.))
                           : vec4(.08,.24,.21,.19*exp(-d*24.));
       }`,
    }),
  );
  scene.add(halo);

  // The highlighted country is the only persistent pin. All country shapes
  // remain independently selectable through the map texture.
  const anchor = new T.Group();
  const position = new T.Vector3();
  const dot = new T.Mesh(
    new T.CircleGeometry(0.012, 24),
    new T.MeshBasicMaterial(),
  );
  const backing = new T.Mesh(
    new T.CircleGeometry(0.018, 24),
    new T.MeshBasicMaterial(),
  );
  backing.position.z = -0.001;
  const ring = new T.Mesh(
    new T.RingGeometry(0.035, 0.042, 48),
    new T.MeshBasicMaterial(),
  );
  anchor.add(backing, dot, ring);
  scene.add(anchor);

  const markers = activityOverlay(
    canvas,
    activities,
    onSelect,
    photos,
    onPhoto,
  );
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
    canvas.parentElement.classList.toggle("zoomed", view.z > 1.1);
    camera.zoom = view.z;
    camera.updateProjectionMatrix();
    anchor.position.copy(position).applyQuaternion(world.quaternion);
    anchor.visible = !!active && !markers.photoMode && anchor.position.z > 0.05;
    anchor.position.z += 0.06;
    anchor.scale.setScalar(1.35 / view.z);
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
  function applyTheme() {
    const night = document.documentElement.dataset.theme === "dark";
    dark.value = night;
    paint(night);
    halo.position.set(night ? 0 : 0.01, night ? 0 : -0.02, -1.1);
    dot.material.color.set(night ? 0xffdc94 : 0xb34824);
    backing.material.color.set(night ? 0x123536 : 0xfffdf5);
    ring.material.color.set(night ? 0xffffee : 0x192d26);
    for (const [kind, [dayColor, nightColor]] of Object.entries(accents))
      markers.layer.style.setProperty(
        `--pin-${kind}`,
        night ? nightColor : dayColor,
      );
    invalidate();
  }
  applyTheme();
  window.addEventListener("themechange", applyTheme);
  resize();
  new ResizeObserver(resize).observe(canvas);

  function focus(code, location) {
    markers.close();
    const country = location ?? countries.find((c) => c.code === code);
    if (!country) return;
    active = code;
    position.setFromSphericalCoords(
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
  function zoom(factor) {
    if (!Number.isFinite(factor) || factor <= 0) return false;
    const next = T.MathUtils.clamp(target.z * factor, 0.85, 5);
    if (next === target.z) return false;
    markers.close();
    target.z = next;
    invalidate();
    return true;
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
    const radius = (12 * 2 * camera.top) / (rect.height * camera.zoom);
    if (
      anchor.visible &&
      Math.hypot(
        contact.point.x - anchor.position.x,
        contact.point.y - anchor.position.y,
      ) < radius
    )
      return active;
    return pick(contact.uv);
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
  // Keep a moving cluster in place while its picker is open.
  markers.layer.addEventListener("pointerdown", () => target.copy(view));
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    touches.set(e.pointerId, e);
    if (touches.size === 2) {
      pinch = { start: span(), zoom: view.z };
      drag = null;
    }
    if (!e.isPrimary) return;
    target.copy(view);
    drag = {
      x: e.clientX,
      y: e.clientY,
      origin: view.clone(),
      moved: false,
      lastMove: e.timeStamp,
      velocity: 0,
    };
  };
  canvas.onpointermove = (e) => {
    if (touches.has(e.pointerId)) touches.set(e.pointerId, e);
    if (pinch && touches.size === 2) {
      zoom((pinch.zoom * span()) / (pinch.start * target.z));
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
    const elapsed = e.timeStamp - drag.lastMove;
    drag.velocity = T.MathUtils.lerp(
      elapsed > 85 ? 0 : drag.velocity,
      ((target.x - view.x) * 1000) / Math.max(8, elapsed),
      0.55,
    );
    drag.lastMove = e.timeStamp;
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
    } else if (
      !reduced.matches &&
      e.timeStamp - drag.lastMove < 85 &&
      Math.abs(drag.velocity) > 2
    ) {
      // Let the same easing used for fly-to take over after a quick flick.
      target.x += T.MathUtils.clamp(drag.velocity * 0.42, -9, 9);
      invalidate();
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
      if (zoom(Math.exp(-e.deltaY * 0.0016))) e.preventDefault();
    },
    { passive: false },
  );
  return {
    focus,
    reset,
    zoom,
    showPhotos(value) {
      markers.showPhotos(value);
      invalidate();
    },
  };
}
