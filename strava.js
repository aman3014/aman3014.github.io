// Public activities can still return HTTP 403 from Strava's embed service.
const linkOnlyActivities = new Set([
  "20796427984",
  "20718633039",
  "19757519997",
  "19555776198",
  "19000926751",
]);

window.showStravaActivity = function (container, activityId, existingLink) {
  container.replaceChildren();
  if (!/^[1-9]\d*$/.test(String(activityId))) return;
  const link = existingLink ?? document.createElement("a");
  link.href = `https://www.strava.com/activities/${activityId}`;
  if (!existingLink) link.textContent = "View activity on Strava ↗";
  if (!existingLink) container.append(link);
  if (linkOnlyActivities.has(activityId)) return;
  const frame = document.createElement("iframe");
  frame.title = "Strava activity";
  frame.loading = "lazy";
  frame.src = `https://strava-embeds.com/activity/${activityId}?style=standard`;
  frame.style.cssText =
    "display:block;width:100%;max-width:554px;height:650px;border:0;margin:24px auto";
  container.append(frame);
  return true;
};
