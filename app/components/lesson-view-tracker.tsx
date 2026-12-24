"use client";

import { useEffect, useRef } from "react";

export function LessonViewTracker({ lessonId }: { lessonId: string }) {
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = marker.current;
    if (!node || !("IntersectionObserver" in window)) return;
    let recorded = false;
    const observer = new IntersectionObserver((entries) => {
      if (recorded || !entries.some((entry) => entry.isIntersecting)) return;
      recorded = true;
      observer.disconnect();
      void fetch("/api/lesson-views", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId }),
        keepalive: true,
      }).catch(() => undefined);
    }, { threshold: 0.1 });
    observer.observe(node);
    return () => observer.disconnect();
  }, [lessonId]);

  return <span ref={marker} className="lesson-view-marker" aria-hidden="true" />;
}
