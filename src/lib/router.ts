"use client";

import { useEffect, useState, useCallback } from "react";

export type RouteInfo = {
  path: string;
  parts: string[];
  query: URLSearchParams;
  full: string;
};

export function parseHash(hash: string): RouteInfo {
  let h = hash.replace(/^#/, "");
  if (!h.startsWith("/")) h = "/" + h;
  const [path, qs] = h.split("?");
  const parts = path.split("/").filter(Boolean).map(decodeURIComponent);
  return { path, parts, query: new URLSearchParams(qs ?? ""), full: h };
}

/**
 * ناوبری قطعی — همیشه با یک کلیک.
 * preventDefault می‌کنیم و خودمان هش را عوض می‌کنیم؛
 * هیچ‌وقت به رفتار پیش‌فرض مرورگر یا لینک‌پروسسور واگذار نمی‌شود.
 */
export function navigate(to: string, opts?: { replace?: boolean }) {
  const target = to.startsWith("#") ? to : `#${to}`;
  const current = location.hash || "#/";
  if (current === target) {
    // همان مسیر — فقط رویداد را دوباره شلیک کن (برای رفرش داده)
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    return;
  }
  if (opts?.replace) {
    history.replaceState(null, "", target);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  } else {
    location.hash = target;
  }
}

export function useRoute(): RouteInfo {
  const [route, setRoute] = useState<RouteInfo>(() =>
    typeof window === "undefined"
      ? { path: "/", parts: [], query: new URLSearchParams(), full: "/" }
      : parseHash(location.hash),
  );
  useEffect(() => {
    const onChange = () => {
      setRoute(parseHash(location.hash));
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    };
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return route;
}

export function useNavigate() {
  return useCallback((to: string, opts?: { replace?: boolean }) => navigate(to, opts), []);
}

/** لینک داخلی — تک‌کلیک تضمینی */
export function href(to: string) {
  return to.startsWith("#") ? to : `#${to}`;
}
