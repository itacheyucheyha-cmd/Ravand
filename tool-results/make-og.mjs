import sharp from "sharp";
import { mkdirSync } from "node:fs";

const W = 1200, H = 630;
const BG = "#f6f5f0";
const INK = "#123b2c";
const MUTED = "#5c6f66";
const ACCENT = "#b98a5a";

/**
 * نکتهٔ SVG/RTL که اینجا آزموده شد:
 * با direction="rtl"، مقدار text-anchor="end" یعنی لبهٔ *چپ* — و متن از
 * x به سمت راست سرریز می‌کند. برای چیدمان راست‌به‌چپ درست، باید
 * text-anchor="start" باشد: x = لبهٔ راست، متن به سمت چپ جریان می‌یابد.
 */
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="glowA" cx="16%" cy="10%" r="60%">
      <stop offset="0%" stop-color="#2f7d5c" stop-opacity="0.20"/>
      <stop offset="100%" stop-color="#2f7d5c" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glowB" cx="90%" cy="94%" r="55%">
      <stop offset="0%" stop-color="${ACCENT}" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="${ACCENT}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M40 0H0V40" fill="none" stroke="${INK}" stroke-opacity="0.055" stroke-width="1"/>
    </pattern>
  </defs>

  <rect width="${W}" height="${H}" fill="${BG}"/>
  <rect width="${W}" height="${H}" fill="url(#grid)"/>
  <rect width="${W}" height="${H}" fill="url(#glowA)"/>
  <rect width="${W}" height="${H}" fill="url(#glowB)"/>
  <rect x="24" y="24" width="${W - 48}" height="${H - 48}" fill="none" stroke="${INK}" stroke-opacity="0.16" stroke-width="2" rx="18"/>

  <g direction="rtl" text-anchor="start" font-family="Tahoma">
    <text x="1136" y="150" font-size="26" fill="${MUTED}">کارگاه ساخت دیجیتال و ماشین‌کاری CNC</text>

    <text x="1136" y="282" font-size="64" font-weight="bold" fill="${INK}">از فایل تا قطعهٔ نهایی</text>

    <text x="1136" y="356" font-size="32" fill="${MUTED}">تحویل از ۳ روز کاری · تلرانس از ±۰٫۰۱ میلی‌متر</text>
  </g>

  <line x1="1136" y1="412" x2="64" y2="412" stroke="${INK}" stroke-opacity="0.14" stroke-width="1.5"/>

  <g direction="rtl" text-anchor="start" font-family="Tahoma" font-size="25" fill="${INK}" fill-opacity="0.8">
    <text x="1136" y="474">ماشین‌کاری CNC پنج‌محوره · چاپ سه‌بعدی صنعتی · مترولوژی و کنترل کیفیت</text>
  </g>

  <circle cx="1180" cy="70" r="6" fill="${ACCENT}" fill-opacity="0.8"/>
  <circle cx="46" cy="560" r="6" fill="#2f7d5c" fill-opacity="0.5"/>
</svg>`;

const base = await sharp(Buffer.from(svg)).png().toBuffer();

const LOGO_W = 132;
const logo = await sharp("public/brand/ravand-logo.png")
  .resize({ width: LOGO_W })
  .png()
  .toBuffer();

mkdirSync("public/brand", { recursive: true });
await sharp(base)
  .composite([{ input: logo, left: 64, top: 66 }])
  .png({ compressionLevel: 9 })
  .toFile("public/brand/og-cover.png");

const out = await sharp("public/brand/og-cover.png").metadata();
console.log(JSON.stringify({ file: "public/brand/og-cover.png", width: out.width, height: out.height }));
