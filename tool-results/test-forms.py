"""تست مسیرهای نوشتن (POST) روی سرور آزمایشی 3100 با کپی دیتابیس."""
import json, urllib.request, urllib.error, sqlite3, sys

B = "http://localhost:3100"
results = []

def call(method, path, payload=None, headers=None, cookie=None):
    data = json.dumps(payload).encode() if payload is not None else None
    req = urllib.request.Request(B + path, data=data, method=method)
    req.add_header("Content-Type", "application/json")
    if cookie:
        req.add_header("Cookie", cookie)
    for k, v in (headers or {}).items():
        req.add_header(k, v)
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            body = r.read().decode()
            return r.status, body, r.headers
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode(), e.headers

def show(label, status, body, expect=200):
    ok = "OK " if status == expect else "FAIL"
    snippet = body.replace("\n", " ")[:110]
    results.append((ok == "OK ", label, status))
    print(f"{ok} {status}  {label}  {snippet}")

# 1) contact
s, b, _ = call("POST", "/api/contact", {
    "kind": "TECHNICAL", "name": "تست خودکار", "email": "test@example.ir",
    "phone": "09120000001", "company": "تست", "subject": "تست مسیر تماس",
    "body": "این پیام توسط تست خودکار ساخته شد.",
})
show("POST /api/contact", s, b)

# 2) newsletter
s, b, _ = call("POST", "/api/newsletter", {"email": "news-test@example.ir", "fullName": "تست خبرنامه"})
show("POST /api/newsletter", s, b)

# 3) course-register
s, b, _ = call("POST", "/api/course-register", {
    "courseSlug": "fusion360", "participantName": "تست دوره", "participantPhone": "09120000002",
    "participantEmail": "course-test@example.ir", "organization": "تست", "note": "ثبت‌نام آزمایشی",
})
show("POST /api/course-register", s, b)

# 4) grant-request
s, b, _ = call("POST", "/api/grant-request", {
    "applicantName": "تست گرنت", "affiliation": "دانشگاه تست", "email": "grant-test@example.ir",
    "phone": "09120000003", "title": "طرح آزمایشی", "researchArea": "متالورژی",
    "abstract": "چکیدهٔ آزمایشی برای تست مسیر.", "requiredSupport": "ساعت دستگاه",
})
show("POST /api/grant-request", s, b)

# 5) project-request
s, b, _ = call("POST", "/api/project-request", {
    "contactName": "تست درخواست", "companyName": "شرکت تست", "email": "req-test@example.ir",
    "phone": "09120000004", "title": "ساخت قطعهٔ آزمایشی", "serviceSlug": "machining",
    "problem": "شرح مشکل آزمایشی برای تست مسیر درخواست ساخت.",
    "material": "آلومینیوم 7075", "dimensions": "۱۰۰×۵۰×۱۰", "tolerance": "±۰٫۰۵",
    "quantity": 3, "deadline": "2026-12-20", "budgetEstimate": 5000000, "notes": "یادداشت تست",
})
show("POST /api/project-request", s, b)
req_code = None
if s == 200:
    try: req_code = json.loads(b).get("code")
    except Exception: pass
print("   → کد درخواست:", req_code)

# 6) cart flow
s, b, _ = call("GET", "/api/products")
prods = json.loads(b)["products"]
pid = prods[0]["id"]
print("   → محصول انتخابی:", prods[0]["slug"])

s, b, hdr = call("POST", "/api/cart/add", {"productId": pid, "quantity": 2})
show("POST /api/cart/add", s, b)
cookie = None
sc = hdr.get("Set-Cookie") if hdr else None
if sc:
    cookie = sc.split(";")[0]
print("   → cookie:", cookie)

s, b, _ = call("GET", "/api/cart", cookie=cookie)
cart = json.loads(b).get("cart") if s == 200 else None
item_id = cart["items"][0]["id"] if cart and cart.get("items") else None
print("   → cart items:", len(cart["items"]) if cart else 0, "| itemId:", item_id)

s, b, _ = call("POST", "/api/cart/update", {"itemId": item_id, "quantity": 3}, cookie=cookie)
show("POST /api/cart/update", s, b)

s, b, _ = call("POST", "/api/checkout/legal", {
    "buyerName": "خریدار تست", "buyerPhone": "09120000005", "buyerEmail": "buyer@example.ir",
    "buyerType": "LEGAL", "companyName": "شرکت خریدار", "nationalId": "12345678901",
    "economicCode": "411111111111", "registrationNo": "12345", "taxpayerId": "TP-1",
    "needsOfficialInvoice": True,
}, cookie=cookie)
show("POST /api/checkout/legal (LEGAL + invoice)", s, b)

s, b, _ = call("POST", "/api/checkout/freight", {
    "freightMethod": "tipax", "province": "سیستان و بلوچستان", "city": "زاهدان",
    "address": "خیابان تست، پلاک ۱", "postalCode": "9816743111",
    "packagingProtocol": "بسته‌بندی استاندارد", "insuranceRequired": True,
}, cookie=cookie)
show("POST /api/checkout/freight (tipax + insurance)", s, b)
if s == 200:
    c = json.loads(b).get("cart")
    if c:
        print(f"   → جمع کل: {c.get('total')} | ارسال: {c.get('shippingCost')} | بیمه: {c.get('insuranceCost')}")

# validation negative test: bad phone should be rejected
s, b, _ = call("POST", "/api/project-request", {
    "contactName": "بدون شماره", "phone": "123", "title": "تست اعتبارسنجی",
    "problem": "متن",
})
show("POST /api/project-request (شمارهٔ نامعتبر → باید ۴۰۰)", s, b, expect=400)

# insurance=false must not charge
s, b, _ = call("POST", "/api/checkout/freight", {
    "freightMethod": "pick", "insuranceRequired": False,
}, cookie=cookie)
show("POST /api/checkout/freight (pick, بدون بیمه)", s, b)

print("\n=== خلاصه ===")
ok = sum(1 for r in results if r[0])
print(f"{ok}/{len(results)} تست موفق")
sys.exit(0 if ok == len(results) else 1)
