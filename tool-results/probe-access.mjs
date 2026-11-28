/**
 * کاوشِ دسترسی: روت‌های کنسول/دسترسی.
 * سیاست این پروژه «پنهان‌سازی وجود» است: بدون مجوز apiNotFound() → ۴۰۴.
 * پس ۴۰۱/۴۰۳/۴۰۴ همه «بسته» حساب می‌شوند؛ فقط ۲xx نشت است.
 * کنش‌های معتبر هم فرستاده می‌شود تا مطمئن شویم اعتبارسنجی ورودی قبل از
 * احراز هویت اجرا نمی‌شود (یعنی هیچ نوشتنی بدون مجوز رخ نمی‌دهد).
 */
const B = process.env.BASE || "http://localhost:3100";

async function hit(path, method, cookie, body) {
  const res = await fetch(B + path, {
    method,
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(cookie ? { cookie } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
    redirect: "manual",
  });
  const set = res.headers.getSetCookie?.() ?? [];
  const t = await res.text();
  let json = null;
  try { json = JSON.parse(t); } catch {}
  return {
    status: res.status,
    json,
    text: t.slice(0, 100),
    cookie: set.map((c) => c.split(";")[0]).join("; "),
  };
}

const blocked = (s) => s === 401 || s === 403 || s === 404;

const paths = [
  ["/api/console", "GET"],
  ["/api/console/inbox?scope=mine", "GET"],
  ["/api/console/requests?scope=mine", "GET"],
  ["/api/console/requests/REQ-1405-0001", "GET"],
  ["/api/console/orders", "GET"],
  ["/api/console/workflow", "GET"],
  ["/api/access", "GET"],
  ["/api/console/inbox/xxx", "POST", { status: "DONE" }],
  // کنش‌های معتبر — اگر احراز هویت بعد از اعتبارسنجی بود، این‌ها اثر می‌گذاشتند
  ["/api/console/requests/REQ-1405-0001/action", "POST", { action: "note", note: "probe" }],
  ["/api/console/requests/REQ-1405-0001/action", "POST", { action: "quote", amount: 5000000 }],
  ["/api/console/requests/REQ-1405-0001/action", "POST", { action: "payment", amount: 5000000 }],
  ["/api/console/requests/REQ-1405-0001/action", "POST", { action: "advance", toStage: "WON" }],
  ["/api/console/orders", "POST", { orderCode: "ORD-1405-0001", action: "SHIP" }],
  ["/api/access/action", "POST", { userId: "x", action: "DEACTIVATE" }],
];

async function run(label, cookie) {
  console.log(`\n── ${label} ──`);
  let leaks = 0;
  for (const [p, m, body] of paths) {
    const r = await hit(p, m, cookie, body);
    const ok = blocked(r.status);
    if (!ok) leaks++;
    console.log(`${ok ? "OK  " : "LEAK"} ${String(r.status).padEnd(4)} ${m.padEnd(4)} ${p}  ${ok ? "" : r.text}`);
  }
  console.log(`leaks: ${leaks}`);
  return leaks;
}

const anon = await run("بدون احراز هویت", "");

let cookie = "";
for (const [u, pw] of [["customer", "ravand1234"], ["aliabed", "ravand1234"]]) {
  const r = await hit("/api/auth/login", "POST", "", { username: u, password: pw });
  if (r.status === 200) {
    cookie = r.cookie;
    console.log(`\nlogin ${u} → 200`);
    break;
  }
  console.log(`login ${u} → ${r.status} ${r.text}`);
}

let cust = -1;
if (cookie) cust = await run("با حساب مشتری", cookie);

/* اطمینان از اینکه هیچ نوشتنی رخ نداده */
const check = await hit("/api/console/requests/REQ-1405-0001", "GET", "");
console.log(`\nREQ-1405-0001 still hidden: ${check.status === 404}`);

console.log(`\nنتیجه: anon=${anon} customer=${cust === -1 ? "skipped" : cust}`);
process.exit(anon === 0 && (cust === 0 || cust === -1) ? 0 : 1);
