/**
 * جاروی کامل صفحات جزئیات: هر رکورد عمومیِ DB را باز می‌کند و سلامت صفحه را می‌سنجد.
 * معیار: دقیقاً یک h1، صفر تصویر شکسته، صفر خطای کنسول، صفر ۵xx، صفر سرریز افقی،
 * و صفحه در حالت «پیدا نشد» نباشد.
 */
import { createRequire } from "node:module";
const requireWs = createRequire("C:/Users/Mohammad/.workbuddy-ai/binaries/node/workspace/");
const puppeteer = requireWs("puppeteer-core");

const BASE = process.argv[2] ?? "http://localhost:3000";

async function json(path) {
  const r = await fetch(BASE + path);
  if (!r.ok) throw new Error(`${path} → ${r.status}`);
  return r.json();
}

const COLLECTIONS = [
  { name: "service", route: "/services", list: async () => (await json("/api/services")).services.map((s) => s.slug) },
  { name: "case", route: "/projects", list: async () => (await json("/api/case-studies")).items.map((s) => s.slug) },
  { name: "team", route: "/team", list: async () => (await json("/api/team")).members.map((s) => s.slug) },
  { name: "product", route: "/shop", list: async () => (await json("/api/products")).products.map((s) => s.slug) },
  { name: "course", route: "/training", list: async () => (await json("/api/courses")).courses.map((s) => s.slug) },
  { name: "article", route: "/knowledge", list: async () => (await json("/api/articles")).articles.map((s) => s.slug) },
];

const browser = await puppeteer.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: "new",
  args: ["--no-sandbox", "--lang=fa-IR"],
  defaultViewport: { width: 1440, height: 900 },
});

let total = 0;
let fails = 0;

for (const c of COLLECTIONS) {
  let slugs = [];
  try {
    slugs = await c.list();
  } catch (e) {
    console.log(`${c.name.padEnd(8)} LIST FAILED: ${e.message}`);
    fails++;
    continue;
  }
  for (const slug of slugs) {
    total++;
    const page = await browser.newPage();
    const errs = [];
    const bad = [];
    page.on("pageerror", (e) => errs.push("pageerror: " + e.message.slice(0, 90)));
    page.on("console", (m) => m.type() === "error" && errs.push(m.text().slice(0, 90)));
    page.on("response", (r) => {
      if (r.status() >= 500) bad.push(r.status() + " " + r.url().replace(BASE, ""));
    });
    await page.goto(`${BASE}/#${c.route}/${slug}`, { waitUntil: "networkidle2", timeout: 60000 });
    await new Promise((r) => setTimeout(r, 350));
    const info = await page.evaluate(() => {
      const main = document.querySelector("#main");
      return {
        h1: [...main.querySelectorAll("h1")].map((e) => e.textContent.replace(/\s+/g, " ").trim()),
        notFound: /چیزی برای نمایش نیست/.test(main.innerText || ""),
        broken: [...document.querySelectorAll("img")].filter((i) => i.complete && i.naturalWidth === 0).length,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      };
    });
    const ok =
      info.h1.length === 1 && !info.notFound && info.broken === 0 && info.overflow <= 1 && errs.length === 0 && bad.length === 0;
    if (!ok) {
      fails++;
      console.log(
        `${c.name}/${slug}  FAIL h1=${info.h1.length} notFound=${info.notFound} broken=${info.broken} overflow=${info.overflow} err=${errs.length} 5xx=${bad.length}`,
      );
      if (errs.length) console.log("    ", errs.slice(0, 2).join(" || "));
    }
    await page.close();
  }
  console.log(`${c.name.padEnd(8)} checked=${slugs.length}`);
}

// اسلاگ ناموجود باید حالت «پیدا نشد» با h1 بدهد، نه صفحهٔ خالی
for (const c of COLLECTIONS) {
  const page = await browser.newPage();
  await page.goto(`${BASE}/#${c.route}/this-slug-does-not-exist`, { waitUntil: "networkidle2", timeout: 60000 });
  await new Promise((r) => setTimeout(r, 400));
  const info = await page.evaluate(() => {
    const main = document.querySelector("#main");
    return { h1: main.querySelectorAll("h1").length, notFound: /چیزی برای نمایش نیست/.test(main.innerText || "") };
  });
  const ok = info.h1 === 1 && info.notFound;
  if (!ok) fails++;
  console.log(`missing/${c.name.padEnd(8)} ok=${ok} h1=${info.h1} notFoundState=${info.notFound}`);
  await page.close();
}

await browser.close();
console.log(`totalDetailPages=${total} failures=${fails}`);
process.exit(fails ? 1 : 0);
