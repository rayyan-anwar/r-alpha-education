"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";

export function MessagesLiveRefresh({ role, userId }: { role: "student" | "teacher"; userId: string }) {
  const router = useRouter();

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key) return;
    const supabase = createBrowserClient(url, key);
    const filterColumn = role === "teacher" ? "teacher_id" : "student_id";
    const channel = supabase.channel("course-messages-" + role + "-" + userId)
      .on("postgres_changes", {
        event: "*", schema: "public", table: "course_messages",
        filter: filterColumn + "=eq." + userId,
      }, () => router.refresh())
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [role, userId, router]);

  return null;
}
