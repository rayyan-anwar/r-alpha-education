"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export async function sendCourseMessage(formData: FormData) {
  const supabase = await createClient();
  const { data: claims, error: authError } = await supabase.auth.getClaims();
  if (authError || !claims?.claims) redirect("/login?next=/messages");
  const userId = String(claims.claims.sub);
  const courseId = String(formData.get("courseId") ?? "");
  const teacherId = String(formData.get("teacherId") ?? "");
  const studentId = String(formData.get("studentId") ?? "");
  const body = String(formData.get("body") ?? "").trim();

  if (![courseId, teacherId, studentId].every((value) => /^[0-9a-f-]{36}$/i.test(value)) ||
      body.length < 1 || body.length > 5000 || (userId !== teacherId && userId !== studentId)) {
    redirect("/messages?error=message");
  }

  const db = supabase as unknown as SupabaseClient;
  const { data: course } = await db.from("courses").select("id,instructor_id").eq("id", courseId).maybeSingle();
  if (!course || course.instructor_id !== teacherId) redirect("/messages?error=access");

  const { data: enrollment } = await db.from("course_enrollments").select("id")
    .eq("course_id", courseId).eq("user_id", studentId).in("status", ["active", "completed"]).maybeSingle();
  if (!enrollment) redirect("/messages?error=access");

  if (userId === teacherId) {
    const [{ data: roles }, { data: profile }] = await Promise.all([
      db.from("user_roles").select("role").eq("user_id", userId),
      db.from("teacher_profiles").select("approved").eq("user_id", userId).maybeSingle(),
    ]);
    if (!(roles ?? []).some((row: { role: string }) => row.role === "teacher") || profile?.approved !== true) {
      redirect("/messages?error=access");
    }
  }

  const { data: withinLimit, error: rateLimitError } = await db.rpc("consume_api_rate_limit", { p_bucket: "course_messages" });
  if (rateLimitError || !withinLimit) redirect("/messages?error=rate-limit");

  const { error } = await db.from("course_messages").insert({
    course_id: courseId, teacher_id: teacherId, student_id: studentId, sender_id: userId, body,
  });
  if (error) redirect("/messages?error=message");

  revalidatePath("/messages");
  revalidatePath("/dashboard");
  redirect("/messages?sent=1");
}
