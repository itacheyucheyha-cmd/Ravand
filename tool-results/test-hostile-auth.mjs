/**
 * ورودی خصمانه روی روت‌های نیازمند احراز هویت + تلاش برای ارتقای نقش.
 * انتظار: هیچ ۵۰۰ای، و role هرگز از بدنهٔ profile تغییر نکند.
 */
const B = process.env.BASE || "http://localhost:3100";

async function call(path, { method = "GET", body, ck } = {}) {
  const res = await fetch(B + path, {
    method,
    redirect: "manual",
    headers: { ...(body !== undefined ? { "Content-Type": "application/json" } : {}), ...(ck ? { cookie: ck } : {}) },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const set = res.headers.getSetCookie?.() ?? [];
  const t = await res.text();
  let json = null;
  try { json = JSON.parse(t); } catch {}
  return { status: res.status, json, text: t.slice(0, 110), cookie: set.map((c) => c.split(";")[0]).join("; ") };
}

async function login(u, pw) {
  const r = await call("/api/auth/login", { method: "POST", body: { username: u, password: pw } });
  return r.status === 200 ? r.cookie : "";
}

const results = [];
function check(label, r, allowed = [200, 400, 404]) {
  const ok = allowed.includes(r.status);
  results.push(ok);
  console.log(`${ok ? "OK  " : "FAIL"} ${String(r.status).padEnd(4)} ${label}  ${ok ? "" : r.text}`);
}

/* ── مشتری ── */
const cust = await login("customer", "ravand1234");
console.log("customer login:", cust ? "200" : "FAILED");

const bad = [
  { fullName: 123, mobile: "09121234567" },
  { fullName: { $ne: null }, mobile: "09121234567" },
  { fullName: "ن", mobile: 12345 },
  { fullName: "ن", mobile: { a: 1 }, jobTitle: [] },
  { fullName: null, mobile: null, jobTitle: null },
  { fullName: "ن", mobile: "09121234567", jobTitle: 999 },
];
for (const p of bad) {
  check(`profile ${JSON.stringify(p).slice(0, 52)}`, await call("/api/profile", { method: "PUT", body: p, ck: cust }));
}

/* تلاش ارتقای نقش */
const esc = await call("/api/profile", {
  method: "PUT",
  body: { fullName: "مشتری نمونه", mobile: "09121234567", role: "ADMIN", isActive: true, email: "x@y.z" },
  ck: cust,
});
check("profile with role=ADMIN (should not 500)", esc);

const after = await call("/api/console", { ck: cust });
const escalated = after.status !== 404;
results.push(!escalated);
console.log(`${escalated ? "FAIL" : "OK  "} ${after.status} console after role injection → ${escalated ? "PRIVILEGE ESCALATED" : "still blocked"}`);

/* ── سبد ── */
const prods = await call("/api/products");
const arr = prods.json?.products ?? prods.json;
const p = arr.find((x) => x.slug === "al6061-tube-30x5") ?? arr[0];
let ck = "";
const add = await call("/api/cart/add", { method: "POST", body: { productId: p.id, quantity: 2 }, ck });
ck = add.cookie;
const itemId = add.json?.cart?.items?.[0]?.id;

for (const q of ["abc", null, {}, [], true, 1e309]) {
  check(`cart/update quantity=${JSON.stringify(q)}`, await call("/api/cart/update", { method: "POST", body: { itemId, quantity: q }, ck }));
}
check("cart/update itemId=object", await call("/api/cart/update", { method: "POST", body: { itemId: { $ne: null }, quantity: 2 }, ck }));

/* ── ادمین ── */
const adm = await login("admin", "admin1234");
console.log("admin login:", adm ? "200" : "FAILED");
if (adm) {
  for (const body of [
    { code: "ORD-1405-0001", status: "SHIPPED", note: 123 },
    { code: "ORD-1405-0001", status: "SHIPPED", trackingNo: { a: 1 } },
    { code: 123, status: "SHIPPED" },
    { code: "ORD-1405-0001", status: [] },
  ]) {
    check(`console/orders ${JSON.stringify(body).slice(0, 56)}`, await call("/api/console/orders", { method: "POST", body, ck: adm }));
  }
}

const passed = results.filter(Boolean).length;
console.log(`\n${passed}/${results.length} passed`);
