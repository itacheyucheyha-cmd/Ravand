/**
 * بررسی همهٔ بلوک‌های پالت در globals.css:
 * هر توکن متنی روی هر سه سطح (background, card, surface-2) باید ≥ ۴٫۵ باشد.
 */
import fs from "node:fs";

const css = fs.readFileSync("G:/ravand/src/app/globals.css", "utf8");
const lines = css.split(/\r?\n/);

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const lin = (v) => {
  v /= 255;
  return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
};
const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
const ratio = (a, b) => {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

// بلوک‌ها را از روی --background پیدا کن
const blocks = [];
let cur = null;
let depth = 0;
for (let i = 0; i < lines.length; i++) {
  const l = lines[i];
  if (/--background:\s*#/.test(l)) {
    cur = { start: i, map: {} };
  }
  if (cur) {
    const m = l.match(/^\s*(--[a-z0-9-]+):\s*#([0-9a-f]{6})\s*;/i);
    if (m) cur.map[m[1]] = "#" + m[2];
    if (/^\s*}/.test(l)) {
      blocks.push(cur);
      cur = null;
    }
  }
}

const TEXT_TOKENS = ["--foreground", "--muted-foreground", "--brand-2", "--ok", "--warn", "--info", "--err", "--heading"];
let bad = 0;

blocks.forEach((b, idx) => {
  const bg = b.map["--background"], card = b.map["--card"], s2 = b.map["--surface-2"];
  if (!bg) return;
  const surfaces = [["bg", bg], ["card", card], ["surface-2", s2]].filter(([, v]) => v);
  const issues = [];
  for (const t of TEXT_TOKENS) {
    const v = b.map[t];
    if (!v) continue;
    for (const [name, s] of surfaces) {
      const r = ratio(hex(v), hex(s));
      if (r < 4.5) issues.push(`${t} on ${name} = ${r.toFixed(2)}`);
    }
  }
  const label = `block@${b.start + 1} bg=${bg}`;
  if (issues.length) {
    bad += issues.length;
    console.log(`${label}  ✗ ${issues.length}`);
    for (const i of issues.slice(0, 6)) console.log("   ", i);
  } else {
    console.log(`${label}  ✓`);
  }
});

console.log(`paletteBlocks=${blocks.length} failures=${bad}`);
process.exit(bad ? 1 : 0);
