"use client";

import { create } from "zustand";
import { api } from "@/lib/client";
import type { SessionUser } from "@/lib/permissions";

type MeResponse = {
  user: SessionUser | null;
  cartCount: number;
  customer?: { code: string; displayName: string; kind: string } | null;
};

type AppState = {
  user: SessionUser | null;
  customer: MeResponse["customer"];
  cartCount: number;
  loaded: boolean;
  refresh: () => Promise<void>;
  setUser: (u: SessionUser | null) => void;
  setCartCount: (n: number) => void;
  logout: () => Promise<void>;
};

export const useApp = create<AppState>((set) => ({
  user: null,
  customer: null,
  cartCount: 0,
  loaded: false,
  refresh: async () => {
    try {
      const me = await api<MeResponse>("/api/auth/me");
      set({ user: me.user, cartCount: me.cartCount, customer: me.customer, loaded: true });
    } catch {
      set({ user: null, cartCount: 0, customer: null, loaded: true });
    }
  },
  setUser: (u) => set({ user: u }),
  setCartCount: (n) => set({ cartCount: Math.max(0, n) }),
  logout: async () => {
    try {
      await api("/api/auth/logout", { method: "POST" });
    } finally {
      set({ user: null, customer: null });
    }
  },
}));
