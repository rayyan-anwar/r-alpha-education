"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function submitTeacherCourse(formData: FormData) {
  const supabase = await createClient();
  const { data: claims, error } = await supabase.auth.getClaims();
  if (error || !claims?.claims) redirect("/login");
  const userId = String(claims.claims.sub);

  const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", userId);
  if (!(roles ?? []).some((item) => item.role === "teacher")) redirect("/dashboard");

  const { data: profile } = await supabase.from("teacher_profiles")
    .select("user_id").eq("user_id", userId).eq("approved", true).maybeSingle();
  if (!profile) redirect("/teach/apply");

  const title = String(formData.get("title") ?? "").trim().slice(0, 180);
  const description = String(formData.get("description") ?? "").trim().slice(0, 1600);
  const subject = String(formData.get("subject") ?? "").trim().slice(0, 120);
  const level = String(formData.get("level") ?? "").trim().slice(0, 80);
  const deliveryMode = String(formData.get("deliveryMode") ?? "");
  const accessType = String(formData.get("accessType") ?? "");
  const priceInr = Number(formData.get("priceInr") ?? 0);
  const enrollmentUrl = String(formData.get("enrollmentUrl") ?? "").trim();

  let secureEnrollmentUrl = false;
  try { secureEnrollmentUrl = new URL(enrollmentUrl).protocol === "https:"; } catch { /* Invalid URL. */ }

  if (!title || !description || !subject || !level ||
      !["self_paced", "live", "cohort"].includes(deliveryMode) ||
      !["free", "paid"].includes(accessType) ||
      !Number.isInteger(priceInr) || priceInr < 0 ||
      (accessType === "free" && priceInr !== 0) ||
      (accessType === "paid" && priceInr < 1) || !secureEnrollmentUrl) {
    redirect("/teach?error=details");
  }

  const { error: insertError } = await supabase.from("courses").insert({
    title,
    description,
    subject,
    level,
    delivery_mode: deliveryMode,
    access_type: accessType,
    price_inr: priceInr,
    enrollment_url: enrollmentUrl,
    instructor_id: userId,
    status: "draft",
  });
  if (insertError) redirect("/teach?error=save");

  revalidatePath("/teach");
  revalidatePath("/admin");
  redirect("/teach?submitted=1");
}
