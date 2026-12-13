"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function requireEditor() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims) redirect("/login");
  const userId = String(data.claims.sub);
  const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", userId);
  const allowed = (roles ?? []).some((item) => item.role === "admin" || item.role === "editor");
  if (!allowed) redirect("/dashboard");
  return { supabase, userId };
}

function required(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function httpsUrl(value: string) {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

export async function createOpportunityDraft(formData: FormData) {
  const { supabase } = await requireEditor();
  const sourceName = required(formData, "sourceName");
  const sourceUrl = required(formData, "sourceUrl");
  const title = required(formData, "title");
  const summary = required(formData, "summary");
  const eligibility = required(formData, "eligibility");
  const noticeUrl = required(formData, "noticeUrl");
  const publicationDate = required(formData, "publicationDate") || null;
  const deadline = required(formData, "deadline") || null;

  if (!sourceName || !httpsUrl(sourceUrl) || !title || !summary || !eligibility || !httpsUrl(noticeUrl)) {
    redirect("/admin?error=details");
  }

  const { data: source, error: sourceError } = await supabase
    .from("sources")
    .insert({ name: sourceName, url: sourceUrl, authority_type: "official" })
    .select("id")
    .single();

  if (sourceError || !source) redirect("/admin?error=source");

  const { error } = await supabase.from("opportunities").insert({
    source_id: source.id,
    title,
    summary,
    eligibility,
    official_notice_url: noticeUrl,
    publication_date: publicationDate,
    deadline,
    status: "draft",
  });

  if (error) redirect("/admin?error=save");
  revalidatePath("/admin");
  redirect("/admin?saved=1");
}

export async function publishOpportunity(formData: FormData) {
  const { supabase, userId } = await requireEditor();
  const id = required(formData, "id");
  const confirmed = required(formData, "confirmed");
  if (!id || confirmed !== "yes") redirect("/admin?error=review");

  const { error } = await supabase.from("opportunities").update({
    status: "published",
    verified_at: new Date().toISOString(),
    reviewed_by: userId,
    reviewed_at: new Date().toISOString(),
  }).eq("id", id).eq("status", "draft");

  if (error) redirect("/admin?error=publish");
  revalidatePath("/admin");
  revalidatePath("/opportunities");
  redirect("/admin?published=1");
}
