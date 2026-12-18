import { impact } from "./amdahl-math.js";

const byId = (id) => document.getElementById(id);
const number = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 2 });
const format = (n) => number.format(n);
const multiple = (n) => format(n) + "×";
const share = byId("share");
const speed = byId("speed");
const runs = document.querySelector(".runs");

function updateRun() {
  const p = share.valueAsNumber / 100;
  const s = speed.valueAsNumber;
  const { saved, remaining, speedup, limit } = impact(p, 1 - 1 / s);
  byId("portion").value = share.value + "%";
  byId("factor").value = multiple(s);
  share.setAttribute("aria-valuetext", share.value + "%");
  speed.setAttribute("aria-valuetext", multiple(s));
  runs.style.setProperty("--loading", p * 100 + "%");
  runs.style.setProperty("--new-loading", (p * 100) / s + "%");
  byId("after").textContent = format(60 * remaining) + " min";
  byId("overall").textContent = multiple(speedup);
  byId("takeaway").textContent =
    s === 1
      ? "The run still takes an hour. Increase the loading speed to see how much time you can save."
      : `Loading drops from ${format(60 * p)} to ${format((60 * p) / s)} min. You save ${format(60 * saved)} min across the whole run.`;
  byId("ceiling").textContent =
    `Even if loading were instant, training would still take ${format(60 * (1 - p))} minutes. That puts the limit at ${multiple(limit)}.`;
  byId("limit").textContent = "Limit  " + multiple(limit);
  byId("middle").textContent = multiple((1 + limit) / 2);
  byId("chart-desc").textContent =
    `At ${multiple(s)} loading speed, the run is ${multiple(speedup)} as fast. The curve flattens toward ${multiple(limit)}.`;

  // Horizontal axis spans 1–20×. The vertical axis spans 1× to the theoretical limit.
  const x = (factor) => 52 + (396 * (factor - 1)) / 19;
  const y = (gain) => 210 - (180 * (gain - 1)) / (limit - 1);
  const points = Array.from({ length: 191 }, (_, i) => {
    const factor = 1 + i / 10;
    return [x(factor), y(impact(p, 1 - 1 / factor).speedup)];
  });
  const d = "M" + points.join("L");
  byId("line").setAttribute("d", d);
  byId("area").setAttribute("d", d + "V210Z");
  byId("point").setAttribute("cx", x(s));
  byId("point").setAttribute("cy", y(speedup));
  byId("guide").setAttribute("d", `M${x(s)} 210V${y(speedup)}`);
}
share.oninput = speed.oninput = updateRun;
updateRun();

const examples = [
  {
    title: "A 40-hour workweek",
    total: 40,
    period: "week",
    parts: [
      ["Reports", 2, 100],
      ["Meetings", 12, 25],
    ],
  },
  {
    title: "10 hours of weekly chores",
    total: 10,
    period: "week",
    parts: [
      ["Laundry", 1, 50],
      ["Cooking", 5, 15],
    ],
  },
  {
    title: "A £2,000 monthly budget",
    total: 2000,
    currency: "£",
    period: "month",
    parts: [
      ["Subscriptions", 30, 100],
      ["Groceries", 500, 10],
    ],
  },
];
const tabs = document.querySelectorAll(".switch button");
const options = Array.from(document.querySelectorAll(".option"));
function choose(example) {
  const { title, total, period, parts } = example;
  const money = example.currency;
  const amount = (n) =>
    money
      ? money + format(n)
      : n < 1
        ? format(n * 60) + " min"
        : format(n) + " h";
  byId("budget").textContent = title;
  tabs.forEach((tab, i) =>
    tab.setAttribute("aria-pressed", String(examples[i] === example)),
  );

  function compare() {
    const savings = options.map((box, i) => {
      const cut = box.querySelector("input").valueAsNumber;
      const { saved } = impact(parts[i][1] / total, cut / 100);
      const value = saved * total;
      box.querySelector("output").value = cut + "% cut";
      box
        .querySelector("input")
        .setAttribute("aria-valuetext", cut + "% reduction");
      box.querySelector("b").textContent = amount(value) + " saved";
      return value;
    });
    // Use one scale for the two alternatives, including when both are zero.
    const scale = Math.max(...savings) || 1;
    options.forEach((box, i) => {
      box.querySelector("i").style.width = (100 * savings[i]) / scale + "%";
    });
    const winner = savings[0] > savings[1] ? 0 : 1;
    const diff = Math.abs(savings[0] - savings[1]);
    byId("verdict").textContent =
      diff < 1e-8
        ? "Both changes save the same amount."
        : `Cutting ${parts[winner][0].toLowerCase()} saves ${amount(diff)} more per ${period}. That change alone frees up ${format((100 * savings[winner]) / total)}% of the total.`;
  }
  options.forEach((box, i) => {
    const [name, base, cut] = parts[i];
    box.querySelector("label span").textContent = name + " · " + amount(base);
    const slider = box.querySelector("input");
    slider.value = cut;
    slider.oninput = compare;
  });
  compare();
}
tabs.forEach((tab, i) => (tab.onclick = () => choose(examples[i])));
choose(examples[0]);
