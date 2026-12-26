"use strict";
/* Times for the night tests (Brief 070): written in US Eastern, or as "so long after tonight's window opened", so a new
   schedule is a change in capacity.json and not in the tests. */
const C = require("./capacity.js");

/** US Eastern wall time → ISO. et("2026-12-15", 2, 30) is 2:30 am ET that day; hours below 0 or above 23 roll over. */
function et(day, hour, minute) {
  const base = Date.parse(`${day}T00:00:00Z`) + ((hour * 60 + (minute || 0)) * 60000);
  const want = new Date(base).getUTCHours();
  for (const off of [5, 4]) if (C.etHour(base + off * 3600e3) === want) return new Date(base + off * 3600e3).toISOString();
  throw new Error(`no such time in US Eastern: ${day} ${hour}:${minute || 0}`);
}
/** after(open)("1:40") → the ISO time 1 h 40 min after `open`; "-0:10" is 10 minutes before it. */
const after = (open) => (s) => {
  const m = /^(-?)(\d+):(\d\d)(?::(\d\d))?$/.exec(s);
  return new Date(Date.parse(open) + (m[1] ? -1 : 1) * ((+m[2] * 60 + +m[3]) * 60 + +(m[4] || 0)) * 1000).toISOString();
};
module.exports = { et, after };
