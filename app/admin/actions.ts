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
  const minimumQualification = required(formData, "minimumQualification") || null;
  const ageMinimum = required(formData, "ageMinimum");
  const ageMaximum = required(formData, "ageMaximum");
  const eligibleCategories = required(formData, "eligibleCategories").split(",").map((value) => value.trim()).filter(Boolean).slice(0, 12);

  if (!sourceName || !httpsUrl(sourceUrl) || !title || !summary || !eligibility || !httpsUrl(noticeUrl) ||
      (ageMinimum && (!Number.isInteger(Number(ageMinimum)) || Number(ageMinimum) < 0 || Number(ageMinimum) > 100)) ||
      (ageMaximum && (!Number.isInteger(Number(ageMaximum)) || Number(ageMaximum) < 0 || Number(ageMaximum) > 100)) ||
      (ageMinimum && ageMaximum && Number(ageMaximum) < Number(ageMinimum))) {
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
    minimum_qualification: minimumQualification,
    age_minimum: ageMinimum ? Number(ageMinimum) : null,
    age_maximum: ageMaximum ? Number(ageMaximum) : null,
    eligible_categories: eligibleCategories,
    status: "draft",
  });

  if (error) redirect("/admin?error=save");
  revalidatePath("/admin");
  redirect("/admin?saved=1");
}

export async function publishOpportunity(formData: FormData) {
  const { supabase } = await requireEditor();
  const id = required(formData, "id");
  if (!/^[0-9a-f-]{36}$/i.test(id) || required(formData, "confirmed") !== "yes") {
    redirect("/admin?error=review");
  }
  const { error } = await supabase.rpc("submit_editorial_review", {
    p_table_name: "opportunities",
    p_record_id: id,
  });
  if (error) redirect("/admin?error=review-submit");
  revalidatePath("/admin");
  redirect("/admin?review-submitted=1");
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
  const { supabase } = await requireEditor();
  const id = required(formData, "examId");
  if (!/^[0-9a-f-]{36}$/i.test(id) || required(formData, "examConfirmed") !== "yes") {
    redirect("/admin?error=exam-review");
  }
  const { error } = await supabase.rpc("submit_editorial_review", {
    p_table_name: "exam_events",
    p_record_id: id,
  });
  if (error) redirect("/admin?error=review-submit");
  revalidatePath("/admin");
  redirect("/admin?review-submitted=1");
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
  const minimumQualification = required(formData, "scholarshipMinimumQualification") || null;
  const ageMinimum = required(formData, "scholarshipAgeMinimum");
  const ageMaximum = required(formData, "scholarshipAgeMaximum");
  const eligibleCategories = required(formData, "scholarshipCategories").split(",").map((value) => value.trim()).filter(Boolean).slice(0, 12);

  if (!sourceName || !secureUrl(sourceUrl) || !title || !summary || !eligibility || !secureUrl(noticeUrl) ||
      (ageMinimum && (!Number.isInteger(Number(ageMinimum)) || Number(ageMinimum) < 0 || Number(ageMinimum) > 100)) ||
      (ageMaximum && (!Number.isInteger(Number(ageMaximum)) || Number(ageMaximum) < 0 || Number(ageMaximum) > 100)) ||
      (ageMinimum && ageMaximum && Number(ageMaximum) < Number(ageMinimum))) {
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
    minimum_qualification: minimumQualification,
    age_minimum: ageMinimum ? Number(ageMinimum) : null,
    age_maximum: ageMaximum ? Number(ageMaximum) : null,
    eligible_categories: eligibleCategories,
    status: "draft",
  });
  if (error) redirect("/admin?error=scholarship-save");
  revalidatePath("/admin");
  redirect("/admin?scholarship-saved=1");
}

