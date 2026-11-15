import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ThemeShell } from "@/components/site/theme";
import { db } from "@/lib/db";
import { isPaletteId, DEFAULT_PALETTE, DEFAULT_MODE } from "@/lib/palettes";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "فبلب روند | کارگاه ساخت دیجیتال و ماشین‌کاری CNC",
    template: "%s | فبلب روند",
  },
  description:
    "کارگاه ساخت دیجیتال فبلب روند — ماشین‌کاری CNC پنج‌محوره، چاپ سه‌بعدی صنعتی، مترولوژی و ساخت قطعات فلزی. تحویل قطعه از ۳ روز کاری، تلرانس از ±۰٫۰۱ میلی‌متر.",
  keywords: [
    "ماشین‌کاری CNC",
    "چاپ سه‌بعدی صنعتی",
    "فبلب روند",
    "ساخت قطعات فلزی",
    "مترولوژی",
    "اینکونل",
    "تیتانیوم",
    "زاهدان",
  ],
  applicationName: "فبلب روند",
  icons: {
    icon: [
      { url: "/brand/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/brand/favicon-64.png", sizes: "64x64", type: "image/png" },
    ],
    apple: "/brand/apple-touch-icon.png",
  },
};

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
