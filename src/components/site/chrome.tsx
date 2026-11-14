"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/store/app";
import { useRoute, href } from "@/lib/router";
import { BrandMark } from "@/components/site/brand";
import { A } from "@/components/site/ui";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ROLE_TITLES, isStaff } from "@/lib/permissions";
import { Menu, ShoppingCart, UserRound, LogIn, ChevronDown, PackageSearch, LayoutDashboard, Settings2, LogOut, ClipboardList } from "lucide-react";
import { api } from "@/lib/client";

const NAV = [
  { to: "/", label: "خانه" },
  { to: "/services", label: "خدمات" },
  { to: "/shop", label: "فروشگاه" },
  { to: "/projects", label: "نمونه‌کارها" },
  { to: "/training", label: "آموزش" },
  { to: "/knowledge", label: "دانش‌نامه" },
  { to: "/about", label: "درباره ما" },
  { to: "/contact", label: "تماس" },
];

const DEFAULT_SETTINGS: Record<string, string> = {
  "contact.phone": "۰۵۴-۳۳۲۴۵۶۷۸",
  "contact.hours": "شنبه تا چهارشنبه، ۸ تا ۱۶",
  "contact.email": "info@ravandfablab.ir",
  "seller.address": "پارک علم و فناوری سیستان و بلوچستان، زاهدان",
  "seller.name": "شرکت توسعه پردازان الکترونیک فیدار پارس راویس",
};

function useSettings(): Record<string, string> {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  useEffect(() => {
    api<{ settings: Record<string, string> }>("/api/site")
      .then((d) => {
        if (d.settings) setSettings((prev) => ({ ...prev, ...d.settings }));
      })
      .catch(() => {});
  }, []);
  return settings;
}

