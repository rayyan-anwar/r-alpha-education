"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

async function requireUser() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims) redirect("/login?next=/classroom");
  return { supabase: supabase as unknown as SupabaseClient, userId: String(data.claims.sub) };
}

async function approvedTeacher(supabase: SupabaseClient, userId: string) {
  const [{ data: roles }, { data: profile }] = await Promise.all([
    supabase.from("user_roles").select("role").eq("user_id", userId),
    supabase.from("teacher_profiles").select("approved").eq("user_id", userId).maybeSingle(),
  ]);
  return (roles ?? []).some((item: { role: string }) => item.role === "teacher") && profile?.approved === true;
}

function trustedMeetingUrl(value: string) {
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    const allowed = ["zoom.us", "meet.google.com", "teams.microsoft.com", "teams.live.com", "webex.com", "8x8.vc", "meet.jit.si", "whereby.com"];
    return url.protocol === "https:" && !url.username && !url.password
      && allowed.some((domain) => host === domain || host.endsWith("." + domain));
  } catch {
    return false;
  }
}

function istDate(value: string, zone: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const offset = zone === "UTC" ? "+00:00" : "+05:30";
  const date = new Date(value + ":00" + offset);
  return Number.isNaN(date.getTime()) ? null : date;
}

export async function scheduleLiveSession(formData: FormData) {
  const { supabase, userId } = await requireUser();
  const courseId = String(formData.get("courseId") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const meetingUrl = String(formData.get("meetingUrl") ?? "").trim();
  const zone = String(formData.get("timeZone") ?? "Asia/Kolkata");
  const startsAt = istDate(String(formData.get("startsAt") ?? ""), zone);
  const endsAt = istDate(String(formData.get("endsAt") ?? ""), zone);
  if (!/^[0-9a-f-]{36}$/i.test(courseId) || title.length < 3 || title.length > 180 ||
      description.length > 5000 || !trustedMeetingUrl(meetingUrl) || meetingUrl.length > 2048 ||
      !startsAt || !endsAt || endsAt <= startsAt || endsAt.getTime() - startsAt.getTime() > 12 * 60 * 60 * 1000 ||
      startsAt.getTime() < Date.now() - 5 * 60 * 1000) redirect("/classroom?error=session");
  if (!await approvedTeacher(supabase, userId)) redirect("/classroom?error=teacher");
  const { data: course } = await supabase.from("courses").select("id").eq("id", courseId).eq("instructor_id", userId).maybeSingle();
  if (!course) redirect("/classroom?error=course");
  const { error } = await supabase.from("course_live_sessions").insert({
    course_id: courseId, teacher_id: userId, title, description,
    starts_at: startsAt.toISOString(), ends_at: endsAt.toISOString(), meeting_url: meetingUrl, status: "scheduled",
  });
  if (error) redirect("/classroom?error=session");
  revalidatePath("/classroom");
  revalidatePath("/learn");
  redirect("/classroom?scheduled=1");
}

export async function askCourseDoubt(formData: FormData) {
  const { supabase, userId } = await requireUser();
  const courseId = String(formData.get("courseId") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const question = String(formData.get("question") ?? "").trim();
  if (!/^[0-9a-f-]{36}$/i.test(courseId) || title.length < 3 || title.length > 180 || question.length < 5 || question.length > 12000) {
    redirect("/classroom?error=doubt");
  }
  const { data: enrollment } = await supabase.from("course_enrollments").select("id")
    .eq("course_id", courseId).eq("user_id", userId).eq("status", "active").maybeSingle();
  if (!enrollment) redirect("/classroom?error=enrollment");
  const { error } = await supabase.from("course_doubts").insert({
    course_id: courseId, student_id: userId, title, question, status: "open",
  });
  if (error) redirect("/classroom?error=doubt");
  revalidatePath("/classroom");
  redirect("/classroom?doubt=1");
}

export async function replyToCourseDoubt(formData: FormData) {
  const { supabase, userId } = await requireUser();
  const doubtId = String(formData.get("doubtId") ?? "");
  const body = String(formData.get("body") ?? "").trim();
  if (!/^[0-9a-f-]{36}$/i.test(doubtId) || body.length < 1 || body.length > 12000) redirect("/classroom?error=reply");
  const { data: doubt } = await supabase.from("course_doubts").select("id,course_id,student_id").eq("id", doubtId).maybeSingle();
  if (!doubt) redirect("/classroom?error=reply");
  const teacher = await approvedTeacher(supabase, userId);
  if (doubt.student_id !== userId && !teacher) redirect("/classroom?error=forbidden");
  const { error } = await supabase.from("course_doubt_replies").insert({ doubt_id: doubtId, author_id: userId, body });
  if (error) redirect("/classroom?error=reply");
  if (teacher) {
    const { error: updateError } = await supabase.from("course_doubts").update({ status: "answered", updated_at: new Date().toISOString() }).eq("id", doubtId);
    if (updateError) redirect("/classroom?error=reply");
  }
  revalidatePath("/classroom");
  redirect("/classroom?replied=1");
}

export async function updateCourseDoubtStatus(formData: FormData) {
  const { supabase, userId } = await requireUser();
  const doubtId = String(formData.get("doubtId") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(doubtId) || !["open", "answered", "closed"].includes(status) || !await approvedTeacher(supabase, userId)) {
    redirect("/classroom?error=status");
  }
  const { error } = await supabase.from("course_doubts").update({ status, updated_at: new Date().toISOString() }).eq("id", doubtId);
  if (error) redirect("/classroom?error=status");
  revalidatePath("/classroom");
  redirect("/classroom?status=1");
}

export async function updateLiveSessionStatus(formData: FormData) {
  const { supabase, userId } = await requireUser();
  const sessionId = String(formData.get("sessionId") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(sessionId) || !["scheduled", "live", "completed", "cancelled"].includes(status) ||
      !await approvedTeacher(supabase, userId)) redirect("/classroom?error=session-status");
  const { error } = await supabase.from("course_live_sessions")
    .update({ status, updated_at: new Date().toISOString() }).eq("id", sessionId).eq("teacher_id", userId);
  if (error) redirect("/classroom?error=session-status");
  revalidatePath("/classroom");
  redirect("/classroom?session-status=1");
}
