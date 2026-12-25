import { impact } from "./amdahl-math.js";

// Each row holds the original amount and a suggested percentage to try.
const profiles = [
  {
    name: "Money",
    period: "a month",
    rows: [
      ["Rent", 1200, 5],
      ["Eating out", 450, 20],
      ["Travel", 400, 15],
      ["Shopping", 350, 20],
      ["Groceries", 300, 5],
      ["Other bills", 270, 10],
      ["Subscriptions", 30, 100],
    ],
  },
  {
    name: "Time",
    period: "a week",
    rows: [
      ["Meetings", 12, 25],
      ["Focus time", 12, 10],
      ["Email", 8, 25],
      ["Planning", 6, 10],
      ["Reports", 2, 100],
    ],
  },
  {
    name: "Compute",
    period: "per run",
    rows: [
      ["GPU queue", 6, 50],
      ["Training", 3, 20],
      ["Loading", 1, 90],
    ],
  },
];

const number = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 2 });
const format = (n) => number.format(n);

export function mountProfile(root) {
  root.classList.add("amdahl-profile");
  root.innerHTML = `
    <div class="profile-head">
      <div class="profile-tabs" role="group" aria-label="Example profile">
        ${profiles.map(({ name }) => `<button type="button">${name}</button>`).join("")}
      </div>
      <strong></strong>
    </div>
    <div class="profile-rows" role="radiogroup" aria-label="Choose a category to reduce"></div>
    <div class="profile-control">
      <label for="profile-cut"></label>
      <output for="profile-cut"></output>
      <input id="profile-cut" type="range" min="0" max="100">
    </div>
    <div class="profile-result" role="status"></div>`;

  const tabs = root.querySelectorAll(".profile-tabs button");
  const rows = root.querySelector(".profile-rows");
  const slider = root.querySelector("#profile-cut");
  const result = root.querySelector(".profile-result");

  function display(profile) {
    const { rows: parts, period } = profile;
    const total = parts.reduce((sum, [, value]) => sum + value, 0);
    const largest = Math.max(...parts.map(([, value]) => value));
    function amount(value) {
      if (profile.name === "Money") return "£" + format(value);
      return value < 1 ? format(value * 60) + " min" : format(value) + " h";
    }
    tabs.forEach((tab, i) =>
      tab.setAttribute("aria-pressed", profiles[i] === profile),
    );
    root.querySelector(".profile-head strong").textContent =
      amount(total) + " " + period;
    rows.innerHTML = parts
      .map(
        ([name, value], i) => `
          <label>
            <input type="radio" name="profile-part" value="${i}">
            <span>${name}</span>
            <span class="profile-track" aria-hidden="true">
              <i style="width:${(100 * value) / largest}%"></i>
            </span>
            <span>${amount(value)}</span>
            <span>${format((100 * value) / total)}%</span>
          </label>`,
      )
      .join("");

    function select(input) {
      const [name, value, suggestion] = parts[input.value];
      root.querySelector(".profile-control label").textContent =
        "Reduce " +
        (name === "GPU queue" ? "GPU queue time" : name.toLowerCase()) +
        " by";
      slider.value = suggestion;
      function update() {
        const cut = slider.valueAsNumber;
        const { saved } = impact(value / total, cut / 100);
        const percent = cut + "%";
        root.querySelector("output").value = percent;
        slider.setAttribute("aria-valuetext", percent);
        rows.style.setProperty("--profile-cut", percent);
        result.innerHTML = `<strong>${amount(total * saved)} saved ${period}</strong>
          <span>${format(100 * saved)}% of the total</span>`;
      }
      slider.oninput = update;
      update();
    }
    rows.onchange = (event) => select(event.target);
    const first = rows.querySelector("input");
    first.checked = true;
    select(first);
  }
  tabs.forEach((tab, i) => (tab.onclick = () => display(profiles[i])));
  display(profiles[0]);
}
