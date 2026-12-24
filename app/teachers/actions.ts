"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function safeReturnTo(value: string) {
  if (value === "/teachers" || /^\/teachers\/[0-9a-f-]{36}$/i.test(value) || /^\/courses\/[0-9a-f-]{36}$/i.test(value)) return value;
  return "/teachers";
}

export async function toggleTeacherFollow(formData: FormData) {
  const teacherId = String(formData.get("teacherId") ?? "").trim();
  const returnTo = safeReturnTo(String(formData.get("returnTo") ?? "/teachers"));
  if (!/^[0-9a-f-]{36}$/i.test(teacherId)) redirect(returnTo);
  const supabase = await createClient();
  const { data: claims, error: authError } = await supabase.auth.getClaims();
  if (authError || !claims?.claims) redirect("/login?role=student&next=" + encodeURIComponent(returnTo));
  const followerId = String(claims.claims.sub);
  if (followerId === teacherId) redirect(returnTo);
  const { data: teacher } = await supabase.from("teacher_profiles").select("user_id").eq("user_id", teacherId).eq("approved", true).maybeSingle();
  if (!teacher) redirect(returnTo);
  const { data: existing } = await supabase.from("teacher_follows").select("teacher_id").eq("follower_id", followerId).eq("teacher_id", teacherId).maybeSingle();
  if (existing) {
    const { error } = await supabase.from("teacher_follows").delete().eq("follower_id", followerId).eq("teacher_id", teacherId);
    if (error) redirect(returnTo + "?follow=error");
  } else {
    const { error } = await supabase.from("teacher_follows").insert({ follower_id: followerId, teacher_id: teacherId });
    if (error) redirect(returnTo + "?follow=error");
  }
  revalidatePath("/teachers");
  revalidatePath(returnTo);
  redirect(returnTo);
}
