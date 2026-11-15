# Task 10-a — Catalog Pages Visual Conversion (RAVAND FabLab redesign v2)

Agent: visual-conversion agent (Task 10-a)
Date: 2026-02-14 (session)
Status: COMPLETE — all 11 files converted to the new "Ravand v2" design system. Lint 0 errors, `/` returns 200, dev.log clean, all routes verified in headless browser (light + dark, desktop + mobile, zero page errors, zero horizontal overflow).

## Files changed (visual-only — all logic/queries/handlers/payloads/export names/Persian texts preserved)

1. `src/pages/notfound.tsx` — delightful 404: big ۴۰۴ numeral in brand gradient (`bg-gradient-to-l from-brand to-brand-2 bg-clip-text text-transparent`), Cog icon in brand-subtle rounded-3xl circle, spring entrance + staggered text/CTA motion, two LinkButtons (بازگشت به خانه / خدمات کارگاه), hero glows.
2. `src/pages/request.tsx` — form logic byte-identical (fields, validation, POST /api/project-request payload, navigate to success). Visual: card-base shell, gradient numbered FieldsetTitle badges, all Inputs/Textareas/Selects `h-11 rounded-xl`, files note → dashed rounded-2xl dropzone-style area with FileText icon + Paperclip accent + hover:border-brand, submit `btn-primary h-12` with Send icon. Success page: animated CheckCircle (spring scale 0.5→1) in ok-tinted circle, tracking code in large CodeChip (px-4 py-2 text-[18px] font-bold), gradient-numbered next-steps, پیگیری/صفحهٔ اصلی buttons, phone + CodeChip footnote.
3. `src/pages/contact.tsx` — form logic identical (kind/member/date/POST /api/contact). Sent banner → ok-tone chip style. Sidebar converted to 4 info cards (MapPin/Phone/Mail/Clock) each `card-hover p-5` with rounded-xl tinted icon square (brand-subtle / brand-2-subtle alternating), values still from /api/site settings. "سریع‌تر جواب می‌گیرید" card with Bolt icon. Inputs rounded-xl, submit btn-primary h-12 with Send.
4. `src/pages/services.tsx` — lucide Ruler/Clock3 → site icons. List: Stagger grid + card-hover cards, image `relative aspect-[16/9] overflow-hidden bg-surface-2` with duration-500 scale-[1.05] hover, Cog icon badge on image, brand-2 category label, chip tolerance/leadTime. Detail: kicker + font-black title, hero Figure WITH caption (`title — category`), Reveal blocks, sidebar card-base (SpecTable + درخواست این خدمت + machines with StatusChip), related services MOVED to bottom Stagger cards section (data identical: data.related) with kicker/sec-title header.
5. `src/pages/projects.tsx` — Stagger list cards like home; detail: 4-step grid rounded-2xl gap-px with gradient number badges + marker:text-brand, gallery + more-cards in Stagger, CTA restyled as home's brand-gradient panel (grid-bg overlay, inline CSS-var gradient — same technique as home.tsx, no rgba).
6. `src/pages/shop.tsx` — Search icon → site icons; filter bar card-base rounded-xl. StockChip → tone classes: DIGITAL info, untracked ok, 0 err, ≤lowStockThreshold warn, else ok. Product cards exactly like home (card-hover, 5/4 image, "آخرین موجودی" warn badge, Money font-black). Detail: rounded-xl thumbnails, qty stepper with Minus/Plus icons h-12, add-to-cart `btn-primary h-12` with ShoppingCart, price text-[26px] font-black, certificate ok chip with ShieldCheck, specs card-base, specNotes rounded-2xl, related Stagger. useEffect slug-reset kept as-is (lint passes).
7. `src/pages/training.tsx` — cards like home courses (cover + StatusChip on image + brand-tinted kind chip + Layers session meta + Money). Detail: capacity bar → animated motion gradient bar (replaced shadcn Progress; removed import), role="progressbar" + aria-label kept, register button btn-primary h-12, dialog rounded-xl inputs, dialog success view with animated CheckCircle + big CodeChip. All form logic (validation, Persian-digit normalization, POST /api/course-register, WAITLIST branch) untouched.
8. `src/pages/knowledge.tsx` — list converted from horizontal rows to home-style vertical card grid (md:2/lg:3, 16/8 image, brand-2 category + kind chip, title, excerpt, meta footer UserRound/Clock/Eye icons + author/minutes/views/date — all original data). Detail: meta row in bordered band with icons, comments as card-base cards with rounded-e-2xl brand-start reply blocks, more-articles band with Stagger home-style cards.
9. `src/pages/team.tsx` — Stagger grids; cards card-hover with Monogram + name + "آمادهٔ جلسهٔ فنی" ok chip + brand-tinted group chip + skills chips + footer (مقاله/پتنت + جزئیات with ArrowLeft that slides on hover); group headings with brand accent bar. Detail: header Reveal with Monogram 72 + chips (GraduationCap مقاله / Award پتنت), SpecTable sidebar card-base, skills/certifications sections in Reveal.
10. `src/pages/rnd.tsx` — stage chips with tone map (IDEA/ARCHIVED neutral, RESEARCH/CONCEPT/DESIGN/TESTING info, PROTOTYPE/REVISION warn, PILOT/PRODUCT ok); project cards card-hover with hover image + CodeChip + animated gradient progress bar (motion width); experiments table in rounded-2xl scrollable card, OUTCOME chips toned (removed hardcoded bg-[#666] fallback); labs like home with LabIcon (Gauge/FlaskConical/Microscope); certifications as ok-tinted CheckCircle badges (home style, description in title attr); grant form: card-base, rounded-xl inputs, success panel with animated CheckCircle + big CodeChip, submit btn-primary h-12 + Send. All grant logic identical.
11. `src/pages/about.tsx` — machines grid = home machine cards (card-hover, StatusChip live, code-chip, animated utilization gradient bars); labs like home with LabIcon; certifications converted to ok-tinted CheckCircle badge row (home style, description in title attr); workshop section Reveal pair + rounded-2xl info strip; team teaser card with hero glow + kicker + Users icon.

## Icons
- NO new icons added to icons.tsx — the existing set covered everything (used: Cog, ArrowLeft, Ruler, Clock3, Search, Minus, Plus, ShoppingCart, ShieldCheck, CheckCircle, FileText, Paperclip, Send, Bolt, MapPin, Phone, Mail, Clock, Layers, UserRound, Eye, GraduationCap, Award, Users, Gauge, FlaskConical, Microscope, Sparkles).
- All lucide-react imports removed from the 11 files (Ruler, Clock3, Search were the only ones present).

## Rule compliance
- Zero `rounded-[4px]`, zero hardcoded hex, zero rgba() inline styles in the 11 files (verified by rg). Colors via tokens only; dark mode inherits from tokens (verified all 10 routes with .dark class — zero errors).
- RTL logical utilities only (ms/me/ps/pe/start/end); dir=rtl respected.
- Cards: card-hover (interactive) / card-base (static); grids wrapped in Stagger/StaggerItem; image containers `relative aspect-[…] overflow-hidden bg-surface-2` with `transition-transform duration-500 group-hover:scale-[1.05]`.
- Progress bars animated: `initial={{width:0}} whileInView={{width:X%}} viewport={{once:true}} transition={{duration:1.1, ease:"easeOut"}}` with brand→brand-2 CSS-var gradient (same as home.tsx machines).
- Buttons: shadcn Button + `btn-primary` class; LinkButton variants; no old `bg-brand text-[#180d06]` classes anywhere.

## Functional verification (headless browser, all post-conversion)
- All 11 list routes + 6 detail routes (services/cad-cam, projects/turbine-blade, shop/al6061-tube-30x5, training/inconel-training, knowledge/inconel-machining, team/ahmad-mohammadi) + request/success: zero page errors, zero horizontal overflow at 1280px AND 390px mobile.
- Request form: empty submit → all 4 field errors render (validation intact); filled submit → POST /api/project-request 200 → navigated to /#/request/success/REQ-1405-0006, success page renders with animated CheckCircle.
- Shop: add-to-cart POST 200, header badge updated to ۱.
- Training: register dialog opens with 5 inputs.
- `bun run lint` → 0 errors 0 warnings (exit 0). `curl /` → 200. dev.log tail → no compile errors, only 200s.

## Deviations / notes
- request.tsx has no actual file-upload input in the original code (files are sent after contact/email) — per "logic untouched" the dropzone direction was applied to the existing files-note block (dashed rounded-2xl, FileText/Paperclip, hover:border-brand) rather than adding upload logic.
- services detail "related services" moved from sidebar list to a bottom Stagger cards section per page-specific direction (same data.related, purely layout).
- knowledge list changed from horizontal rows to home-style vertical card grid per direction ("article cards like home"); all original data fields kept (author, views, date, kind, category).
- about/rnd certifications changed from description cards to home-style ok badges with description preserved as title attribute (per direction "certifications as ok-tinted badges, see home.tsx").
- shadcn Progress usage in training/rnd replaced by animated motion bars per direction #8 (component import removed — no unused imports).
- One test record created in dev DB by verification: REQ-1405-0006 («تست بصری») + 1× AL6061 tube in anonymous cart. Safe to delete from console.
