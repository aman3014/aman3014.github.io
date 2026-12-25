import {
  probabilities,
  reinforce,
  clippedObjective,
  groupAdvantages,
  preferenceStep,
} from "./rl-math.js?v=2";

const byId = (id) => document.getElementById(id);
const trails = [
  { name: "Lake", reward: 1, path: byId("lake") },
  { name: "Summit", reward: 3, path: byId("summit") },
  { name: "Dead end", reward: -1, path: byId("dead-end") },
];
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const signed = (v, digits = 0) =>
  (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(digits);
const percent = (p) => (100 * p).toFixed(1) + "%";

// REINFORCE. A forced choice is a counterfactual sample, not a new policy.
let logits, hikes, frame;
const pins = document.querySelectorAll("[data-route]");
const bars = trails.map(({ name }) => {
  const row = document.createElement("div");
  row.className = "chance";
  row.innerHTML = `<span>${name}</span><div class="rail"><i></i></div><span></span>`;
  byId("policy").append(row);
  return row;
});

function showPolicy() {
  probabilities(logits).forEach((p, i) => {
    bars[i].querySelector("i").style.width = percent(p);
    bars[i].lastElementChild.textContent = percent(p);
  });
  byId("hikes").textContent = hikes + " " + (hikes === 1 ? "hike" : "hikes");
}

function trace(index) {
  cancelAnimationFrame(frame);
  pins.forEach((pin, i) => pin.classList.toggle("picked", i === index));
  const track = byId("traveled");
  const path = trails[index]?.path;
  track.setAttribute("d", path?.getAttribute("d") ?? "");
  const length = path?.getTotalLength() ?? 0;
  track.style.strokeDasharray = String(length);
  const start = performance.now();
  function draw(now) {
    const t = reduced.matches || !path ? 1 : Math.min(1, (now - start) / 670);
    const pos = path?.getPointAtLength(t * length);
    track.style.strokeDashoffset = String((1 - t) * length);
    byId("walker").setAttribute("cx", pos?.x ?? 320);
    byId("walker").setAttribute("cy", pos?.y ?? 339);
    if (t < 1) frame = requestAnimationFrame(draw);
  }
  draw(start);
}

function reset() {
  logits = [0, 0, 0];
  hikes = 0;
  trace(null);
  showPolicy();
  byId("outcome").textContent = "Each trail starts with a one-in-three chance.";
}

function hike(count, forced) {
  const before = probabilities(logits);
  let action;
  for (let i = 0; i < count; i++) {
    const [lake, summit] = probabilities(logits);
    const draw = Math.random();
    action = forced ?? (draw < lake ? 0 : draw < lake + summit ? 1 : 2);
    logits = reinforce(logits, action, trails[action].reward, 0.25);
  }
  hikes += count;
  showPolicy();
  trace(action);
  const { name, reward } = trails[action];
  const after = probabilities(logits);
  const result = `${name} (${signed(reward)})`;
  const change = (i) => `${percent(before[i])} → ${percent(after[i])}`;
  byId("outcome").textContent =
    count === 1
      ? `${result} · ${change(action)} chance next time.`
      : `${count} hikes · Summit ${change(1)}. Last hike ended at ${result}.`;
}
byId("sample").onclick = () => hike(1);
byId("train").onclick = () => hike(25);
byId("reset").onclick = reset;
pins.forEach((pin, i) => (pin.onclick = () => hike(1, i)));
reset();

// One terminal lake outcome, compared to a user-controlled value estimate.
const ratio = byId("ratio");
const epsilon = 0.2;
const x = (r) => 50 + (r - 0.4) * 310;
function plot() {
  const baseline = Number(byId("baseline").value);
  const advantage = 1 - baseline;
  const r = Number(ratio.value);
  const score = clippedObjective(r, advantage, epsilon);
  byId("prediction").textContent = byId("estimate-value").textContent = signed(
    baseline,
    1,
  );
  byId("advantage").textContent =
    `Lake +1 − ${baseline.toFixed(1)} = ${signed(advantage, 1)}. ` +
    (advantage > 0
      ? "The lake beat expectations."
      : advantage < 0
        ? "The lake fell short despite a positive reward."
        : "The lake was exactly what we expected.");
  byId("clip-advantage").textContent = "Advantage " + signed(advantage, 1);
  byId("ratio-value").textContent = r.toFixed(2) + "×";
  const low = advantage < 0 ? -1.8 : advantage > 0 ? 0 : -0.9;
  const y = (v) => 204 - ((v - low) * 182) / 1.8;
  document
    .querySelectorAll("#y-ticks text")
    .forEach(
      (tick, i) => (tick.textContent = (low + 1.8 - 0.9 * i).toFixed(1)),
    );
  byId("raw").setAttribute(
    "d",
    "M50 " + y(0.4 * advantage) + " L422 " + y(1.6 * advantage),
  );
  byId("clipped").setAttribute(
    "d",
    "M" +
      [0.4, 0.8, 1.2, 1.6]
        .map((t) => x(t) + " " + y(clippedObjective(t, advantage, epsilon)))
        .join(" L"),
  );
  byId("cursor").setAttribute("d", "M" + x(r) + " 204 V" + y(score));
  byId("point").setAttribute("cx", x(r));
  byId("point").setAttribute("cy", y(score));
  const flat = score < r * advantage;
  const hint = !advantage
    ? "Zero advantage means no push at any ratio."
    : flat
      ? "Clipped. Moving farther in this direction earns no extra credit."
      : advantage > 0
        ? "Increasing the lake probability improves this term up to 1.20×."
        : "Decreasing the lake probability improves this term down to 0.80×.";
  byId("clip-result").textContent =
    `Objective ${signed(score, 2)} · Unclipped ${signed(r * advantage, 2)}. ${hint}`;
}
for (const input of [byId("baseline"), byId("estimate")]) {
  input.oninput = () => {
    byId("baseline").value = byId("estimate").value = input.value;
    plot();
  };
}
ratio.oninput = plot;
const curve = byId("curve");
function drag(e) {
  const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(
    curve.getScreenCTM().inverse(),
  );
  ratio.value = 0.4 + (point.x - 50) / 310;
  plot();
}
curve.onpointerdown = (e) => {
  curve.setPointerCapture(e.pointerId);
  drag(e);
};
curve.onpointermove = (e) => {
  if (curve.hasPointerCapture(e.pointerId)) drag(e);
};
plot();

// GRPO. Each row is one completion from the same prompt.
const initial = [0, 1, 0, 2];
const members = initial.map((_, i) => {
  const row = document.createElement("div");
  row.className = "group-row";
  row.innerHTML = `
    <select aria-label="Trail for hiker ${i + 1}" aria-describedby="reward-${i} advantage-${i}"></select>
    <span id="reward-${i}"><span class="visually-hidden">Reward </span><span></span></span>
    <div class="signal">
      <span><i></i></span>
      <b id="advantage-${i}"><span class="visually-hidden">Advantage </span><span></span></b>
    </div>`;
  const select = row.querySelector("select");
  trails.forEach((trail, j) => select.add(new Option(trail.name, j)));
  select.onchange = compare;
  byId("members").append(row);
  return {
    select,
    reward: row.children[1].lastElementChild,
    bar: row.querySelector("i"),
    value: row.querySelector("b").lastElementChild,
  };
});

function compare() {
  const rewards = members.map((m) => trails[m.select.value].reward);
  const { mean, sd, advantages } = groupAdvantages(rewards);
  byId("mean").textContent = signed(mean, 2);
  byId("sd").textContent = sd.toFixed(2);
  members.forEach((m, i) => {
    const a = advantages[i];
    m.reward.textContent = signed(rewards[i]);
    m.bar.classList.toggle("negative", a < 0);
    // With four population-standardized samples the largest magnitude is √3.
    m.bar.style.width = (50 * Math.abs(a)) / Math.sqrt(3) + "%";
    m.value.textContent = signed(a, 2);
  });
  const first = trails[members[0].select.value];
  const relation =
    first.reward > mean ? "above" : first.reward < mean ? "below" : "at";
  byId("group-result").textContent =
    sd === 0
      ? "All four rewards match. There’s no relative preference, so every advantage is zero."
      : `Hiker 1 earned ${signed(first.reward)} at the ${first.name.toLowerCase()}, ${relation} the group mean. Its advantage is ${signed(advantages[0], 2)}.`;
}
function setGroup(indices) {
  members.forEach((m, i) => (m.select.value = indices[i]));
  compare();
}
byId("resample").onclick = () =>
  setGroup(members.map(() => Math.floor(Math.random() * trails.length)));
byId("equal").onclick = () => setGroup([0, 0, 0, 0]);
byId("restore").onclick = () => setGroup(initial);
setGroup(initial);

// Route choice and verifier coverage are independent. Changing a rule never changes the hike.
const routes = document.querySelectorAll("[data-legs]");
const legs = Array.from(document.querySelectorAll("#legs path"));
const distances = document.querySelectorAll(".distances text");
const lakeCheck = byId("check-lake");

function verifyRoute() {
  const selected = document.querySelector('[data-legs][aria-pressed="true"]');
  const indices = selected.dataset.legs.split(" ").map(Number);
  const route = indices.map((i) => legs[i].dataset);
  const stops = route.map((leg) => leg.to);
  const lengths = route.map((leg) => Number(leg.km));
  const total = lengths.reduce((a, b) => a + b, 0);
  const visited = stops.includes("lake");
  const inBudget = total <= 8;
  const pass = inBudget && (!lakeCheck.checked || visited);

  legs.forEach((leg, i) => {
    leg.classList.toggle("on-route", indices.includes(i));
    distances[i].classList.toggle("on-route", indices.includes(i));
  });
  byId("itinerary").textContent = [
    "Camp",
    ...stops.map((s) => s[0].toUpperCase() + s.slice(1)),
  ].join(" → ");
  const distance = byId("distance");
  distance.dataset.result = inBudget ? "pass" : "fail";
  const sum = lengths.length > 1 ? lengths.join(" + ") + " = " : "";
  distance.textContent = (inBudget ? "✓ " : "× ") + sum + total + " km";
  const visit = byId("visit");
  visit.dataset.result = !lakeCheck.checked ? "off" : visited ? "pass" : "fail";
  visit.textContent = !lakeCheck.checked
    ? "Not checked"
    : visited
      ? "✓ Visited"
      : "× Skipped";
  byId("reward").textContent = "Reward " + Number(pass);
  let reason;
  if (!inBudget)
    reason =
      "The ridge detour is 2 km over budget, even though it visits the lake.";
  else if (!visited && !lakeCheck.checked)
    reason =
      "The shortcut skips the lake but earns full marks. Turn on the lake check.";
  else if (!visited)
    reason =
      "The route is still only 5 km, but it fails the lake check. Try another route.";
  else if (!lakeCheck.checked)
    reason =
      "This hike visits the lake, but the verifier gives the direct shortcut the same reward.";
  else
    reason =
      "Both requirements met. The route visits the lake and covers exactly 8 km.";
  byId("reason").textContent = reason;
}

for (const button of routes) {
  button.onclick = () => {
    for (const route of routes)
      route.setAttribute("aria-pressed", String(route === button));
    verifyRoute();
  };
}
lakeCheck.onchange = verifyRoute;
verifyRoute();

// Run a fresh pairwise comparison on each choice, starting from equal logits.
const human = byId("human");
const judge = byId("judge");
const criterion = byId("criterion");
const photos = document.querySelectorAll(".photos button");
const scores = document.querySelectorAll(".score-pair b");
const odds = document.querySelectorAll(".odds span");
const voteResult = byId("vote-result");
const initialMessage = voteResult.textContent;
let vote = null;

function updatePreference(simulated) {
  human.setAttribute("aria-pressed", String(!simulated));
  judge.setAttribute("aria-pressed", String(simulated));
  byId("rubric").hidden = !simulated;
  byId("vote-prompt").hidden = simulated;
  const winner = simulated ? Number(criterion.value) : vote;
  const { rewards, policy } = preferenceStep(winner);
  byId("human-path").classList.toggle("active", !simulated);
  byId("judge-path").classList.toggle("active", simulated);
  if (!reduced.matches && winner !== null) {
    const source = document.querySelector(".feedback-flow .active path");
    [source, byId("policy-path")].forEach((path, i) => {
      path.animate(
        { strokeDasharray: ["0 1", "1 1"] },
        { duration: 300, delay: i * 300, fill: "backwards" },
      );
    });
  }
  photos.forEach((photo, i) => {
    photo.disabled = simulated;
    photo.setAttribute("aria-pressed", String(i === winner));
    scores[i].textContent = signed(rewards[i], 2);
    odds[i].querySelector("b").textContent = Math.round(100 * policy[i]) + "%";
    if (!reduced.matches && winner !== null)
      scores[i].animate(
        [
          { transform: "translateY(-6px)", opacity: 0 },
          { transform: "none", opacity: 1 },
        ],
        { duration: 330, easing: "ease-out" },
      );
  });
  odds[0].style.width = percent(policy[0]);
  if (winner === null) {
    voteResult.textContent = initialMessage;
    return;
  }
  const who = simulated ? "The simulated judge chose" : "You chose";
  const hike = photos[winner].querySelector("span").textContent;
  voteResult.textContent = `${who} ${hike}. One update raises its recommendation chance from 50% to ${Math.round(policy[winner] * 100)}%.`;
}
photos.forEach((photo, i) => {
  photo.onclick = () => {
    vote = i;
    updatePreference(false);
  };
});
human.onclick = () => updatePreference(false);
judge.onclick = () => updatePreference(true);
criterion.onchange = () => updatePreference(true);
byId("clear-vote").onclick = () => {
  criterion.selectedIndex = 0;
  vote = null;
  updatePreference(false);
};
updatePreference(false);

// Draw the search once, when the section comes into view.
const search = document.querySelector(".search");
if (!reduced.matches) {
  new IntersectionObserver(
    ([entry], observer) => {
      if (!entry.isIntersecting) return;
      search.classList.add("drawing");
      observer.disconnect();
    },
    { threshold: 0.5 },
  ).observe(search);
}
