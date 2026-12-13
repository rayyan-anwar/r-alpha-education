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
  const location = required(formData, "location");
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
    location: location || null,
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

export async function createExamDraft(formData: FormData) {
  const { supabase } = await requireEditor();
  const sourceName = required(formData, "examSourceName");
  const sourceUrl = required(formData, "examSourceUrl");
  const title = required(formData, "examTitle");
  const examName = required(formData, "examName");
  const eventType = required(formData, "eventType");
  const noticeUrl = required(formData, "examNoticeUrl");
  const eventDate = required(formData, "eventDate") || null;
  const dateStatus = required(formData, "dateStatus");
  const publicationDate = required(formData, "examPublicationDate") || null;

  if (!sourceName || !httpsUrl(sourceUrl) || !title || !examName || !eventType || !httpsUrl(noticeUrl) ||
      !["confirmed", "tentative", "notice_only"].includes(dateStatus) ||
      (dateStatus !== "notice_only" && !eventDate)) {
    redirect("/admin?error=exam-details");
  }

  const { data: source, error: sourceError } = await supabase
    .from("sources")
    .insert({ name: sourceName, url: sourceUrl, authority_type: "official" })
    .select("id")
    .single();
  if (sourceError || !source) redirect("/admin?error=exam-source");

  const { error } = await supabase.from("exam_events").insert({
    source_id: source.id,
    title,
    exam_name: examName,
    event_type: eventType,
    event_date: eventDate,
    date_status: dateStatus,
    official_notice_url: noticeUrl,
    publication_date: publicationDate,
    status: "draft",
  });
  if (error) redirect("/admin?error=exam-save");
  revalidatePath("/admin");
  redirect("/admin?exam-saved=1");
}

export async function publishExamEvent(formData: FormData) {
  const { supabase, userId } = await requireEditor();
  const id = required(formData, "examId");
  if (!id || required(formData, "examConfirmed") !== "yes") redirect("/admin?error=exam-review");

  const { error } = await supabase.from("exam_events").update({
    status: "published",
    verified_at: new Date().toISOString(),
    reviewed_by: userId,
    reviewed_at: new Date().toISOString(),
  }).eq("id", id).eq("status", "draft");

  if (error) redirect("/admin?error=exam-publish");
  revalidatePath("/admin");
  revalidatePath("/calendar");
  redirect("/admin?exam-published=1");
}

async function requireAdmin() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims) redirect("/login");
  const userId = String(data.claims.sub);
  const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", userId);
  if (!(roles ?? []).some((item) => item.role === "admin")) redirect("/dashboard");
  return { supabase, userId };
}

export async function reviewTeacherApplication(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = required(formData, "applicationId");
  const decision = required(formData, "decision");
  if (!id || !["approved", "rejected"].includes(decision)) redirect("/admin?error=teacher-review");

  const { error } = await supabase.rpc("admin_review_teacher_application", {
    application_id: id,
    decision,
  });
  if (error) redirect("/admin?error=teacher-review");

  revalidatePath("/admin");
  revalidatePath("/teachers");
  redirect("/admin?teacher-reviewed=1");
}
function secureUrl(value: string) {
  try { return new URL(value).protocol === "https:"; }
  catch { return false; }
}

export async function createScholarshipDraft(formData: FormData) {
  const { supabase } = await requireEditor();
  const sourceName = required(formData, "scholarshipSourceName");
  const sourceUrl = required(formData, "scholarshipSourceUrl");
  const title = required(formData, "scholarshipTitle");
  const summary = required(formData, "scholarshipSummary");
  const eligibility = required(formData, "scholarshipEligibility");
  const noticeUrl = required(formData, "scholarshipNoticeUrl");
  const deadline = required(formData, "scholarshipDeadline") || null;
  const publicationDate = required(formData, "scholarshipPublicationDate") || null;
  const location = required(formData, "scholarshipLocation");

  if (!sourceName || !secureUrl(sourceUrl) || !title || !summary || !eligibility || !secureUrl(noticeUrl)) {
    redirect("/admin?error=scholarship-details");
  }
  const { data: source, error: sourceError } = await supabase.from("sources")
    .insert({ name: sourceName, url: sourceUrl, authority_type: "official" })
    .select("id").single();
  if (sourceError || !source) redirect("/admin?error=scholarship-source");

  const { error } = await supabase.from("scholarships").insert({
    source_id: source.id,
    title,
    summary,
    eligibility,
    location: location || null,
    deadline,
    publication_date: publicationDate,
    official_notice_url: noticeUrl,
    status: "draft",
  });
  if (error) redirect("/admin?error=scholarship-save");
  revalidatePath("/admin");
  redirect("/admin?scholarship-saved=1");
}

