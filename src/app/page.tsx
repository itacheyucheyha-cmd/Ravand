"use client";

import { useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useRoute } from "@/lib/router";
import { SiteHeader, SiteFooter } from "@/components/site/chrome";
import { HomePage } from "@/pages/home";
import { ServicesPage, ServiceDetailPage } from "@/pages/services";
import { ProjectsPage, ProjectDetailPage } from "@/pages/projects";
import { ShopPage, ProductDetailPage } from "@/pages/shop";
import { TrainingPage, CourseDetailPage } from "@/pages/training";
import { KnowledgePage, ArticleDetailPage } from "@/pages/knowledge";
import { TeamPage, TeamDetailPage } from "@/pages/team";
import { RndPage } from "@/pages/rnd";
import { AboutPage } from "@/pages/about";
import { ContactPage } from "@/pages/contact";
import { RequestPage, RequestSuccessPage } from "@/pages/request";
import { TrackPage, TrackDetailPage } from "@/pages/track";
import { AuthPage, ProfilePage } from "@/pages/auth";
import { CartPage } from "@/pages/cart";
import { CheckoutPage, GatewayPage, ReceiptPage } from "@/pages/checkout";
import { PortalPage, PortalProjectPage, PortalOrdersPage } from "@/pages/portal";
import { ConsolePage, InboxPage, ConsoleRequestsPage, ConsoleRequestDetailPage, WorkflowPage, AccessPage } from "@/pages/console";
import { NotFoundPage } from "@/pages/notfound";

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
      return p[1] ? <ProductDetailPage slug={p[1]} /> : <ShopPage />;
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

  return (
    <QueryClientProvider client={queryClient}>
      {mounted ? (
        <div className="flex min-h-screen flex-col">
          <SiteHeader />
          <main className="flex-1" id="main">
            <Router />
          </main>
          <SiteFooter />
        </div>
      ) : (
        <div className="min-h-screen" />
      )}
    </QueryClientProvider>
  );
}
