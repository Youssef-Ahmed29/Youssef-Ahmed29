// Draws the fixed artwork: node scripts/static.mjs
import { writeFileSync } from "node:fs";
import { C, esc, football, hex, panel, svg, text } from "./draw.mjs";

const save = (name, content) => writeFileSync(new URL(`../assets/${name}.svg`, import.meta.url), content);

// Banner: a pitch under floodlights, with the ball in flight.
{
  const W = 840, H = 220, horizon = 104, vx = 560;
  const row = (t) => horizon + (H - horizon) * t;
  const edge = (t, side) => vx + side * (150 + 620 * t);
  const line = (a) => `<path d="${a}" fill="none" stroke="${C.red}" stroke-width="1.6" opacity=".75"/>`;
  let stripes = "";
  const ts = [0, 0.05, 0.12, 0.22, 0.36, 0.56, 0.82, 1.1];
  ts.slice(0, -1).forEach((t, i) => {
    if (i % 2 === 0) { const b = ts[i + 1]; stripes += `<path d="M${edge(t, -1)} ${row(t)}H${edge(t, 1)}L${edge(b, 1)} ${row(b)}H${edge(b, -1)}z" fill="#3c090d"/>`; }
  });
  let crowd = "";
  for (let y = 64, r = 0; y < horizon - 3; y += 6, r++) for (let x = (r % 2) * 4; x < W; x += 8) {
    const n = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
    if (n > 0.35) crowd += `<circle cx="${x}" cy="${y}" r="1.5" fill="${C.red}" opacity="${(0.1 + n * 0.35).toFixed(2)}"/>`;
  }
  const lamp = (x) => `<path d="M${x} 104V26" stroke="#2c070a" stroke-width="5"/><circle cx="${x}" cy="24" r="62" fill="url(#glow)"/>` +
    [0, 1].map((r) => [0, 1, 2, 3].map((c) => `<rect x="${x - 21 + c * 11}" y="${14 + r * 10}" width="8" height="7" rx="1.5" fill="#ffb3a8"/>`).join("")).join("");
  const trail = [[-15, 1.6, .9], [-7, 3, .55], [2, 2, .8], [11, 3.4, .5], [19, 1.5, .85]]
    .map(([o, w, a], i) => `<path d="M${690 + o * 0.3} ${104 + o}Q${590 - i * 8} ${150 + o * 0.8} ${452 - i * 18} ${190 + o * 0.35}" fill="none" stroke="url(#trail)" stroke-width="${w}" opacity="${a}"/>`).join("");
  save("banner", svg(W, H, "Youssef Ahmed, software developer. A football flying across a floodlit pitch", `
<defs>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#0b0102"/><stop offset=".5" stop-color="#3a070b"/><stop offset="1" stop-color="#1c0406"/></linearGradient>
<radialGradient id="glow"><stop stop-color="#ff6a5e" stop-opacity=".75"/><stop offset="1" stop-color="#ff3a33" stop-opacity="0"/></radialGradient>
<linearGradient id="trail" x1="1" x2="0"><stop stop-color="#ff6a5e"/><stop offset="1" stop-color="${C.red}" stop-opacity="0"/></linearGradient>
<linearGradient id="shade"><stop stop-color="#0b0102" stop-opacity=".94"/><stop offset=".62" stop-color="#0b0102" stop-opacity="0"/></linearGradient>
<clipPath id="frame"><rect width="${W}" height="${H}" rx="4"/></clipPath>
</defs>
<g clip-path="url(#frame)">
<rect width="${W}" height="${H}" fill="url(#sky)"/>${crowd}
<rect y="${horizon}" width="${W}" height="${H - horizon}" fill="#29060a"/>${stripes}
${line(`M${edge(0, -1)} ${horizon}H${edge(0, 1)}M${edge(0, 1)} ${horizon}L${edge(1, 1)} ${H}M${edge(0, -1)} ${horizon}L${edge(1, -1)} ${H}`)}
${line(`M0 ${row(.5)}H${W}`)}<ellipse cx="${vx}" cy="${row(.5)}" rx="130" ry="30" fill="none" stroke="${C.red}" stroke-width="1.6" opacity=".75"/>
${line(`M${vx - 74} ${horizon}V${row(.12)}H${vx + 74}V${horizon}`)}<path d="M${vx - 24} ${horizon}V${horizon - 17}H${vx + 24}V${horizon}" fill="none" stroke="#ffb3a8" stroke-width="2"/>
${lamp(410)}${lamp(610)}${lamp(800)}
<rect width="${W}" height="${H}" fill="url(#shade)"/>
${trail}<circle cx="712" cy="92" r="92" fill="url(#glow)" opacity=".7"/>${football(712, 92, 50, [0.5, 0.35, 0.2])}
${text(34, 104, "YOUSSEF AHMED", { size: 42, weight: 800, spacing: 1 })}
<rect x="36" y="120" width="54" height="4" fill="${C.red}"/>
${text(36, 152, "Software developer · web, data and desktop apps", { size: 16, fill: "#e6cccc" })}
</g>`));
}

