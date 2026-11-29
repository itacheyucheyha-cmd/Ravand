/**
 * سنجش کنتراست واقعیِ رندرشده (نه توکن‌های CSS) در حالت روشن و تاریک.
 * برای هر عنصر متنیِ دیده‌شده، رنگ متن و اولین پس‌زمینهٔ غیرشفاف والد محاسبه
 * و نسبت WCAG گرفته می‌شود. آستانه: ۴٫۵ برای متن معمولی، ۳ برای متن بزرگ/بولد.
 */
import { createRequire } from "node:module";
const requireWs = createRequire("C:/Users/Mohammad/.workbuddy-ai/binaries/node/workspace/");
const puppeteer = requireWs("puppeteer-core");

const BASE = process.argv[2] ?? "http://localhost:3000";
const ROUTES = [
  ["/", "home"],
  ["/services", "services"],
  ["/services/cnc-parts", "svc-detail"],
  ["/projects", "projects"],
  ["/team", "team"],
  ["/contact", "contact"],
  ["/request", "request"],
  ["/shop", "shop"],
];

const browser = await puppeteer.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: "new",
  args: ["--no-sandbox", "--lang=fa-IR"],
  defaultViewport: { width: 1440, height: 1000 },
});

const AUDIT = () => {
  const parse = (c) => {
    const m = c.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(",").map((x) => parseFloat(x));
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  };
  const lin = (v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  const lum = (c) => 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
  const ratio = (a, b) => {
    const l1 = lum(a), l2 = lum(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  };
  const bgOf = (el) => {
    let n = el;
    while (n && n !== document.documentElement) {
      const c = parse(getComputedStyle(n).backgroundColor);
      if (c && c.a > 0.85) return c;
      n = n.parentElement;
    }
    const b = parse(getComputedStyle(document.body).backgroundColor);
    return b && b.a > 0.5 ? b : { r: 255, g: 255, b: 255, a: 1 };
  };

  const out = [];
  const seen = new Set();
  const walker = document.createTreeWalker(document.querySelector("#main") || document.body, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    const t = (node.textContent || "").trim();
    if (!t) continue;
    const el = node.parentElement;
    if (!el || seen.has(el)) continue;
    seen.add(el);
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.display === "none" || parseFloat(cs.opacity) < 0.15) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    const fg = parse(cs.color);
    if (!fg || fg.a < 0.15) continue; // متنِ گرادیانی (bg-clip-text) قابل محاسبه نیست
    let grad = false;
    for (let n = el; n && n !== document.documentElement; n = n.parentElement) {
      const bi = getComputedStyle(n).backgroundImage;
      if (bi && bi !== "none" && bi.includes("gradient")) { grad = true; break; }
    }
    if (grad) continue; // پس‌زمینهٔ گرادیانی با backgroundColor سنجیده نمی‌شود
    const bg = bgOf(el);
    const size = parseFloat(cs.fontSize);
    const weight = parseInt(cs.fontWeight, 10) || 400;
    const large = size >= 24 || (size >= 18.66 && weight >= 700);
    const cr = ratio(fg, bg);
    if (cr < (large ? 3 : 4.5)) {
      out.push({
        tag: el.tagName.toLowerCase(),
        text: t.slice(0, 32),
        ratio: Math.round(cr * 100) / 100,
        need: large ? 3 : 4.5,
        size: Math.round(size),
        weight,
        color: cs.color,
        bg: `rgb(${Math.round(bg.r)}, ${Math.round(bg.g)}, ${Math.round(bg.b)})`,
      });
    }
  }
  return out;
};

let totalFails = 0;
for (const mode of ["light", "dark"]) {
  for (const [route, name] of ROUTES) {
    const page = await browser.newPage();
    await page.evaluateOnNewDocument((m) => {
      localStorage.setItem("rv-mode", m);
      localStorage.setItem("rv-logo-intro-played", "1");
    }, mode);
    await page.goto(`${BASE}/#${route}`, { waitUntil: "networkidle2", timeout: 60000 });
    await page.evaluate(async () => {
      const step = window.innerHeight * 0.8;
      for (let y = 0; y < document.body.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 60));
      }
      window.scrollTo(0, 0);
    });
    await new Promise((r) => setTimeout(r, 400));
    const fails = await page.evaluate(AUDIT);
    totalFails += fails.length;
    console.log(`${mode.padEnd(5)} ${name.padEnd(12)} fails=${fails.length}`);
    for (const f of fails.slice(0, 4)) {
      console.log(`   ${f.ratio}:1 (need ${f.need}) <${f.tag}> "${f.text}" ${f.size}px/${f.weight} fg=${f.color} bg=${f.bg}`);
    }
    if (mode === "dark" && ["home", "svc-detail"].includes(name)) {
      await page.screenshot({ path: `G:/ravand/.preview/dark-${name}.png` });
    }
    await page.close();
  }
}
await browser.close();
console.log(`totalContrastFailures=${totalFails}`);
process.exit(totalFails ? 1 : 0);
