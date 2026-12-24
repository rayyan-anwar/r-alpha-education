"use client";

import React, { useEffect, useSyncExternalStore } from "react";

type Theme = "light" | "dark";

function subscribeToTheme(callback: () => void) {
  window.addEventListener("r-alpha-theme-change", callback);
  return () => window.removeEventListener("r-alpha-theme-change", callback);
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
    const saved = window.localStorage.getItem("r-alpha-theme");
    document.documentElement.dataset.theme = saved === "dark" ? "dark" : "light";
    window.dispatchEvent(new Event("r-alpha-theme-change"));
  }, []);

  function toggleTheme() {
    const next: Theme = getThemeSnapshot() === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    window.localStorage.setItem("r-alpha-theme", next);
    window.dispatchEvent(new Event("r-alpha-theme-change"));
  }

  return (
    <button className="theme-toggle" type="button" onClick={toggleTheme}
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
      title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}>
      <span aria-hidden="true">{theme === "dark" ? "☼" : "☾"}</span>
      <small>{theme === "dark" ? "LIGHT" : "DARK"}</small>
    </button>
  );
}

export function ScrollProgress() {
  const [progress, setProgress] = React.useState(0);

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
