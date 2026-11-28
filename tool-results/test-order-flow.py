"""تست مسیر کامل سفارش: افزودن به سبد → اطلاعات → ارسال → پرداخت → بازگشت درگاه → رسید."""
import json, urllib.request, urllib.error, sqlite3, sys

B = "http://localhost:3100"
DB = r"G:\ravand\db\test-idor.db"
results = []

def call(method, path, payload=None, cookie=None, follow=True):
    data = json.dumps(payload).encode() if payload is not None else None
    req = urllib.request.Request(B + path, data=data, method=method)
    req.add_header("Content-Type", "application/json")
    if cookie:
        req.add_header("Cookie", cookie)
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return r.status, r.read().decode(), r.headers, r.geturl()
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode(), e.headers, None

def check(label, cond, detail=""):
    results.append((cond, label))
    print(("OK  " if cond else "FAIL") + f"  {label}  {detail}")

# موجودی قبل
con = sqlite3.connect(DB)
stock_before = con.execute("SELECT stock FROM Product WHERE slug='al6061-tube-30x5'").fetchone()[0]
con.close()
print("موجودی قبل از خرید:", stock_before)

s, b, hdr, _ = call("GET", "/api/products")
pid = [p for p in json.loads(b)["products"] if p["slug"] == "al6061-tube-30x5"][0]["id"]

s, b, hdr, _ = call("POST", "/api/cart/add", {"productId": pid, "quantity": 2})
cookie = hdr.get("Set-Cookie").split(";")[0]
check("سبد ساخته شد", s == 200, cookie)

call("POST", "/api/checkout/legal", {
    "buyerName": "خریدار نهایی", "buyerPhone": "09120000009", "buyerEmail": "final@example.ir",
    "buyerType": "PERSONAL", "needsOfficialInvoice": False,
}, cookie=cookie)
s, b, _, _ = call("POST", "/api/checkout/freight", {
    "freightMethod": "post", "province": "تهران", "city": "تهران",
    "address": "خیابان آزادی، پلاک ۱۰", "postalCode": "1234567890",
    "insuranceRequired": False,
}, cookie=cookie)
check("اطلاعات خریدار و ارسال ذخیره شد", s == 200)

# پرداخت
s, b, _, _ = call("POST", "/api/checkout/start", {}, cookie=cookie)
check("پرداخت آغاز شد", s == 200, b[:100])
pay = json.loads(b)["payment"] if s == 200 else None
print("   → پرداخت:", pay)

# بازگشت درگاه (شبیه‌سازی موفق)
if pay:
    s, b, hdr, final_url = call("GET", f"/api/checkout/callback?token={pay['token']}&status=ok")
    check("بازگشت درگاه (موفق)", s == 200 and "state=ok" in (final_url or ""), str(final_url)[:80])

    # بررسی دیتابیس: پرداخت PAID، سفارش PROCESSING، موجودی کم شده، کارتابل ساخته شد
    con = sqlite3.connect(DB)
    st = con.execute("SELECT status FROM Payment WHERE providerRef=?", (pay["token"],)).fetchone()
    order = con.execute("""SELECT o.code, o.status, o.total FROM "Order" o
                           JOIN Payment p ON p.orderId=o.id WHERE p.providerRef=?""", (pay["token"],)).fetchone()
    stock_after = con.execute("SELECT stock FROM Product WHERE slug='al6061-tube-30x5'").fetchone()[0]
    work = con.execute("SELECT count(*) FROM WorkItem WHERE orderId=(SELECT id FROM \"Order\" WHERE code=?)", (order[0] if order else "",)).fetchone()[0]
    events = con.execute("SELECT count(*) FROM WorkflowEvent WHERE orderId=(SELECT id FROM \"Order\" WHERE code=?)", (order[0] if order else "",)).fetchone()[0]
    con.close()

    check("وضعیت پرداخت PAID شد", st and st[0] == "PAID", st[0] if st else "—")
    check("وضعیت سفارش PROCESSING شد", order and order[1] == "PROCESSING", f"{order[0]} / {order[1]} / {order[2]}" if order else "—")
    check("موجودی ۲ عدد کم شد", stock_after == stock_before - 2, f"{stock_before} → {stock_after}")
    check("کارتابل آماده‌سازی ساخته شد", work >= 1, f"{work} آیتم")
    check("رویدادها ثبت شد", events >= 2, f"{events} رویداد")

# حالت ناموفق: توکن نامعتبر
s, b, hdr, final_url = call("GET", "/api/checkout/callback?token=deadbeef&status=ok")
check("توکن نامعتبر → هدایت به notfound", "state=notfound" in (final_url or ""), str(final_url)[:70])

print("\n=== خلاصه ===")
ok = sum(1 for r in results if r[0])
print(f"{ok}/{len(results)} موفق")
sys.exit(0 if ok == len(results) else 1)
