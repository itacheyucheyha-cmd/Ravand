/**
 * تیره‌کردن حداقلی توکن‌های لهجه‌ای تا روی هر سه سطح ≥ ۴٫۶ شوند.
 * فقط در بلوک‌های روشن؛ خروجی: فهرست تغییرها.
 */
import fs from "node:fs";

const PATH = "G:/ravand/src/app/globals.css";
const css = fs.readFileSync(PATH, "utf8");
const lines = css.split(/\r?\n/);

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const toHex = (c) => "#" + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
const lin = (v) => {
  v /= 255;
  return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
};
const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
const ratio = (a, b) => {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

const TOKENS = ["--brand-2", "--warn", "--err", "--info", "--ok"];
const TARGET = 4.6;
const changes = [];

// بلوک‌ها
const blocks = [];
let cur = null;
for (let i = 0; i < lines.length; i++) {
  if (/--background:\s*#/.test(lines[i])) cur = { start: i, end: null, map: {}, lineOf: {} };
  if (cur) {
    const m = lines[i].match(/^\s*(--[a-z0-9-]+):\s*#([0-9a-f]{6})\s*;/i);
    if (m) {
      cur.map[m[1]] = "#" + m[2];
      cur.lineOf[m[1]] = i;
    }
    if (/^\s*}/.test(lines[i])) {
      cur.end = i;
      blocks.push(cur);
      cur = null;
    }
  }
}

for (const b of blocks) {
  const surfaces = [b.map["--background"], b.map["--card"], b.map["--surface-2"]].filter(Boolean).map(hex);
  if (!surfaces.length) continue;
  for (const t of TOKENS) {
    const orig = b.map[t];
    if (!orig) continue;
    const minR = () => Math.min(...surfaces.map((s) => ratio(hex(b.map[t]), s)));
    if (minR() >= TARGET) continue;
    let rgb = hex(orig);
    let guard = 0;
    while (minR() < TARGET && guard++ < 200) {
      rgb = rgb.map((v) => v * 0.99);
      b.map[t] = toHex(rgb);
    }
    const lineIdx = b.lineOf[t];
    const before = lines[lineIdx];
    lines[lineIdx] = before.replace(new RegExp(`(${t}:\\s*)${orig}`, "i"), `$1${b.map[t]}`);
    changes.push(`line ${lineIdx + 1}: ${t} ${orig} → ${b.map[t]} (min ${minR().toFixed(2)})`);
  }
}

fs.writeFileSync(PATH, lines.join("\n"));
console.log(changes.length ? changes.join("\n") : "no change");
console.log("changed:", changes.length);
