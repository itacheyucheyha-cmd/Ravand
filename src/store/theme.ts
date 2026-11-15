"use client";

import { create } from "zustand";
import { api } from "@/lib/client";
import { DEFAULT_PALETTE, isPaletteId, type PaletteId } from "@/lib/palettes";

const LS_KEY = "rv-palette";

type ThemeState = {
  /** پالتی که الان اعمال شده */
  palette: PaletteId;
  /** پیش‌فرض سرور (تنظیم مدیر) */
  serverPalette: PaletteId;
  /** آیا انتخاب کاربر، پیش‌فرض سرور را بازنویسی کرده */
  overridden: boolean;
  ready: boolean;
  /** مقدار اولیه از سرور — قبل از هر تعاملی صدا زده می‌شود */
  init: (serverPalette: string) => void;
  /** تغییر پالت؛ اگر persist=true و ادمین باشد، روی سرور هم ذخیره می‌شود */
  setPalette: (p: PaletteId, opts?: { persist?: boolean }) => Promise<void>;
  /** بازگشت به پیش‌فرض سرور (ادمین) */
  resetToServer: () => void;
};

function apply(p: PaletteId) {
  if (typeof document !== "undefined") {
    document.documentElement.dataset.palette = p;
  }
}

export const usePaletteStore = create<ThemeState>((set, get) => ({
  palette: DEFAULT_PALETTE,
  serverPalette: DEFAULT_PALETTE,
  overridden: false,
  ready: false,
  init: (serverPalette) => {
    if (get().ready) return;
    const server = isPaletteId(serverPalette) ? serverPalette : DEFAULT_PALETTE;
    let palette = server;
    let overridden = false;
    if (typeof window !== "undefined") {
      const saved = window.localStorage.getItem(LS_KEY);
      if (saved && isPaletteId(saved)) {
        palette = saved;
        overridden = true;
      }
    }
    apply(palette);
    set({ palette, serverPalette: server, overridden, ready: true });
  },
  setPalette: async (p, opts) => {
    apply(p);
    set({ palette: p, overridden: true });
    if (typeof window !== "undefined") window.localStorage.setItem(LS_KEY, p);
    if (opts?.persist) {
      try {
        await api("/api/site/theme", { method: "POST", body: JSON.stringify({ palette: p }) });
        set({ serverPalette: p, overridden: false });
        window.localStorage.removeItem(LS_KEY);
      } catch {
        /* ذخیرهٔ سرور ناموفق — انتخاب محلی باقی می‌ماند */
      }
    }
  },
  resetToServer: () => {
    const { serverPalette } = get();
    apply(serverPalette);
    if (typeof window !== "undefined") window.localStorage.removeItem(LS_KEY);
    set({ palette: serverPalette, overridden: false });
  },
}));
