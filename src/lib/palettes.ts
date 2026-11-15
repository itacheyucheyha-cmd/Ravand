/** پالت‌های سازمانی — تنها منبع فهرست پالت‌ها (id باید با globals.css یکی باشد) */
export type PaletteId = "forest" | "emerald" | "sage" | "olive" | "cypress";

export const PALETTE_IDS: PaletteId[] = ["forest", "emerald", "sage", "olive", "cypress"];

export const PALETTES: {
  id: PaletteId;
  title: string;
  hint: string;
  /** سه نمونه‌رنگ برای پیش‌نمایش: اصلی، کارامل/تأکید، پس‌زمینه روشن */
  swatches: [string, string, string];
}[] = [
  { id: "forest", title: "جنگل روند", hint: "سبز رسمی لوگو + کارامل", swatches: ["#1d5038", "#a87f56", "#f6f5f0"] },
  { id: "emerald", title: "زمرد", hint: "زمرد روشن + طلایی", swatches: ["#0b6b4a", "#b08a1e", "#f2f7f3"] },
  { id: "sage", title: "مریم‌گلی", hint: "سبز ملایم + سفال‌گون", swatches: ["#55704e", "#b56b4b", "#f4f4ee"] },
  { id: "olive", title: "زیتونی", hint: "زیتونی گرم + کهربایی", swatches: ["#5c6330", "#b3801f", "#f6f5ec"] },
  { id: "cypress", title: "سرو", hint: "کاج تیره + کارامل روشن", swatches: ["#17493d", "#9a7b4f", "#f2f6f4"] },
];

export function isPaletteId(v: string): v is PaletteId {
  return (PALETTE_IDS as string[]).includes(v);
}

export const DEFAULT_PALETTE: PaletteId = "forest";
export const DEFAULT_MODE: "light" | "dark" = "light";
