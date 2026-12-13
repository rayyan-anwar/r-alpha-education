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
  if (!display_name) redirect("/account?error=required");
  const { error: updateError } = await supabase.from("profiles")
    .update({ display_name, state: state || null, education_level: education_level || null, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (updateError) redirect("/account?error=save");
  revalidatePath("/account");
  revalidatePath("/dashboard");
  redirect("/account?saved=1");
}
