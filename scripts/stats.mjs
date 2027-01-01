// Draws the stat panels from public GitHub data: node scripts/stats.mjs <user> <output folder>
// Any failed request or unexpected page stops the run, so old panels are never replaced by wrong numbers.
import { mkdirSync, writeFileSync } from "node:fs";
import { C, digits, esc, hazard, hex, panel, svg, text } from "./draw.mjs";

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
const perRepo = await Promise.all(own.map((r) => get(r.languages_url)));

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
let longest = 0, run = 0;
for (const d of days) { run = d.count ? run + 1 : 0; longest = Math.max(longest, run); }
let current = 0;
for (let i = days.length - 1 - (days.at(-1).count ? 0 : 1); i >= 0 && days[i].count; i--) current++; // today may still be empty
const weeks = [];
for (let i = days.length; i > 0; i -= 7) weeks.unshift(days.slice(Math.max(0, i - 7), i).reduce((n, d) => n + d.count, 0));

const bytes = {};
for (const langs of perRepo) for (const [k, v] of Object.entries(langs)) bytes[k] = (bytes[k] ?? 0) + v;
const sum = Object.values(bytes).reduce((a, b) => a + b, 0) || 1;
const ranked = Object.entries(bytes).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, (v / sum) * 100]);
const langs = ranked.slice(0, 6);
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
const nice = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const range = `${nice(days[0].date)} to ${nice(days.at(-1).date)}`;

mkdirSync(out, { recursive: true });
const save = (name, content) => writeFileSync(`${out}/${name}.svg`, content);

// Three stat cards in one image, so they stay aligned on every screen.
{
  const rows = [["Public repositories", repos.length], ["Original projects", own.length], ["Pull requests", pulls.total_count], ["Stars earned", own.reduce((n, r) => n + r.stargazers_count, 0)]];
  const shades = ["#ff5a52", "#e5242b", "#b01a20", "#821318", "#5e1014", "#f2a39c"];
  const card = (x, w, body) => `<g transform="translate(${x} 0)">${panel(w, 168)}${body}</g>`;
  let x = 20;
  const bar = langs.map(([, p], i) => { const w = (p / 100) * 250; const r = `<rect x="${x.toFixed(1)}" y="52" width="${Math.max(0, w - 1.5).toFixed(1)}" height="8" fill="${shades[i]}"/>`; x += w; return r; }).join("");
  const big = [[total, plural(total, "contribution").replace(/^\S+ /, ""), "in the last year"], [current, "day streak", "current"], [longest, "day streak", "longest, last year"]];
  save("stats", svg(840, 168, `GitHub stats. ${rows.map((r) => r.join(": ")).join(", ")}. ${plural(total, "contribution")} in the last year, current streak ${plural(current, "day")}, longest ${plural(longest, "day")}. Languages: ${langs.map(([k, p]) => `${k} ${p.toFixed(1)}%`).join(", ")}`,
    card(0, 258, text(20, 34, "Activity", { size: 18, weight: 700 }) + rows.map(([k, v], i) => text(20, 66 + i * 26, k, { size: 14, fill: "#dccaca" }) + text(238, 66 + i * 26, v, { size: 15, weight: 700, anchor: "end" })).join("")) +
    card(272, 290, text(20, 34, "Languages", { size: 18, weight: 700 }) + bar + langs.map(([k, p], i) => { const cx = 20 + (i % 2) * 132, y = 88 + Math.floor(i / 2) * 28; return `<rect x="${cx}" y="${y - 9}" width="8" height="8" fill="${shades[i]}"/>` + text(cx + 14, y, esc(k), { size: 13, fill: "#dccaca" }) + text(cx + 120, y, `${p.toFixed(1)}%`, { size: 13, weight: 700, anchor: "end" }); }).join("")) +
    card(576, 264, big.map(([n, a, b], i) => text(88, 46 + i * 48, n, { size: 28, weight: 800, anchor: "end", fill: i === 1 ? C.red : C.ink }) + text(104, 36 + i * 48, a, { size: 14, weight: 600 }) + text(104, 53 + i * 48, b, { size: 12, fill: C.mute })).join(""))));
}

// Scoreboard: one hexagon per week for the last 36 weeks, then the yearly total.
{
  const W = 840, H = 156, r = 17, dx = r * Math.sqrt(3), perRow = 12;
  const shown = weeks.slice(-perRow * 3);
  const max = Math.max(...shown, 1);
  const cells = shown.map((n, i) => {
    const row = Math.floor(i / perRow), col = i % perRow;
    const look = n ? `fill="${C.red}" fill-opacity="${(0.35 + 0.65 * Math.sqrt(n / max)).toFixed(2)}"` : `fill="#12080a" stroke="${C.dim}" stroke-width="1.2"`;
    return hex(60 + col * dx + (row % 2) * (dx / 2), 32 + row * r * 1.5, r - 1.5, look);
  }).join("");
  const ring = (cx, share, big, label) => { const L = 2 * Math.PI * 30; return `<circle cx="${cx}" cy="62" r="30" fill="none" stroke="#2a070a" stroke-width="9"/><circle cx="${cx}" cy="62" r="30" fill="none" stroke="${C.red}" stroke-width="9" stroke-dasharray="${(L * Math.min(1, share)).toFixed(1)} ${L.toFixed(1)}" transform="rotate(-90 ${cx} 62)"/>` + text(cx, 68, big, { size: 17, weight: 800, anchor: "middle" }) + text(cx, 118, label, { size: 12, fill: C.mute, anchor: "middle" }); };
  const activeWeeks = shown.filter(Boolean).length;
  save("scoreboard", svg(W, H, `${plural(total, "contribution")} from ${range}, on ${plural(active, "day")}. Active in ${activeWeeks} of the last ${shown.length} weeks`,
    `<rect width="${W}" height="${H}" rx="3" fill="#0d0203"/>` + hazard("hz", 12, 12, 22, 92) + cells + text(42, 118, `One hexagon per week, last ${shown.length} weeks, newest at bottom right`, { size: 12, fill: C.mute }) +
    `<rect x="436" y="14" width="196" height="92" rx="3" fill="${C.panel}" stroke="${C.red}" stroke-width="1.5"/>` +
    digits(534 - ((Math.max(4, String(total).length) * 35 - 9) / 2), 30, String(total).padStart(4, "0")) +
    text(534, 97, "contributions, last year", { size: 12, fill: C.mute, anchor: "middle" }) +
    ring(684, activeWeeks / shown.length, `${activeWeeks}/${shown.length}`, "active weeks") + ring(780, active / 365, active, "active days, 1 year") +
    text(42, 142, `Updated ${nice(new Date().toISOString().slice(0, 10))} from public GitHub data`, { size: 12, fill: C.mute })));
}
console.log({ total, active, current, longest, weeks: weeks.length, repos: repos.length, own: own.length, prs: pulls.total_count, langs: ranked.map(([k, p]) => `${k} ${p.toFixed(1)}`) });