export async function publishScholarship(formData: FormData) {
  const { supabase, userId } = await requireEditor();
  const id = required(formData, "scholarshipId");
  if (!id || required(formData, "scholarshipConfirmed") !== "yes") redirect("/admin?error=scholarship-review");
  const now = new Date().toISOString();
  const { error } = await supabase.from("scholarships").update({
    status: "published",
    verified_at: now,
    reviewed_by: userId,
    reviewed_at: now,
    updated_at: now,
  }).eq("id", id).eq("status", "draft");
  if (error) redirect("/admin?error=scholarship-publish");
  revalidatePath("/admin");
  revalidatePath("/scholarships");
  redirect("/admin?scholarship-published=1");
}

export async function createCourseDraft(formData: FormData) {
  const { supabase } = await requireEditor();
  const title = required(formData, "courseTitle");
  const description = required(formData, "courseDescription");
  const subject = required(formData, "courseSubject");
  const level = required(formData, "courseLevel");
  const deliveryMode = required(formData, "deliveryMode");
  const accessType = required(formData, "accessType");
  const priceInr = Number(required(formData, "priceInr") || "0");
  const instructorId = required(formData, "instructorId") || null;
  const enrollmentUrl = required(formData, "enrollmentUrl");

  if (!title || !description || !subject || !level ||
      !["self_paced", "live", "cohort"].includes(deliveryMode) ||
      !["free", "paid"].includes(accessType) ||
      !Number.isInteger(priceInr) || priceInr < 0 ||
      (accessType === "free" && priceInr !== 0) ||
      (accessType === "paid" && priceInr < 1) ||
      !secureUrl(enrollmentUrl)) {
    redirect("/admin?error=course-details");
  }

  if (instructorId) {
    const { data: teacher } = await supabase.from("teacher_profiles")
      .select("user_id").eq("user_id", instructorId).eq("approved", true).maybeSingle();
    if (!teacher) redirect("/admin?error=course-instructor");
  }

  const { error } = await supabase.from("courses").insert({
    title,
    description,
    subject,
    level,
    delivery_mode: deliveryMode,
    access_type: accessType,
    price_inr: priceInr,
    instructor_id: instructorId,
    enrollment_url: enrollmentUrl,
    status: "draft",
  });
  if (error) redirect("/admin?error=course-save");
  revalidatePath("/admin");
  redirect("/admin?course-saved=1");
}

export async function publishCourse(formData: FormData) {
  const { supabase, userId } = await requireEditor();
  const id = required(formData, "courseId");
  if (!id || required(formData, "courseConfirmed") !== "yes") redirect("/admin?error=course-review");
  const now = new Date().toISOString();
  const { error } = await supabase.from("courses").update({
    status: "published",
    reviewed_by: userId,
    reviewed_at: now,
    published_at: now,
    updated_at: now,
  }).eq("id", id).eq("status", "draft");
  if (error) redirect("/admin?error=course-publish");
  revalidatePath("/admin");
  revalidatePath("/courses");
  redirect("/admin?course-published=1");
}

export async function reviewDataRequest(formData: FormData) {
  const { supabase, userId } = await requireAdmin();
  const id = required(formData, "requestId");
  const status = required(formData, "requestStatus");
  const resolutionNote = required(formData, "resolutionNote").slice(0, 1000);
  if (!id || !["in_progress", "completed", "rejected"].includes(status)) redirect("/admin?error=data-request");
  const { error } = await supabase.from("user_data_requests").update({
    status,
    reviewed_by: userId,
    reviewed_at: new Date().toISOString(),
    resolution_note: resolutionNote || null,
  }).eq("id", id).in("status", ["pending", "in_progress"]);
  if (error) redirect("/admin?error=data-request");
  revalidatePath("/admin");
  revalidatePath("/account");
  redirect("/admin?data-request-reviewed=1");
}
