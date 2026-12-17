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
    import("./globe.js?v=2").catch(
      () => (document.querySelector("canvas").hidden = true),
    );
  },
  { rootMargin: "500px" },
).observe(journey);
