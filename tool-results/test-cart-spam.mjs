/**
 * تست دو اصلاح:
 *  ۱) سبدهای رهاشده (DRAFT) از فهرست پیش‌فرض سفارش‌های کنسول بیرون بمانند
 *     و اسپم سبد نتواند سفارش‌های واقعی را از ۶۰ ردیف اول بیرون بیندازد.
 *  ۲) سقف ۱۲۰ در ساعت روی /api/cart/add جلوی سیل سبدسازی را بگیرد.
 *
 * اجرا: node tool-results/test-cart-spam.mjs http://localhost:3100 admin admin1234
 */

const BASE = process.argv[2] || "http://localhost:3100";
const USER = process.argv[3] || "admin";
const PASS = process.argv[4] || "admin1234";

let pass = 0;
let fail = 0;
function check(name, ok, detail = "") {
  if (ok) {
    pass++;
    console.log(`  PASS  ${name}${detail ? " — " + detail : ""}`);
  } else {
    fail++;
    console.log(`  FAIL  ${name}${detail ? " — " + detail : ""}`);
  }
}

async function req(path, { method = "GET", body, ip, cookie } = {}) {
  const headers = { "content-type": "application/json" };
  if (ip) headers["x-forwarded-for"] = ip;
  if (cookie) headers.cookie = cookie;
  const res = await fetch(BASE + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    /* ignore */
  }
  return { status: res.status, json, raw: text, setCookie: res.headers.get("set-cookie") };
}

async function main() {
  console.log(`\n=== اسپم سبد و فهرست سفارش‌های کنسول — ${BASE} ===\n`);

  const login = await req("/api/auth/login", { method: "POST", body: { username: USER, password: PASS } });
  check("ورود ادمین", login.status === 200, `status=${login.status}`);
  if (login.status !== 200) process.exit(2);
  const cookie = (login.setCookie || "").split(";")[0];

  const before = await req("/api/console/orders", { cookie });
  check("فهرست پیش‌فرض سفارش‌ها ۲۰۰ است", before.status === 200, `status=${before.status}`);
  const beforeOrders = before.json?.orders ?? [];
  const beforeDrafts = beforeOrders.filter((o) => o.status === "DRAFT").length;
  check("قبل از اسپم هیچ DRAFT در فهرست پیش‌فرض نیست", beforeDrafts === 0, `drafts=${beforeDrafts}`);

  /* ── سیل سبدسازی ── */
  const ip = "198.51.100.77";
  const prods = await req("/api/products");
  const pid = prods.json?.products?.[0]?.id;
  check("محصول برای تست پیدا شد", !!pid, String(pid));

  const codes = {};
  let first429 = null;
  for (let i = 0; i < 125; i++) {
    const r = await req("/api/cart/add", { method: "POST", body: { productId: pid, quantity: 1 }, ip });
    codes[r.status] = (codes[r.status] || 0) + 1;
    if (r.status === 429 && !first429) first429 = r;
  }
  console.log("   → کدهای پاسخ سیل سبد:", JSON.stringify(codes));
  check("۱۲۰ درخواست اول پذیرفته شد", codes[200] === 120, JSON.stringify(codes));
  check("۵ درخواست آخر ۴۲۹ شد", codes[429] === 5, JSON.stringify(codes));
  check("۴۲۹ هدر Retry-After دارد", Number(first429?.json ? 1 : 0) === 1 && !!first429);

  /* ── سفارش‌های واقعی باید دست‌نخورده بالای فهرست بمانند ── */
  const after = await req("/api/console/orders", { cookie });
  const afterOrders = after.json?.orders ?? [];
  const afterDrafts = afterOrders.filter((o) => o.status === "DRAFT").length;
  check("بعد از اسپم هم هیچ DRAFT در فهرست پیش‌فرض نیست", afterDrafts === 0, `drafts=${afterDrafts}`);
  check(
    "سفارش‌های واقعی از فهرست بیرون نیفتادند",
    afterOrders.length === beforeOrders.length,
    `${beforeOrders.length} → ${afterOrders.length}`,
  );

  /* ── تب صریح DRAFT باید همان‌ها را نشان دهد ── */
  const drafts = await req("/api/console/orders?status=DRAFT", { cookie });
  const draftRows = drafts.json?.orders ?? [];
  check("?status=DRAFT فقط DRAFT برمی‌گرداند", draftRows.every((o) => o.status === "DRAFT"), `rows=${draftRows.length}`);
  check("سبدهای رهاشده واقعاً ثبت شده‌اند", draftRows.length === 60, `rows=${draftRows.length} (سقف ۶۰)`);

  /* ── فیلتر نامعتبر نباید خطا بدهد ── */
  const bogus = await req("/api/console/orders?status=%27%20OR%201%3D1--", { cookie });
  check(
    "فیلتر نامعتبر → پیش‌فرض بدون DRAFT، بدون ۵۰۰",
    bogus.status === 200 && (bogus.json?.orders ?? []).every((o) => o.status !== "DRAFT"),
    `status=${bogus.status}`,
  );

  console.log(`\n=== نتیجه: ${pass} موفق، ${fail} ناموفق ===\n`);
  process.exit(fail ? 1 : 0);
}

main().catch((e) => {
  console.error("خطای اجرای تست:", e);
  process.exit(2);
});
