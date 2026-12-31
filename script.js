"use strict";

// How many locales to show before and after the current one.
const PREVIOUS_COUNT = 3;
const UPCOMING_COUNT = 3;

// Each group's UTC offset on January 1, in the order they reach midnight.
// Storing offsets (rather than Philadelphia times) means the browser can work
// out the right moment, and display it in whatever time zone it is running in.
const LOCALES = [
  { offset: "+14:00", places: ["Christmas Island (Kiribati)"] },
  { offset: "+13:45", places: ["Chatham Islands"] },
  { offset: "+13:00", places: ["New Zealand", "Samoa", "Tonga"] },
  { offset: "+12:00", places: ["Fiji", "Marshall Islands"] },
  { offset: "+11:00", places: ["Sydney", "Melbourne"] },
  { offset: "+10:30", places: ["Adelaide"] },
  { offset: "+10:00", places: ["Brisbane", "Guam"] },
  { offset: "+09:30", places: ["Darwin"] },
  { offset: "+09:00", places: ["Japan", "South Korea"] },
  { offset: "+08:45", places: ["Eucla, Australia"] },
  { offset: "+08:00", places: ["China", "Hong Kong", "Singapore", "Philippines", "Taiwan"] },
  { offset: "+07:00", places: ["Thailand", "Vietnam", "Jakarta"] },
  { offset: "+06:30", places: ["Myanmar"] },
  { offset: "+06:00", places: ["Bangladesh", "Bhutan"] },
  { offset: "+05:45", places: ["Nepal"] },
  { offset: "+05:30", places: ["India", "Sri Lanka"] },
  { offset: "+05:00", places: ["Pakistan", "Maldives", "Kazakhstan"] },
  { offset: "+04:30", places: ["Afghanistan"] },
  { offset: "+04:00", places: ["Dubai", "Abu Dhabi", "Oman"] },
  { offset: "+03:30", places: ["Iran"] },
  { offset: "+03:00", places: ["Moscow", "Istanbul", "Saudi Arabia", "Kenya"] },
  { offset: "+02:00", places: ["Greece", "Egypt", "Israel", "South Africa"] },
  { offset: "+01:00", places: ["Paris", "Rome", "Berlin", "Madrid", "Amsterdam", "Stockholm"] },
  { offset: "+00:00", places: ["London", "Dublin", "Lisbon", "Iceland"] },
  { offset: "-01:00", places: ["Azores", "Cape Verde"] },
  { offset: "-02:00", places: ["Greenland (Nuuk)"] },
  { offset: "-03:00", places: ["Rio de Janeiro", "Buenos Aires", "Santiago"] },
  { offset: "-03:30", places: ["Newfoundland"] },
  { offset: "-04:00", places: ["Puerto Rico", "Bermuda", "Halifax", "Dominican Republic"] },
  { offset: "-05:00", places: ["Philadelphia", "New York", "Miami", "Toronto", "Bogotá"] },
  { offset: "-06:00", places: ["Chicago", "Dallas", "New Orleans", "Mexico City", "Calgary"] },
  { offset: "-07:00", places: ["Denver", "Phoenix"] },
  { offset: "-08:00", places: ["Los Angeles", "Las Vegas", "Seattle"] },
  { offset: "-09:00", places: ["Anchorage, Alaska"] },
  { offset: "-09:30", places: ["Marquesas Islands"] },
  { offset: "-10:00", places: ["Hawaii", "Tahiti"] },
  { offset: "-11:00", places: ["American Samoa", "Niue"] },
  { offset: "-12:00", places: ["Baker and Howland Islands (uninhabited)"] },
];

// The year being rung in. January 1 and 2 (UTC) still belong to the current
// celebration; after that, look ahead to the next one.
function targetYear(now) {
  const justStarted = now.getUTCMonth() === 0 && now.getUTCDate() <= 2;
  return now.getUTCFullYear() + (justStarted ? 0 : 1);
}

function buildSchedule(year) {
  return LOCALES.map(({ offset, places }) => ({
    places: places.join(", "),
    midnight: new Date(`${year}-01-01T00:00:00${offset}`),
  }));
}

function formatTime(date) {
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatCountdown(milliseconds) {
  // Round up, so the display reaches zero exactly at midnight.
  const total = Math.ceil(milliseconds / 1000);
  const days = Math.floor(total / 86400);
  const clock = [Math.floor(total / 3600) % 24, Math.floor(total / 60) % 60, total % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
  return days > 0 ? `${days}d ${clock}` : clock;
}

function setText(id, text) {
  const element = document.getElementById(id);
  if (element.textContent !== text) {
    element.textContent = text;
  }
}

function renderList(name, entries) {
  document.getElementById(`${name}-section`).hidden = entries.length === 0;
  document.getElementById(name).replaceChildren(
    ...entries.map(({ places, midnight }) => {
      const item = document.createElement("li");
      const time = document.createElement("time");
      const label = document.createElement("span");
      time.dateTime = midnight.toISOString();
      time.textContent = formatTime(midnight);
      label.textContent = places;
      item.append(time, label);
      return item;
    })
  );
}

let lastRendered = null;

function update() {
  const now = new Date();
  const year = targetYear(now);
  const schedule = buildSchedule(year);
  const nextIndex = schedule.findIndex(({ midnight }) => midnight > now);
  const finished = nextIndex === -1;
  const index = finished ? schedule.length : nextIndex;
  const current = schedule[index];
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  setText("countdown", finished ? "" : formatCountdown(current.midnight - now));

  // Everything else only changes when a locale reaches midnight, or when the
  // computer's time zone changes.
  const state = `${year}/${index}/${timeZone}`;
  if (state === lastRendered) {
    return;
  }
  lastRendered = state;

  setText("current-label", finished ? `Happy New Year ${year}!` : `Next to ring in ${year}`);
  setText("current-places", finished ? "The whole world is celebrating" : current.places);
  setText("current-time", finished ? "" : formatTime(current.midnight));
  setText("time-zone", timeZone);
  renderList("previous", schedule.slice(Math.max(0, index - PREVIOUS_COUNT), index));
  renderList("upcoming", schedule.slice(index + 1, index + 1 + UPCOMING_COUNT));
}

update();
setInterval(update, 200);
