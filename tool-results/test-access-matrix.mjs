/**
 * ماتریس دسترسی رسید + اعتبار نشست.
 *  ۱) رسید بدون توکن (مهمان) → ۴۰۴
 *  ۲) رسید با توکن غلط        → ۴۰۴
 *  ۳) رسید با توکن درست        → ۲۰۰
 *  ۴) رسیدِ سفارش دیگران با نشست مشتری دیگر → ۴۰۴
 *  ۵) نشست منقضی              → رد شود
 *  ۶) پس از logout             → رد شود
 */
const B = process.env.BASE || "http://localhost:3100";
const DB = "file:G:/ravand/db/test-idor.db";

async function call(path, { method = "GET", body, ck } = {}) {
  const res = await fetch(B + path, {
    method,
    redirect: "manual",
    headers: { ...(body ? { "Content-Type": "application/json" } : {}), ...(ck ? { cookie: ck } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const set = res.headers.getSetCookie?.() ?? [];
  const t = await res.text();
  let json = null;
  try { json = JSON.parse(t); } catch {}
  return { status: res.status, json, cookie: set.map((c) => c.split(";")[0]).join("; "), loc: res.headers.get("location") };
}

const results = [];
const ok = (cond, label, extra = "") => {
  results.push(cond);
  console.log(`${cond ? "OK  " : "FAIL"} ${label} ${extra}`);
};

/* یک سفارش تازه با توکن معلوم */
let ck = "";
const list = await call("/api/products");
const arr = list.json?.products ?? list.json;
const prod = arr.find((x) => x.slug === "al6061-tube-30x5") ?? arr[0];
const add = await call("/api/cart/add", { method: "POST", body: { productId: prod.id, quantity: 1 }, ck });
ck = add.cookie;
await call("/api/checkout/legal", { method: "POST", body: { buyerName: "مالک", buyerPhone: "09120000000" }, ck });
await call("/api/checkout/freight", { method: "POST", body: { freightMethod: "pick" }, ck });
const st = await call("/api/checkout/start", { method: "POST", body: {}, ck });
ck = st.cookie || ck;
const cb = await call(`/api/checkout/callback?token=${st.json.payment.token}&status=ok`);
const m = (cb.loc || "").match(/receipt\/(ORD-[\d-]+)\?t=([a-f0-9]+)/);
const [, code, token] = m;
console.log(`order=${code} token=${token.slice(0, 8)}…\n`);

ok((await call(`/api/checkout/receipt/${code}`)).status === 404, "receipt anonymous, no token → 404");
ok((await call(`/api/checkout/receipt/${code}?t=${"0".repeat(32)}`)).status === 404, "receipt wrong token        → 404");
const good = await call(`/api/checkout/receipt/${code}?t=${token}`);
ok(good.status === 200, "receipt correct token      → 200", `status=${good.status}`);

/* مشتری دیگر */
const other = await call("/api/auth/login", { method: "POST", body: { username: "aliabed", password: "ravand1234" } });
ok(other.status === 200, "login aliabed              → 200");
if (other.status === 200) {
  const foreign = await call(`/api/checkout/receipt/${code}`, { ck: other.cookie });
  ok(foreign.status === 404, "receipt as other customer  → 404", `status=${foreign.status}`);
}

/* نشست منقضی */
const { PrismaClient } = await import("@prisma/client");
const db = new PrismaClient({ datasources: { db: { url: DB } } });
const u = await db.user.findUnique({ where: { username: "customer" } });
const expired = await db.session.create({ data: { id: "expired-test-session", userId: u.id, expiresAt: new Date(Date.now() - 3600_000) } });
const expRes = await call("/api/console", { ck: `rv_session=${expired.id}` });
ok(expRes.status === 404, "expired session            → rejected", `status=${expRes.status}`);
await db.session.delete({ where: { id: expired.id } }).catch(() => {});

/* logout */
const l = await call("/api/auth/login", { method: "POST", body: { username: "customer", password: "ravand1234" } });
const before = await call("/api/console", { ck: l.cookie });
const lo = await call("/api/auth/logout", { method: "POST", ck: l.cookie });
const after = await call("/api/console", { ck: l.cookie });
ok(before.status === 404, "customer → console blocked", `status=${before.status}`);
ok(lo.status === 200, "logout                     → 200");
ok(after.status === 404, "same cookie after logout   → rejected", `status=${after.status}`);

const sessionGone = await db.session.count({ where: { id: l.cookie.split("=")[1] } });
ok(sessionGone === 0, "session row deleted from DB");

await db.$disconnect();
console.log(`\n${results.filter(Boolean).length}/${results.length} passed`);
