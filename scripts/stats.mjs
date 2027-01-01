// Draws the stat panels from public GitHub data: node scripts/stats.mjs <user> <output folder>
// Any failed request or unexpected page stops the run, so old panels are never replaced by wrong numbers.
import { mkdirSync, writeFileSync } from "node:fs";
import { C, card, icon, svg, text } from "./draw.mjs";

const [user, out] = process.argv.slice(2);
if (!user || !out) throw new Error("usage: node scripts/stats.mjs <user> <output folder>");

async function get(url) {
  const api = url.startsWith("https://api.github.com/");
  const headers = { "User-Agent": "profile-stats" };
  if (api && process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  return api ? res.json() : res.text();
}

const api = "https://api.github.com";
const [page, repos, pulls] = await Promise.all([
  get(`https://github.com/users/${user}/contributions`),
  get(`${api}/users/${user}/repos?per_page=100&type=owner`),
  get(`${api}/search/issues?q=author:${user}+type:pr&per_page=1`),
]);
const own = repos.filter((r) => !r.fork && r.name !== user);

// Contribution calendar: date per cell, count per tooltip.
const dateOf = new Map();
for (const [cell] of page.matchAll(/<td[^>]*data-date[^>]*>/g)) dateOf.set(cell.match(/ id="([^"]+)"/)?.[1], cell.match(/data-date="([^"]+)"/)[1]);
const days = [];
for (const [, id, label] of page.matchAll(/<tool-tip[^>]* for="([^"]+)"[^>]*>([^<]*)/g)) {
  const date = dateOf.get(id);
  const count = label.trim().match(/^(No|[\d,]+) contributions?/)?.[1];
  if (date && count) days.push({ date, count: count === "No" ? 0 : Number(count.replace(/,/g, "")) });
}
if (days.length < 360 || days.length !== dateOf.size) throw new Error(`calendar format changed (${days.length} of ${dateOf.size} days read)`);
days.sort((a, b) => a.date.localeCompare(b.date));

const total = days.reduce((n, d) => n + d.count, 0);
const active = days.filter((d) => d.count).length;
const streak = (end) => { let start = end; while (start >= 0 && days[start].count) start--; return { length: end - start, from: days[start + 1]?.date, to: days[end]?.date }; };
const current = streak(days.length - (days.at(-1).count ? 1 : 2)); // today may still be empty
const longest = days.reduce((best, _, i) => { const s = streak(i); return s.length > best.length ? s : best; }, { length: 0 });

const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
const nice = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

mkdirSync(out, { recursive: true });
const save = (name, content) => writeFileSync(`${out}/${name}.svg`, content);
const span = (s) => (s.length ? (s.length === 1 ? nice(s.to) : `${nice(s.from)} - ${nice(s.to)}`) : "No active streak");

