/**
 * بهینه‌سازی تصاویر تازه‌افزوده (لوگوی مشتریان، عکس تیم، عکس نمونه‌کار).
 * اصل فایل‌ها در public/img/_orig نگه داشته می‌شود؛ چیزی حذف نمی‌شود.
 */
const sharp = require("sharp");
const fs = require("fs");
const path = require("path");

const ROOT = "G:/ravand/public/img";
const BACKUP = path.join(ROOT, "_orig");

const JOBS = [
  { dir: "clients", width: 320, kind: "png" },
  { dir: "team", width: 400, kind: "jpeg" },
  { dir: "catalog", width: 1200, kind: "auto" },
];

(async () => {
  let before = 0;
  let after = 0;
  const rows = [];

  for (const job of JOBS) {
    const dir = path.join(ROOT, job.dir);
    const out = path.join(BACKUP, job.dir);
    fs.mkdirSync(out, { recursive: true });

    for (const f of fs.readdirSync(dir)) {
      if (!/\.(png|jpe?g|webp)$/i.test(f)) continue;
      const src = path.join(dir, f);
      const bkp = path.join(out, f);
      if (!fs.existsSync(bkp)) fs.copyFileSync(src, bkp);

      const b = fs.statSync(src).size;
      before += b;

      const meta = await sharp(bkp).metadata();
      const ext = path.extname(f).toLowerCase();
      const usePng = job.kind === "png" || (job.kind === "auto" && (ext === ".png" || meta.hasAlpha));

      let img = sharp(bkp).resize({ width: job.width, withoutEnlargement: true, fit: "inside" });
      img = usePng
        ? img.png({ compressionLevel: 9, palette: true, quality: 88, effort: 10 })
        : img.jpeg({ quality: 82, mozjpeg: true, progressive: true });

      const buf = await img.toBuffer();
      if (buf.length < b) {
        fs.writeFileSync(src, buf);
        after += buf.length;
      } else {
        after += b;
      }
      rows.push(
        `${job.dir}/${f}`.padEnd(34) +
          `${(b / 1024).toFixed(0).padStart(6)} KB → ${((buf.length < b ? buf.length : b) / 1024).toFixed(0).padStart(5)} KB   ${meta.width}px → ${Math.min(meta.width, job.width)}px`,
      );
    }
  }

  console.log(rows.join("\n"));
  console.log(
    `\nTOTAL ${(before / 1048576).toFixed(2)} MB → ${(after / 1048576).toFixed(2)} MB  (${(((before - after) / before) * 100).toFixed(0)}% کمتر)`,
  );
})();
