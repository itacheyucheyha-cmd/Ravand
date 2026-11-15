"use client";

import { useEffect, type ReactNode } from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { usePaletteStore } from "@/store/theme";

/**
 * پوستهٔ تم سایت:
 * · حالت روشن/تاریک با next-themes (کلاس .dark، کلید localStorage «theme»)
 * · پالت سازمانی با استور اختصاصی (data-palette روی <html>)
 */
export function ThemeShell({
  defaultMode,
  serverPalette,
  children,
}: {
  defaultMode: "light" | "dark";
  serverPalette: string;
  children: ReactNode;
}) {
  const init = usePaletteStore((s) => s.init);

  useEffect(() => {
    init(serverPalette);
  }, [init, serverPalette]);

  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme={defaultMode}
      enableSystem={false}
      disableTransitionOnChange
      storageKey="rv-mode"
    >
      {children}
    </NextThemesProvider>
  );
}

/** هوک کوچک — مقدار فعلی تم برای نمایش آیکن درست */
export function useThemeMode() {
  const mode = typeof window !== "undefined"
    ? document.documentElement.classList.contains("dark")
      ? "dark"
      : "light"
    : "light";
  return mode;
}
