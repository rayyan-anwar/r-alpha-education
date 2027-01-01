"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function updateProfile(formData: FormData) {
  const supabase = await createClient();
  const { data: claims, error } = await supabase.auth.getClaims();
  if (error || !claims?.claims) redirect("/login");
  const id = String(claims.claims.sub);
  const display_name = String(formData.get("display_name") ?? "").trim().slice(0, 120);
  const state = String(formData.get("state") ?? "").trim().slice(0, 80);
  const education_level = String(formData.get("education_level") ?? "").trim().slice(0, 100);
  const bio = String(formData.get("bio") ?? "").trim().slice(0, 500);
  const image = formData.get("avatar");
  if (!display_name) redirect("/account?error=required");

  let avatar_url: string | null | undefined;
  if (image instanceof File && image.size > 0) {
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(image.type) || image.size > 5 * 1024 * 1024) redirect("/account?error=image");
    const extension = image.type === "image/png" ? "png" : image.type === "image/webp" ? "webp" : "jpg";
    const path = id + "/avatar." + extension;
    const { error: uploadError } = await supabase.storage.from("profile-media").upload(path, image, {
      upsert: true,
      contentType: image.type,
      cacheControl: "3600",
    });
    if (uploadError) redirect("/account?error=upload");
    const { data: publicUrl } = supabase.storage.from("profile-media").getPublicUrl(path);
    avatar_url = publicUrl.publicUrl;
  }

  const update: { display_name: string; state: string | null; education_level: string | null; bio: string | null; updated_at: string; avatar_url?: string } = {
    display_name,
    state: state || null,
    education_level: education_level || null,
    bio: bio || null,
    updated_at: new Date().toISOString(),
  };
  if (avatar_url) update.avatar_url = avatar_url;
  const { error: updateError } = await supabase.from("profiles").update(update).eq("id", id);
  if (updateError) redirect("/account?error=save");

  const { data: teacherProfile } = await supabase.from("teacher_profiles").select("user_id").eq("user_id", id).maybeSingle();
  if (teacherProfile) {
    const teacherUpdate: { display_name: string; bio: string | null; updated_at: string; avatar_url?: string } = {
      display_name,
      bio: bio || null,
      updated_at: new Date().toISOString(),
    };
    if (avatar_url) teacherUpdate.avatar_url = avatar_url;
    await supabase.from("teacher_profiles").update(teacherUpdate).eq("user_id", id);
  }
  revalidatePath("/account");
  revalidatePath("/dashboard");
  revalidatePath("/teach");
  revalidatePath("/teachers");
  redirect("/account?saved=1");
}

export async function submitDataRequest(formData: FormData) {
  const supabase = await createClient();
  const { data: claims, error } = await supabase.auth.getClaims();
  if (error || !claims?.claims) redirect("/login");
  const id = String(claims.claims.sub);
  const requestType = String(formData.get("request_type") ?? "");
  const details = String(formData.get("details") ?? "").trim().slice(0, 1000);
  if (!["export", "deletion", "correction"].includes(requestType)) redirect("/account?requestError=type");

  const { error: insertError } = await supabase.from("user_data_requests").insert({
    user_id: id,
    request_type: requestType,
    details: details || null,
  });
  if (insertError) redirect("/account?requestError=save");
  revalidatePath("/account");
  redirect("/account?requestSent=1");
}