// Totals and streaks, side by side.
{
  const H = 196, L = 2 * Math.PI * 38;
  const rows = [["star", "Total Stars Earned", own.reduce((n, r) => n + r.stargazers_count, 0)], ["commit", "Contributions (last year)", total], ["pull", "Total Pull Requests", pulls.total_count], ["repo", "Public Repositories", repos.length], ["code", "Original Projects", own.length]];
  const mid = (x, n, label, note) => text(x, 88, n, { size: 30, weight: 700, anchor: "middle" }) + text(x, 120, label, { size: 14, weight: 600, anchor: "middle" }) + text(x, 144, note, { size: 12, fill: C.mute, anchor: "middle" });
  save("stats", svg(840, H, `GitHub stats. ${rows.map(([, k, v]) => `${k}: ${v}`).join(", ")}. Current streak ${plural(current.length, "day")}, longest streak ${plural(longest.length, "day")}`,
    card(0, 0, 416, H) + text(22, 36, "Youssef's GitHub Stats", { size: 17, weight: 700 }) +
    rows.map(([i, k, v], n) => icon(i, 22, 54 + n * 26, 15) + text(48, 67 + n * 26, k, { size: 14, weight: 600 }) + text(268, 67 + n * 26, v, { size: 14, weight: 700, anchor: "end" })).join("") +
    `<circle cx="344" cy="104" r="38" fill="none" stroke="#2b2b2b" stroke-width="6"/><circle cx="344" cy="104" r="38" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-dasharray="${((L * active) / days.length).toFixed(1)} ${L.toFixed(1)}" transform="rotate(-90 344 104)"/>` +
    text(344, 113, active, { size: 26, weight: 700, anchor: "middle" }) + text(344, 166, "active days, last year", { size: 12, fill: C.mute, anchor: "middle" }) +
    card(424, 0, 416, H) + '<path d="M562 34v128M702 34v128" stroke="#3d444d"/>' +
    mid(493, total, "Contributions", "Last 12 months") + mid(771, longest.length, "Longest Streak", span(longest)) +
    '<circle cx="632" cy="74" r="36" fill="none" stroke="#fff" stroke-width="5"/><path d="M620 22h24v24h-24z" fill="#000"/><path d="M632 20c2 7 9 9 9 17a9 9 0 0 1-18 0c0-4 2-6 4-8c0 3 1 4 3 5c1-5-1-9 2-14z" fill="#fff"/>' +
    text(632, 84, current.length, { size: 28, weight: 700, anchor: "middle" }) + text(632, 136, "Current Streak", { size: 14, weight: 700, anchor: "middle" }) + text(632, 160, span(current), { size: 12, fill: C.mute, anchor: "middle" })));
}

// Contributions per day over the last 31 days.
{
  const shown = days.slice(-31), W = 840, H = 300, x0 = 58, x1 = 818, y0 = 238, y1 = 62;
  const most = Math.max(...shown.map((d) => d.count), 1), step = Math.ceil(most / 5), top = Math.ceil(most / step) * step;
  const X = (i) => +(x0 + ((x1 - x0) * i) / (shown.length - 1)).toFixed(1), Y = (n) => +(y0 - ((y0 - y1) * n) / top).toFixed(1);
  // Flat tangents at every point: smooth, and never above or below the real values.
  const curve = shown.map((d, i) => { if (!i) return `M${X(0)} ${Y(d.count)}`; const m = ((X(i - 1) + X(i)) / 2).toFixed(1); return `C${m} ${Y(shown[i - 1].count)} ${m} ${Y(d.count)} ${X(i)} ${Y(d.count)}`; }).join("");
  const grid = Array.from({ length: top / step + 1 }, (_, i) => i * step).map((n) => `<path d="M${x0} ${Y(n)}H${x1}" stroke="#262b31"/>` + text(x0 - 12, Y(n) + 4, n, { size: 12, fill: C.soft, anchor: "end" })).join("");
  save("graph", svg(W, H, `Contributions per day, ${nice(shown[0].date)} to ${nice(shown.at(-1).date)}: ${shown.filter((d) => d.count).map((d) => `${nice(d.date)} ${d.count}`).join(", ") || "none"}`,
    card(0, 0, W, H) + text(W / 2, 34, "Youssef's Contribution Graph", { size: 16, weight: 700, anchor: "middle" }) + grid +
    shown.map((d, i) => `<path d="M${X(i)} ${y1}V${y0}" stroke="#1b1f24"/>` + text(X(i), y0 + 20, Number(d.date.slice(8)), { size: 11, fill: C.soft, anchor: "middle" })).join("") +
    `<path d="${curve}V${y0}H${x0}z" fill="#fff" opacity=".1"/><path d="${curve}" fill="none" stroke="#fff" stroke-width="2.500"/>` +
    shown.map((d, i) => `<circle cx="${X(i)}" cy="${Y(d.count)}" r="3.500" fill="#fff"/>`).join("") +
    text(W / 2, y0 + 46, `Days, ${nice(shown[0].date)} to ${nice(shown.at(-1).date)}`, { size: 12, fill: C.mute, anchor: "middle" }) +
    `<g transform="rotate(-90 20 150)">${text(20, 154, "Contributions", { size: 12, fill: C.mute, anchor: "middle" })}</g>`));
}
console.log({ total, active, current, longest, repos: repos.length, prs: pulls.total_count });