export async function publishScholarship(formData: FormData) {
  const { supabase } = await requireEditor();
  const id = required(formData, "scholarshipId");
  if (!/^[0-9a-f-]{36}$/i.test(id) || required(formData, "scholarshipConfirmed") !== "yes") {
    redirect("/admin?error=scholarship-review");
  }
  const { error } = await supabase.rpc("submit_editorial_review", {
    p_table_name: "scholarships",
    p_record_id: id,
  });
  if (error) redirect("/admin?error=review-submit");
  revalidatePath("/admin");
  redirect("/admin?review-submitted=1");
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
  const { supabase } = await requireEditor();
  const id = required(formData, "courseId");
  if (!/^[0-9a-f-]{36}$/i.test(id) || required(formData, "courseConfirmed") !== "yes") {
    redirect("/admin?error=course-review");
  }
  const { error } = await supabase.rpc("submit_editorial_review", {
    p_table_name: "courses",
    p_record_id: id,
  });
  if (error) redirect("/admin?error=review-submit");
  revalidatePath("/admin");
  redirect("/admin?review-submitted=1");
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


export async function createCourseSection(formData: FormData) {
  const { supabase } = await requireEditor();
  const courseId = required(formData, "courseId");
  const title = required(formData, "sectionTitle");
  const description = required(formData, "sectionDescription").slice(0, 800);
  const position = Number(formData.get("sectionPosition") ?? 0);
  if (!/^[0-9a-f-]{36}$/i.test(courseId) || !title || title.length > 180 ||
      !Number.isInteger(position) || position < 0 || position > 500) redirect("/admin?error=section");
  const { data: course } = await supabase.from("courses").select("id").eq("id", courseId).maybeSingle();
  if (!course) redirect("/admin?error=section-course");
  const { error } = await supabase.from("course_sections").insert({
    course_id: courseId, title, description, position,
  });
  if (error) redirect("/admin?error=section-save");
  revalidatePath("/admin");
  revalidatePath("/courses/" + courseId);
  redirect("/admin?section-saved=1");
}

export async function createCourseLesson(formData: FormData) {
  const { supabase } = await requireEditor();
  const sectionId = required(formData, "sectionId");
  const title = required(formData, "lessonTitle");
  const lessonType = required(formData, "lessonType");
  const bodyMarkdown = required(formData, "lessonBody").slice(0, 12000);
  const contentUrl = required(formData, "lessonUrl") || null;
  const duration = Number(formData.get("lessonDuration") ?? 0);
  const position = Number(formData.get("lessonPosition") ?? 0);
  const preview = required(formData, "lessonPreview") === "yes";
  const publish = required(formData, "lessonPublish") === "yes";
  const reviewed = required(formData, "lessonReviewed") === "yes";
  let validUrl = contentUrl === null;
  if (contentUrl) {
    try { validUrl = new URL(contentUrl).protocol === "https:"; } catch { validUrl = false; }
  }
  if (!/^[0-9a-f-]{36}$/i.test(sectionId) || !title || title.length > 180 ||
      !["text", "video", "external"].includes(lessonType) ||
      !Number.isInteger(duration) || duration < 0 || duration > 600 ||
      !Number.isInteger(position) || position < 0 || position > 1000 ||
      !validUrl || ((lessonType === "video" || lessonType === "external") && !contentUrl) ||
      (publish && !reviewed) || (!bodyMarkdown && !contentUrl)) {
    redirect("/admin?error=lesson");
  }
  const { data: section } = await supabase.from("course_sections").select("course_id").eq("id", sectionId).maybeSingle();
  if (!section) redirect("/admin?error=lesson-section");
  const { error } = await supabase.from("course_lessons").insert({
    section_id: sectionId, title, lesson_type: lessonType, body_markdown: bodyMarkdown,
    content_url: contentUrl, duration_minutes: duration, position, is_preview: preview, published: publish,
  });
  if (error) redirect("/admin?error=lesson-save");
  revalidatePath("/admin");
  revalidatePath("/courses/" + section.course_id);
  redirect("/admin?lesson-saved=1");
}


export async function publishTeacherLesson(formData: FormData) {
  const { supabase } = await requireEditor();
  const lessonId = required(formData, "lessonId");
  const preview = required(formData, "preview") === "yes";
  if (!/^[0-9a-f-]{36}$/i.test(lessonId)) redirect("/admin?error=lesson-review");
  const { data: lesson } = await supabase.from("course_lessons")
    .select("id,section_id,published,lesson_type,body_markdown,content_url")
    .eq("id", lessonId).eq("published", false).maybeSingle();
  let validResource = lesson?.content_url == null;
  if (lesson?.content_url) {
    try { validResource = new URL(lesson.content_url).protocol === "https:"; } catch { validResource = false; }
  }
  if (!lesson || (!lesson.body_markdown && !lesson.content_url) || !validResource ||
      ((lesson.lesson_type === "video" || lesson.lesson_type === "external") && !lesson.content_url)) {
    redirect("/admin?error=lesson-review");
  }
  const { data: section } = await supabase.from("course_sections")
    .select("course_id").eq("id", lesson.section_id).maybeSingle();
  if (!section) redirect("/admin?error=lesson-review");
  const { data: course } = await supabase.from("courses")
    .select("id,status").eq("id", section.course_id).eq("status", "published").maybeSingle();
  if (!course) redirect("/admin?error=course-not-published");
  const { error } = await supabase.from("course_lessons")
    .update({ published: true, is_preview: preview, updated_at: new Date().toISOString() })
    .eq("id", lessonId).eq("published", false);
  if (error) redirect("/admin?error=lesson-review");
  revalidatePath("/admin");
  revalidatePath("/teach");
  revalidatePath("/courses/" + course.id);
  redirect("/admin?lesson-published=1");
}

export async function updateOpportunityDraft(formData: FormData) {
  const { supabase } = await requireEditor();
  const id = required(formData, "id");
  const title = required(formData, "title");
  const summary = required(formData, "summary");
  const eligibility = required(formData, "eligibility");
  const noticeUrl = required(formData, "noticeUrl");
  const publicationDate = required(formData, "publicationDate") || null;
  const deadline = required(formData, "deadline") || null;
  const location = required(formData, "location") || null;
  const minimumQualification = required(formData, "minimumQualification") || null;
  const ageMinimum = required(formData, "ageMinimum");
  const ageMaximum = required(formData, "ageMaximum");
  const categories = required(formData, "eligibleCategories").split(",").map(v => v.trim()).filter(Boolean).slice(0, 12);
  if (!/^[0-9a-f-]{36}$/i.test(id) || !title || !summary || !eligibility || !httpsUrl(noticeUrl) ||
      (ageMinimum && (!Number.isInteger(Number(ageMinimum)) || Number(ageMinimum) < 0 || Number(ageMinimum) > 100)) ||
      (ageMaximum && (!Number.isInteger(Number(ageMaximum)) || Number(ageMaximum) < 0 || Number(ageMaximum) > 100)) ||
      (ageMinimum && ageMaximum && Number(ageMaximum) < Number(ageMinimum))) redirect("/admin?error=opportunity-edit");
  const { error } = await supabase.from("opportunities").update({
    title, summary, eligibility, official_notice_url: noticeUrl, publication_date: publicationDate,
    deadline, location, minimum_qualification: minimumQualification,
    age_minimum: ageMinimum ? Number(ageMinimum) : null,
    age_maximum: ageMaximum ? Number(ageMaximum) : null,
    eligible_categories: categories,
  }).eq("id", id).eq("status", "draft");
  if (error) redirect("/admin?error=opportunity-edit");
  revalidatePath("/admin"); redirect("/admin?saved=1");
}

export async function updateExamDraft(formData: FormData) {
  const { supabase } = await requireEditor();
  const id = required(formData, "examId");
  const title = required(formData, "title");
  const examName = required(formData, "examName");
  const eventType = required(formData, "eventType");
  const noticeUrl = required(formData, "noticeUrl");
  const eventDate = required(formData, "eventDate") || null;
  const publicationDate = required(formData, "publicationDate") || null;
  const dateStatus = required(formData, "dateStatus");
  if (!/^[0-9a-f-]{36}$/i.test(id) || !title || !examName || !eventType || !httpsUrl(noticeUrl) ||
      !["confirmed","tentative","notice_only"].includes(dateStatus) || (dateStatus !== "notice_only" && !eventDate))
    redirect("/admin?error=exam-edit");
  const { error } = await supabase.from("exam_events").update({
    title, exam_name: examName, event_type: eventType, official_notice_url: noticeUrl,
    event_date: eventDate, publication_date: publicationDate, date_status: dateStatus,
  }).eq("id", id).eq("status", "draft");
  if (error) redirect("/admin?error=exam-edit");
  revalidatePath("/admin"); redirect("/admin?exam-saved=1");
}

export async function updateScholarshipDraft(formData: FormData) {
  const { supabase } = await requireEditor();
  const id = required(formData, "scholarshipId");
  const title = required(formData, "title");
  const summary = required(formData, "summary");
  const eligibility = required(formData, "eligibility");
  const noticeUrl = required(formData, "noticeUrl");
  const publicationDate = required(formData, "publicationDate") || null;
  const deadline = required(formData, "deadline") || null;
  const location = required(formData, "location") || null;
  const minimumQualification = required(formData, "minimumQualification") || null;
  const ageMinimum = required(formData, "ageMinimum");
  const ageMaximum = required(formData, "ageMaximum");
  const categories = required(formData, "eligibleCategories").split(",").map(v => v.trim()).filter(Boolean).slice(0, 12);
  if (!/^[0-9a-f-]{36}$/i.test(id) || !title || !summary || !eligibility || !httpsUrl(noticeUrl) ||
      (ageMinimum && (!Number.isInteger(Number(ageMinimum)) || Number(ageMinimum) < 0 || Number(ageMinimum) > 100)) ||
      (ageMaximum && (!Number.isInteger(Number(ageMaximum)) || Number(ageMaximum) < 0 || Number(ageMaximum) > 100)) ||
      (ageMinimum && ageMaximum && Number(ageMaximum) < Number(ageMinimum))) redirect("/admin?error=scholarship-edit");
  const { error } = await supabase.from("scholarships").update({
    title, summary, eligibility, official_notice_url: noticeUrl, publication_date: publicationDate,
    deadline, location, minimum_qualification: minimumQualification,
    age_minimum: ageMinimum ? Number(ageMinimum) : null,
    age_maximum: ageMaximum ? Number(ageMaximum) : null,
    eligible_categories: categories,
  }).eq("id", id).eq("status", "draft");
  if (error) redirect("/admin?error=scholarship-edit");
  revalidatePath("/admin"); redirect("/admin?scholarship-saved=1");
}

export async function updateCourseDraft(formData: FormData) {
  const { supabase } = await requireEditor();
  const id = required(formData, "courseId");
  const title = required(formData, "title");
  const description = required(formData, "description");
  const subject = required(formData, "subject");
  const level = required(formData, "level");
  const deliveryMode = required(formData, "deliveryMode");
  const accessType = required(formData, "accessType");
  const priceInr = Number(required(formData, "priceInr") || "0");
  const enrollmentUrl = required(formData, "enrollmentUrl");
  if (!/^[0-9a-f-]{36}$/i.test(id) || !title || !description || !subject || !level ||
      !["self_paced","live","cohort"].includes(deliveryMode) || !["free","paid"].includes(accessType) ||
      !Number.isInteger(priceInr) || priceInr < 0 || (accessType === "free" && priceInr !== 0) ||
      (accessType === "paid" && priceInr < 1) || !httpsUrl(enrollmentUrl)) redirect("/admin?error=course-edit");
  const { error } = await supabase.from("courses").update({
    title, description, subject, level, delivery_mode: deliveryMode,
    access_type: accessType, price_inr: priceInr, enrollment_url: enrollmentUrl,
  }).eq("id", id).eq("status", "draft");
  if (error) redirect("/admin?error=course-edit");
  revalidatePath("/admin"); redirect("/admin?course-saved=1");
}


export async function correctPublishedEditorialRecord(formData: FormData) {
  const { supabase, userId } = await requireAdmin();
  const table = required(formData, "table");
  const id = required(formData, "id");
  const title = required(formData, "title");
  const noticeUrl = required(formData, "noticeUrl");
  const now = new Date().toISOString();
  if (!/^[0-9a-f-]{36}$/i.test(id) || !title || title.length > 180 || !httpsUrl(noticeUrl)) {
    redirect("/admin?error=published-edit");
  }

  let error: { message: string } | null = null;
  if (table === "opportunities" || table === "scholarships") {
    const summary = required(formData, "summary");
    const eligibility = required(formData, "eligibility");
    const location = required(formData, "location") || null;
    const publicationDate = required(formData, "publicationDate") || null;
    const deadline = required(formData, "deadline") || null;
    const minimumQualification = required(formData, "minimumQualification") || null;
    const ageMinimum = required(formData, "ageMinimum");
    const ageMaximum = required(formData, "ageMaximum");
    const categories = required(formData, "eligibleCategories").split(",").map((v) => v.trim()).filter(Boolean).slice(0, 12);
    if (!summary || !eligibility ||
      (ageMinimum && (!Number.isInteger(Number(ageMinimum)) || Number(ageMinimum) < 0 || Number(ageMinimum) > 100)) ||
      (ageMaximum && (!Number.isInteger(Number(ageMaximum)) || Number(ageMaximum) < 0 || Number(ageMaximum) > 100)) ||
      (ageMinimum && ageMaximum && Number(ageMaximum) < Number(ageMinimum))) redirect("/admin?error=published-edit");
    const values = {
      title, summary, eligibility, location, official_notice_url: noticeUrl,
      publication_date: publicationDate, deadline, minimum_qualification: minimumQualification,
      age_minimum: ageMinimum ? Number(ageMinimum) : null,
      age_maximum: ageMaximum ? Number(ageMaximum) : null,
      eligible_categories: categories, reviewed_by: userId, reviewed_at: now, updated_at: now,
    };
    if (table === "opportunities") {
      ({ error } = await supabase.from("opportunities").update(values).eq("id", id).in("status", ["published", "tentative"]));
      revalidatePath("/opportunities");
    } else {
      ({ error } = await supabase.from("scholarships").update(values).eq("id", id).in("status", ["published", "tentative"]));
      revalidatePath("/scholarships");
    }
  } else if (table === "exam_events") {
    const examName = required(formData, "examName");
    const eventType = required(formData, "eventType");
    const eventDate = required(formData, "eventDate") || null;
    const publicationDate = required(formData, "publicationDate") || null;
    const dateStatus = required(formData, "dateStatus");
    if (!examName || !eventType || !["confirmed", "tentative", "notice_only"].includes(dateStatus) ||
      (dateStatus !== "notice_only" && !eventDate)) redirect("/admin?error=published-edit");
    ({ error } = await supabase.from("exam_events").update({
      title, exam_name: examName, event_type: eventType, event_date: eventDate,
      date_status: dateStatus, publication_date: publicationDate,
      official_notice_url: noticeUrl, reviewed_by: userId, reviewed_at: now,
    }).eq("id", id).eq("status", "published"));
    revalidatePath("/calendar");
  } else if (table === "courses") {
    const description = required(formData, "description");
    const subject = required(formData, "subject");
    const level = required(formData, "level");
    const deliveryMode = required(formData, "deliveryMode");
    const accessType = required(formData, "accessType");
    const priceInr = Number(required(formData, "priceInr") || "0");
    const enrollmentUrl = required(formData, "enrollmentUrl");
    if (!description || !subject || !level || !["self_paced", "live", "cohort"].includes(deliveryMode) ||
      !["free", "paid"].includes(accessType) || !Number.isInteger(priceInr) || priceInr < 0 ||
      (accessType === "free" && priceInr !== 0) || (accessType === "paid" && priceInr < 1) ||
      !httpsUrl(enrollmentUrl)) redirect("/admin?error=published-edit");
    ({ error } = await supabase.from("courses").update({
      title, description, subject, level, delivery_mode: deliveryMode, access_type: accessType,
      price_inr: priceInr, enrollment_url: enrollmentUrl, reviewed_by: userId,
      reviewed_at: now, updated_at: now,
    }).eq("id", id).eq("status", "published"));
    revalidatePath("/courses");
    revalidatePath(`/courses/${id}`);
  } else {
    redirect("/admin?error=published-table");
  }

  if (error) redirect("/admin?error=published-edit");
  revalidatePath("/admin");
  redirect("/admin?published-edited=1");
}

export async function withdrawEditorialRecord(formData: FormData) {
  const { supabase, userId } = await requireAdmin();
  const table = required(formData, "table");
  const id = required(formData, "id");
  if (!/^[0-9a-f-]{36}$/i.test(id) || required(formData, "confirmed") !== "yes") {
    redirect("/admin?error=withdraw-review");
  }

  const now = new Date().toISOString();
  let error: { message: string } | null = null;

  if (table === "opportunities") {
    ({ error } = await supabase.from("opportunities").update({
      status: "withdrawn", reviewed_by: userId, reviewed_at: now, updated_at: now,
    }).eq("id", id).in("status", ["published", "tentative"]));
    revalidatePath("/opportunities");
  } else if (table === "scholarships") {
    ({ error } = await supabase.from("scholarships").update({
      status: "withdrawn", reviewed_by: userId, reviewed_at: now, updated_at: now,
    }).eq("id", id).in("status", ["published", "tentative"]));
    revalidatePath("/scholarships");
  } else if (table === "exam_events") {
    ({ error } = await supabase.from("exam_events").update({
      status: "withdrawn", reviewed_by: userId, reviewed_at: now,
    }).eq("id", id).eq("status", "published"));
    revalidatePath("/calendar");
  } else if (table === "courses") {
    ({ error } = await supabase.from("courses").update({
      status: "archived", reviewed_by: userId, reviewed_at: now, updated_at: now,
    }).eq("id", id).eq("status", "published"));
    revalidatePath("/courses");
    revalidatePath(`/courses/${id}`);
  } else {
    redirect("/admin?error=withdraw-table");
  }

  if (error) redirect("/admin?error=withdraw");
  revalidatePath("/admin");
  redirect("/admin?withdrawn=1");
}


export async function reviewEditorialSubmission(formData: FormData) {
  const { supabase } = await requireEditor();
  const id = required(formData, "reviewId");
  const decision = required(formData, "decision");
  const note = required(formData, "reviewerNote").slice(0, 1200);
  if (!/^[0-9a-f-]{36}$/i.test(id) || !["approved", "rejected"].includes(decision)) {
    redirect("/admin?error=editorial-review");
  }
  const { error } = await supabase.rpc("review_editorial_submission", {
    p_request_id: id,
    p_decision: decision,
    p_reviewer_note: note || null,
  });
  if (error) redirect("/admin?error=editorial-review");
  revalidatePath("/admin");
  revalidatePath("/opportunities");
  revalidatePath("/scholarships");
  revalidatePath("/calendar");
  revalidatePath("/courses");
  redirect("/admin?editorial-reviewed=1");
}

export async function permanentlyDeleteEditorialRecord(formData: FormData) {
  const { supabase } = await requireAdmin();
  const table = required(formData, "table");
  const id = required(formData, "id");
  if (!/^[0-9a-f-]{36}$/i.test(id) || required(formData, "confirmation") !== "DELETE") {
    redirect("/admin?error=hard-delete-confirmation");
  }

  let deleted = false;
  let error: { message: string } | null = null;
  if (table === "opportunities") {
    const result = await supabase.from("opportunities").delete().eq("id", id).in("status", ["withdrawn", "expired"]).select("id").maybeSingle();
    error = result.error;
    deleted = Boolean(result.data);
    revalidatePath("/opportunities");
  } else if (table === "scholarships") {
    const result = await supabase.from("scholarships").delete().eq("id", id).in("status", ["withdrawn", "expired"]).select("id").maybeSingle();
    error = result.error;
    deleted = Boolean(result.data);
    revalidatePath("/scholarships");
  } else if (table === "exam_events") {
    const result = await supabase.from("exam_events").delete().eq("id", id).eq("status", "withdrawn").select("id").maybeSingle();
    error = result.error;
    deleted = Boolean(result.data);
    revalidatePath("/calendar");
  } else if (table === "courses") {
    const result = await supabase.from("courses").delete().eq("id", id).eq("status", "archived").select("id").maybeSingle();
    error = result.error;
    deleted = Boolean(result.data);
    revalidatePath("/courses");
    revalidatePath(`/courses/${id}`);
  } else {
    redirect("/admin?error=hard-delete-table");
  }

  if (error || !deleted) redirect("/admin?error=hard-delete-blocked");
  revalidatePath("/admin");
  redirect("/admin?hard-deleted=1");
}


export async function reviewExamNoticeCandidate(formData: FormData) {
  const { supabase } = await requireEditor();
  const candidateId = required(formData, "candidateId");
  const decision = required(formData, "decision");
  const note = required(formData, "reviewerNote").slice(0, 1200);
  if (!/^[0-9a-f-]{36}$/i.test(candidateId) ||
      !["verified_official", "rejected"].includes(decision)) {
    redirect("/admin?error=exam-candidate-review");
  }
  const { error } = await supabase.rpc("review_exam_notice_candidate", {
    p_candidate_id: candidateId,
    p_decision: decision,
    p_note: note || null,
  });
  if (error) redirect("/admin?error=exam-candidate-review");
  revalidatePath("/admin");
  redirect("/admin?exam-candidate-reviewed=1");
}
