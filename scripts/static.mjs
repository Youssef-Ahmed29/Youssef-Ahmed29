// Draws the fixed artwork: node scripts/static.mjs
import { writeFileSync } from "node:fs";
import { C, esc, hexes, panel, svg, text } from "./draw.mjs";

const save = (name, content) => writeFileSync(new URL(`../assets/${name}.svg`, import.meta.url), content);

// Banner: an original futuristic motorbike at speed in a tunnel.
{
  const W = 840, H = 210;
  const poly = (d, fill, extra = "") => `<path d="${d}" fill="${fill}" stroke="#120103" stroke-width="2" stroke-linejoin="round" ${extra}/>`;
  const limb = (d, w, fill) => `<path d="${d}" fill="none" stroke="#120103" stroke-width="${w + 4}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const wheel = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#0c0102" stroke="#3a070b" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${r - 11}" fill="#4a0a0f" stroke="#a5191f" stroke-width="2.5"/><circle cx="${x}" cy="${y}" r="${r - 19}" fill="#82131a"/>` +
    [0, 1, 2, 3, 4, 5].map((i) => `<path d="M${x} ${y}l${((r - 12) * Math.cos(i * 1.047 + 0.3)).toFixed(1)} ${((r - 12) * Math.sin(i * 1.047 + 0.3)).toFixed(1)}" stroke="#1d0305" stroke-width="3"/>`).join("") +
    `<circle cx="${x}" cy="${y}" r="6" fill="#e5242b"/><path d="M${x - r + 4} ${y - 10}A${r - 4} ${r - 4} 0 0 1 ${x - 4} ${y - r + 4}" fill="none" stroke="#e5242b" stroke-width="1.6" opacity=".7"/>`;
  const rnd = (i) => Math.abs(Math.sin(i * 91.7) * 43758.5) % 1;
  const streaks = Array.from({ length: 46 }, (_, i) => {
    const y = i < 20 ? 8 + rnd(i) * 70 : 168 + rnd(i) * 40;
    return `<rect x="${(rnd(i + 50) * 900 - 120).toFixed(0)}" y="${y.toFixed(0)}" width="${(50 + rnd(i + 9) * 210).toFixed(0)}" height="${(0.8 + rnd(i + 3) * 1.8).toFixed(1)}" fill="${C.red}" opacity="${(0.1 + rnd(i + 7) * 0.35).toFixed(2)}"/>`;
  }).join("");
  const ribs = Array.from({ length: 9 }, (_, i) => `<path d="M${i * 112 - 40} 0L${i * 112 + 10} 92" stroke="#1a0305" stroke-width="7"/>`).join("");
  const lamps = [30, 205, 380, 555, 730].map((x) => `<path d="M${x} 20h104l5 8h-104z" fill="#ff8a80" opacity=".6"/><path d="M${x - 20} 12h144l9 24h-144z" fill="${C.red}" opacity=".14"/>`).join("");
  save("banner", svg(W, H, "A rider on a red futuristic motorbike speeding through a tunnel", `
<defs>
<linearGradient id="wall" x2="0" y2="1"><stop stop-color="#1c0406"/><stop offset=".5" stop-color="#4b0a0f"/><stop offset="1" stop-color="#2a0609"/></linearGradient>
<linearGradient id="road" x2="0" y2="1"><stop stop-color="#5c0d13"/><stop offset="1" stop-color="#150305"/></linearGradient>
<linearGradient id="paint" x2="0" y2="1"><stop stop-color="#ff5249"/><stop offset=".5" stop-color="#d31f27"/><stop offset="1" stop-color="#7d1118"/></linearGradient>
<linearGradient id="suit" x2="0" y2="1"><stop stop-color="#c41d25"/><stop offset="1" stop-color="#5a0c11"/></linearGradient>
<radialGradient id="lamp"><stop stop-color="#ffd0c8"/><stop offset=".18" stop-color="#ff5249" stop-opacity=".85"/><stop offset="1" stop-color="#e5242b" stop-opacity="0"/></radialGradient>
<linearGradient id="beam" x1="1" x2="0"><stop stop-color="#ff6a5e" stop-opacity=".5"/><stop offset="1" stop-color="#ff6a5e" stop-opacity="0"/></linearGradient>
<linearGradient id="tail"><stop stop-color="#ff5249" stop-opacity=".95"/><stop offset="1" stop-color="#ff5249" stop-opacity="0"/></linearGradient>
<radialGradient id="edge" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#0b0102" stop-opacity="0"/><stop offset="1" stop-color="#0b0102" stop-opacity=".85"/></radialGradient>
<clipPath id="frame"><rect width="${W}" height="${H}" rx="4"/></clipPath>
</defs>
<g clip-path="url(#frame)">
<rect width="${W}" height="130" fill="url(#wall)"/>${ribs}<rect y="92" width="${W}" height="5" fill="#7d1118"/>${lamps}
<rect y="128" width="${W}" height="82" fill="url(#road)"/><path d="M0 128H${W}" stroke="${C.red}" stroke-width="1.4" opacity=".7"/>
${[-60, 120, 300, 480, 660].map((x) => `<path d="M${x} 200h110l14-5h-110z" fill="#e5242b" opacity=".55"/>`).join("")}${streaks}
<path d="M262 104L0 66V168z" fill="url(#beam)"/>
<ellipse cx="420" cy="186" rx="190" ry="8" fill="#080001" opacity=".8"/>
<path d="M592 88L840 74V98L590 98z" fill="url(#tail)"/><path d="M582 120L840 124V130L580 128z" fill="url(#tail)" opacity=".45"/>
${wheel(292, 146, 38)}${wheel(548, 142, 42)}
${limb("M548 142L470 148", 12, "#8f161c")}${limb("M292 146L350 110", 10, "#b01a20")}
${poly("M330 146L366 122L474 124L512 148L486 168L356 170z", "#3d080c")}
<circle cx="412" cy="148" r="15" fill="#1d0305" stroke="#a5191f" stroke-width="3"/><circle cx="412" cy="148" r="6" fill="#a5191f"/><circle cx="452" cy="150" r="12" fill="#1d0305" stroke="#a5191f" stroke-width="2.5"/>
${poly("M350 164L500 160L530 168L520 175L360 176z", "#8f161c")}
${poly("M298 86L330 58L350 58L346 88z", "#ff8a80", 'opacity=".5"')}
${poly("M250 108L296 84L372 84L398 110L360 138L326 124L288 120z", "url(#paint)")}
${poly("M392 112L450 120L502 108L560 78L598 76L584 98L528 126L472 140L388 138z", "url(#paint)")}
<path d="M300 94L366 94L380 110M470 128L524 116L572 90" fill="none" stroke="#3d080c" stroke-width="2"/><path d="M262 105L298 89L364 88" fill="none" stroke="#ffb3a8" stroke-width="1.5" opacity=".8"/>
<path d="M330 104h34l8 8h-36z" fill="#1d0305"/>
${limb("M470 106L408 104L436 154", 19, "#a81a21")}${limb("M436 158L416 164", 11, "#3d080c")}
<path d="M398 99L414 94L420 110L404 116z" fill="#ff5249" stroke="#120103" stroke-width="1.5"/>
${poly("M396 50Q424 42 444 62L492 100Q488 118 466 118L436 108L404 86z", "url(#suit)")}
<path d="M420 54L470 106M408 70L446 104" stroke="#2a0609" stroke-width="2.5" fill="none"/><path d="M424 47Q438 54 448 64L488 97" stroke="#ff8a80" stroke-width="1.6" fill="none" opacity=".75"/>
${limb("M408 64L384 92L350 84", 14, "#c41d25")}<circle cx="347" cy="84" r="8" fill="#3d080c" stroke="#120103" stroke-width="2"/>
${poly("M358 42Q356 18 382 17Q406 18 406 40Q406 56 392 61L366 60z", "url(#paint)")}
${poly("M357 36L384 33L388 46L362 52z", "#140204")}<path d="M361 39L380 37" stroke="#ffb3a8" stroke-width="2"/><path d="M372 22Q390 18 400 32" fill="none" stroke="#ffb3a8" stroke-width="1.8" opacity=".8"/>
<circle cx="262" cy="104" r="54" fill="url(#lamp)"/><circle cx="592" cy="86" r="28" fill="url(#lamp)" opacity=".9"/>
<rect width="${W}" height="${H}" fill="url(#edge)"/>
</g>`));
}

