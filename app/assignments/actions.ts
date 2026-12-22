"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

async function requireUser() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims) redirect("/login");
  return { supabase, userId: String(data.claims.sub) };
}

export async function createCourseAssignment(formData: FormData) {
  const { supabase, userId } = await requireUser();
  const title = String(formData.get("title") ?? "").trim();
  const courseId = String(formData.get("courseId") ?? "");
  const instructions = String(formData.get("instructions") ?? "").trim();
  const dueInput = String(formData.get("dueAt") ?? "").trim();
  const maxScore = Number(formData.get("maxScore") ?? 100);

  if (!/^[0-9a-f-]{36}$/i.test(courseId) || title.length < 3 || title.length > 160 ||
      instructions.length > 12000 || !Number.isFinite(maxScore) || maxScore <= 0 || maxScore > 100000) {
    redirect("/assignments?error=invalid");
  }
  const [{ data: roles }, { data: teacher }, { data: course }] = await Promise.all([
    supabase.from("user_roles").select("role").eq("user_id", userId),
    supabase.from("teacher_profiles").select("approved").eq("user_id", userId).maybeSingle(),
    supabase.from("courses").select("id").eq("id", courseId).eq("instructor_id", userId).maybeSingle(),
  ]);
  if (!(roles ?? []).some((role) => role.role === "teacher") || !teacher?.approved || !course) {
    redirect("/assignments?error=forbidden");
  }

  const dueAt = dueInput ? new Date(dueInput) : null;
  if (dueAt && Number.isNaN(dueAt.getTime())) redirect("/assignments?error=invalid");
  const db = supabase as unknown as SupabaseClient;
  const { error } = await db.from("course_assignments").insert({
    course_id: courseId,
    teacher_id: userId,
    title,
    instructions,
    due_at: dueAt?.toISOString() ?? null,
    max_score: maxScore,
    status: "published",
    published_at: new Date().toISOString(),
  });
  if (error) redirect("/assignments?error=save");
  revalidatePath("/assignments");
  revalidatePath("/learn");
  redirect("/assignments?created=1");
}

export async function submitCourseAssignment(formData: FormData) {
  const { supabase, userId } = await requireUser();
  const assignmentId = String(formData.get("assignmentId") ?? "");
  const answerText = String(formData.get("answerText") ?? "").trim();
  const attachmentUrl = String(formData.get("attachmentUrl") ?? "").trim();
  if (!/^[0-9a-f-]{36}$/i.test(assignmentId) || answerText.length > 30000 ||
      (attachmentUrl && (!/^https:\/\//i.test(attachmentUrl) || attachmentUrl.length > 2048)) ||
      (!answerText && !attachmentUrl)) redirect("/assignments?error=submission");

  const db = supabase as unknown as SupabaseClient;
  const { error } = await db.from("assignment_submissions").insert({
    assignment_id: assignmentId,
    student_id: userId,
    answer_text: answerText,
    attachment_url: attachmentUrl || null,
  });
  if (error) redirect("/assignments?error=submission");
  revalidatePath("/assignments");
  redirect("/assignments?submitted=1");
}

export async function gradeCourseSubmission(formData: FormData) {
  const { supabase, userId } = await requireUser();
  const submissionId = String(formData.get("submissionId") ?? "");
  const score = Number(formData.get("score"));
  const feedback = String(formData.get("feedback") ?? "").trim();
  if (!/^[0-9a-f-]{36}$/i.test(submissionId) || !Number.isFinite(score) || score < 0 || feedback.length > 12000) {
    redirect("/assignments?error=grading");
  }
  const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", userId);
  if (!(roles ?? []).some((role) => role.role === "teacher")) redirect("/assignments?error=forbidden");

  const db = supabase as unknown as SupabaseClient;
  const { data: submission } = await db.from("assignment_submissions")
    .select("id,assignment_id").eq("id", submissionId).maybeSingle();
  if (!submission) redirect("/assignments?error=grading");
  const { data: assignment } = await db.from("course_assignments")
    .select("id,max_score").eq("id", submission.assignment_id).eq("teacher_id", userId).maybeSingle();
  if (!assignment || score > Number(assignment.max_score)) redirect("/assignments?error=grading");

  const { error } = await db.from("assignment_submissions").update({
    score,
    feedback,
    status: "graded",
    graded_by: userId,
    graded_at: new Date().toISOString(),
  }).eq("id", submissionId);
  if (error) redirect("/assignments?error=grading");
  revalidatePath("/assignments");
  redirect("/assignments?graded=1");
}
