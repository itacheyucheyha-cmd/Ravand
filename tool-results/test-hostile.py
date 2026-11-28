"""تست بدترین ورودی‌ها: عدد/بولین/آبجکت/آرایه/رشتهٔ خیلی بلند در فیلدهای متنی.
قبلاً `.trim()` روی عدد باعث ۵۰۰ می‌شد. باید همه ۴۰۰ یا ۲۰۰ بدهند — هرگز ۵۰۰."""
import json, urllib.request, urllib.error, sys

B = "http://localhost:3100"
results = []

def call(path, payload):
    req = urllib.request.Request(B + path, data=json.dumps(payload).encode(), method="POST")
    req.add_header("Content-Type", "application/json")
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return r.status, r.read().decode()
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode()

def check(label, path, payload, allowed=(200, 400)):
    s, b = call(path, payload)
    ok = s in allowed
    results.append((ok, label, s))
    print(("OK  " if ok else "FAIL") + f"  {s}  {label}  {b[:90]}")

long = "ب" * 9000

# newsletter — عدد به‌جای ایمیل
check("newsletter: email=12345 (عدد)", "/api/newsletter", {"email": 12345})
check("newsletter: email=null", "/api/newsletter", {"email": None})
check("newsletter: fullName=999", "/api/newsletter", {"email": "num-name@example.ir", "fullName": 999})
check("newsletter: آرایه", "/api/newsletter", {"email": ["a@b.co"]})

# contact — نام عددی، تاریخ عددی، متن ۹۰۰۰ کاراکتری
check("contact: name=42", "/api/contact", {"name": 42, "subject": "s", "body": "b"})
check("contact: preferredDate=0", "/api/contact", {"name": "n", "subject": "s", "body": "b", "email": "e@x.co", "preferredDate": 0})
check("contact: preferredDate=abc", "/api/contact", {"name": "n", "subject": "s", "body": "b", "email": "e@x.co", "preferredDate": "abc"})
check("contact: بدنهٔ ۹۰۰۰ کاراکتری", "/api/contact", {"name": "n", "subject": "s", "body": long, "email": "e@x.co"})
check("contact: kind نامعتبر", "/api/contact", {"name": "n", "subject": "s", "body": "b", "email": "e@x.co", "kind": "HACK"}, (400,))

# course-register — شمارهٔ عددی
check("course: participantPhone=9120000000 (عدد)", "/api/course-register", {"courseSlug": "fusion360", "participantName": "n", "participantPhone": 9120000000})
check("course: courseSlug آبجکت", "/api/course-register", {"courseSlug": {"$ne": None}, "participantName": "n", "participantPhone": "09120000010"})
check("course: دورهٔ ناموجود", "/api/course-register", {"courseSlug": "nope", "participantName": "n", "participantPhone": "09120000010"}, (404,))

# grant-request — چکیدهٔ عددی
check("grant: abstract=123", "/api/grant-request", {"applicantName": "n", "title": "t", "abstract": 123, "email": "e@x.co"})
check("grant: همه null", "/api/grant-request", {"applicantName": None, "title": None, "abstract": None, "email": None})
check("grant: چکیدهٔ ۹۰۰۰ کاراکتری", "/api/grant-request", {"applicantName": "n", "title": "t", "abstract": long, "email": "e@x.co"})

# project-request — quantity رشته، deadline عدد
check("request: quantity=\"abc\"", "/api/project-request", {"contactName": "n", "phone": "09120000011", "title": "t", "problem": "p", "quantity": "abc"})
check("request: deadline=0", "/api/project-request", {"contactName": "n", "phone": "09120000012", "title": "t", "problem": "p", "deadline": 0})
check("request: بودجه عددی منفی", "/api/project-request", {"contactName": "n", "phone": "09120000013", "title": "t", "problem": "p", "budgetEstimate": -5000})

# بدنهٔ نامعتبر (نه JSON)
req = urllib.request.Request(B + "/api/contact", data=b"not-json", method="POST")
req.add_header("Content-Type", "application/json")
try:
    with urllib.request.urlopen(req, timeout=30) as r:
        s = r.status
except urllib.error.HTTPError as e:
    s = e.code
results.append((s == 400, "contact: بدنهٔ غیر JSON", s))
print(("OK  " if s == 400 else "FAIL") + f"  {s}  contact: بدنهٔ غیر JSON")

print("\n=== خلاصه ===")
ok = sum(1 for r in results if r[0])
print(f"{ok}/{len(results)} موفق")
sys.exit(0 if ok == len(results) else 1)
