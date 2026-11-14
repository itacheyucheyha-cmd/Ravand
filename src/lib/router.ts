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

export function navigate(to: string, opts?: { replace?: boolean }) {
  const target = to.startsWith("#") ? to : `#${to}`;
  if (opts?.replace) {
    history.replaceState(null, "", target);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  } else if (location.hash === target) {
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

/** لینک داخلی — راست‌چین با هش */
export function href(to: string) {
  return to.startsWith("#") ? to : `#${to}`;
}