// Tactics board for the About section: a 4-3-3 on a tilted pitch.
{
  const W = 300, H = 250;
  const P = (x, y) => { const s = 0.72 + 0.28 * y; return [W / 2 + (x - 0.5) * 284 * s, 16 + 216 * (y * 0.82 + y * y * 0.18)].map((n) => Math.round(n * 10) / 10); };
  const path = (pts, close) => "M" + pts.map((q) => P(...q).join(" ")).join("L") + (close ? "z" : "");
  const arc = (cx, cy, r, a, b) => Array.from({ length: 25 }, (_, i) => { const t = a + ((b - a) * i) / 24; return [cx + r * Math.cos(t), cy + r * 0.72 * Math.sin(t)]; });
  const team = [[.5, .94], [.12, .74], [.37, .8], [.63, .8], [.88, .74], [.5, .6], [.27, .48], [.73, .48], [.14, .22], [.5, .15], [.86, .22]];
  const passes = [[0, 2], [2, 5], [5, 7], [7, 10], [10, 9], [5, 6], [6, 8], [1, 6], [4, 7]];
  const attack = [[0, 2], [2, 5], [5, 7], [7, 10], [10, 9]];
  const seg = ([a, b]) => path([team[a], team[b]]);
  save("tactics", svg(W, H, "Tactics board showing a 4-3-3 formation with a passing move", `
<path d="${path([[0, 0], [1, 0], [1, 1], [0, 1]], true)}" fill="${C.panel}" stroke="${C.red}" stroke-width="2"/>
<g fill="none" stroke="${C.mid}" stroke-width="1.5"><path d="${path([[0, .5], [1, .5]])}"/><path d="${path(arc(.5, .5, .15, 0, 2 * Math.PI))}"/><path d="${path([[.22, 0], [.22, .16], [.78, .16], [.78, 0]])}"/><path d="${path([[.22, 1], [.22, .84], [.78, .84], [.78, 1]])}"/><path d="${path([[.37, 0], [.37, .06], [.63, .06], [.63, 0]])}"/><path d="${path([[.37, 1], [.37, .94], [.63, .94], [.63, 1]])}"/></g>
<g stroke="${C.red}" opacity=".45" stroke-width="1.3" stroke-dasharray="3 4">${passes.map((p) => `<path d="${seg(p)}"/>`).join("")}</g>
<g stroke="${C.hot}" stroke-width="2.6" stroke-linecap="round">${attack.map((p) => `<path d="${seg(p)}"/>`).join("")}</g>
${team.map((q, i) => { const [x, y] = P(...q); const r = 7.5 + 3.5 * q[1]; return hex(x, y, r, `fill="${attack.flat().includes(i) ? C.red : C.dim}" stroke="#ffb3a8" stroke-width="${attack.flat().includes(i) ? 1.4 : .7}"`); }).join("")}`));
}

// Tools
{
  const rows = [
    ["Languages", ["Python", "Java", "TypeScript", "JavaScript", "SQL"]],
    ["Web", ["React", "Next.js", "Node.js", "Express", "Tailwind CSS", "HTML", "CSS"]],
    ["Data and ML", ["scikit-learn", "pandas", "NumPy", "Matplotlib"]],
    ["Databases", ["SQL Server", "MongoDB"]],
    ["Desktop", ["Java Swing", "Tkinter", "PyQt5"]],
  ];
  const H = 34 + rows.length * 36;
  save("tools", svg(840, H, "Tools. " + rows.map(([k, v]) => `${k}: ${v.join(", ")}`).join(". "), panel(840, H) + rows.map(([k, v], i) => {
    const y = 40 + i * 36;
    const dot = `<tspan fill="${C.red}" dx="10">•</tspan>`;
    return text(28, y, k, { size: 14, fill: C.mute }) + text(160, y, v.map((s, j) => (j ? `${dot}<tspan dx="10">${esc(s)}</tspan>` : esc(s))).join(""), { size: 15.5, weight: 600 });
  }).join("")));
}

// Projects
const projects = [
  ["touchline", "Touchline", ["Football analytics on real match data, built to", "work within 100 API requests a day."], "Next.js, TypeScript, Tailwind CSS, Recharts", "Personal project"],
  ["out-of-position", "Out of Position", ["Predicts a footballer's position from match stats", "and compares six machine learning models."], "Python, scikit-learn, pandas, Tkinter", "Team project"],
  ["tiny-compiler", "Tiny Compiler", ["A small language compiled in six phases, with a", "desktop app that shows the result of each one."], "Python, PyQt5", "Team project"],
  ["hotel-management", "Hotel Management System", ["Desktop app for hotel guests and staff, with", "billing, feedback and reports."], "Java Swing, SQL Server, JDBC", "Team project"],
];
for (const [file, name, lines, tech, kind] of projects) {
  save(file, svg(412, 164, `${name}: ${lines.join(" ")} ${tech}. ${kind}`, panel(412, 150) +
    text(24, 36, name, { size: 19, weight: 700 }) +
    lines.map((l, i) => text(24, 62 + i * 20, l, { size: 14, fill: "#dccaca" })).join("") +
    text(24, 111, tech, { size: 13.5, fill: C.hot, weight: 600 }) + text(24, 132, kind, { size: 12.5, fill: C.mute })));
}
