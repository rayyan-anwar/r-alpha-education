"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function markNotificationRead(formData: FormData) {
  const id = String(formData.get("notificationId") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) redirect("/notifications?error=invalid");
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims) redirect("/login");
  const userId = String(data.claims.sub);
  const { error: updateError } = await supabase.from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", userId)
    .is("read_at", null);
  if (updateError) redirect("/notifications?error=save");
  revalidatePath("/notifications");
  revalidatePath("/dashboard");
  redirect("/notifications?updated=1");
}

export async function markNoticeAlertRead(formData: FormData) {
  const id = String(formData.get("noticeAlertId") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) redirect("/notifications?error=invalid");
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims) redirect("/login");
  const userId = String(data.claims.sub);
  const { error: updateError } = await supabase.from("notice_alerts")
    .update({ read_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", userId)
    .is("read_at", null);
  if (updateError) redirect("/notifications?error=save");
  revalidatePath("/notifications");
  revalidatePath("/exam-updates");
  redirect("/notifications?updated=1");
}
