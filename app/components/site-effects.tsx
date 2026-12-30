"use client";

import React, { useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";

type Theme = "light" | "dark";

function applyTheme(theme: Theme, persist = false) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) meta.content = theme === "dark" ? "#101812" : "#f8f8f3";
  if (persist) {
    try { window.localStorage.setItem("r-alpha-theme", theme); } catch { /* Theme still applies for this session. */ }
  }
  window.dispatchEvent(new Event("r-alpha-theme-change"));
}
function subscribeToTheme(callback: () => void) {
  window.addEventListener("r-alpha-theme-change", callback);
  const onStorage = (event: StorageEvent) => {
    if (event.key === "r-alpha-theme") applyTheme(event.newValue === "dark" ? "dark" : "light");
  };
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener("r-alpha-theme-change", callback);
    window.removeEventListener("storage", onStorage);
  };
}
function getThemeSnapshot(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}
function getServerThemeSnapshot(): Theme {
  return "light";
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribeToTheme, getThemeSnapshot, getServerThemeSnapshot);

  useEffect(() => {
    let saved: string | null = null;
    try { saved = window.localStorage.getItem("r-alpha-theme"); } catch { /* Use the light default. */ }
    applyTheme(saved === "dark" ? "dark" : "light");
  }, []);

  function toggleTheme(event: React.MouseEvent<HTMLButtonElement>) {
    const nextTheme: Theme = getThemeSnapshot() === "dark" ? "light" : "dark";
    const button = event.currentTarget;
    const rect = button.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    button.classList.add("theme-toggle-pressed");
    if (reducedMotion) {
      applyTheme(nextTheme, true);
      window.setTimeout(() => button.classList.remove("theme-toggle-pressed"), 220);
      return;
    }

    const root = document.documentElement as HTMLElement & {
      startViewTransition?: (callback: () => void) => { finished: Promise<void> };
    };
    root.style.setProperty("--theme-origin-x", `${x}px`);
    root.style.setProperty("--theme-origin-y", `${y}px`);

    if (typeof root.startViewTransition === "function") {
      const transition = root.startViewTransition(() => applyTheme(nextTheme, true));
      transition.finished.finally(() => button.classList.remove("theme-toggle-pressed"));
      window.setTimeout(() => button.classList.remove("theme-toggle-pressed"), 5300);
      return;
    }

    root.classList.add("theme-transitioning");
    applyTheme(nextTheme, true);
    window.setTimeout(() => {
      root.classList.remove("theme-transitioning");
      button.classList.remove("theme-toggle-pressed");
    }, 4900);
  }

  return (
    <button className="theme-toggle" type="button" onClick={toggleTheme}
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
      title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}>
      <span key={theme} aria-hidden="true">{theme === "dark" ? "☼" : "☾"}</span>
      <small>{theme === "dark" ? "LIGHT" : "DARK"}</small>
    </button>
  );
}

export function ScrollProgress() {
  const pathname = usePathname();
  const [progress, setProgress] = React.useState(0);

  useEffect(() => {
    let savedPosition: string | null = null;
    try {
      savedPosition = window.sessionStorage.getItem("r-alpha-scroll-position");
      window.sessionStorage.removeItem("r-alpha-scroll-position");
    } catch {
      savedPosition = null;
    }
    if (savedPosition !== null) {
      const top = Number(savedPosition);
      if (Number.isFinite(top)) window.requestAnimationFrame(() => window.scrollTo({ top, behavior: "instant" }));
    }
  }, [pathname]);

  useEffect(() => {
    const captureInternalNavigation = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest<HTMLAnchorElement>("a[href]");
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      const destination = new URL(anchor.href, window.location.href);
      if (destination.origin !== window.location.origin || destination.hash) return;
      if (destination.pathname === window.location.pathname) return;
      try {
        window.sessionStorage.setItem("r-alpha-scroll-position", String(window.scrollY));
      } catch {
        // Navigation still works when storage is unavailable.
      }
    };
    document.addEventListener("click", captureInternalNavigation, true);
    return () => document.removeEventListener("click", captureInternalNavigation, true);
  }, []);

  useEffect(() => {
    const targets = "main > section, .page-hero, .content-section, .site-footer, .reveal-on-scroll";
    if (!("IntersectionObserver" in window)) {
      document.querySelectorAll(targets).forEach((node) => node.classList.add("is-revealed"));
      return;
    }
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add("is-revealed"); observer.unobserve(entry.target); }
    }), { threshold: 0.08, rootMargin: "0px 0px -28px 0px" });
    const observe = (root: ParentNode) => root.querySelectorAll<HTMLElement>(targets).forEach((node) => {
      if (!node.classList.contains("is-revealed")) observer.observe(node);
    });
    observe(document);
    const mutations = new MutationObserver((records) => records.forEach((record) => record.addedNodes.forEach((node) => {
      if (node instanceof HTMLElement) {
        if (node.matches(targets)) observer.observe(node);
        observe(node);
      }
    })));
    mutations.observe(document.body, { childList: true, subtree: true });
    return () => { observer.disconnect(); mutations.disconnect(); };
  }, [pathname]);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const root = document.documentElement;
        const distance = root.scrollHeight - window.innerHeight;
        setProgress(distance > 0 ? Math.min(100, Math.max(0, (window.scrollY / distance) * 100)) : 0);
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return <div className="scroll-progress" aria-hidden="true"><span style={{ width: `${progress}%` }} /></div>;
}
