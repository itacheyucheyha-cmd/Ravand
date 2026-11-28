"use client";

import { useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { useRoute } from "@/lib/router";
import { SiteHeader, SiteFooter, BackToTop } from "@/components/site/chrome";
import { LogoIntro } from "@/components/site/brand";
import { SeoTitle } from "@/components/site/seo";
import { HomePage } from "@/screens/home";
import { ServicesPage, ServiceDetailPage } from "@/screens/services";
import { ProjectsPage, ProjectDetailPage } from "@/screens/projects";
import { ShopPage, ProductDetailPage } from "@/screens/shop";
import { TrainingPage, CourseDetailPage } from "@/screens/training";
import { KnowledgePage, ArticleDetailPage } from "@/screens/knowledge";
import { TeamPage, TeamDetailPage } from "@/screens/team";
import { RndPage } from "@/screens/rnd";
import { AboutPage } from "@/screens/about";
import { ContactPage } from "@/screens/contact";
import { RequestPage, RequestSuccessPage } from "@/screens/request";
import { TrackPage, TrackDetailPage } from "@/screens/track";
import { AuthPage, ProfilePage } from "@/screens/auth";
import { CartPage } from "@/screens/cart";
import { CheckoutPage, GatewayPage, ReceiptPage } from "@/screens/checkout";
import { PortalPage, PortalProjectPage, PortalOrdersPage } from "@/screens/portal";
import { ConsolePage, InboxPage, ConsoleRequestsPage, ConsoleRequestDetailPage, ConsoleOrdersPage, WorkflowPage, AccessPage } from "@/screens/console";
import { NotFoundPage } from "@/screens/notfound";

function Router() {
  const route = useRoute();
  const p = route.parts;

  if (p.length === 0) return <HomePage />;

  switch (p[0]) {
    case "services":
      return p[1] ? <ServiceDetailPage slug={p[1]} /> : <ServicesPage />;
    case "projects":
      return p[1] ? <ProjectDetailPage slug={p[1]} /> : <ProjectsPage />;
    case "shop":
      // key={slug}: با تغییر محصول، کامپوننت از نو سوار می‌شود و
      // تعداد/تصویر فعال بدون setState در effect ریست می‌شود.
      return p[1] ? <ProductDetailPage key={p[1]} slug={p[1]} /> : <ShopPage />;
    case "training":
      return p[1] ? <CourseDetailPage slug={p[1]} /> : <TrainingPage />;
    case "knowledge":
      return p[1] ? <ArticleDetailPage slug={p[1]} /> : <KnowledgePage />;
    case "team":
      return p[1] ? <TeamDetailPage slug={p[1]} /> : <TeamPage />;
    case "rnd":
      return <RndPage />;
    case "about":
      return <AboutPage />;
    case "contact":
      return <ContactPage />;
    case "request":
      if (p[1] === "success" && p[2]) return <RequestSuccessPage code={p[2]} />;
      return <RequestPage />;
    case "track":
      return p[1] ? <TrackDetailPage code={p[1]} /> : <TrackPage />;
    case "auth":
      return <AuthPage />;
    case "profile":
      return <ProfilePage />;
    case "cart":
      return <CartPage />;
    case "checkout":
      if (p[1] === "receipt" && p[2]) return <ReceiptPage code={p[2]} />;
      return <CheckoutPage />;
    case "gateway":
      return <GatewayPage />;
    case "portal":
      if (p[1] === "projects" && p[2]) return <PortalProjectPage code={p[2]} />;
      if (p[1] === "orders") return <PortalOrdersPage />;
      return <PortalPage />;
    case "console":
      if (p[1] === "inbox") return <InboxPage />;
      if (p[1] === "orders") return <ConsoleOrdersPage />;
      if (p[1] === "requests") return p[2] ? <ConsoleRequestDetailPage code={p[2]} /> : <ConsoleRequestsPage />;
      if (p[1] === "workflow") return <WorkflowPage />;
      return <ConsolePage />;
    case "access":
      return <AccessPage />;
    default:
      return <NotFoundPage />;
  }
}

export default function App() {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { refetchOnWindowFocus: false, retry: 1, staleTime: 30_000 },
        },
      }),
  );
  // مسیریابی هش سمت کلاینت است — رندر اول (سرور و هیدریشن) یکسان می‌ماند
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    // یک‌بار پس از سوار شدن، پوستهٔ کامل رندر می‌شود
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const route = useRoute();

  return (
    <QueryClientProvider client={queryClient}>
      <SeoTitle />
      {mounted ? (
        <div className="flex min-h-screen flex-col">
          {/*
            پرش به محتوا برای کاربر کیبورد.
            مهم: نمی‌گذاریم هش عوض شود — مسیریاب این اپ روی هش کار می‌کند و
            href="#main" بدون preventDefault کاربر را به مسیر «main» می‌برد
            و صفحهٔ ۴۰۴ می‌دهد. پس فوکوس را دستی می‌بریم.
          */}
          <a
            href="#main"
            onClick={(e) => {
              e.preventDefault();
              const el = document.getElementById("main");
              if (!el) return;
              el.focus({ preventScroll: true });
              el.scrollIntoView({ block: "start" });
            }}
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[100] focus:rounded-xl focus:bg-brand focus:px-4 focus:py-2.5 focus:text-[13px] focus:font-bold focus:text-brand-foreground focus:shadow-lg"
          >
            پرش به محتوا
          </a>
          {/*
            افتتاحیه فقط در صفحهٔ اصلی. قبلاً روی هر مسیری پخش می‌شد — از جمله
            رسید سفارش، کارتابل و پیگیری — و ۳٫۸ ثانیه تمام‌صفحه را می‌پوشاند
            (overflow هم قفل می‌شد). مشتری‌ای که لینک رسید را باز می‌کرد
            سفارشش را نمی‌دید.
          */}
          {route.path === "/" && <LogoIntro />}
          <SiteHeader />
          {/*
            min-h: چرا لازم است — همهٔ محتوا سمت کلاینت با react-query می‌آید.
            اول یک اسپینر کوچک رندر می‌شد و فوترِ دیده‌شدنی (y≈۳۸۷) ناگهان
            به y≈۹۰۲۲ پرت می‌شد؛ CLS صفحهٔ اصلی ۰٫۵۷ می‌شد (آستانهٔ «ضعیف»
            گوگل ۰٫۲۵ است). با رزرو ارتفاع ویوو، فوتر از همان اول زیر خط دید
            می‌ماند و جهش دیده‌شدنی حذف می‌شود. ۶۵/۱۰۲ ارتفاع واقعی هدر است.
          */}
          <main
            className="relative flex-1 min-h-[calc(100dvh-60px)] md:min-h-[calc(100dvh-96px)]"
            id="main"
            tabIndex={-1}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={route.path}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              >
                <Router />
              </motion.div>
            </AnimatePresence>
          </main>
          <SiteFooter />
          <BackToTop />
        </div>
      ) : (
        <div className="min-h-screen" />
      )}
    </QueryClientProvider>
  );
}
