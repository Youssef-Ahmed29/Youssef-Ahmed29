// Draws the fixed artwork: node scripts/static.mjs
import { writeFileSync } from "node:fs";
import { MONO, badge, badgeWidth, icon, svg, text } from "./draw.mjs";

const save = (name, content) => writeFileSync(new URL(`../assets/${name}.svg`, import.meta.url), content);

// Banner: a river winding through dark dunes.
save("banner", svg(840, 330, "Welcome to Youssef's GitHub", `
<defs>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#8d8d8d"/><stop offset=".72" stop-color="#eeeeee"/></linearGradient>
<linearGradient id="far" x2="0" y2="1"><stop stop-color="#5d5d5d"/><stop offset="1" stop-color="#2b2b2b"/></linearGradient>
<linearGradient id="mid" x2="0" y2="1"><stop stop-color="#303030"/><stop offset="1" stop-color="#0c0c0c"/></linearGradient>
<linearGradient id="near" x2="0" y2="1"><stop stop-color="#1b1b1b"/><stop offset="1" stop-color="#000"/></linearGradient>
<linearGradient id="river" x2="0" y2="1"><stop stop-color="#f2f2f2"/><stop offset="1" stop-color="#8a8a8a"/></linearGradient>
<clipPath id="frame"><rect width="840" height="330" rx="4"/></clipPath>
</defs>
<g clip-path="url(#frame)">
<rect width="840" height="330" fill="url(#sky)"/>
<path d="M0 214C60 196 104 190 152 202S236 222 292 206S392 186 450 204S560 218 622 198S752 178 840 204V330H0z" fill="url(#far)"/>
<path d="M0 232C90 206 170 212 250 228S380 236 440 226S610 216 690 222S790 214 840 224V330H0z" fill="url(#mid)"/>
<path d="M432 227C470 231 506 236 496 244C482 254 398 254 384 268C370 284 470 290 482 306C488 316 470 324 452 330H640C650 312 628 296 578 284C528 274 470 272 482 262C500 250 566 248 556 238C548 230 486 227 432 227z" fill="url(#river)"/>
<path d="M0 262C70 240 150 232 226 244S340 262 392 262C372 274 384 284 430 292C470 300 484 312 440 330H0z" fill="url(#near)"/>
<path d="M840 242C770 234 700 236 640 246S520 256 484 262C480 270 530 274 580 284C630 296 652 312 642 330H840z" fill="url(#near)"/>
<path d="M0 262C70 240 150 232 226 244S340 262 392 262M840 242C770 234 700 236 640 246S520 256 484 262" fill="none" stroke="#6a6a6a" stroke-width="1.200"/>
${text(420, 104, "Welcome to Youssef's GitHub", { size: 30, fill: "#1a1a1a", anchor: "middle", font: MONO })}
${text(420, 146, "</>", { size: 26, fill: "#1a1a1a", anchor: "middle", font: MONO })}
</g>`));

// Section icons, in a grey that reads on both GitHub themes.
for (const name of ["person", "code", "repo", "chart"]) save(`icon-${name}`, svg(24, 24, name, icon(name, 0, 0, 24, "#8b949e")));

// Project buttons: one file each, so each can be a link.
for (const [file, label] of [["touchline", "Touchline"], ["out-of-position", "Out of Position"], ["tiny-compiler", "Tiny Compiler"], ["hotel-management", "Hotel System"]])
  save(file, svg(badgeWidth(label), 32, label, badge(0, 0, label)));

// Technologies
{
  const rows = [
    ["Python", "Java", "JavaScript", "TypeScript", "HTML", "CSS", "SQL"],
    ["React", "Next.js", "Node.js", "Express", "Tailwind CSS"],
    ["scikit-learn", "pandas", "NumPy", "Matplotlib"],
    ["SQL Server", "MongoDB", "Java Swing", "Tkinter", "PyQt5"],
  ];
  const body = rows.map((row, j) => {
    let x = (840 - row.reduce((n, s) => n + badgeWidth(s) + 7, -7)) / 2;
    return row.map((s) => { const b = badge(x, j * 40, s); x += badgeWidth(s) + 7; return b; }).join("");
  }).join("");
  save("technologies", svg(840, rows.length * 40, `Technologies: ${rows.flat().join(", ")}`, body));
}
