/**
 * تست‌های ریسک موجودی و پرداخت — روی DB کپی (db/test-idor.db) و پورت ۳۱۰۰
 *  T1  افزودن بیش از موجودی به سبد  → باید ۴۰۰ مهربان باشد، نه ۵۰۰
 *  T2  دو خریدار هم‌زمان، مجموع > موجودی → نباید oversell شود
 *  T3  تکرار callback یک پرداخت     → موجودی فقط یک‌بار کم شود
 *  T4  دو بار checkout/start        → دو پرداخت PENDING؛ آیا دو بار کم می‌شود؟
 */
const B = process.env.BASE || "http://localhost:3100";
const SLUG = process.env.SLUG || "al6061-tube-30x5";

let cookie = "";

async function req(path, { method = "GET", body, ck, redirect = "manual" } = {}) {
  const res = await fetch(B + path, {
    method,
    redirect,
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(ck ? { cookie: ck } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const set = res.headers.getSetCookie?.() ?? [];
  const sc = set.map((c) => c.split(";")[0]).join("; ");
  let json = null;
  const txt = await res.text().catch(() => "");
  try { json = JSON.parse(txt); } catch {}
  return { status: res.status, json, text: txt, cookie: sc || ck || "", loc: res.headers.get("location") };
}

async function stock() {
  const r = await req("/api/products/" + SLUG);
  const p = r.json?.product ?? r.json;
  return p?.stock;
}

/** یک خریدار کامل: سبد → اطلاعات → ارسال → پرداخت */
async function buyer(qtyList) {
  let ck = "";
  for (const q of qtyList) {
    const r = await req("/api/cart/add", { method: "POST", body: { productId: PID, quantity: q }, ck });
    ck = r.cookie;
    if (r.status !== 200) return { error: `cart/add ${r.status} ${r.text.slice(0, 160)}` };
  }
  const legal = await req("/api/checkout/legal", {
    method: "POST",
    body: { buyerName: "تست ریس", buyerPhone: "09120000000", buyerType: "PERSONAL" },
    ck,
  });
  ck = legal.cookie || ck;
  if (legal.status !== 200) return { error: `legal ${legal.status} ${legal.text.slice(0, 160)}` };

  const fr = await req("/api/checkout/freight", {
    method: "POST",
    body: { freightMethod: "pick" },
    ck,
  });
  ck = fr.cookie || ck;
  if (fr.status !== 200) return { error: `freight ${fr.status} ${fr.text.slice(0, 160)}` };

  const st = await req("/api/checkout/start", { method: "POST", body: {}, ck });
  ck = st.cookie || ck;
  if (st.status !== 200) return { error: `start ${st.status} ${st.text.slice(0, 160)}` };
  return { ck, token: st.json.payment.token, code: st.json.payment.code, amount: st.json.payment.amount };
}

const pay = (token) => req(`/api/checkout/callback?token=${token}&status=ok`);

const list = await req("/api/products");
const arr = list.json?.products ?? list.json;
const prod = arr.find((x) => x.slug === SLUG) ?? arr[0];
const PID = prod.id;
const S0 = await stock();
console.log(`product=${prod.slug} id=${PID} stock0=${S0} track=${prod.trackInventory}\n`);

/* ───────── T1: افزودن بیش از موجودی ───────── */
{
  let ck = "";
  const steps = [];
  for (let i = 0; i < 4; i++) {
    const r = await req("/api/cart/add", { method: "POST", body: { productId: PID, quantity: 99 }, ck });
    ck = r.cookie;
    steps.push(`${r.status}`);
    if (r.status !== 200) {
      console.log("T1  over-stock add →", r.status, "|", r.text.slice(0, 180).replace(/\s+/g, " "));
      break;
    }
  }
  console.log("T1  sequence:", steps.join(" → "), `| stock unchanged: ${(await stock()) === S0}`);
}

/* ───────── T2: دو خریدار موازی، مجموع ۴۰۰ > ۳۰۰ ───────── */
{
  const a = await buyer([99, 99, 2]); // 200
  const b = await buyer([99, 99, 2]); // 200
  if (a.error || b.error) {
    console.log("T2  setup failed:", a.error || b.error);
  } else {
    const before = await stock();
    const [ra, rb] = await Promise.all([pay(a.token), pay(b.token)]);
    const after = await stock();
    console.log(
      `T2  concurrent 200+200 vs stock ${before}\n` +
      `    A=${ra.status} ${(ra.loc || "").split("state=")[1]}  B=${rb.status} ${(rb.loc || "").split("state=")[1]}\n` +
      `    stock ${before} → ${after}   ${after < 0 ? "❌ OVERSELL" : "✅ no oversell"}`
    );
  }
}

/* ───────── T3: تکرار callback همان پرداخت ───────── */
{
  const before = await stock();
  const c = await buyer([5]);
  if (c.error) console.log("T3  setup failed:", c.error);
  else {
    const r1 = await pay(c.token);
    const s1 = await stock();
    const r2 = await pay(c.token);
    const s2 = await stock();
    const r3 = await pay(c.token);
    const s3 = await stock();
    console.log(
      `T3  replay x3 | stock ${before} → ${s1} → ${s2} → ${s3}\n` +
      `    statuses ${r1.status}/${r2.status}/${r3.status}  states ${[r1, r2, r3].map((r) => (r.loc || "").split("state=")[1]).join(",")}\n` +
      `    ${s1 === s2 && s2 === s3 ? "✅ idempotent" : "❌ decremented again"}`
    );
  }
}

/* ───────── T4: دو بار start روی یک سبد، سپس هر دو callback ───────── */
{
  const before = await stock();
  let ck = "";
  const add = await req("/api/cart/add", { method: "POST", body: { productId: PID, quantity: 7 }, ck });
  ck = add.cookie;
  await req("/api/checkout/legal", { method: "POST", body: { buyerName: "تست ریس", buyerPhone: "09120000000" }, ck });
  await req("/api/checkout/freight", { method: "POST", body: { freightMethod: "pick" }, ck });

  const s1 = await req("/api/checkout/start", { method: "POST", body: {}, ck });
  ck = s1.cookie || ck;
  const s2 = await req("/api/checkout/start", { method: "POST", body: {}, ck });
  ck = s2.cookie || ck;

  if (s1.status !== 200 || s2.status !== 200) {
    console.log(`T4  start twice → ${s1.status}/${s2.status} (blocked)`);
  } else {
    const t1 = s1.json.payment.token, t2 = s2.json.payment.token;
    const r1 = await pay(t1);
    const mid = await stock();
    const r2 = await pay(t2);
    const end = await stock();
    console.log(
      `T4  two PENDING payments ${s1.json.payment.code} / ${s2.json.payment.code}\n` +
      `    stock ${before} → ${mid} → ${end}  (expected one decrement of 7)\n` +
      `    ${end === before - 7 ? "✅ charged once" : `❌ double charge: ${before - end} units for 7 ordered`}`
    );
  }
}

console.log(`\nfinal stock=${await stock()}`);
