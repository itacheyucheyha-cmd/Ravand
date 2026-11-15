"use client";

import type { SVGProps } from "react";

/* ═══════════════════════════════════════════════════════════
   آیکون‌های روند — مجموعهٔ وکتور اختصاصی
   طراحی‌شده از صفر روی گرید ۲۴، تک‌خط با انتهای گرد؛
   هم‌زبان با لوگوی مونولاین «روند». هیچ آیکون آماده‌ای استفاده نشده.
   ═══════════════════════════════════════════════════════════ */

export type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Ico({ size = 24, children, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

/* ── ناوبری و رابط ── */
export const Menu = (p: IconProps) => (
  <Ico {...p}><path d="M4 6.5h16" /><path d="M4 12h16" /><path d="M4 17.5h9.5" /></Ico>
);
export const X = (p: IconProps) => (
  <Ico {...p}><path d="M6 6l12 12" /><path d="M18 6L6 18" /></Ico>
);
export const Check = (p: IconProps) => (
  <Ico {...p}><path d="M4.5 12.5l5 5 10-11" /></Ico>
);
export const Plus = (p: IconProps) => (
  <Ico {...p}><path d="M12 5v14" /><path d="M5 12h14" /></Ico>
);
export const Minus = (p: IconProps) => (
  <Ico {...p}><path d="M5 12h14" /></Ico>
);
export const ChevronDown = (p: IconProps) => (
  <Ico {...p}><path d="M6 9.5l6 6 6-6" /></Ico>
);
export const ChevronUp = (p: IconProps) => (
  <Ico {...p}><path d="M6 14.5l6-6 6 6" /></Ico>
);
export const ChevronRight = (p: IconProps) => (
  <Ico {...p}><path d="M9.5 6l6 6-6 6" /></Ico>
);
export const ChevronLeft = (p: IconProps) => (
  <Ico {...p}><path d="M14.5 6l-6 6 6 6" /></Ico>
);
export const ArrowLeft = (p: IconProps) => (
  <Ico {...p}><path d="M20 12H4.8" /><path d="M10.6 5.6L4 12l6.6 6.6" /></Ico>
);
export const ArrowRight = (p: IconProps) => (
  <Ico {...p}><path d="M4 12h15.2" /><path d="M13.4 5.6L20 12l-6.6 6.6" /></Ico>
);
export const ArrowUpLeft = (p: IconProps) => (
  <Ico {...p}><path d="M19 19L6 6" /><path d="M6 13.2V6h7.2" /></Ico>
);
export const Search = (p: IconProps) => (
  <Ico {...p}><circle cx="11" cy="11" r="6.2" /><path d="M15.6 15.6L20 20" /></Ico>
);
export const MoreHorizontal = (p: IconProps) => (
  <Ico {...p}><circle cx="5.5" cy="12" r="1.3" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none" /><circle cx="18.5" cy="12" r="1.3" fill="currentColor" stroke="none" /></Ico>
);
export const GripVertical = (p: IconProps) => (
  <Ico {...p}>{[[9, 6], [15, 6], [9, 12], [15, 12], [9, 18], [15, 18]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.15" fill="currentColor" stroke="none" />)}</Ico>
);
export const PanelLeft = (p: IconProps) => (
  <Ico {...p}><rect x="3.5" y="4.5" width="17" height="15" rx="2" /><path d="M9.5 4.5v15" /></Ico>
);
export const Circle = (p: IconProps) => (
  <Ico {...p}><circle cx="12" cy="12" r="8.5" /></Ico>
);

/* ── تم و برند ── */
export const Sun = (p: IconProps) => (
  <Ico {...p}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7" />
  </Ico>
);
export const Moon = (p: IconProps) => (
  <Ico {...p}><path d="M20.4 14.2A8.3 8.3 0 0 1 9.8 3.6a8.3 8.3 0 1 0 10.6 10.6z" /></Ico>
);
export const Palette = (p: IconProps) => (
  <Ico {...p}>
    <path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.9-.8 1.9-1.8 0-1.5 1-2.4 2.5-2.4h1.8A4.9 4.9 0 0 0 21 12.2 9 9 0 0 0 12 3z" />
    <circle cx="7.6" cy="10.6" r="1.15" fill="currentColor" stroke="none" />
    <circle cx="11" cy="7.4" r="1.15" fill="currentColor" stroke="none" />
    <circle cx="15.1" cy="8.5" r="1.15" fill="currentColor" stroke="none" />
  </Ico>
);
export const Leaf = (p: IconProps) => (
  <Ico {...p}><path d="M4.5 19.5C4.5 10.7 10 4.7 19.7 4.2c.5 9.2-4.4 15.6-13 15.6h-2.2z" /><path d="M4.5 19.5C8.6 14.3 12.6 10.7 16.9 8.6" /></Ico>
);
export const Sparkles = (p: IconProps) => (
  <Ico {...p}>
    <path d="M11 3.5l1.7 4.1 4.1 1.7-4.1 1.7L11 15.1l-1.7-4.1-4.1-1.7 4.1-1.7L11 3.5z" />
    <path d="M18.5 14.5l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8.8-1.9z" />
    <path d="M5 14.5l.6 1.5 1.5.6-1.5.6L5 18.7l-.6-1.5-1.5-.6 1.5-.6.6-1.5z" />
  </Ico>
);
export const Star = (p: IconProps) => (
  <Ico {...p}><path d="M12 3.2l2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.6l6.1-.9L12 3.2z" /></Ico>
);

/* ── کاربر و دسترسی ── */
export const UserRound = (p: IconProps) => (
  <Ico {...p}><circle cx="12" cy="8" r="3.6" /><path d="M5 20c.8-3.6 3.6-5.4 7-5.4s6.2 1.8 7 5.4" /></Ico>
);
export const Users = (p: IconProps) => (
  <Ico {...p}><circle cx="9" cy="8.5" r="3.5" /><path d="M2.5 20c.7-3.4 3.2-5 6.5-5s5.8 1.6 6.5 5" /><path d="M15.5 5.6a3 3 0 0 1 0 5.8" /><path d="M17.6 15.4c2.1.6 3.4 2 3.8 4.1" /></Ico>
);
export const LogIn = (p: IconProps) => (
  <Ico {...p}><path d="M14 4h3.5A1.5 1.5 0 0 1 19 5.5v13a1.5 1.5 0 0 1-1.5 1.5H14" /><path d="M3.5 12H15" /><path d="M11 8l4 4-4 4" /></Ico>
);
export const LogOut = (p: IconProps) => (
  <Ico {...p}><path d="M10 4H6.5A1.5 1.5 0 0 0 5 5.5v13A1.5 1.5 0 0 0 6.5 20H10" /><path d="M8.5 12H20" /><path d="M16 8l4 4-4 4" /></Ico>
);
export const KeyRound = (p: IconProps) => (
  <Ico {...p}><circle cx="8" cy="15.5" r="4.2" /><path d="M11 12.5L20.5 3" /><path d="M15.4 8.1l2.4 2.4" /><path d="M18.3 5.2l2.4 2.4" /></Ico>
);
export const Lock = (p: IconProps) => (
  <Ico {...p}><rect x="5" y="10.5" width="14" height="10" rx="2" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /><path d="M12 14.5v2.5" /></Ico>
);

/* ── فروشگاه و سفارش ── */
export const ShoppingCart = (p: IconProps) => (
  <Ico {...p}>
    <path d="M3.5 4h2.1l2.2 10.6a1.6 1.6 0 0 0 1.6 1.3h8a1.6 1.6 0 0 0 1.6-1.3L20.5 8H6.2" />
    <circle cx="9.7" cy="19.5" r="1.4" /><circle cx="16.9" cy="19.5" r="1.4" />
  </Ico>
);
export const Box = (p: IconProps) => (
  <Ico {...p}><path d="M21 7.5v9L12 21l-9-4.5v-9L12 3l9 4.5z" /><path d="M3.3 7.6L12 12.2l8.7-4.6" /><path d="M12 12.2V21" /></Ico>
);
export const PackageSearch = (p: IconProps) => (
  <Ico {...p}>
    <path d="M20.5 8.4v6.8L12 20.4 3.5 15.2V8.4L12 3.2l8.5 5.2z" /><path d="M3.8 8.5L12 13.2l8.2-4.7" />
    <circle cx="17.3" cy="17.3" r="3.1" /><path d="M19.5 19.5l1.8 1.8" />
  </Ico>
);
export const Truck = (p: IconProps) => (
  <Ico {...p}>
    <rect x="2.5" y="6" width="12" height="10.5" rx="1.5" />
    <path d="M14.5 10h3.7l3.3 3.4v3.1h-2.4" />
    <circle cx="7" cy="18.2" r="1.7" /><circle cx="17.2" cy="18.2" r="1.7" /><path d="M8.7 18.2h6.8" />
  </Ico>
);
export const CreditCard = (p: IconProps) => (
  <Ico {...p}><rect x="2.5" y="5.5" width="19" height="13" rx="2.5" /><path d="M2.5 10h19" /><path d="M6 15h4.5" /></Ico>
);
export const Receipt = (p: IconProps) => (
  <Ico {...p}><path d="M6 3.5h12v17l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4v-17z" /><path d="M9.5 8.5h5" /><path d="M9.5 12h5" /></Ico>
);
export const Tag = (p: IconProps) => (
  <Ico {...p}><path d="M4 11.2V5a1 1 0 0 1 1-1h6.2a2 2 0 0 1 1.4.6l7.4 7.4a1.5 1.5 0 0 1 0 2.1l-5.9 5.9a1.5 1.5 0 0 1-2.1 0L4.6 12.6a2 2 0 0 1-.6-1.4z" /><circle cx="8.6" cy="8.6" r="1.3" fill="currentColor" stroke="none" /></Ico>
);
export const Store = (p: IconProps) => (
  <Ico {...p}>
    <path d="M4.2 9.5L5.6 4.6a1.2 1.2 0 0 1 1.2-.9h10.4a1.2 1.2 0 0 1 1.2.9l1.4 4.9" />
    <path d="M4.2 9.5a2.4 2.4 0 0 0 4.8 0 2.4 2.4 0 0 0 4.8 0 2.4 2.4 0 0 0 4.8 0" />
    <path d="M5.5 13.6v6.9h13v-6.9" /><path d="M10 20.5v-4.2h4v4.2" />
  </Ico>
);
export const Percent = (p: IconProps) => (
  <Ico {...p}><path d="M19 5L5 19" /><circle cx="7.2" cy="7.2" r="2.6" /><circle cx="16.8" cy="16.8" r="2.6" /></Ico>
);
/** سطل زباله — حذف قلم */
export const Trash = (p: IconProps) => (
  <Ico {...p}>
    <path d="M4 6.5h16" />
    <path d="M9.5 6.5V5A1.5 1.5 0 0 1 11 3.5h2A1.5 1.5 0 0 1 14.5 5v1.5" />
    <path d="M6.5 6.5l.9 12.6a1.6 1.6 0 0 0 1.6 1.4h6a1.6 1.6 0 0 0 1.6-1.4l.9-12.6" />
    <path d="M10 10.5v6" /><path d="M14 10.5v6" />
  </Ico>
);

/* ── ارتباط ── */
export const Phone = (p: IconProps) => (
  <Ico {...p}><path d="M5 3.5h3l1.6 4-2 1.4a12.6 12.6 0 0 0 5.5 5.5l1.4-2 4 1.6v3a2 2 0 0 1-2.2 2A16.6 16.6 0 0 1 3 5.7 2 2 0 0 1 5 3.5z" /></Ico>
);
export const Mail = (p: IconProps) => (
  <Ico {...p}><rect x="3.5" y="5.5" width="17" height="13" rx="2.5" /><path d="M4.5 7.5l7.5 5.5 7.5-5.5" /></Ico>
);
export const MapPin = (p: IconProps) => (
  <Ico {...p}><path d="M12 21.5s-7-5.6-7-11a7 7 0 0 1 14 0c0 5.4-7 11-7 11z" /><circle cx="12" cy="10.2" r="2.6" /></Ico>
);
/* ── نقشه و مسیر ── */
export const Compass = (p: IconProps) => (
  <Ico {...p}><circle cx="12" cy="12" r="8.5" /><path d="M15.2 8.8l-2 5.2-4.4 1.2 2-5.2 4.4-1.2z" /></Ico>
);
export const Navigation = (p: IconProps) => (
  <Ico {...p}><path d="M3.5 10.8L20.5 3.5 13.2 20.5l-2.4-6.3-7.3-3.4z" /></Ico>
);
export const Route = (p: IconProps) => (
  <Ico {...p}><circle cx="5.5" cy="18.5" r="2" /><circle cx="18.5" cy="5.5" r="2" /><path d="M5.5 16.5v-4a4 4 0 0 1 4-4h5a4 4 0 0 0 4-4" /></Ico>
);
export const Plane = (p: IconProps) => (
  <Ico {...p}><path d="M10.5 21.5l1.5-4.5 8.5-2.6a1.4 1.4 0 0 0 0-2.7L3.5 5.5l2.6 8.4L10.5 21.5z" /><path d="M6.1 13.9L14 10" /></Ico>
);
export const Landmark = (p: IconProps) => (
  <Ico {...p}><path d="M3.5 9.5L12 4l8.5 5.5" /><path d="M5 10v7M9.5 10v7M14.5 10v7M19 10v7" /><path d="M3.5 20.5h17" /></Ico>
);
export const Train = (p: IconProps) => (
  <Ico {...p}><rect x="5.5" y="3.5" width="13" height="13" rx="3" /><path d="M5.5 10.5h13" /><circle cx="9" cy="14" r="0.6" /><circle cx="15" cy="14" r="0.6" /><path d="M8 16.5l-2 4M16 16.5l2 4" /></Ico>
);
export const Send = (p: IconProps) => (
  <Ico {...p}><path d="M21.5 3.5L10.8 14.2" /><path d="M21.5 3.5l-6.8 18-3.9-7.8-7.8-3.9 18.5-6.3z" /></Ico>
);
export const MessageSquare = (p: IconProps) => (
  <Ico {...p}><path d="M21 12a8.5 8.5 0 0 1-8.5 8.5c-1.2 0-2.4-.2-3.4-.7L3.5 21.5l1.7-5.6A8.5 8.5 0 1 1 21 12z" /></Ico>
);
export const Paperclip = (p: IconProps) => (
  <Ico {...p}><path d="M20 11.5l-8.1 8.1a5 5 0 0 1-7-7l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7l-8.6 8.6a1.7 1.7 0 0 1-2.4-2.4l8-8" /></Ico>
);
export const Bell = (p: IconProps) => (
  <Ico {...p}><path d="M6 10a6 6 0 0 1 12 0c0 4.1 1.5 5.6 1.5 5.6h-15S6 14.1 6 10z" /><path d="M10 19a2.2 2.2 0 0 0 4 0" /></Ico>
);
export const Inbox = (p: IconProps) => (
  <Ico {...p}><path d="M3.5 12.5l2.3-7a2 2 0 0 1 1.9-1.5h8.6a2 2 0 0 1 1.9 1.5l2.3 7V18a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-5.5z" /><path d="M3.5 12.5H8l1.5 2.5h5l1.5-2.5h4.5" /></Ico>
);

/* ── محتوا ── */
export const FileText = (p: IconProps) => (
  <Ico {...p}><path d="M14 3.5H7A1.5 1.5 0 0 0 5.5 5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8L14 3.5z" /><path d="M14 3.5V8h4.5" /><path d="M9 12.5h6" /><path d="M9 16h4" /></Ico>
);
export const Download = (p: IconProps) => (
  <Ico {...p}><path d="M12 4v10.5" /><path d="M7.5 10.5L12 15l4.5-4.5" /><path d="M4.5 19.5h15" /></Ico>
);
export const Upload = (p: IconProps) => (
  <Ico {...p}><path d="M12 15V4.5" /><path d="M7.5 9L12 4.5 16.5 9" /><path d="M4.5 19.5h15" /></Ico>
);
export const Eye = (p: IconProps) => (
  <Ico {...p}><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="3" /></Ico>
);
export const PenTool = (p: IconProps) => (
  <Ico {...p}><path d="M16.8 3.7a2.1 2.1 0 0 1 3 3L8.5 18l-4.2 1.2 1.2-4.2L16.8 3.7z" /><path d="M14.5 6l3.5 3.5" /></Ico>
);
export const Calendar = (p: IconProps) => (
  <Ico {...p}><rect x="3.5" y="5.5" width="17" height="15" rx="2.5" /><path d="M3.5 10h17" /><path d="M8 3v4" /><path d="M16 3v4" /></Ico>
);
export const BookOpen = (p: IconProps) => (
  <Ico {...p}><path d="M3.5 4.5h5.5c1.7 0 3 1.3 3 3v12c0-1.7-1.3-3-3-3H3.5v-12z" /><path d="M20.5 4.5H15c-1.7 0-3 1.3-3 3v12c0-1.7 1.3-3 3-3h5.5v-12z" /></Ico>
);
export const Newspaper = (p: IconProps) => (
  <Ico {...p}><rect x="3.5" y="5" width="17" height="14.5" rx="2" /><path d="M6.5 8.5h6v4h-6z" /><path d="M15.5 8.5h3" /><path d="M15.5 12h3" /><path d="M6.5 15.5h12" /></Ico>
);
export const Quote = (p: IconProps) => (
  <Ico {...p}><path d="M10 15.5V11c0-2.7-1.5-4.5-4-5v2.5c1.2.4 1.8 1.1 1.8 2.2H5.5v4.8H10z" /><path d="M19.5 15.5V11c0-2.7-1.5-4.5-4-5v2.5c1.2.4 1.8 1.1 1.8 2.2H15v4.8h4.5z" /></Ico>
);

/* ── وضعیت ── */
export const CheckCircle = (p: IconProps) => (
  <Ico {...p}><circle cx="12" cy="12" r="8.5" /><path d="M8.3 12.3l2.5 2.5 4.9-5.3" /></Ico>
);
export const XCircle = (p: IconProps) => (
  <Ico {...p}><circle cx="12" cy="12" r="8.5" /><path d="M9.2 9.2l5.6 5.6" /><path d="M14.8 9.2l-5.6 5.6" /></Ico>
);
export const AlertCircle = (p: IconProps) => (
  <Ico {...p}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5v5" /><circle cx="12" cy="16.3" r="0.6" fill="currentColor" stroke="none" /></Ico>
);
export const Info = (p: IconProps) => (
  <Ico {...p}><circle cx="12" cy="12" r="8.5" /><path d="M12 11v5.5" /><circle cx="12" cy="7.7" r="0.6" fill="currentColor" stroke="none" /></Ico>
);
export const Clock = (p: IconProps) => (
  <Ico {...p}><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5.2l3.4 2" /></Ico>
);
export const Clock3 = Clock;
export const Timer = (p: IconProps) => (
  <Ico {...p}><path d="M10 2.5h4" /><circle cx="12" cy="13.5" r="7.5" /><path d="M12 13.5V9.5" /></Ico>
);
export const RefreshCw = (p: IconProps) => (
  <Ico {...p}><path d="M3.5 12a8.5 8.5 0 0 1 14.6-5.9l2.4 2.4" /><path d="M20.5 3.5v5h-5" /><path d="M20.5 12a8.5 8.5 0 0 1-14.6 5.9l-2.4-2.4" /><path d="M3.5 20.5v-5h5" /></Ico>
);
export const TrendingUp = (p: IconProps) => (
  <Ico {...p}><path d="M3.5 17.5l6-6 3.5 3.5 7.5-7.5" /><path d="M15 7.5h5.5V13" /></Ico>
);
export const Filter = (p: IconProps) => (
  <Ico {...p}><path d="M3.5 5.5h17l-6.5 7.5v5.5l-4-2.2v-3.3L3.5 5.5z" /></Ico>
);

/* ── کارگاه و صنعت ── */
export const Factory = (p: IconProps) => (
  <Ico {...p}><path d="M3.5 20.5V10l5.5 3.5V10l5.5 3.5V6.5l6-2.5v16.5H3.5z" /><path d="M7 16.5h2" /><path d="M12.5 16.5h2" /><path d="M17 16.5h2" /></Ico>
);
export const Cog = (p: IconProps) => (
  <Ico {...p}><circle cx="12" cy="12" r="3.2" /><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1" /></Ico>
);
export const Cpu = (p: IconProps) => (
  <Ico {...p}><rect x="6.5" y="6.5" width="11" height="11" rx="2" /><rect x="10" y="10" width="4" height="4" rx="1" /><path d="M9 3.5v3M15 3.5v3M9 17.5v3M15 17.5v3M3.5 9h3M3.5 15h3M17.5 9h3M17.5 15h3" /></Ico>
);
export const Bolt = (p: IconProps) => (
  <Ico {...p}><path d="M13 2.5L4.5 13.5h6L11 21.5l8.5-11h-6L13 2.5z" /></Ico>
);
export const Wrench = (p: IconProps) => (
  <Ico {...p}><path d="M20.5 6.9a5.2 5.2 0 0 1-6.9 6.2l-6.8 6.8a2 2 0 0 1-2.8-2.8l6.8-6.8a5.2 5.2 0 0 1 6.2-6.9l-3 3 .7 2.8 2.8.7 3-3z" /></Ico>
);
export const Gauge = (p: IconProps) => (
  <Ico {...p}><path d="M4 18a8 8 0 1 1 16 0" /><path d="M12 18l4.5-6" /><circle cx="12" cy="18" r="1.2" fill="currentColor" stroke="none" /></Ico>
);
export const Ruler = (p: IconProps) => (
  <Ico {...p}><rect x="2.5" y="9" width="19" height="6" rx="1.2" /><path d="M6.5 9v3.2M10.5 9v3.2M14.5 9v3.2M18.5 9v3.2" /></Ico>
);
export const Layers = (p: IconProps) => (
  <Ico {...p}><path d="M12 3.5l8.5 4.5L12 12.5 3.5 8 12 3.5z" /><path d="M4.5 12.5L12 16.5l7.5-4" /><path d="M4.5 16.5L12 20.5l7.5-4" /></Ico>
);
export const Boxes = (p: IconProps) => (
  <Ico {...p}><rect x="3.5" y="12.5" width="8" height="8" rx="1.2" /><rect x="12.5" y="4.5" width="8" height="8" rx="1.2" /><path d="M7.5 12.5v-3h8v3" /></Ico>
);
export const ShieldCheck = (p: IconProps) => (
  <Ico {...p}><path d="M12 3l7.5 3v5.5c0 4.6-3.2 8-7.5 9.5-4.3-1.5-7.5-4.9-7.5-9.5V6L12 3z" /><path d="M8.8 12l2.2 2.2 4.2-4.6" /></Ico>
);
export const Award = (p: IconProps) => (
  <Ico {...p}><circle cx="12" cy="9" r="5.5" /><path d="M9 13.5L7.5 21l4.5-2.4L16.5 21 15 13.5" /></Ico>
);
export const BadgeCheck = (p: IconProps) => (
  <Ico {...p}><path d="M12 2.7l2.2 2h3.1v3.1l2 2.2-2 2.2v3.1h-3.1l-2.2 2-2.2-2H6.7v-3.1l-2-2.2 2-2.2V4.7h3.1l2.2-2z" /><path d="M9.2 12l2 2 3.6-4" /></Ico>
);
export const Microscope = (p: IconProps) => (
  <Ico {...p}><path d="M12.5 4.5l3.9 3.9-2.8 2.8-3.9-3.9 2.8-2.8z" /><path d="M9.7 7.3l-2 2" /><path d="M8.5 14.5c-2.6 1-4 2.7-4.3 5.5h15.6c-.4-3.8-3-5.9-7.3-5.9" /><path d="M9.5 21.5h5" /></Ico>
);
export const FlaskConical = (p: IconProps) => (
  <Ico {...p}><path d="M9.5 3.5h5v4.7l5.6 9.9a1.6 1.6 0 0 1-1.4 2.4H5.3a1.6 1.6 0 0 1-1.4-2.4l5.6-9.9V3.5z" /><path d="M7.2 14.5h9.6" /></Ico>
);
export const Beaker = (p: IconProps) => (
  <Ico {...p}><path d="M8.5 3.5h7" /><path d="M10 3.5v4l-3.4 9.3a1.8 1.8 0 0 0 1.7 2.7h7.4a1.8 1.8 0 0 0 1.7-2.7L14 7.5v-4" /><path d="M7.8 14.5h8.4" /></Ico>
);
export const GraduationCap = (p: IconProps) => (
  <Ico {...p}><path d="M2.5 9.5L12 5l9.5 4.5L12 14 2.5 9.5z" /><path d="M6.5 11.5v4.2c0 1.4 2.5 2.8 5.5 2.8s5.5-1.4 5.5-2.8v-4.2" /><path d="M21 10v5" /></Ico>
);
export const Home = (p: IconProps) => (
  <Ico {...p}><path d="M4 10.5L12 3.5l8 7" /><path d="M5.5 9.5v10a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-10" /><path d="M10 20.5V15h4v5.5" /></Ico>
);
export const Building2 = (p: IconProps) => (
  <Ico {...p}><path d="M3.5 20.5h17" /><path d="M5.5 20.5V5.5L13 3v17.5" /><path d="M13 9.5h5.5v11" /><path d="M8 9h1.5" /><path d="M8 12.5h1.5" /><path d="M8 16h1.5" /><path d="M15.8 13h1" /><path d="M15.8 16.5h1" /></Ico>
);
export const ListChecks = (p: IconProps) => (
  <Ico {...p}><path d="M10 6.5h10.5" /><path d="M10 12h10.5" /><path d="M10 17.5h10.5" /><path d="M3.5 6l1.4 1.4L7.4 5" /><path d="M3.5 11.5l1.4 1.4 2.5-2.5" /><path d="M3.5 17l1.4 1.4 2.5-2.5" /></Ico>
);
export const ClipboardList = (p: IconProps) => (
  <Ico {...p}><rect x="6" y="4.5" width="12" height="16" rx="2" /><path d="M9 4.5V3.8A1.3 1.3 0 0 1 10.3 2.5h3.4A1.3 1.3 0 0 1 15 3.8v.7" /><path d="M9.5 10h5" /><path d="M9.5 13.5h5" /><path d="M9.5 17h3" /></Ico>
);
export const LayoutDashboard = (p: IconProps) => (
  <Ico {...p}><rect x="3.5" y="3.5" width="7" height="6.5" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="4.5" rx="1.5" /><rect x="13.5" y="10.5" width="7" height="10" rx="1.5" /><rect x="3.5" y="12.5" width="7" height="8" rx="1.5" /></Ico>
);
export const Settings = (p: IconProps) => (
  <Ico {...p}><path d="M4 7.5h8.5" /><path d="M17 7.5h3" /><circle cx="14.8" cy="7.5" r="2.1" /><path d="M4 16.5h3" /><path d="M11.5 16.5h8.5" /><circle cx="9.2" cy="16.5" r="2.1" /></Ico>
);
export const Workflow = (p: IconProps) => (
  <Ico {...p}><rect x="3.5" y="3.5" width="6.5" height="5.5" rx="1.5" /><rect x="14" y="15" width="6.5" height="5.5" rx="1.5" /><path d="M10 6.2h4.3a2.2 2.2 0 0 1 2.2 2.2v6.6" /></Ico>
);
export const Play = (p: IconProps) => (
  <Ico {...p}><path d="M8 5.5v13l10.5-6.5L8 5.5z" /></Ico>
);

/* ── آیکون‌های اختصاصی فبلب ── */
/** مرکز ماشین‌کاری CNC — بدنه، ریل گانتری، دوک و ابزار */
export const CncMachine = (p: IconProps) => (
  <Ico {...p}>
    <rect x="4" y="3.5" width="16" height="17" rx="2" />
    <path d="M4 8.5h16" />
    <rect x="9.5" y="5.2" width="5" height="3.3" rx="0.8" />
    <path d="M12 8.5v3.2" />
    <path d="M12 11.7l-1.9 3.1h3.8L12 11.7z" />
    <path d="M8 19h8" />
  </Ico>
);
/** چاپگر سه‌بعدی — قاب، نازل و لایه‌های قطعه */
export const Printer3d = (p: IconProps) => (
  <Ico {...p}>
    <path d="M5 3.5h14" />
    <path d="M6.5 3.5v17h11v-17" />
    <path d="M12 6.5v3" />
    <path d="M10.4 11.5h3.2L12 9.5l-1.6 2z" />
    <rect x="9.7" y="13.8" width="4.6" height="1.9" rx="0.5" />
    <rect x="10.6" y="16.5" width="2.8" height="1.6" rx="0.5" />
  </Ico>
);
/** برش لیزر — سوراخ‌کن، پرتو و بستر */
export const LaserCut = (p: IconProps) => (
  <Ico {...p}>
    <path d="M8.5 3.5h7l1.6 4H6.9l1.6-4z" />
    <path d="M12 7.5V14" />
    <path d="M8.5 17.5l3.5-3.5 3.5 3.5" />
    <path d="M6.5 20.5h11" />
  </Ico>
);
/** مترولوژی — اندازه‌گیری دقیق */
export const Metrology = (p: IconProps) => (
  <Ico {...p}>
    <path d="M5 4.5v15h15" />
    <path d="M5 9h8v6H5" />
    <path d="M13 9v10.5" />
    <path d="M8 12h2" /><path d="M8 15h2" />
  </Ico>
);
/** فرز / ابزار برش (end-mill) */
export const MillCutter = (p: IconProps) => (
  <Ico {...p}>
    <path d="M9.5 3.5h5v8.2l-2.5 4-2.5-4V3.5z" />
    <path d="M9.5 7.5h5" /><path d="M9.8 10.2h4.4" />
    <circle cx="12" cy="19.5" r="1.4" />
  </Ico>
);
/** اسکن سه‌بعدی — مکعب + موج اسکن */
export const Scan3d = (p: IconProps) => (
  <Ico {...p}>
    <path d="M12 3.5l8 4.5v8l-8 4.5-8-4.5v-8l8-4.5z" />
    <path d="M4.3 8.2L12 12.6l7.7-4.4" />
    <path d="M12 12.6v8" />
    <path d="M8.5 6.3c1-.6 2.2-.9 3.5-.9s2.5.3 3.5.9" />
  </Ico>
);

/* نام‌های جایگزین برای سازگاری با اجزای shadcn */
export const XIcon = X;
export const CheckIcon = Check;
export const ChevronDownIcon = ChevronDown;
export const ChevronUpIcon = ChevronUp;
export const ChevronRightIcon = ChevronRight;
export const ChevronLeftIcon = ChevronLeft;
export const CircleIcon = Circle;
export const SearchIcon = Search;
export const GripVerticalIcon = GripVertical;
export const PanelLeftIcon = PanelLeft;
export const MoreHorizontalIcon = MoreHorizontal;
export const MinusIcon = Minus;

/* ── افزودنی‌ها ── */
export const EyeOff = (p: IconProps) => (
  <Ico {...p}><path d="M4 4l16 16" /><path d="M10.6 6.1A8.9 8.9 0 0 1 12 6c5 0 9.5 6 9.5 6a17 17 0 0 1-2.6 3.2" /><path d="M6.6 7.9C4.2 9.5 2.5 12 2.5 12s4.5 6 9.5 6c1.2 0 2.3-.3 3.3-.7" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></Ico>
);
export const ArrowDown = (p: IconProps) => (
  <Ico {...p}><path d="M12 4v15.2" /><path d="M6.6 13.6L12 19l5.4-5.4" /></Ico>
);
export const Globe = (p: IconProps) => (
  <Ico {...p}><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17" /><path d="M12 3.5c2.3 2.3 3.5 5.3 3.5 8.5s-1.2 6.2-3.5 8.5c-2.3-2.3-3.5-5.3-3.5-8.5s1.2-6.2 3.5-8.5z" /></Ico>
);
export const Instagram = (p: IconProps) => (
  <Ico {...p}><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="3.8" /><circle cx="17" cy="7" r="1.1" fill="currentColor" stroke="none" /></Ico>
);
export const Telegram = (p: IconProps) => (
  <Ico {...p}><path d="M21 4.5L2.8 11.2c-.8.3-.8 1.4.1 1.6l4.6 1.4 1.7 5.2c.3.8 1.3.9 1.8.2l2.4-3.1 4.7 3.5c.7.5 1.7.1 1.9-.7l3-13.1c.2-.9-.7-1.6-1.5-1.3z" /><path d="M7.5 14.2L18.5 6.5l-7.9 8.6" /></Ico>
);
export const Linkedin = (p: IconProps) => (
  <Ico {...p}><rect x="3.5" y="3.5" width="17" height="17" rx="3" /><path d="M7.5 10.5v6" /><circle cx="7.5" cy="7.6" r="0.9" fill="currentColor" stroke="none" /><path d="M11.5 16.5v-3.6c0-1.3 1-2.4 2.3-2.4s2.2 1 2.2 2.4v3.6" /><path d="M11.5 10.7v1.2" /></Ico>
);
export const Whatsapp = (p: IconProps) => (
  <Ico {...p}><path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5z" /><path d="M9 8.8c-.3.8-.2 1.9.6 3 .8 1.1 1.8 1.9 3.1 2.3.9.2 1.7-.1 2-.8.2-.4.1-.7-.3-.9l-1.3-.6c-.4-.2-.6 0-.9.3-.2.2-.4.3-.7.1-.6-.3-1.3-1-1.6-1.6-.2-.3 0-.5.2-.7.3-.3.5-.6.3-1l-.6-1.3c-.2-.4-.5-.5-.8-.4-.2.1-.4.3-.5.5" /></Ico>
);
export const Heart = (p: IconProps) => (
  <Ico {...p}><path d="M12 20.5S3.5 15.5 3.5 9.3A4.8 4.8 0 0 1 12 6.4a4.8 4.8 0 0 1 8.5 2.9c0 6.2-8.5 11.2-8.5 11.2z" /></Ico>
);
export const Zap = Bolt;
export const TrashIcon = Trash;
