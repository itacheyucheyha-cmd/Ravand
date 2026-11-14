import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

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
};

export const viewport: Viewport = {
  themeColor: "#111111",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" className="dark" suppressHydrationWarning>
      <body className="min-h-screen font-sans antialiased">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
