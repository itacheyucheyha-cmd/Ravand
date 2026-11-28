/**
 * تست سقف درخواست فرم‌های عمومی.
 *
 * هر تست با یک IP ساختگی (`x-forwarded-for`) اجرا می‌شود تا سبدها از هم جدا
 * بمانند و ترتیب تست‌ها نتیجه را خراب نکند.
 *
 * اجرا: node tool-results/test-form-limit.mjs http://localhost:3001
 */

const BASE = process.argv[2] || "http://localhost:3001";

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

async function post(path, body, ip) {
  const res = await fetch(BASE + path, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": ip,
      "x-forwarded-proto": "https",
    },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    /* غیر JSON */
  }
  return { status: res.status, json, raw: text, retryAfter: res.headers.get("retry-after") };
}

/** n درخواست پشت سر هم با همان IP */
async function burst(path, body, ip, n) {
  const out = [];
  for (let i = 0; i < n; i++) out.push(await post(path, body, ip));
  return out;
}

function summarize(results) {
  const codes = {};
  for (const r of results) codes[r.status] = (codes[r.status] || 0) + 1;
  return codes;
}

const stamp = Date.now();

async function main() {
  console.log(`\n=== سقف فرم‌های عمومی — ${BASE} ===\n`);

  /* ── ۱) contact: سقف ۲۰ ── */
  {
    const ip = `203.0.113.10`;
    const body = {
      kind: "GENERAL",
      name: "تست سقف",
      email: "limit@example.com",
      subject: `سقف تماس ${stamp}`,
      body: "پیام تست برای سنجش محدودیت نرخ.",
    };
    const res = await burst("/api/contact", body, ip, 22);
    const codes = summarize(res);
    check("contact: ۲۰ درخواست اول پذیرفته شد", codes[200] === 20, JSON.stringify(codes));
    check("contact: درخواست ۲۱ و ۲۲ با ۴۲۹ رد شد", codes[429] === 2, JSON.stringify(codes));

    const blocked = res.find((r) => r.status === 429);
    check(
      "contact: ۴۲۹ هدر Retry-After دارد",
      !!blocked && Number(blocked.retryAfter) > 0,
      `Retry-After=${blocked?.retryAfter}`,
    );
    check(
      "contact: پیام ۴۲۹ فارسی است",
      !!blocked?.json?.error && /زیاد بود/.test(blocked.json.error),
      blocked?.json?.error,
    );
    check(
      "contact: هیچ ۵۰۰ای نبود",
      !res.some((r) => r.status >= 500),
      JSON.stringify(codes),
    );

    // IP دیگر باید آزاد باشد — وگرنه همهٔ کاربران پشت یک پروکسی بلاک می‌شوند
    const other = await post(
      "/api/contact",
      { ...body, subject: `سقف تماس ${stamp} ب` },
      "203.0.113.11",
    );
    check("contact: IP دیگر بلاک نشد", other.status === 200, `status=${other.status}`);
  }

  /* ── ۲) grant-request: سقف ۶ ── */
  {
    const ip = "203.0.113.20";
    const body = {
      applicantName: "تست سقف",
      affiliation: "دانشگاه تست",
      email: "grant-limit@example.com",
      phone: "09120000000",
      title: `گرنت سقف ${stamp}`,
      researchArea: "متالورژی",
      abstract: "چکیدهٔ تست برای سنجش محدودیت نرخ در فرم گرنت.",
      requiredSupport: "تجهیزات",
    };
    const res = await burst("/api/grant-request", body, ip, 8);
    const codes = summarize(res);
    check("grant: ۶ درخواست اول پذیرفته شد", codes[200] === 6, JSON.stringify(codes));
    check("grant: دو درخواست آخر ۴۲۹ شد", codes[429] === 2, JSON.stringify(codes));
    check("grant: هیچ ۵۰۰ای نبود", !res.some((r) => r.status >= 500), JSON.stringify(codes));
  }

  /* ── ۳) project-request: سقف ۸ ── */
  {
    const ip = "203.0.113.30";
    const body = {
      contactName: "تست سقف",
      companyName: "شرکت تست",
      email: "project-limit@example.com",
      phone: "09121111111",
      title: `قطعهٔ سقف ${stamp}`,
      problem: "شرح مشکل تست برای سنجش محدودیت نرخ در فرم درخواست پروژه.",
      quantity: 1,
    };
    const res = await burst("/api/project-request", body, ip, 10);
    const codes = summarize(res);
    check("project: ۸ درخواست اول پذیرفته شد", codes[200] === 8, JSON.stringify(codes));
    check("project: دو درخواست آخر ۴۲۹ شد", codes[429] === 2, JSON.stringify(codes));
    check("project: هیچ ۵۰۰ای نبود", !res.some((r) => r.status >= 500), JSON.stringify(codes));
  }

  /* ── ۴) newsletter: سقف ۳۰ ── */
  {
    const ip = "203.0.113.40";
    const res = await burst("/api/newsletter", { email: `nl-${stamp}@example.com` }, ip, 32);
    const codes = summarize(res);
    check("newsletter: ۳۰ درخواست اول پذیرفته شد", codes[200] === 30, JSON.stringify(codes));
    check("newsletter: دو درخواست آخر ۴۲۹ شد", codes[429] === 2, JSON.stringify(codes));
    check("newsletter: هیچ ۵۰۰ای نبود", !res.some((r) => r.status >= 500), JSON.stringify(codes));
  }

  /* ── ۵) ورودی بد نباید سقف را دور بزند و نباید ۵۰۰ بدهد ── */
  {
    const ip = "203.0.113.50";
    const res = await burst("/api/contact", { name: 123, subject: [], body: {} }, ip, 3);
    check(
      "contact: ورودی بد → ۴۰۰ نه ۵۰۰",
      res.every((r) => r.status === 400),
      JSON.stringify(summarize(res)),
    );
  }

  console.log(`\n=== نتیجه: ${pass} موفق، ${fail} ناموفق ===\n`);
  process.exit(fail ? 1 : 0);
}

main().catch((e) => {
  console.error("خطای اجرای تست:", e);
  process.exit(2);
});
