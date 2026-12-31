const searchMinutes = 45;
const extraSaving = 12;
const layoverHours = 6;
const directPremium = 90;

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
  [
    "Check nearby dates for a flight to India",
    `£150 saved · ${searchMinutes} min`,
    150,
    searchMinutes,
  ],
  [
    "Compare booking sites for the same flight",
    `£${extraSaving} more saved · another ${searchMinutes} min`,
    extraSaving,
    searchMinutes,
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

export function flightAdvice(salary) {
  const rate = salary / 2000;
  const cost = (rate * searchMinutes) / 60;
  const value = rate * layoverHours;
  const search =
    cost < extraSaving
      ? "I’d keep looking for the £638 fare."
      : cost > extraSaving
        ? "I’d stop at £650."
        : "The £12 saving just covers my time.";
  const direct =
    value < directPremium
      ? "I’d take the layover."
      : value > directPremium
        ? "I’d fly direct."
        : "That’s exactly what the airline charges me to skip the layover.";
  return {
    rate,
    search: `At £${rate} an hour, another ${searchMinutes} minutes of searching costs me £${cost.toFixed(2)}. ${search}`,
    direct: `At £${rate} an hour, those six hours are worth £${value} to me. ${direct}`,
  };
}

export function mountTimeBudget(root, searchResult, directResult) {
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
    const { rate, search, direct } = flightAdvice(salary);
    searchResult.textContent = search;
    directResult.textContent = direct;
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