// Mecha bust for the About section: an original design, cut out like a stencil.
{
  const plate = (d, fill = C.red) => `<path d="${d}" fill="${fill}"/>`;
  save("mecha", svg(300, 250, "Bust of an armoured robot with swept-back blades", `<g stroke="#0d0102" stroke-width="3" stroke-linejoin="round">
${plate("M178 250L168 222L214 204L248 158L300 140V250z")}${plate("M34 250L74 212L142 220L166 250z")}
${plate("M142 196L204 176L222 204L172 222z", "#5c0f14")}
${plate("M150 66L298 4L200 84z")}${plate("M168 80L300 46L208 102z", "#a81a21")}
${plate("M70 92L92 56L138 36L184 50L212 88L208 122L150 104L78 106z")}
${plate("M92 56L122 22L150 38L118 66L82 92z", "#ff4a42")}
${plate("M72 110L150 108L206 126L196 146L150 130L78 126z", "#140204")}
${plate("M78 130L146 134L166 158L140 190L102 184L82 156z")}
${plate("M140 192L168 160L198 148L208 172L172 198z", "#c41d25")}
${plate("M196 104L222 112L228 138L208 156L188 144L184 120z", "#ff4a42")}
</g>
<path d="M82 114L142 113L176 122L146 123L84 120z" fill="#ffd0c8"/>
<g fill="none" stroke="#0d0102" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
<path d="M96 146L132 150M98 158L134 163M104 170L130 174M138 38L146 70L204 92M96 92L140 82L190 108M206 122L212 138M196 228L236 206L262 168M220 250L246 222L300 196M258 250L274 232L300 224M60 236L112 230L132 250M92 216L104 230M160 204L210 186M166 212L216 196"/></g>`));
}

save("hexes", svg(460, 130, "Hexagon pattern", hexes(4, 4, 23, ["###......", "o#+###...", "oo+##o###"])));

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
