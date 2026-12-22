"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

async function requireApprovedTeacher() {
  const supabase = await createClient();
  const { data: claims, error } = await supabase.auth.getClaims();
  if (error || !claims?.claims) redirect("/login?next=/teach");
  const userId = String(claims.claims.sub);
  const [{ data: roles }, { data: profile }] = await Promise.all([
    supabase.from("user_roles").select("role").eq("user_id", userId),
    supabase.from("teacher_profiles").select("user_id").eq("user_id", userId).eq("approved", true).maybeSingle(),
  ]);
  if (!(roles ?? []).some((item) => item.role === "teacher") || !profile) redirect("/teach/apply");
  return { db: supabase as unknown as SupabaseClient, userId };
}

function value(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

async function requireOwnedCourse(db: SupabaseClient, courseId: string, userId: string) {
  if (!/^[0-9a-f-]{36}$/i.test(courseId)) redirect("/teach?error=content");
  const { data } = await db.from("courses").select("id").eq("id", courseId).eq("instructor_id", userId).maybeSingle();
  if (!data) redirect("/teach?error=course-access");
}

export async function createTeacherSection(formData: FormData) {
  const { db, userId } = await requireApprovedTeacher();
  const courseId = value(formData, "courseId");
  const title = value(formData, "sectionTitle");
  const description = value(formData, "sectionDescription").slice(0, 800);
  const position = Number(formData.get("sectionPosition") ?? 0);
  if (!title || title.length > 180 || !Number.isInteger(position) || position < 0 || position > 500) redirect("/teach?error=section");
  await requireOwnedCourse(db, courseId, userId);
  const { error } = await db.from("course_sections").insert({ course_id: courseId, title, description, position });
  if (error) redirect("/teach?error=section-save");
  revalidatePath("/teach");
  revalidatePath("/admin");
  redirect("/teach?content-saved=1");
}

export async function createTeacherLesson(formData: FormData) {
  const { db, userId } = await requireApprovedTeacher();
  const courseId = value(formData, "courseId");
  const sectionId = value(formData, "sectionId");
  const title = value(formData, "lessonTitle");
  const lessonType = value(formData, "lessonType");
  const bodyMarkdown = value(formData, "lessonBody").slice(0, 12000);
  const contentUrl = value(formData, "lessonUrl") || null;
  const duration = Number(formData.get("lessonDuration") ?? 0);
  const position = Number(formData.get("lessonPosition") ?? 0);
  let secureUrl = contentUrl === null;
  if (contentUrl) { try { secureUrl = new URL(contentUrl).protocol === "https:"; } catch { secureUrl = false; } }
  if (!/^[0-9a-f-]{36}$/i.test(sectionId) || !title || title.length > 180 ||
      !["text", "video", "external"].includes(lessonType) ||
      !Number.isInteger(duration) || duration < 0 || duration > 600 ||
      !Number.isInteger(position) || position < 0 || position > 1000 ||
      !secureUrl || ((lessonType === "video" || lessonType === "external") && !contentUrl) ||
      (!bodyMarkdown && !contentUrl)) redirect("/teach?error=lesson");
  await requireOwnedCourse(db, courseId, userId);
  const { data: section } = await db.from("course_sections").select("id,course_id").eq("id", sectionId).eq("course_id", courseId).maybeSingle();
  if (!section) redirect("/teach?error=section-access");
  const { error } = await db.from("course_lessons").insert({
    section_id: sectionId, title, lesson_type: lessonType, body_markdown: bodyMarkdown,
    content_url: contentUrl, duration_minutes: duration, position, is_preview: false, published: false,
  });
  if (error) redirect("/teach?error=lesson-save");
  revalidatePath("/teach");
  revalidatePath("/admin");
  revalidatePath("/courses/" + courseId);
  redirect("/teach?content-saved=1");
}
