import puppeteer from "puppeteer-core";
import fs from "node:fs";

const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const BASE = "http://localhost:3000";
const OUT = "G:/ravand/.preview";

const routes = [
  ["home", ""], ["shop", "shop"], ["services", "services"], ["request", "request"],
  ["knowledge", "knowledge"], ["projects", "projects"], ["rnd", "rnd"], ["team", "team"],
  ["training", "training"], ["about", "about"], ["contact", "contact"], ["track", "track"],
  ["cart", "cart"], ["checkout", "checkout"], ["auth", "auth"],
];

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--no-sandbox", "--disable-gpu", "--hide-scrollbars", "--window-size=1440,1200"],
  defaultViewport: { width: 1440, height: 1200 },
});

const report = [];

async function shoot(page, name, url, full = true) {
  const errors = [];
  const onMsg = (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 200)); };
  const onErr = (e) => errors.push("pageerror: " + String(e).slice(0, 200));
  page.on("console", onMsg);
  page.on("pageerror", onErr);
  await page.goto(url, { waitUntil: "networkidle2", timeout: 90000 });
  await new Promise((r) => setTimeout(r, 1200));
  const info = await page.evaluate(() => ({
    text: (document.body.innerText || "").replace(/\s+/g, " ").trim().length,
    spinner: !!document.querySelector(".animate-spin"),
    h1: (document.querySelector("h1")?.innerText || "").slice(0, 80),
    scrollH: document.documentElement.scrollHeight,
  }));
  await page.screenshot({ path: `${OUT}/shot-${name}.png`, fullPage: full });
  page.off("console", onMsg);
  page.off("pageerror", onErr);
  report.push({ name, url: url.replace(BASE, ""), ...info, errors: errors.slice(0, 4) });
}

const page = await browser.newPage();

for (const [name, r] of routes) {
  try { await shoot(page, name, `${BASE}/#/${r}`); }
  catch (e) { report.push({ name, error: String(e).slice(0, 150) }); }
}

// mobile view of home
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
try { await shoot(page, "mobile-home", `${BASE}/#/`, true); } catch (e) { report.push({ name: "mobile-home", error: String(e).slice(0, 150) }); }
await page.setViewport({ width: 1440, height: 1200 });

// login then capture console + portal
async function loginAs(username, password) {
  const res = await page.evaluate(async (u, p) => {
    const r = await fetch("/api/auth/login", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: u, password: p }),
    });
    return r.status;
  }, username, password);
  return res;
}

await page.goto(`${BASE}/#/auth`, { waitUntil: "networkidle2", timeout: 90000 });
const st1 = await loginAs("admin", "admin1234");
try { await shoot(page, "console-admin", `${BASE}/#/console`); } catch (e) { report.push({ name: "console-admin", error: String(e).slice(0, 150) }); }

await page.goto(`${BASE}/#/auth`, { waitUntil: "networkidle2", timeout: 90000 });
const st2 = await loginAs("customer", "ravand1234");
try { await shoot(page, "portal-customer", `${BASE}/#/portal`); } catch (e) { report.push({ name: "portal-customer", error: String(e).slice(0, 150) }); }

console.log("loginStatus", st1, st2);
console.log(JSON.stringify(report, null, 1));
await browser.close();
