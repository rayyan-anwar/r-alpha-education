"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function submitTeacherApplication(formData: FormData) {
  const supabase = await createClient();
  const { data: claims, error: authError } = await supabase.auth.getClaims();
  if (authError || !claims?.claims) redirect("/login");
  const userId = String(claims.claims.sub);
  const { data: pending } = await supabase.from("teacher_applications").select("id").eq("user_id", userId).eq("status", "pending").maybeSingle();
  if (pending) redirect("/teach/apply?pending=1");
  const displayName = String(formData.get("displayName") ?? "").trim().slice(0, 120);
  const subject = String(formData.get("subject") ?? "").trim().slice(0, 120);
  const experience = String(formData.get("experience") ?? "").trim().slice(0, 1600);
  const credentials = String(formData.get("credentials") ?? "").trim().slice(0, 500);
  if (!displayName || !subject || !experience) redirect("/teach/apply?error=details");
  if (credentials) {
    try { if (new URL(credentials).protocol !== "https:") throw new Error(); }
    catch { redirect("/teach/apply?error=url"); }
  }
  const { error } = await supabase.from("teacher_applications").insert({
    user_id: userId,
    display_name: displayName,
    subject,
    experience_summary: experience,
    credentials_url: credentials || null,
    status: "pending",
  });
  if (error) redirect("/teach/apply?error=submit");
  redirect("/teach/apply?sent=1");
}