export function SiteHeader() {
  const route = useRoute();
  const { user, cartCount, refresh, logout, loaded } = useApp();
  const SETTINGS = useSettings();

  useEffect(() => {
    refresh();
  }, [refresh]);

  const isActive = (to: string) =>
    to === "/" ? route.parts.length === 0 : route.path.startsWith(to);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-background/95 backdrop-blur-sm no-print">
      {/* نوار فنی بالا */}
      <div className="hidden border-b border-line bg-[#0d0d0d] md:block">
        <div className="container-site flex h-9 items-center justify-between text-[12px] text-muted-foreground">
          <div className="flex items-center gap-5">
            <span>تلفن کارگاه: {SETTINGS["contact.phone"]}</span>
            <span className="h-3 w-px bg-line-strong" aria-hidden="true" />
            <span>{SETTINGS["contact.hours"]}</span>
          </div>
          <div className="flex items-center gap-5">
            <A to="/track" className="hover:text-foreground">پیگیری درخواست</A>
            <span className="h-3 w-px bg-line-strong" aria-hidden="true" />
            {user ? (
              <A to={isStaff(user.role) ? "/console" : "/portal"} className="hover:text-foreground">
                {isStaff(user.role) ? "کنسول مدیریت" : "پرتال مشتری"}
              </A>
            ) : (
              <A to="/auth" className="hover:text-foreground">ورود / ثبت‌نام</A>
            )}
          </div>
        </div>
      </div>

      {/* نوار اصلی */}
      <div className="container-site flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <BrandMark />
          <nav className="hidden items-center gap-1 lg:flex" aria-label="ناوبری اصلی">
            {NAV.map((item) => (
              <A
                key={item.to}
                to={item.to}
                className={`rounded-[4px] px-3 py-2 text-[13.5px] font-medium transition-colors ${
                  isActive(item.to) ? "text-brand" : "text-foreground hover:bg-surface-2 hover:text-heading"
                }`}
              >
                {item.label}
              </A>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <Button asChild variant="ghost" size="sm" className="relative hidden h-10 min-w-10 gap-1.5 px-3 text-[13px] sm:inline-flex">
            <A to="/cart">
              <ShoppingCart className="h-4 w-4" aria-hidden="true" />
              <span className="hidden md:inline">سبد خرید</span>
              {cartCount > 0 && (
                <span className="num inline-flex h-5 min-w-5 items-center justify-center rounded-[4px] bg-brand px-1 text-[11px] font-bold text-[#180d06]">
                  {new Intl.NumberFormat("fa-IR").format(cartCount)}
                </span>
              )}
            </A>
          </Button>

          <Button asChild size="sm" className="hidden h-10 px-4 text-[13px] font-bold sm:inline-flex">
            <A to="/request">درخواست ساخت قطعه</A>
          </Button>

          {/* حساب کاربری */}
          {loaded && user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex h-10 items-center gap-2 rounded-[4px] border border-line px-3 text-[13px] font-bold text-heading transition-colors hover:bg-surface-2"
                >
                  <UserRound className="h-4 w-4 text-brand" aria-hidden="true" />
                  <span className="hidden max-w-28 truncate md:inline">{user.fullName}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuLabel className="text-[12px]">
                  {user.fullName}
                  <span className="mt-0.5 block font-normal text-muted-foreground">
                    {ROLE_TITLES[user.role] ?? user.role}
                  </span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <A to="/portal" className="flex items-center gap-2 text-[13px]"><PackageSearch className="h-4 w-4" aria-hidden="true" /> پرتال مشتری</A>
                </DropdownMenuItem>
                {isStaff(user.role) && (
                  <DropdownMenuItem asChild>
                    <A to="/console" className="flex items-center gap-2 text-[13px]"><LayoutDashboard className="h-4 w-4" aria-hidden="true" /> کنسول مدیریت</A>
                  </DropdownMenuItem>
                )}
                {user.role === "ADMIN" && (
                  <DropdownMenuItem asChild>
                    <A to="/access" className="flex items-center gap-2 text-[13px]"><Settings2 className="h-4 w-4" aria-hidden="true" /> مدیریت دسترسی</A>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem asChild>
                  <A to="/profile" className="flex items-center gap-2 text-[13px]"><ClipboardList className="h-4 w-4" aria-hidden="true" /> پروفایل</A>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onSelect={(e) => {
                    e.preventDefault();
                    logout().then(() => {
                      location.hash = "#/";
                      location.reload();
                    });
                  }}
                  className="text-err focus:text-err"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" /> خروج از حساب
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button asChild variant="outline" size="sm" className="h-10 px-4 text-[13px] font-bold">
              <A to="/auth">
                <LogIn className="h-4 w-4" aria-hidden="true" />
                ورود
              </A>
            </Button>
          )}

          {/* منوی موبایل */}
          <Sheet>
            <SheetTrigger asChild>
              <button
                type="button"
                className="flex h-10 w-10 items-center justify-center rounded-[4px] border border-line text-heading lg:hidden"
                aria-label="باز کردن منو"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72 border-line bg-background p-0">
              <SheetTitle className="sr-only">منوی اصلی</SheetTitle>
              <div className="border-b border-line p-4">
                <BrandMark />
              </div>
              <nav className="flex flex-col p-2" aria-label="ناوبری موبایل">
                {NAV.map((item) => (
                  <A
                    key={item.to}
                    to={item.to}
                    className={`rounded-[4px] px-3 py-2.5 text-[14px] font-medium ${
                      isActive(item.to) ? "bg-brand-subtle text-brand" : "text-foreground hover:bg-surface-2"
                    }`}
                  >
                    {item.label}
                  </A>
                ))}
                <div className="my-2 h-px bg-line" aria-hidden="true" />
                <A to="/team" className="rounded-[4px] px-3 py-2.5 text-[14px] text-foreground hover:bg-surface-2">تیم ما</A>
                <A to="/rnd" className="rounded-[4px] px-3 py-2.5 text-[14px] text-foreground hover:bg-surface-2">تحقیق و توسعه</A>
                <A to="/track" className="rounded-[4px] px-3 py-2.5 text-[14px] text-foreground hover:bg-surface-2">پیگیری درخواست</A>
                <A to="/cart" className="rounded-[4px] px-3 py-2.5 text-[14px] text-foreground hover:bg-surface-2">
                  سبد خرید {cartCount > 0 && <span className="num text-brand">({new Intl.NumberFormat("fa-IR").format(cartCount)})</span>}
                </A>
              </nav>
              <div className="mt-auto border-t border-line p-4">
                <Button asChild className="w-full text-[13.5px] font-bold">
                  <A to="/request">درخواست ساخت قطعه</A>
                </Button>
                {!user && (
                  <Button asChild variant="outline" className="mt-2 w-full text-[13.5px] font-bold">
                    <A to="/auth">ورود / ثبت‌نام</A>
                  </Button>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const SETTINGS = useSettings();
  return (
    <footer className="mt-auto border-t border-line bg-[#0d0d0d] no-print">
      <div className="container-site grid gap-10 py-12 md:grid-cols-4 md:py-16">
        <div className="md:pe-6">
          <BrandMark />
          <p className="mt-4 max-w-xs text-[13px] leading-[1.9] text-muted-foreground">
            کارگاه ساخت دیجیتال در پارک علم و فناوری سیستان و بلوچستان. ماشین‌کاری CNC،
            چاپ سه‌بعدی صنعتی و مترولوژی برای صنایع و تیم‌های محصول.
          </p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            <span className="chip">ISO 9001</span>
            <span className="chip">ISO 13485</span>
          </div>
        </div>
        <nav aria-label="دسترسی سریع">
          <p className="mb-4 text-[13px] font-bold text-heading">دسترسی سریع</p>
          <ul className="space-y-2.5 text-[13px] text-muted-foreground">
            <li><A to="/services" className="hover:text-brand">خدمات کارگاه</A></li>
            <li><A to="/shop" className="hover:text-brand">فروشگاه متریال و ابزار</A></li>
            <li><A to="/projects" className="hover:text-brand">نمونه‌کارها</A></li>
            <li><A to="/training" className="hover:text-brand">دوره‌های آموزشی</A></li>
            <li><A to="/knowledge" className="hover:text-brand">دانش‌نامه</A></li>
          </ul>
        </nav>
        <nav aria-label="کارگاه">
          <p className="mb-4 text-[13px] font-bold text-heading">کارگاه</p>
          <ul className="space-y-2.5 text-[13px] text-muted-foreground">
            <li><A to="/request" className="hover:text-brand">درخواست ساخت قطعه</A></li>
            <li><A to="/track" className="hover:text-brand">پیگیری درخواست</A></li>
            <li><A to="/team" className="hover:text-brand">تیم ما</A></li>
            <li><A to="/rnd" className="hover:text-brand">تحقیق و توسعه</A></li>
            <li><A to="/contact" className="hover:text-brand">تماس و رزرو بازدید</A></li>
          </ul>
        </nav>
        <div>
          <p className="mb-4 text-[13px] font-bold text-heading">تماس</p>
          <ul className="space-y-2.5 text-[13px] leading-[1.9] text-muted-foreground">
            <li>{SETTINGS["seller.address"]}</li>
            <li>تلفن: <span className="num">{SETTINGS["contact.phone"]}</span></li>
            <li>{SETTINGS["contact.email"]}</li>
            <li>{SETTINGS["contact.hours"]}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="container-site flex flex-col items-center justify-between gap-2 py-5 text-[12px] text-muted-foreground md:flex-row">
          <p>{SETTINGS["seller.name"]}</p>
          <p>فبلب روند — تمام حقوق محفوظ است.</p>
        </div>
      </div>
    </footer>
  );
}

export { href };
