// Shared drawing helpers. No dependencies.
export const C = { red: "#e5242b", hot: "#ff5a52", mid: "#8f161c", dim: "#4a0d11", panel: "#150305", ink: "#f4eeee", mute: "#b08c8d" };
const FONT = "'Segoe UI',-apple-system,BlinkMacSystemFont,'Helvetica Neue',Arial,sans-serif";
export const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const r1 = (n) => Math.round(n * 10) / 10;

export const svg = (w, h, title, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}" font-family="${FONT}"><title>${esc(title)}</title>${body}</svg>\n`;

export const text = (x, y, value, { size = 14, fill = C.ink, weight = 400, anchor = "start", spacing = 0 } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-weight="${weight}" text-anchor="${anchor}"${spacing ? ` letter-spacing="${spacing}"` : ""}>${value}</text>`;

export const panel = (w, h) =>
  `<rect width="${w}" height="${h}" rx="3" fill="${C.panel}"/><rect width="3" height="${h}" fill="${C.red}"/>`;

export const hex = (cx, cy, r, attrs) => {
  const points = Array.from({ length: 6 }, (_, i) => {
    const a = Math.PI / 6 + (i * Math.PI) / 3;
    return `${r1(cx + r * Math.cos(a))},${r1(cy + r * Math.sin(a))}`;
  }).join(" ");
  return `<polygon points="${points}" ${attrs}/>`;
};

/** Rows of hexagons from a sketch: "#" bright, "+" dark, "o" outline, "." gap. Odd rows shift by half a cell. */
export const hexes = (x, y, r, rows) => rows.map((row, j) => [...row].map((ch, i) => {
  if (ch === ".") return "";
  const look = { "#": `fill="${C.red}"`, "+": `fill="${C.red}" fill-opacity=".42"`, o: `fill="none" stroke="${C.red}" stroke-opacity=".35" stroke-width="1.2"` }[ch];
  return hex(x + r + (i + (j % 2) / 2) * r * 1.8, y + r + j * r * 1.56, r - 0.8, look);
}).join("")).join("");

/** Seven-segment digits, like a digital clock; a colon is allowed. */
export function digits(x, y, value, w = 26, h = 48) {
  const on = { 0: "abcdef", 1: "bc", 2: "abged", 3: "abgcd", 4: "fgbc", 5: "afgcd", 6: "afgedc", 7: "abc", 8: "abcdefg", 9: "abcdfg" };
  const t = 5, m = h / 2;
  const H = (yy) => `M${t} ${yy}l${t / 2} ${-t / 2}h${w - 3 * t}l${t / 2} ${t / 2}l${-t / 2} ${t / 2}h${-(w - 3 * t)}z`;
  const V = (xx, yy) => `M${xx} ${yy}l${t / 2} ${t / 2}v${m - 2 * t}l${-t / 2} ${t / 2}l${-t / 2} ${-t / 2}v${-(m - 2 * t)}z`;
  const seg = { a: H(t / 2), g: H(m), d: H(h - t / 2), f: V(t / 2, t / 2 + 1), b: V(w - t / 2, t / 2 + 1), e: V(t / 2, m + 1), c: V(w - t / 2, m + 1) };
  let at = x;
  return [...value].map((ch) => {
    if (ch === ":") { at += 15; return [0.3, 0.7].map((k) => `<rect x="${at - 14}" y="${y + h * k - 3}" width="6" height="6" fill="${C.red}"/>`).join(""); }
    at += w + 9;
    return `<g transform="translate(${at - w - 9} ${y})">${Object.entries(seg).map(([k, d]) => `<path d="${d}" fill="${on[ch].includes(k) ? C.red : "#2a070a"}"/>`).join("")}</g>`;
  }).join("");
}

export const hazard = (id, x, y, w, h) =>
  `<defs><pattern id="${id}" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="14" height="8" fill="${C.red}"/></pattern></defs><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="url(#${id})"/>`;
