/**
 * تست رسید پرداخت با فیکسچر واقعی.
 * قبلاً workflow-regression با ?t=demo تست می‌کرد و API درست ۴۰۴ می‌داد
 * (توکن سبد با هیچ سفارشی مطابقت نداشت) — یعنی تست، خودِ رفتار امنیتی درست را
 * به‌عنوان خرابی گزارش می‌کرد.
 *
 * اینجا یک سفارش موقت با کارت‌توکن شناخته‌شده ساخته می‌شود، دو حالت تست می‌شود
 * (دسترسی مجاز / دسترسی غیرمجاز) و در پایان سفارش حذف می‌شود.
 */
import { PrismaClient } from "@prisma/client";
import { createRequire } from "node:module";
// puppeteer-core در workspace نود نصب است، نه در پروژه؛ ESM هم NODE_PATH را نمی‌خواند.
const requireWs = createRequire("C:/Users/Mohammad/.workbuddy-ai/binaries/node/workspace/");
const puppeteer = requireWs("puppeteer-core");

const BASE = process.argv[2] ?? "http://localhost:3000";
const CODE = "TST-RCPT-0001";
const TOKEN = "fixture-cart-token-0001";
const db = new PrismaClient();

async function cleanup() {
  const o = await db.order.findUnique({ where: { code: CODE } });
  if (!o) return;
  await db.orderItem.deleteMany({ where: { orderId: o.id } });
  await db.payment.deleteMany({ where: { orderId: o.id } });
  await db.orderAddon.deleteMany({ where: { orderId: o.id } });
  await db.order.delete({ where: { id: o.id } });
}

await cleanup();
const prod = await db.product.findFirst({ where: { isActive: true } });
const order = await db.order.create({
  data: {
    code: CODE,
    status: "PAID",
    cartToken: TOKEN,
    buyerName: "آزمون فیکسچر",
    buyerPhone: "09120000000",
    buyerEmail: "fixture@example.com",
    shipProvince: "سیستان و بلوچستان",
    shipCity: "زاهدان",
    shipAddress: "آدرس آزمون",
    freightMethod: "post",
    subtotal: 1000000,
    shippingCost: 50000,
    taxPercent: 10,
    taxAmount: 100000,
    total: 1150000,
  },
});
await db.orderItem.create({
  data: {
    orderId: order.id,
    productId: prod?.id ?? null,
    titleSnapshot: prod?.title ?? "قطعهٔ آزمون",
    skuSnapshot: prod?.sku ?? "TST-001",
    unitPrice: 500000,
    quantity: 2,
    unit: "عدد",
    lineTotal: 1000000,
  },
});
await db.payment.create({
  data: {
    code: "PAY-TST-0001",
    orderId: order.id,
    amount: 1150000,
    status: "PAID",
    method: "GATEWAY",
    provider: "mock",
    referenceId: "REF-TST-0001",
    verificationCode: "VER-TST-0001",
    cardMask: "6037-****-****-1234",
    paidAt: new Date(),
    description: "پرداخت آزمون",
  },
});
console.log(`fixture created: ${CODE} token=${TOKEN} product=${prod?.title ?? "—"}`);

const browser = await puppeteer.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: "new",
  args: ["--no-sandbox", "--lang=fa-IR"],
  defaultViewport: { width: 1440, height: 900 },
});

async function probe(label, url, expectOk) {
  const page = await browser.newPage();
  const errs = [];
  const notFound = [];
  page.on("pageerror", (e) => errs.push("pageerror: " + e.message.slice(0, 120)));
  page.on("console", (m) => m.type() === "error" && errs.push(m.text().slice(0, 120)));
  page.on("response", (r) => {
    if (r.status() === 404) notFound.push(r.url());
  });
  await page.goto(url, { waitUntil: "networkidle2", timeout: 60000 });
  await new Promise((r) => setTimeout(r, 1500));
  const info = await page.evaluate(() => {
    const txt = document.body.innerText || "";
    return {
      h1: [...document.querySelectorAll("#main h1")].map((e) => e.textContent.replace(/\s+/g, " ").trim()),
      hasTotal: /۱[,\u066C]۱۵۰[,\u066C]۰۰۰/.test(txt),
      hasBuyer: /آزمون فیکسچر/.test(txt),
      hasNotFound: /چیزی برای نمایش نیست/.test(txt),
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      broken: [...document.querySelectorAll("img")].filter((i) => i.complete && i.naturalWidth === 0).length,
    };
  });
  await page.screenshot({ path: `G:/ravand/.preview/receipt-${label}.png`, fullPage: false });
  await page.close();

  const ok =
    info.h1.length === 1 &&
    info.overflow <= 1 &&
    info.broken === 0 &&
    (expectOk ? info.hasTotal && info.hasBuyer && notFound.length === 0 : info.hasNotFound);
  console.log(
    `${label.padEnd(10)} ok=${String(ok).padEnd(5)} h1=${info.h1.length}(${info.h1[0] ?? "—"}) 404=${notFound.length} err=${errs.length} total=${info.hasTotal} buyer=${info.hasBuyer} notFoundState=${info.hasNotFound} overflow=${info.overflow}`,
  );
  if (!ok && errs.length) console.log("   ", errs.slice(0, 2).join(" || "));
  return ok;
}

let fails = 0;
if (!(await probe("authorized", `${BASE}/#/checkout/receipt/${CODE}?t=${TOKEN}`, true))) fails++;
if (!(await probe("denied", `${BASE}/#/checkout/receipt/${CODE}?t=wrong-token`, false))) fails++;

await browser.close();
await cleanup();
console.log(`fixture removed: ${CODE}`);
console.log("failures:", fails);
process.exit(fails ? 1 : 0);
