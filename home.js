for (const trigger of document.querySelectorAll("[data-dialog]")) {
  const dialog = document.getElementById(trigger.dataset.dialog);
  const frame = dialog.querySelector("iframe");
  trigger.addEventListener("click", (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    dialog.showModal();
    dialog.scrollTop = 0;
    if (frame) frame.src = frame.dataset.src;
  });
  // Unload the embed on close so playback stops.
  if (frame)
    dialog.addEventListener("close", () => frame.removeAttribute("src"));
}

document.querySelector(".bars").addEventListener("click", (event) => {
  if (!event.target.matches("button")) return;
  document.querySelector("output").textContent = [
    "There’s no earlier quarter to compare with Q1.",
    "Q2 grew by 10. Another quarter grew more.",
    "Correct! Q3 rose by 40, from 35 to 75.",
    "Q4 had the highest sales, but grew by only 15.",
  ][event.target.value];
});
const journey = document.querySelector("#journey");
new IntersectionObserver(
  ([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    import("./globe.js?v=unified1").catch(
      () => (document.querySelector("canvas").hidden = true),
    );
  },
  { rootMargin: "500px" },
).observe(journey);

// Illustrative completions for the chart above, scored by exact answer.
const answers = ["Q4", "Q3", "Q2", "Q3"];
const rewards = answers.map((answer) => Number(answer === "Q3"));
const mean = rewards.reduce((sum, r) => sum + r, 0) / rewards.length;
const deviation = Math.sqrt(
  rewards.reduce((sum, r) => sum + (r - mean) ** 2, 0) / rewards.length,
);
const demo = document.querySelector("#grpo-demo");
const samples = document.querySelector("#samples");
const play = document.querySelector("#play");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const next = document.querySelector("#next");
const steps = [
  "1 / 4   Ask the same model the chart question four times.",
  "2 / 4   Q3 grew the most (+40). Each correct answer earns 1. The others earn 0.",
  "3 / 4   To get each advantage, subtract the mean reward (0.5) and divide by the standard deviation (0.5).",
  "4 / 4   Positive advantages make those responses more likely. Negative ones make them less likely.",
];
const rows = answers.map((answer, i) => {
  const advantage = (rewards[i] - mean) / (deviation || 1);
  const row = document.createElement("div");
  row.className = "sample";
  row.innerHTML = `<span>${answer}</span><span class="reward">${
    rewards[i]
  }</span><span class="signal"><i class="${
    advantage > 0 ? "positive" : "negative"
  }"></i><b>${advantage > 0 ? "+" : ""}${advantage}</b></span>`;
  samples.append(row);
  return row;
});
let step = -1,
  timer;
function showStep(index, auto) {
  clearTimeout(timer);
  step = index;
  samples.hidden = false;

  document.querySelector("#explain").textContent = steps[step];
  rows.forEach((row, i) => {
    row.querySelector(".reward").hidden = step < 1;
    row.querySelector(".signal").hidden = step < 2;
    if (auto && step === 0)
      row.animate(
        [
          { opacity: 0, transform: "translateY(6px)" },
          { opacity: 1, transform: "none" },
        ],
        { delay: i * 280, duration: 350, fill: "backwards" },
      );
  });
  const finished = step === steps.length - 1;
  next.hidden = finished || reduced.matches;
  play.textContent = finished
    ? "↻ Replay"
    : auto
      ? "Pause"
      : next.hidden
        ? "Next step →"
        : "Continue";
  if (demo.open) demo.scrollTop = demo.scrollHeight;
  timer =
    auto && !finished
      ? setTimeout(() => showStep(step + 1, true), step === 2 ? 5500 : 3600)
      : null;
}
play.onclick = () => {
  const start = step < 0 || step === steps.length - 1;
  showStep(
    start ? 0 : reduced.matches ? step + 1 : step,
    !timer && !reduced.matches,
  );
};
next.onclick = () => showStep(step + 1, false);

demo.addEventListener("close", () => {
  if (timer) showStep(step, false);
});
