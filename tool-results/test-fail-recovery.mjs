/**
 * سناریوی پرداخت ناموفق: آیا سبد مشتری پس از لغو در درگاه برمی‌گردد؟
 * ۱) سبد → اطلاعات → ارسال → start
 * ۲) callback با status=fail
 * ۳) آیا سبد همچنان در دسترس است و می‌توان دوباره پرداخت کرد؟
 */
const B = process.env.BASE || "http://localhost:3100";
const SLUG = process.env.SLUG || "al6061-tube-30x5";

async function req(path, { method = "GET", body, ck } = {}) {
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
  return {
    status: res.status, json, text: t.slice(0, 120),
    cookie: set.map((c) => c.split(";")[0]).join("; "),
    loc: res.headers.get("location"),
  };
}

const list = await req("/api/products");
const arr = list.json?.products ?? list.json;
const prod = arr.find((x) => x.slug === SLUG) ?? arr[0];

let ck = "";
const add = await req("/api/cart/add", { method: "POST", body: { productId: prod.id, quantity: 3 }, ck });
ck = add.cookie;
await req("/api/checkout/legal", { method: "POST", body: { buyerName: "تست لغو", buyerPhone: "09120000000" }, ck });
await req("/api/checkout/freight", { method: "POST", body: { freightMethod: "pick" }, ck });

const st = await req("/api/checkout/start", { method: "POST", body: {}, ck });
ck = st.cookie || ck;
console.log("start:", st.status, st.json?.payment?.code);
const token = st.json.payment.token;

const fail = await req(`/api/checkout/callback?token=${token}&status=fail`);
console.log("callback fail →", fail.status, (fail.loc || "").split("state=")[1]);

/* ۱) سبد هنوز خوانده می‌شود؟ */
const cart = await req("/api/cart", { ck });
console.log("GET /api/cart →", cart.status, "items:", cart.json?.cart?.items?.length ?? "null");

/* ۲) تلاش دوباره برای پرداخت */
const retry = await req("/api/checkout/start", { method: "POST", body: {}, ck });
console.log("start again →", retry.status, JSON.stringify(retry.json).slice(0, 110));

/* ۳) وضعیت سفارش در DB */
console.log("\nverdict:",
  retry.status === 200
    ? "✅ سبد پس از لغو قابل استفادهٔ دوباره است"
    : "❌ سبد پس از لغو گم می‌شود — مشتری نمی‌تواند دوباره تلاش کند");
