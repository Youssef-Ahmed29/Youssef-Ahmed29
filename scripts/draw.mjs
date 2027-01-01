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

/** A football is a truncated icosahedron; project its real faces. */
export function football(cx, cy, radius, [ax, ay, az]) {
  const p = (1 + Math.sqrt(5)) / 2;
  const signs = (v) => v.reduce((all, n) => all.flatMap((a) => (n ? [[...a, n], [...a, -n]] : [[...a, 0]])), [[]]);
  const cyc = (v) => [v, [v[1], v[2], v[0]], [v[2], v[0], v[1]]];
  const make = (list) => list.flatMap((v) => signs(v).flatMap(cyc));
  const unit = (v) => { const l = Math.hypot(...v); return v.map((n) => n / l); };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const turn = ([x, y, z]) => {
    [y, z] = [y * Math.cos(ax) - z * Math.sin(ax), y * Math.sin(ax) + z * Math.cos(ax)];
    [x, z] = [x * Math.cos(ay) + z * Math.sin(ay), -x * Math.sin(ay) + z * Math.cos(ay)];
    [x, y] = [x * Math.cos(az) - y * Math.sin(az), x * Math.sin(az) + y * Math.cos(az)];
    return [x, y, z];
  };
  const vertices = make([[0, 1, 3 * p], [1, 2 + p, 2 * p], [p, 2, 2 * p + 1]]).map(unit).map(turn);
  const faces = [
    ...make([[0, 1, p]]).map((d) => [d, 5]),
    ...[...signs([1, 1, 1]), ...make([[0, 1 / p, p]])].map((d) => [d, 6]),
  ];
  const light = unit([-0.5, -0.65, 0.7]);
  let out = `<circle cx="${cx}" cy="${cy}" r="${radius}" fill="#0a0102"/>`;
  for (const [direction, sides] of faces) {
    const n = turn(unit(direction));
    const corners = [...vertices].sort((a, b) => dot(b, n) - dot(a, n)).slice(0, sides);
    const u = unit(cross(n, Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0]));
    const w = cross(n, u);
    corners.sort((a, b) => Math.atan2(dot(a, w), dot(a, u)) - Math.atan2(dot(b, w), dot(b, u)));
    // Bulge every edge onto the sphere so the outline is round.
    const ring = corners.flatMap((a, i) => {
      const b = corners[(i + 1) % sides];
      return [0, 0.25, 0.5, 0.75].map((t) => unit(a.map((v, k) => v * (1 - t) + b[k] * t)));
    }).map((v) => unit(v.map((c, k) => c * 0.955 + n[k] * 0.045 * dot(v, n))));
    if (ring.every((v) => v[2] < 0)) continue;
    const pts = ring.map((v) => {
      const s = v[2] < 0 ? 1 / Math.hypot(v[0], v[1]) : 1;
      return `${r1(cx + v[0] * s * radius)},${r1(cy + v[1] * s * radius)}`;
    }).join(" ");
    const lit = Math.max(0, dot(n, light));
    const mix = (a, b) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * lit)).join(",")})`;
    out += `<polygon points="${pts}" fill="${sides === 5 ? mix([14, 2, 3], [58, 8, 12]) : mix([70, 8, 12], [240, 48, 48])}"/>`;
  }
  return out;
}

/** Seven-segment digits, like a fourth official's board. */
export function digits(x, y, value, w = 26, h = 48) {
  const on = { 0: "abcdef", 1: "bc", 2: "abged", 3: "abgcd", 4: "fgbc", 5: "afgcd", 6: "afgedc", 7: "abc", 8: "abcdefg", 9: "abcdfg" };
  const t = 5, m = h / 2;
  const H = (yy) => `M${t} ${yy}l${t / 2} ${-t / 2}h${w - 3 * t}l${t / 2} ${t / 2}l${-t / 2} ${t / 2}h${-(w - 3 * t)}z`;
  const V = (xx, yy) => `M${xx} ${yy}l${t / 2} ${t / 2}v${m - 2 * t}l${-t / 2} ${t / 2}l${-t / 2} ${-t / 2}v${-(m - 2 * t)}z`;
  const seg = { a: H(t / 2), g: H(m), d: H(h - t / 2), f: V(t / 2, t / 2 + 1), b: V(w - t / 2, t / 2 + 1), e: V(t / 2, m + 1), c: V(w - t / 2, m + 1) };
  return [...value].map((ch, i) =>
    `<g transform="translate(${x + i * (w + 9)} ${y})">${Object.entries(seg).map(([k, d]) => `<path d="${d}" fill="${on[ch].includes(k) ? C.red : "#2a070a"}"/>`).join("")}</g>`).join("");
}

export const hazard = (id, x, y, w, h) =>
  `<defs><pattern id="${id}" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="14" height="8" fill="${C.red}"/></pattern></defs><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="url(#${id})"/>`;
