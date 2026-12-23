"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function saveNotificationPreferences(formData: FormData) {
  const supabase = await createClient();
  const { data: claims, error } = await supabase.auth.getClaims();
  if (error || !claims?.claims) redirect("/login");
  const userId = String(claims.claims.sub);
  const { error: saveError } = await supabase.from("notification_preferences").upsert({
    user_id: userId,
    email_enabled: formData.get("emailEnabled") === "on",
    in_app_enabled: formData.get("inAppEnabled") === "on",
    deadline_reminders: formData.get("deadlineReminders") === "on",
    course_updates: formData.get("courseUpdates") === "on",
    weekly_learning_summary: formData.get("weeklySummary") === "on",
    exam_updates: formData.get("examUpdates") === "on",
    updated_at: new Date().toISOString(),
  }, { onConflict: "user_id" });
  if (saveError) redirect("/settings/notifications?error=save");
  revalidatePath("/settings/notifications");
  redirect("/settings/notifications?saved=1");
}
