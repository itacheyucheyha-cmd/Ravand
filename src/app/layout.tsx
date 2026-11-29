import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ThemeShell } from "@/components/site/theme";
import { db } from "@/lib/db";
import { isPaletteId, DEFAULT_PALETTE, DEFAULT_MODE } from "@/lib/palettes";

export const dynamic = "force-dynamic";

const TITLE = "فبلب روند | طراحی مهندسی، نمونه‌سازی و ساخت دیجیتال";
const DESCRIPTION =
  "فبلب روند — مرکز طراحی مهندسی، نمونه‌سازی و ساخت دیجیتال در زاهدان. از مسئله شروع می‌کنیم و به راهکار می‌رسیم: طراحی و مدل‌سازی، شبیه‌سازی، مهندسی معکوس، نمونه‌سازی سریع، ساخت دیجیتال و توسعهٔ محصول.";

/**
 * میزبان از هدر درخواست خوانده می‌شود، نه هاردکد.
 * بدون metadataBase، آدرس‌های نسبی (canonical، og:image) بی‌اثر یا ناقص‌اند؛
 * و دامنهٔ تولیدی را نمی‌دانیم، پس هر دامنهٔ ثابتی یک canonical اشتباه می‌سازد.
 */
async function siteBase(): Promise<URL> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return new URL(`${proto}://${host}`);
}

export async function generateMetadata(): Promise<Metadata> {
  const base = await siteBase();

  return {
    metadataBase: base,
    title: {
      default: TITLE,
      template: "%s | فبلب روند",
    },
    description: DESCRIPTION,
    applicationName: "فبلب روند",
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      locale: "fa_IR",
      url: "/",
      siteName: "فبلب روند",
      title: TITLE,
      description: DESCRIPTION,
      images: [
        {
          url: "/brand/og-cover.png",
          width: 1200,
          height: 630,
          alt: "فبلب روند — طراحی مهندسی، نمونه‌سازی و ساخت دیجیتال",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: TITLE,
      description: DESCRIPTION,
      images: ["/brand/og-cover.png"],
    },
    keywords: [
      "طراحی مهندسی",
      "مهندسی معکوس",
      "نمونه‌سازی سریع",
      "ساخت دیجیتال",
      "پرینت سه‌بعدی",
      "شبیه‌سازی عددی",
      "توسعه محصول",
      "فبلب روند",
      "زاهدان",
    ],
    icons: {
      icon: [
        { url: "/brand/favicon-32.png", sizes: "32x32", type: "image/png" },
        { url: "/brand/favicon-64.png", sizes: "64x64", type: "image/png" },
      ],
      apple: "/brand/apple-touch-icon.png",
    },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f5f0" },
    { media: "(prefers-color-scheme: dark)", color: "#0c1310" },
  ],
  width: "device-width",
  initialScale: 1,
};

/** خواندن تنظیم ظاهر از پایگاه داده — بدون فلش، قبل از رندر */
async function getThemeSettings() {
  try {
    const rows = await db.siteSetting.findMany({
      where: { key: { in: ["theme.palette", "theme.mode"] } },
    });
    const map: Record<string, string> = {};
    for (const r of rows) map[r.key] = r.value;
    return {
      palette: isPaletteId(map["theme.palette"] ?? "") ? map["theme.palette"] : DEFAULT_PALETTE,
      mode: map["theme.mode"] === "dark" ? ("dark" as const) : DEFAULT_MODE,
    };
  } catch {
    return { palette: DEFAULT_PALETTE, mode: DEFAULT_MODE };
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const theme = await getThemeSettings();

  return (
    <html
      lang="fa"
      dir="rtl"
      data-palette={theme.palette}
      suppressHydrationWarning
    >
      <head>
        {/* اعمال پالت ذخیره‌شدهٔ کاربر قبل از رنگ‌آمیزی — بدون فلش */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var p=localStorage.getItem('rv-palette');if(p&&['forest','emerald','sage','olive','cypress'].indexOf(p)>=0){document.documentElement.dataset.palette=p}}catch(e){}",
          }}
        />
      </head>
      <body className="min-h-screen font-sans antialiased">
        <ThemeShell defaultMode={theme.mode} serverPalette={theme.palette}>
          {children}
        </ThemeShell>
        <Toaster />
      </body>
    </html>
  );
}
