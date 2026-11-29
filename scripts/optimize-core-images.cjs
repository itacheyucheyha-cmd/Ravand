/**
 * بهینه‌سازی تصاویر ریشهٔ public/img (خدما��، محصولات، دستگاه‌ها، آزمایشگاه).
 * این فایل‌ها در واقع JPEG با پسوند .png هستند؛ همان‌طور بازنویسی می‌شوند
 * تا مسیرهای ذخیره‌شده در دیتابیس دست نخورد.
 */
const sharp = require("sharp");
const fs = require("fs");
const path = require("path");

const DIR = "G:/ravand/public/img";
const BACKUP = "G:/ravand/assets-orig/img";
fs.mkdirSync(BACKUP, { recursive: true });

(async () => {
  let before = 0, after = 0;
  const rows = [];
  for (const f of fs.readdirSync(DIR)) {
    if (!/\.(png|jpe?g)$/i.test(f)) continue;
    const src = path.join(DIR, f);
    const bkp = path.join(BACKUP, f);
    if (!fs.existsSync(bkp)) fs.copyFileSync(src, bkp);

    const b = fs.statSync(src).size;
    before += b;
    const meta = await sharp(bkp).metadata();
    const buf = await sharp(bkp)
      .resize({ width: 1000, withoutEnlargement: true, fit: "inside" })
      .jpeg({ quality: 80, mozjpeg: true, progressive: true })
      .toBuffer();

    if (buf.length < b) fs.writeFileSync(src, buf);
    const now = buf.length < b ? buf.length : b;
    after += now;
    rows.push(`${f.padEnd(24)} ${(b / 1024).toFixed(0).padStart(4)} → ${(now / 1024).toFixed(0).padStart(4)} KB   ${meta.width}px → ${Math.min(meta.width, 1000)}px`);
  }
  console.log(rows.join("\n"));
  console.log(`\nTOTAL ${(before / 1048576).toFixed(2)} MB → ${(after / 1048576).toFixed(2)} MB (${(((before - after) / before) * 100).toFixed(0)}% کمتر)`);
})();
