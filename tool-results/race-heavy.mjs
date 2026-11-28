/**
 * تست فشار موجودی: N خریدار هم‌زمان، هرکدام QTY عدد — مجموع > موجودی.
 * روی DB کپی (db/test-idor.db) و پورت ۳۱۰۰. قبل از اجرا DB را ریست کن.
 */
const B = process.env.BASE || "http://localhost:3100";
const SLUG = process.env.SLUG || "al6061-tube-30x5";
const N = Number(process.env.N || 10);
const QTY = Number(process.env.QTY || 40);

async function req(path, { method = "GET", body, ck } = {}) {
  const res = await fetch(B + path, {
    method,
    redirect: "manual",
    headers: { ...(body ? { "Content-Type": "application/json" } : {}), ...(ck ? { cookie: ck } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const set = res.headers.getSetCookie?.() ?? [];
  const sc = set.map((c) => c.split(";")[0]).join("; ");
  const txt = await res.text().catch(() => "");
  let json = null;
  try { json = JSON.parse(txt); } catch {}
  return { status: res.status, json, text: txt, cookie: sc || ck || "", loc: res.headers.get("location") };
}

async function stock() {
  const r = await req("/api/products/" + SLUG);
  return (r.json?.product ?? r.json)?.stock;
}

const list = await req("/api/products");
const arr = list.json?.products ?? list.json;
const prod = arr.find((x) => x.slug === SLUG) ?? arr[0];
const S0 = await stock();
console.log(`N=${N} QTY=${QTY} total=${N * QTY} stock0=${S0} slug=${prod.slug}\n`);

async function prepare() {
  let ck = "";
  const a = await req("/api/cart/add", { method: "POST", body: { productId: prod.id, quantity: QTY }, ck });
  ck = a.cookie;
  if (a.status !== 200) return { error: `add ${a.status} ${a.text.slice(0, 100)}` };
  await req("/api/checkout/legal", { method: "POST", body: { buyerName: "تست", buyerPhone: "09120000000" }, ck });
  await req("/api/checkout/freight", { method: "POST", body: { freightMethod: "pick" }, ck });
  const st = await req("/api/checkout/start", { method: "POST", body: {}, ck });
  if (st.status !== 200) return { error: `start ${st.status} ${st.text.slice(0, 100)}` };
  return { token: st.json.payment.token };
}

const buyers = await Promise.all(Array.from({ length: N }, prepare));
const errs = buyers.filter((b) => b.error);
if (errs.length) console.log("setup errors:", errs.map((e) => e.error));

const ready = buyers.filter((b) => b.token);
const t0 = Date.now();
const res = await Promise.all(ready.map((b) => req(`/api/checkout/callback?token=${b.token}&status=ok`)));
const ms = Date.now() - t0;
const S1 = await stock();

const ok = res.filter((r) => (r.loc || "").includes("state=ok")).length;
const fail = res.filter((r) => (r.loc || "").includes("state=fail")).length;
const other = res.length - ok - fail;

console.log(`callbacks in ${ms}ms → ok=${ok} fail=${fail} other=${other}`);
console.log(`stock ${S0} → ${S1}`);
console.log(
  S1 < 0
    ? `❌ OVERSELL: ${-S1} units beyond zero`
    : `✅ no oversell | expected stock ${S0 - ok * QTY}, actual ${S1} ${S1 === S0 - ok * QTY ? "(exact)" : "(MISMATCH)"}`
);
