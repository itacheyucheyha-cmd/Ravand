// برچسب‌های فارسی وضعیت‌ها — قرارداد نام‌ها از سند تحویل

export const REQUEST_STAGES: Record<string, string> = {
  NEW: "درخواست جدید",
  CONTACTED: "تماس گرفته شد",
  DFM_REVIEW: "بررسی قابلیت ساخت",
  QUOTED: "پیشنهاد قیمت ارسال شد",
  NEGOTIATION: "مذاکره",
  WON: "تبدیل به پروژه",
  LOST: "از دست رفته",
  ON_HOLD: "در انتظار مشتری",
};

export const REQUEST_STAGE_ORDER = ["NEW", "CONTACTED", "DFM_REVIEW", "QUOTED", "NEGOTIATION", "WON"];

export const PROJECT_STATUS: Record<string, string> = {
  DESIGN: "طراحی",
  UNDER_REVIEW: "در حال بررسی",
  PROTOTYPING: "نمونه‌سازی",
  QC: "کنترل کیفیت",
  DELIVERED: "تحویل شده",
  CANCELED: "لغو شده",
};

export const ORDER_STATUS: Record<string, string> = {
  DRAFT: "پیش‌نویس",
  PENDING_PAYMENT: "در انتظار پرداخت",
  PAID: "پرداخت شده",
  PROCESSING: "در حال آماده‌سازی",
  SHIPPED: "ارسال شده",
  DELIVERED: "تحویل شده",
  CANCELED: "لغو شده",
};

export const PAYMENT_STATUS: Record<string, string> = {
  PENDING: "در انتظار پرداخت",
  PAID: "پرداخت شده",
  FAILED: "ناموفق",
  CANCELED: "لغو شده",
};

export const WORK_STATUS: Record<string, string> = {
  OPEN: "باز",
  IN_PROGRESS: "در حال انجام",
  DONE: "انجام شده",
  CANCELED: "لغو شده",
};

export const PRIORITY: Record<string, string> = {
  LOW: "کم",
  NORMAL: "عادی",
  HIGH: "مهم",
  URGENT: "فوری",
};

export const MACHINE_STATUS: Record<string, string> = {
  OPERATIONAL: "فعال",
  IDLE: "بیکار",
  MAINTENANCE: "در تعمیر و نگهداری",
  DOWN: "خراب",
};

export const RESEARCH_STAGE: Record<string, string> = {
  IDEA: "ایده",
  RESEARCH: "مطالعه و تحقیق",
  CONCEPT: "طرح مفهومی",
  DESIGN: "طراحی",
  PROTOTYPE: "نمونهٔ اولیه",
  TESTING: "آزمون و اعتبارسنجی",
  REVISION: "اصلاح",
  PILOT: "تولید آزمایشی",
  PRODUCT: "محصول عملیاتی",
  ARCHIVED: "بایگانی",
};

export const OUTCOME: Record<string, string> = {
  SUCCESS: "موفق",
  PARTIAL: "نسبی",
  FAILED: "ناموفق",
};

export const COURSE_KIND: Record<string, string> = {
  COURSE: "دوره",
  WORKSHOP: "کارگاه",
  BOOTCAMP: "بوت‌کمپ",
};

export const COURSE_LEVEL: Record<string, string> = {
  BEGINNER: "مقدماتی",
  INTERMEDIATE: "متوسط",
  ADVANCED: "پیشرفته",
};

export const COURSE_STATUS: Record<string, string> = {
  OPEN: "ثبت‌نام باز",
  RUNNING: "در حال برگزاری",
  FULL: "تکمیل ظرفیت",
  DONE: "برگزار شده",
};

export const REG_STATUS: Record<string, string> = {
  PENDING: "در انتظار تأیید",
  CONFIRMED: "تأیید شده",
  WAITLIST: "لیست انتظار",
  CANCELED: "لغو شده",
};

export const CONTACT_STATUS: Record<string, string> = {
  NEW: "خوانده‌نشده",
  READ: "خوانده‌شده",
  HANDLED: "پاسخ داده‌شده",
};

export const ARTICLE_KIND: Record<string, string> = {
  ARTICLE: "مقاله",
  GUIDE: "راهنما",
  WHITEPAPER: "سند فنی",
};

export const TEAM_GROUPS: Record<string, string> = {
  SCIENTIFIC: "هیئت علمی",
  SUPERVISOR: "سرپرست فنی",
  TECHNICIAN: "تکنسین",
  LAB: "آزمایشگاه",
};

export const EVENT_KIND: Record<string, string> = {
  CREATED: "ثبت درخواست",
  ASSIGNED: "ارجاع",
  SEEN: "مشاهده",
  ANSWER: "پاسخ",
  STAGE: "تغییر مرحله",
  NOTE: "یادداشت",
  QUOTE: "پیشنهاد قیمت",
  PAYMENT_REQUEST: "درخواست پرداخت",
  PAYMENT_PAID: "پرداخت انجام شد",
  PROJECT_STATUS: "وضعیت پروژه",
  HANDOFF: "ارجاع کار",
};

export const PRODUCT_KIND: Record<string, string> = {
  MATERIAL: "متریال",
  TOOLING: "ابزار",
  COMPONENT: "قطعه",
  DIGITAL: "فایل دیجیتال",
};

export const BUYER_TYPE: Record<string, string> = {
  PERSONAL: "حقیقی",
  LEGAL: "حقوقی",
};
