// قالب‌بندی فارسی — قابل استفاده در کلاینت و سرور

export function formatMoney(n: number): string {
  return new Intl.NumberFormat("fa-IR").format(Math.round(n));
}

export function formatToman(n: number): string {
  return `${formatMoney(n)} تومان`;
}

export function formatDate(d: string | Date | null | undefined): string {
  if (!d) return "—";
  const date = typeof d === "string" ? new Date(d) : d;
  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

export function formatDateTime(d: string | Date | null | undefined): string {
  if (!d) return "—";
  const date = typeof d === "string" ? new Date(d) : d;
  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function timeAgo(d: string | Date): string {
  const date = typeof d === "string" ? new Date(d) : d;
  const diff = Date.now() - date.getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "همین حالا";
  if (mins < 60) return `${new Intl.NumberFormat("fa-IR").format(mins)} دقیقه پیش`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${new Intl.NumberFormat("fa-IR").format(hours)} ساعت پیش`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${new Intl.NumberFormat("fa-IR").format(days)} روز پیش`;
  return formatDate(date);
}

export function fileSize(bytes: number): string {
  if (bytes < 1024) return `${new Intl.NumberFormat("fa-IR").format(bytes)} بایت`;
  if (bytes < 1024 * 1024) return `${new Intl.NumberFormat("fa-IR").format(Math.round(bytes / 1024))} کیلوبایت`;
  return `${new Intl.NumberFormat("fa-IR").format(Math.round(bytes / 1024 / 1024))} مگابایت`;
}
