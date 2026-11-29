/**
 * بررسی ۱۲ صفحهٔ جزئیات خدمت:
 * - h1 درست، بدون خطای کنسول/۵xx، بدون تصویر شکسته، بدون سرریز افقی
 * - متن بدنه بین صفحات تکراری نباشد (بند «مسئلهٔ مشتری» و «راهکار»)
 */
import { createRequire } from "node:module";
const requireWs = createRequire("C:/Users/Mohammad/.workbuddy-ai/binaries/node/workspace/");
const puppeteer = requireWs("puppeteer-core");

const BASE = process.argv[2] ?? "http://localhost:3000";

const res = await fetch(`${BASE}/api/services`);
const { services } = await res.json();
const active = services.filter((s) => s.isActive).sort((a, b) => a.order - b.order);

const browser = await puppeteer.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: "new",
  args: ["--no-sandbox", "--lang=fa-IR"],
  defaultViewport: { width: 1440, height: 900 },
});

const bodies = new Map();
let fails = 0;

for (const s of active) {
  const page = await browser.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push("pageerror: " + e.message.slice(0, 100)));
  page.on("console", (m) => m.type() === "error" && errs.push(m.text().slice(0, 100)));
  const bad = [];
  page.on("response", (r) => {
    if (r.status() >= 500) bad.push(r.status() + " " + r.url());
  });

  await page.goto(`${BASE}/#/services/${s.slug}`, { waitUntil: "networkidle2", timeout: 60000 });
  await page.evaluate(async () => {
    const step = window.innerHeight * 0.8;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 70));
    }
    window.scrollTo(0, 0);
  });
  await new Promise((r) => setTimeout(r, 400));

  const info = await page.evaluate(() => {
    const main = document.querySelector("#main");
    const h1 = [...main.querySelectorAll("h1")].map((e) => e.textContent.replace(/\s+/g, " ").trim());
    return {
      h1,
      text: main.innerText.replace(/\s+/g, " ").trim(),
      broken: [...document.querySelectorAll("img")].filter((i) => i.complete && i.naturalWidth === 0).length,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  });

  bodies.set(s.slug, info.text);
  const ok =
    info.h1.length === 1 &&
    info.h1[0] === s.title &&
    info.broken === 0 &&
    info.overflow <= 1 &&
    errs.length === 0 &&
    bad.length === 0;
  if (!ok) fails++;
  console.log(
    `${s.slug.padEnd(22)} ok=${String(ok).padEnd(5)} h1=${info.h1.length}(${info.h1[0] === s.title ? "✓" : "✗"}) broken=${info.broken} overflow=${info.overflow} err=${errs.length} 5xx=${bad.length} chars=${info.text.length}`,
  );
  if (!ok) console.log("   ", errs.slice(0, 2).join(" || "));
  await page.close();
}

// تکرار متن بین صفحات
const slugs = [...bodies.keys()];
let dupPairs = 0;
for (let i = 0; i < slugs.length; i++) {
  for (let j = i + 1; j < slugs.length; j++) {
    const a = bodies.get(slugs[i]);
    const b = bodies.get(slugs[j]);
    if (a === b) {
      dupPairs++;
      console.log(`IDENTICAL BODY: ${slugs[i]} == ${slugs[j]}`);
    }
  }
}

await browser.close();
console.log(`services=${active.length} duplicateBodies=${dupPairs} failures=${fails}`);
process.exit(fails || dupPairs ? 1 : 0);
