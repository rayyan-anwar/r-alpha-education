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


function secureProfileUrl(value: string, allowedHosts?: string[]) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return null;
    if (allowedHosts && !allowedHosts.some((host) => url.hostname === host || url.hostname.endsWith("." + host))) return null;
    return url.toString();
  } catch { return null; }
}

export async function updateTeacherPublicProfile(formData: FormData) {
  const supabase = await createClient();
  const { data: claims, error: authError } = await supabase.auth.getClaims();
  if (authError || !claims?.claims) redirect("/login?role=teacher");
  const userId = String(claims.claims.sub);
  const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", userId);
  if (!(roles ?? []).some((item) => item.role === "teacher")) redirect("/teach/apply");
  const { data: profile } = await supabase.from("teacher_profiles").select("user_id").eq("user_id", userId).eq("approved", true).maybeSingle();
  if (!profile) redirect("/teach/apply");

  const displayName = String(formData.get("displayName") ?? "").trim().slice(0, 120);
  const tagline = String(formData.get("tagline") ?? "").trim().slice(0, 160);
  const bio = String(formData.get("bio") ?? "").trim().slice(0, 1600);
  const rawAvatar = String(formData.get("avatarUrl") ?? "").trim();
  const rawYoutube = String(formData.get("youtubeUrl") ?? "").trim();
  const rawInstagram = String(formData.get("instagramUrl") ?? "").trim();
  const rawLinkedin = String(formData.get("linkedinUrl") ?? "").trim();
  const rawWebsite = String(formData.get("websiteUrl") ?? "").trim();
  const rawTelegram = String(formData.get("telegramUrl") ?? "").trim();
  const avatarUrl = secureProfileUrl(rawAvatar);
  const youtubeUrl = secureProfileUrl(rawYoutube, ["youtube.com", "youtu.be"]);
  const instagramUrl = secureProfileUrl(rawInstagram, ["instagram.com"]);
  const linkedinUrl = secureProfileUrl(rawLinkedin, ["linkedin.com"]);
  const websiteUrl = secureProfileUrl(rawWebsite);
  const telegramUrl = secureProfileUrl(rawTelegram, ["t.me", "telegram.me"]);
  if (displayName.length < 2 || !bio || (rawAvatar && !avatarUrl) || (rawYoutube && !youtubeUrl) ||
      (rawInstagram && !instagramUrl) || (rawLinkedin && !linkedinUrl) || (rawWebsite && !websiteUrl) || (rawTelegram && !telegramUrl)) {
    redirect("/teach?profile-error=1");
  }
  const { error } = await supabase.from("teacher_profiles").update({
    display_name: displayName, tagline: tagline || null, bio, avatar_url: avatarUrl,
    youtube_url: youtubeUrl, instagram_url: instagramUrl, linkedin_url: linkedinUrl,
    website_url: websiteUrl, telegram_url: telegramUrl, updated_at: new Date().toISOString(),
  }).eq("user_id", userId).eq("approved", true);
  if (error) redirect("/teach?profile-error=1");
  revalidatePath("/teach");
  revalidatePath("/teachers");
  revalidatePath("/teachers/" + userId);
  redirect("/teach?profile-saved=1");
}
