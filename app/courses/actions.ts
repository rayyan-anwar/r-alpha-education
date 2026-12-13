"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function toggleCourseSave(formData: FormData) {
  const courseId = String(formData.get("courseId") ?? "").trim();
  if (!/^[0-9a-f-]{36}$/i.test(courseId)) redirect("/courses?error=course");

  const supabase = await createClient();
  const { data: claims, error } = await supabase.auth.getClaims();
  if (error || !claims?.claims) redirect("/login");

  const userId = String(claims.claims.sub);
  const { data: course } = await supabase.from("courses")
    .select("id").eq("id", courseId).eq("status", "published").maybeSingle();
  if (!course) redirect("/courses?error=unavailable");

  const { data: existing } = await supabase.from("course_saves")
    .select("id").eq("user_id", userId).eq("course_id", courseId).maybeSingle();

  if (existing) {
    const { error: deleteError } = await supabase.from("course_saves")
      .delete().eq("id", existing.id).eq("user_id", userId);
    if (deleteError) redirect("/courses?error=save");
  } else {
    const { error: insertError } = await supabase.from("course_saves")
      .insert({ user_id: userId, course_id: courseId });
    if (insertError) redirect("/courses?error=save");
  }

  revalidatePath("/courses");
  revalidatePath("/saved-courses");
  revalidatePath("/dashboard");
}
