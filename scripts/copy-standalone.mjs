/**
 * کپی دارایی‌های استاتیک داخل خروجی standalone — کراس‌پلتفرم.
 *
 * چرا: `next build` با `output: "standalone"` پوشهٔ `.next/static` و `public`
 * را داخل `.next/standalone` کپی نمی‌کند. اگر کپی نشوند، `server.js` بالا
 * می‌آید و APIها کار می‌کنند ولی همهٔ صفحات سفید می‌شوند (هر chunk → ۴۰۴).
 * اسکریپت قبلی `cp -r` بود که در cmd ویندوز وجود ندارد؛ این نسخه با Node
 * کار می‌کند و اگر خروجی standalone نبود، بی‌صدا رد می‌شود.
 */
import { cp, access } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const standalone = path.join(root, ".next", "standalone");

const exists = async (p) => {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
};

if (!(await exists(standalone))) {
  console.log("[copy-standalone] خروجی standalone پیدا نشد — رد شد.");
  process.exit(0);
}

const pairs = [
  [path.join(root, ".next", "static"), path.join(standalone, ".next", "static")],
  [path.join(root, "public"), path.join(standalone, "public")],
];

let copied = 0;
for (const [from, to] of pairs) {
  if (!(await exists(from))) {
    console.log(`[copy-standalone] نیست، رد شد: ${path.relative(root, from)}`);
    continue;
  }
  await cp(from, to, { recursive: true });
  console.log(`[copy-standalone] کپی شد → ${path.relative(root, to)}`);
  copied += 1;
}

if (copied === 0) {
  console.log("[copy-standalone] چیزی برای کپی نبود.");
}
