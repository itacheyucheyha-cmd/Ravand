# Task 9 — Dashboard Pages Conversion v2 (RAVAND FabLab)

## Scope
Premium redesign pass over the transactional/dashboard pages of the Persian RTL SPA,
plus completion of the console orders panel and admin theme panel. Dev server port 3000,
hash routing (`/#/...`) — path routes like `/auth` 500 by design (Pages-Router name clash
with `src/pages/*`, which have no default exports; not a regression, pre-existing).

## Files changed (ONLY these)
- `src/pages/auth.tsx` — AuthPage rewritten; ProfilePage kept (visual state unchanged).
- `src/pages/cart.tsx` — stepper/trash/total polish.
- `src/pages/checkout.tsx` — section cards p-6; GatewayPage polish; ReceiptPage polish.
- `src/pages/portal.tsx` — 4 stat cards, LiveBar progress, motion import removed.
- `src/pages/console.tsx` — dashboard icons, theme toast text, ConsoleOrdersPage polish.
- `src/components/site/icons.tsx` — NOT modified (all needed icons already existed).

## Client complaint fixes (auth.tsx)
1. Autofill: inputs already use shadcn Input (bg-card based); global autofill CSS handles tint.
2. Placeholders: username → «مثلاً customer»; password/confirm → «رمز عبور خود را وارد کنید» / «تکرار رمز عبور خود را وارد کنید».
3. Password visibility toggles: `PasswordInput` component — absolute `end-3` button, Eye/EyeOff, text-muted-foreground, borderless (login + register password + confirm).
4. Registration grid: [نام+همراه] 2-col row, email full width, [رمز+تکرار] 2-col row on md+ (verified via bounding boxes: same-y pairs, 173px each); stacked on mobile (390px verified).
5. Bidi: `dir="ltr"` + `text-start` kept on Latin inputs; demo creds use `.text-ltr`.
6. Tokens only; dark-mode overlay issue fixed (see brand panel).
7. lg+ composition: right col = form card (max-w-md), left col = brand panel (hidden lg:flex) with `/img/workshop-wide.png` object-cover, brand→transparent gradient (dark scrim in BOTH modes so white text always readable — `color-mix(brand 42–52%, black)`; NOT text-primary-foreground which flips dark), headline «زیر یک سقف: از ایده تا قطعهٔ نهایی», 3 bullets Gauge/Zap/BadgeCheck, BlueprintDraw in a bg-card sheet at bottom.
8. Demo accounts: neat card with per-row «ورود با این حساب» quick-fill (sets state + switches tab to login, NO auto-submit), KeyRound header, `.text-ltr` mono creds. DEMO_ACCOUNTS data kept.
9. Submit buttons: btn-primary h-12 w-full text-[14.5px] + animate-spin border-circle spinner while pending. Tabs controlled (`value/onValueChange`).

## cart.tsx
- Qty stepper buttons h-9 w-9 rounded-lg.
- Trash: borderless `text-err hover:bg-err-subtle`.
- Grand total: `text-[16px] font-black text-brand`.
- CTA btn-primary h-12 w-full; outline continue-shopping link (already present).

## checkout.tsx
- Step cards → `card-base p-6`.
- GatewayPage (neutral hardcodes kept): badge «شبیه‌ساز آزمایشی», amount `num font-black text-[28px]`, added SSL hint row with Lock icon under buttons, rounded-2xl shell + h-12 rounded-xl green/red buttons kept.
- ReceiptPage: success circle h-20 w-20 (CheckCircle 38, spring 0.4→1), verification code in `code-chip` mono chip (brand, bold), print button → plain `btn-outline`, «خرید بعدی» → «بازگشت به فروشگاه» (→/shop). Links: پیگیری سفارش → /track/{code} kept.

## portal.tsx
- 4 stat cards (h-11 w-11 brand-subtle icon squares, Counter): سفارش‌های فروشگاه، پروژه‌های فعال، پرداخت‌های در انتظار (PENDING count), کل پرداخت‌ها. (Messages not in PortalData API — substituted with total payments; logic untouched.)
- ProgressBar → thin wrapper around LiveBar (label «درصد پیشرفت»), used in overview list + project page; removed local motion bar + framer-motion import.
- Orders/payments tables unchanged (already data-table + StatusChip + Money + A links).

## console.tsx
- ConsolePage stat card icons → Inbox/Clock/CreditCard/Bell (ClipboardList/UserRound imports removed).
- ThemePanel (already existed from previous pass, kept at top of AccessPage): mode toast text aligned to spec — «حالت پیش‌فرض نمایش ذخیره شد.»; palette grid + Check badge + روشن/تاریک pills verified working.
- ConsoleOrdersPage (was already a full impl, polished to spec):
  * Filter pill row (7 statuses; active bg-brand text-primary-foreground shadow; empty string = all).
  * NEW stats summary row: «سفارش‌های این نما: N» + «جمع مبالغ: Σ Money» of the filtered view.
  * Table: buyer phone → `.text-ltr text-[11px]` block.
  * «پیشبرد وضعیت» → `btn-soft h-9 px-4 text-[12px]`.
  * trackingNo input (SHIPPED only) → placeholder `RF123456789IR`, font-mono.
  * ORDER_NEXT map, radio pills, note textarea, toast `وضعیت سفارش ${code} به‌روزرسانی شد.`, invalidate ["console-orders"], server error surfaced via err.message — all retained/verified.

## Verification (browser, agent-browser @ 1440×960 + 390×844)
- Login flow: demo quick-fill (admin) → submit → /#/console dashboard ✓; customer → /#/portal ✓.
- Order advance: PAID→PROCESSING with note + toast ✓; dialog options per status ✓; SHIPPED shows tracking input ✓; SHIPPED transition applied ✓; terminal (CANCELED) shows — ✓; filter pills filter table + summary ✓.
- Full purchase: shop → product → add to cart → cart (item row, stepper, totals) → checkout steps 1-3 (buyer/freight/review) → gateway (badge/amount/SSL row) → pay → receipt ORD-1405-0007 (hero, mono chips, items table, چاپ رسید/پیگیری/بازگشت به فروشگاه) ✓.
- Theme panel: palette emerald → toast + data-palette=emerald → reverted forest; mode dark → toast → reverted light; server settings confirmed forest/light.
- Dark mode: console orders + auth pages VLM-checked clean; brand-panel contrast fixed for both modes.
- Register tab 2-col grid verified by element boxes; mobile 390px: panel hidden, centered card.
- VLM visual QA on 8 screenshots; actionable items fixed (gradient/contrast); remaining VLM notes were scroll cutoffs, toasts, header chrome (out of scope) or OCR misreads (actual strings verified correct in code).

## Status
- `bun run lint` → 0 errors.
- `curl /` → 200. dev.log → no compile errors in changed files.
- No icons added. No files outside the allowed set touched.
