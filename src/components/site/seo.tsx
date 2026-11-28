"use client";

/**
 * عنوان تب مرورگر برای هر مسیر.
 *
 * چرا لازم است: اپ مسیریابی هش دارد، پس همهٔ مسیرها یک HTML و یک <title>
 * می‌گیرند — تا قبل از این، هر ۱۹ صفحه تب یکسان «فبلب روند | کارگاه ساخت…»
 * داشتند و در مرورگر قابل تفکیک نبودند.
 *
 * دو دام واقعی که اینجا حل شده‌اند (هر دو با تست مرورگر تأیید شده):
 *
 * ۱) Next.js بعد از هیدریشن، متادیتای استاتیک لایه را دوباره روی <title>
 *    می‌نویسد و عنوان ما را پاک می‌کند. پس فقط نوشتن کافی نیست؛ باید
 *    عنوان «پین» شود. یک MutationObserver روی <head> هر بازنویسی را
 *    برمی‌گرداند.
 *
 * ۲) AnimatePresence با mode="wait" صفحهٔ قبلی را ~۳۲۰ms سوار نگه می‌دارد
 *    (انیمیشن exit). اگر همان لحظه h1 را بخوانیم، h1 صفحهٔ *قبلی* را
 *    می‌خوانیم و عنوان اشتباه قفل می‌شود. پس خواندن h1 تا پایان انیمیشن
 *    به تعویق می‌افتد (SETTLE_MS) و بعد باید در دو نمونهٔ متوالی ثابت بماند.
 */

import { useEffect } from "react";
import { useRoute } from "@/lib/router";

const SITE = "فبلب روند";
const BASE_TITLE = "فبلب روند | کارگاه ساخت دیجیتال و ماشین‌کاری CNC";

/** عنوان بخش، برای وقتی h1 هنوز نرسیده یا طولانی/بی‌ربط است. */
const SECTION: Record<string, string> = {
  shop: "فروشگاه متریال، ابزار و قطعه",
  services: "خدمات ساخت و مهندسی",
  projects: "نمونه‌کارها",
  training: "دوره‌ها و کارگاه‌های آموزشی",
  knowledge: "دانش‌نامهٔ فنی",
  team: "تیم ما",
  rnd: "تحقیق و توسعه",
  about: "دربارهٔ کارگاه",
  contact: "تماس با کارگاه",
  request: "درخواست ساخت قطعه",
  track: "پیگیری سفارش",
  auth: "ورود به حساب",
  profile: "پروفایل من",
  cart: "سبد خرید",
  checkout: "تکمیل سفارش",
  gateway: "درگاه پرداخت",
  portal: "پرتال مشتری",
  console: "کنسول مدیریت",
  access: "نقش‌ها و دسترسی‌ها",
};

/** بیشتر از مدت انیمیشن exit در page.tsx (۰٫۳۲s) تا h1 صفحهٔ قبلی خوانده نشود. */
const SETTLE_MS = 420;
const POLL_MS = 120;
const MAX_MS = 7000;
const H1_MAX = 70;

export function SeoTitle() {
  const route = useRoute();
  const section = route.parts[0] ?? "";
  const label = SECTION[section];

  useEffect(() => {
    let desired = label ? `${label} | ${SITE}` : BASE_TITLE;

    const apply = () => {
      if (document.title !== desired) document.title = desired;
    };

    // ۱) پین کردن عنوان در برابر بازنویسی متادیتای Next.
    const pin = new MutationObserver(apply);
    pin.observe(document.head, { childList: true, subtree: true, characterData: true });
    apply();

    // صفحهٔ اصلی عنوان برند خودش را دارد؛ بقیه با h1 دقیق‌تر می‌شوند.
    if (!label) return () => pin.disconnect();

    let alive = true;
    let last = "";
    let stable = 0;
    let poll: ReturnType<typeof setTimeout>;

    const tick = () => {
      if (!alive) return;
      const h1 =
        document.querySelector("#main h1")?.textContent?.replace(/\s+/g, " ").trim() ?? "";
      // h1 ای که خودش نام برند را دارد («کارگاه فبلب روند») عنوان خوبی
      // نمی‌سازد: یا تکراری می‌شود یا برندتنها. در این حالت عنوان بخش
      // («دربارهٔ کارگاه | فبلب روند») را نگه می‌داریم.
      if (h1.length > 2 && h1.length <= H1_MAX && h1 !== label && !h1.includes(SITE)) {
        if (h1 === last) stable += 1;
        else {
          last = h1;
          stable = 0;
        }
        // دو نمونهٔ متوالی یکسان = h1 پایدار، نه صفحهٔ در حال خروج.
        if (stable >= 1) {
          const next = `${h1} | ${SITE}`;
          if (desired !== next) {
            desired = next;
            apply();
          }
        }
      }
      poll = setTimeout(tick, POLL_MS);
    };

    poll = setTimeout(tick, SETTLE_MS);
    const stop = setTimeout(() => {
      alive = false;
      clearTimeout(poll);
    }, MAX_MS);

    return () => {
      alive = false;
      clearTimeout(poll);
      clearTimeout(stop);
      pin.disconnect();
    };
  }, [section, route.path, label]);

  return null;
}
