// Compare savings and effort over the same period. The first two changes
// take effort once and pay off for 12 months. The detour repeats every shop.
const examples = [
  [
    "Negotiate 5% off £1,200 rent",
    "£60 a month for a year · 4 h once",
    60 * 12,
    4 * 60,
  ],
  [
    "Cancel an unused subscription",
    "£5 a month for a year · 5 min once",
    5 * 12,
    5,
  ],
  ["Shop at a second supermarket", "£5 per shop · 20 min every week", 5, 20],
  ["Check nearby dates for a flight to India", "£150 saved · 45 min", 150, 45],
  [
    "Compare booking sites for the same flight",
    "£12 more saved · another 45 min",
    12,
    45,
  ],
];

function duration(minutes) {
  const rounded = Math.round(minutes);
  const hours = Math.floor(rounded / 60);
  const rest = rounded % 60;
  return [hours && hours + " h", rest && rest + " min"]
    .filter(Boolean)
    .join(" ");
}

export function mountTimeBudget(root) {
  root.classList.add("time-budget");
  root.innerHTML = `
    <div class="pay-line">
      <label for="take-home">Annual take-home pay</label>
      <output for="take-home"></output>
    </div>
    <input id="take-home" type="range" min="20000" max="160000" step="2000" value="60000">
    <div class="pay-line hourly">
      <span>2,000 hours a year</span>
      <strong></strong>
    </div>
    <dl>${examples
      .map(
        ([title, detail]) => `
      <div>
        <dt>${title}<small>${detail}</small></dt>
        <dd><strong></strong><small></small></dd>
      </div>`,
      )
      .join("")}
    </dl>`;

  const pay = root.querySelector("input");
  const results = root.querySelectorAll("dd");
  function update() {
    const salary = pay.valueAsNumber;
    const rate = salary / 2000;
    const amount = "£" + salary.toLocaleString("en-GB");
    root.querySelector("output").value = amount;
    root.querySelector(".hourly strong").textContent = `£${rate} per hour`;
    pay.setAttribute("aria-valuetext", `${amount} per year, £${rate} per hour`);
    results.forEach((result, index) => {
      const [, , saved, minutes] = examples[index];
      const limit = (60 * saved) / rate;
      result.querySelector("strong").textContent = duration(limit) + " limit";
      result.classList.toggle("over", minutes > limit);
      result.querySelector("small").textContent =
        minutes === limit
          ? "At break-even"
          : minutes > limit
            ? "Over budget"
            : "Within budget";
    });
  }
  pay.oninput = update;
  update();
}
