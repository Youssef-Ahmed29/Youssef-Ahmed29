// Shared drawing helpers. No dependencies.
export const C = { bg: "#000000", line: "#3d444d", ink: "#ffffff", soft: "#c9d1d9", mute: "#8b949e" };
const SANS = "'Segoe UI',-apple-system,BlinkMacSystemFont,'Helvetica Neue',Arial,sans-serif";
export const MONO = "'Cascadia Mono',Consolas,'SF Mono',Menlo,'DejaVu Sans Mono',monospace";
export const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export const svg = (w, h, title, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}" font-family="${SANS}"><title>${esc(title)}</title>${body}</svg>\n`;

export const text = (x, y, value, { size = 14, fill = C.ink, weight = 400, anchor = "start", spacing = 0, font } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-weight="${weight}" text-anchor="${anchor}"${spacing ? ` letter-spacing="${spacing}"` : ""}${font ? ` font-family="${font}"` : ""}>${esc(value)}</text>`;

export const card = (x, y, w, h) => `<rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${h - 1}" rx="5" fill="${C.bg}" stroke="${C.line}"/>`;

export const badgeWidth = (label) => Math.round(label.length * 9.6 + 30);
export const badge = (x, y, label, h = 32) => {
  const w = badgeWidth(label);
  return `<rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${h - 1}" rx="3" fill="${C.bg}" stroke="${C.line}"/>` +
    text(x + w / 2 + 0.6, y + h / 2 + 4.5, label.toUpperCase(), { size: 12.5, weight: 700, anchor: "middle", spacing: 1.2 });
};

const shapes = {
  person: '<circle cx="12" cy="7" r="4"/><path d="M4 21c0-5 3.5-8 8-8s8 3 8 8"/>',
  code: '<path d="M8 6l-6 6 6 6M16 6l6 6-6 6M14 4l-4 16"/>',
  chart: '<path d="M3 3v18h18M7 15l4-5 4 3 5-7"/>',
  star: '<path d="M12 2.5l2.9 6.2 6.6.8-4.9 4.6 1.3 6.7L12 17.5l-5.9 3.3 1.3-6.7L2.500 9.500l6.600-.8z"/>',
  commit: '<circle cx="12" cy="12" r="4"/><path d="M2 12h6M16 12h6"/>',
  pull: '<circle cx="6" cy="5" r="2.500"/><circle cx="6" cy="19" r="2.500"/><circle cx="18" cy="19" r="2.500"/><path d="M6 7.500v9M18 16.500V9a4 4 0 0 0-4-4h-2"/>',
  repo: '<path d="M5 3h14v18H7a2 2 0 0 1-2-2zM5 17h14M9 7h6"/>',
};
export const icon = (name, x, y, size, stroke = C.ink) =>
  `<g transform="translate(${x} ${y}) scale(${size / 24})" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${shapes[name]}</g>`;
