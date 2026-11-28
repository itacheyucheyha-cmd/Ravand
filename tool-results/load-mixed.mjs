/**
 * بار مختلط: ۴۰ درخواست هم‌زمان روی پنج روتِ نوشتنِ مختلف.
 * هدف: هیچ ۵۰۰ای نباشد و کدهای صادرشده یکتا بمانند (چانک‌های جدا، قفل مشترک).
 */
const B = process.env.BASE || "http://localhost:3100";

async function post(path, body) {
  const res = await fetch(B + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const txt = await res.text();
  let json = null;
  try { json = JSON.parse(txt); } catch {}
  return { path, status: res.status, json };
}

const jobs = [];
for (let i = 0; i < 10; i++) {
  jobs.push(post("/api/course-register", {
    courseSlug: "fusion360", participantName: `ن${i}`, participantPhone: `0912000${String(1000 + i)}`,
  }));
  jobs.push(post("/api/project-request", {
    contactName: `ن${i}`, phone: `0912001${String(1000 + i)}`, title: `t${i}`, problem: "p",
  }));
  jobs.push(post("/api/grant-request", {
    applicantName: `ن${i}`, title: `t${i}`, abstract: "a", email: `g${i}@x.co`,
  }));
  jobs.push(post("/api/newsletter", { email: `n${i}@x.co` }));
  jobs.push(post("/api/cart/add", { productId: "___none___", quantity: 1 }));
}

const t0 = Date.now();
const res = await Promise.all(jobs);
const ms = Date.now() - t0;

const byStatus = {};
for (const r of res) byStatus[r.status] = (byStatus[r.status] || 0) + 1;
const e500 = res.filter((r) => r.status >= 500);

const codes = res.map((r) => r.json?.code).filter(Boolean);
const dupes = codes.length - new Set(codes).size;

console.log(`requests=${res.length} in ${ms}ms`);
console.log("statuses:", JSON.stringify(byStatus));
console.log(`codes issued=${codes.length} unique=${new Set(codes).size} dupes=${dupes}`);
if (e500.length) {
  console.log("❌ 500s:");
  for (const r of e500.slice(0, 5)) console.log("  ", r.path, r.status, JSON.stringify(r.json).slice(0, 120));
} else {
  console.log("✅ zero 5xx");
}
