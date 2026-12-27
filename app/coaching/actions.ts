"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function text(form: FormData, key: string, max = 500) {
  return String(form.get(key) ?? "").trim().slice(0, max);
}
function slugify(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
}
async function signedIn() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub ? String(data.claims.sub) : null;
  if (error || !userId) redirect("/login?next=%2Fcoaching%2Fdashboard");
  return { supabase, userId };
}

export async function registerCoachingCentre(form: FormData) {
  const { supabase, userId } = await signedIn();
  const { data: existingCentre } = await supabase.from("coaching_centres").select("id").eq("owner_id", userId).limit(1).maybeSingle();
  if (existingCentre) redirect("/coaching/dashboard?error=This+account+already+manages+a+coaching+centre");
  const name = text(form, "name", 160);
  const email = text(form, "contact_email", 254).toLowerCase();
  const phone = text(form, "phone", 24);
  const address = text(form, "address", 500);
  const city = text(form, "city", 100);
  const state = text(form, "state", 100);
  const pincode = text(form, "pincode", 10);
  const description = text(form, "description", 4000);
  const website = text(form, "website_url", 300);
  const logo = text(form, "logo_url", 500);
  const modes = form.getAll("delivery_modes").map(String).filter((v) => ["online", "offline", "hybrid"].includes(v));
  const exams = form.getAll("exam_categories").map(String).map((v) => v.slice(0, 60)).filter(Boolean).slice(0, 12);
  if (name.length < 2 || !email.includes("@") || phone.length < 7 || address.length < 5 || !city || !state || !/^\d{5,10}$/.test(pincode) || modes.length === 0) {
    redirect("/coaching/register?error=Please+complete+all+required+fields");
  }
  const slug = slugify(name) || "coaching-centre";
  const { error } = await supabase.from("coaching_centres").insert({
    owner_id: userId, name, slug, description, contact_email: email, phone,
    address, city, state, pincode, delivery_modes: [...new Set(modes)], exam_categories: exams,
    website_url: website.startsWith("https://") ? website : null,
    logo_url: logo.startsWith("https://") ? logo : null,
  });
  if (error) redirect("/coaching/register?error=" + encodeURIComponent(error.code === "23505" ? "A centre with a similar name is already registered. Contact support to resolve the listing." : "We could not submit this application. Please check the details and try again."));
  revalidatePath("/coaching");
  redirect("/coaching/dashboard?submitted=1");
}

export async function addCoachingCourse(form: FormData) {
  const { supabase, userId } = await signedIn();
  const centreId = text(form, "centre_id", 80);
  const title = text(form, "title", 180);
  const exam = text(form, "exam_category", 100);
  const mode = text(form, "delivery_mode", 20);
  const fee = Number(text(form, "fee_inr", 12));
  if (!centreId || title.length < 3 || !exam || !["online", "offline", "hybrid"].includes(mode) || !Number.isInteger(fee) || fee < 0 || fee > 10000000) {
    redirect("/coaching/dashboard?error=Please+check+the+course+details");
  }
  const { data: centre } = await supabase.from("coaching_centres").select("id").eq("id", centreId).eq("owner_id", userId).eq("verification_status", "verified").maybeSingle();
  if (!centre) redirect("/coaching/dashboard?error=Your+centre+must+be+verified+before+adding+courses");
  const { error } = await supabase.from("coaching_courses").insert({
    centre_id: centreId, title, description: text(form, "description", 3000),
    exam_category: exam, subject: text(form, "subject", 100), level: text(form, "level", 100),
    delivery_mode: mode, fee_inr: fee, duration: text(form, "duration", 100), status: "pending_review",
  });
  if (error) redirect("/coaching/dashboard?error=Course+could+not+be+submitted");
  revalidatePath("/coaching");
  revalidatePath("/coaching/dashboard");
  redirect("/coaching/dashboard?courseSubmitted=1");
}

export async function submitCoachingEnquiry(form: FormData) {
  const { supabase, userId } = await signedIn();
  const centreId = text(form, "centre_id", 80);
  const courseId = text(form, "course_id", 80) || null;
  const name = text(form, "student_name", 120);
  const email = text(form, "email", 254).toLowerCase();
  const phone = text(form, "phone", 24);
  const message = text(form, "message", 1500);
  if (!centreId || name.length < 2 || !email.includes("@") || phone.length < 7) redirect("/coaching?error=Please+complete+the+enquiry+details");
  const { error } = await supabase.from("coaching_enquiries").insert({ centre_id: centreId, course_id: courseId, student_id: userId, student_name: name, email, phone, message });
  if (error) redirect("/coaching?error=Your+enquiry+could+not+be+sent");
  revalidatePath("/coaching/dashboard");
  redirect("/coaching?enquiry=sent");
}

export async function reviewCoachingCentre(form: FormData) {
  const { supabase, userId } = await signedIn();
  const { data: role } = await supabase.from("user_roles").select("role").eq("user_id", userId).eq("role", "admin").maybeSingle();
  if (!role) redirect("/admin");
  const id = text(form, "centre_id", 80);
  const decision = text(form, "decision", 20);
  const note = text(form, "reviewer_note", 1000);
  if (!id || !["verified", "rejected"].includes(decision)) redirect("/admin/coaching?error=Invalid+review+action");
  const { error } = await supabase.from("coaching_centres").update({
    verification_status: decision,
    publication_status: decision === "verified" ? "published" : "unpublished",
    reviewer_note: note || null, reviewed_by: userId, reviewed_at: new Date().toISOString(),
  }).eq("id", id);
  if (error) redirect("/admin/coaching?error=Review+could+not+be+saved");
  revalidatePath("/coaching");
  revalidatePath("/admin/coaching");
}

export async function updateCoachingEnquiry(form: FormData) {
  const { supabase, userId } = await signedIn();
  const id = text(form, "enquiry_id", 80);
  const status = text(form, "status", 20);
  if (!id || !["new", "contacted", "closed"].includes(status)) redirect("/coaching/dashboard");
  const { data: centre } = await supabase.from("coaching_centres").select("id").eq("owner_id", userId).maybeSingle();
  if (!centre) redirect("/coaching/dashboard");
  await supabase.from("coaching_enquiries").update({ status }).eq("id", id).eq("centre_id", centre.id);
  revalidatePath("/coaching/dashboard");
}

export async function updateCoachingCentre(form: FormData) {
  const { supabase, userId } = await signedIn();
  const id = text(form, "centre_id", 80);
  const name = text(form, "name", 160);
  const email = text(form, "contact_email", 254).toLowerCase();
  const phone = text(form, "phone", 24);
  const address = text(form, "address", 500);
  const city = text(form, "city", 100);
  const state = text(form, "state", 100);
  const pincode = text(form, "pincode", 10);
  if (!id || name.length < 2 || !email.includes("@") || phone.length < 7 || address.length < 5 || !city || !state || !/^\d{5,10}$/.test(pincode)) redirect("/coaching/dashboard?error=Please+check+the+centre+profile+fields");
  const { error } = await supabase.from("coaching_centres").update({
    name, contact_email: email, phone, address, city, state, pincode,
    description: text(form, "description", 4000),
    website_url: text(form, "website_url", 300).startsWith("https://") ? text(form, "website_url", 300) : null,
    logo_url: text(form, "logo_url", 500).startsWith("https://") ? text(form, "logo_url", 500) : null,
  }).eq("id", id).eq("owner_id", userId);
  if (error) redirect("/coaching/dashboard?error=Profile+could+not+be+updated");
  revalidatePath("/coaching");
  revalidatePath("/coaching/dashboard");
  redirect("/coaching/dashboard?profileUpdated=1");
}

export async function reviewCoachingCourse(form: FormData) {
  const { supabase, userId } = await signedIn();
  const { data: role } = await supabase.from("user_roles").select("role").eq("user_id", userId).eq("role", "admin").maybeSingle();
  if (!role) redirect("/admin");
  const id = text(form, "course_id", 80);
  const decision = text(form, "decision", 20);
  if (!id || !["published", "rejected"].includes(decision)) redirect("/admin/coaching");
  const { error } = await supabase.from("coaching_courses").update({ status: decision }).eq("id", id);
  if (error) redirect("/admin/coaching?error=Course+review+could+not+be+saved");
  revalidatePath("/coaching");
  revalidatePath("/admin/coaching");
}

async function ownedCentre(form: FormData, supabase: Awaited<ReturnType<typeof createClient>>, userId: string) {
  const centreId = text(form, "centre_id", 80);
  if (!centreId) redirect("/coaching/dashboard");
  const { data } = await supabase.from("coaching_centres").select("id,verification_status").eq("id", centreId).eq("owner_id", userId).maybeSingle();
  if (!data) redirect("/coaching/dashboard?error=Centre+access+could+not+be+verified");
  return data;
}

export async function addCoachingBatch(form: FormData) {
  const { supabase, userId } = await signedIn();
  const centre = await ownedCentre(form, supabase, userId);
  const title = text(form, "title", 160);
  const start = text(form, "start_date", 10) || null;
  const end = text(form, "end_date", 10) || null;
  const capacity = Number(text(form, "capacity", 8)) || null;
  if (title.length < 2 || (start && end && end < start) || (capacity !== null && (!Number.isInteger(capacity) || capacity < 1))) redirect("/coaching/dashboard?error=Check+the+batch+details");
  const { error } = await supabase.from("coaching_batches").insert({ centre_id: centre.id, title, start_date: start, end_date: end, capacity, timetable: text(form, "timetable", 1200), status: "active" });
  if (error) redirect("/coaching/dashboard?error=Batch+could+not+be+created");
  revalidatePath("/coaching/dashboard");
}

export async function addCoachingStudent(form: FormData) {
  const { supabase, userId } = await signedIn();
  const centre = await ownedCentre(form, supabase, userId);
  const fullName = text(form, "full_name", 120);
  const email = text(form, "email", 254).toLowerCase();
  const phone = text(form, "phone", 24);
  const batchId = text(form, "batch_id", 80) || null;
  if (fullName.length < 2 || !email.includes("@") || phone.length < 7) redirect("/coaching/dashboard?error=Check+the+student+details");
  if (batchId) {
    const { data: batch } = await supabase.from("coaching_batches").select("id").eq("id", batchId).eq("centre_id", centre.id).maybeSingle();
    if (!batch) redirect("/coaching/dashboard?error=Selected+batch+does+not+belong+to+your+centre");
  }
  const { error } = await supabase.from("coaching_students").insert({ centre_id: centre.id, batch_id: batchId, full_name: fullName, email, phone });
  if (error) redirect("/coaching/dashboard?error=Student+could+not+be+added.+Check+whether+the+email+is+already+registered.");
  revalidatePath("/coaching/dashboard");
}

export async function addCoachingStaff(form: FormData) {
  const { supabase, userId } = await signedIn();
  const centre = await ownedCentre(form, supabase, userId);
  const fullName = text(form, "full_name", 120);
  const email = text(form, "email", 254).toLowerCase();
  if (fullName.length < 2 || !email.includes("@")) redirect("/coaching/dashboard?error=Check+the+staff+details");
  const { error } = await supabase.from("coaching_staff").insert({ centre_id: centre.id, full_name: fullName, email, phone: text(form, "phone", 24) || null, designation: text(form, "designation", 100) || "Faculty" });
  if (error) redirect("/coaching/dashboard?error=Staff+record+could+not+be+added");
  revalidatePath("/coaching/dashboard");
}

export async function markCoachingAttendance(form: FormData) {
  const { supabase, userId } = await signedIn();
  const centre = await ownedCentre(form, supabase, userId);
  const studentId = text(form, "student_id", 80);
  const date = text(form, "session_date", 10);
  const status = text(form, "status", 20);
  if (!studentId || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !["present", "absent", "late", "excused"].includes(status)) redirect("/coaching/dashboard?error=Invalid+attendance+entry");
  const { data: student } = await supabase.from("coaching_students").select("id,batch_id").eq("id", studentId).eq("centre_id", centre.id).maybeSingle();
  if (!student) redirect("/coaching/dashboard?error=Student+not+found");
  const { error } = await supabase.from("coaching_attendance").upsert({ centre_id: centre.id, batch_id: student.batch_id, student_id: student.id, session_date: date, status, marked_by: userId, marked_at: new Date().toISOString() }, { onConflict: "student_id,session_date" });
  if (error) redirect("/coaching/dashboard?error=Attendance+could+not+be+saved");
  revalidatePath("/coaching/dashboard");
}

export async function addCoachingFee(form: FormData) {
  const { supabase, userId } = await signedIn();
  const centre = await ownedCentre(form, supabase, userId);
  const studentId = text(form, "student_id", 80);
  const amount = Number(text(form, "amount_inr", 12));
  if (!studentId || !Number.isInteger(amount) || amount <= 0 || amount > 10000000) redirect("/coaching/dashboard?error=Enter+a+valid+fee+amount");
  const { data: student } = await supabase.from("coaching_students").select("id").eq("id", studentId).eq("centre_id", centre.id).maybeSingle();
  if (!student) redirect("/coaching/dashboard?error=Student+not+found");
  const { error } = await supabase.from("coaching_fee_records").insert({ centre_id: centre.id, student_id: student.id, amount_inr: amount, due_date: text(form, "due_date", 10) || null, notes: text(form, "notes", 500) });
  if (error) redirect("/coaching/dashboard?error=Fee+record+could+not+be+created");
  revalidatePath("/coaching/dashboard");
}

export async function updateCoachingFeeStatus(form: FormData) {
  const { supabase, userId } = await signedIn();
  const centre = await ownedCentre(form, supabase, userId);
  const id = text(form, "fee_id", 80);
  const status = text(form, "status", 20);
  if (!id || !["due", "paid", "waived"].includes(status)) redirect("/coaching/dashboard");
  const { error } = await supabase.from("coaching_fee_records").update({ status, paid_at: status === "paid" ? new Date().toISOString() : null, payment_reference: text(form, "payment_reference", 180) || null }).eq("id", id).eq("centre_id", centre.id);
  if (error) redirect("/coaching/dashboard?error=Fee+status+could+not+be+updated");
  revalidatePath("/coaching/dashboard");
}

export async function publishCoachingAnnouncement(form: FormData) {
  const { supabase, userId } = await signedIn();
  const centre = await ownedCentre(form, supabase, userId);
  const title = text(form, "title", 160);
  const body = text(form, "body", 3000);
  if (title.length < 3 || body.length < 3) redirect("/coaching/dashboard?error=Announcement+needs+a+title+and+message");
  const { error } = await supabase.from("coaching_announcements").insert({ centre_id: centre.id, title, body, audience: "students", published_at: new Date().toISOString(), created_by: userId });
  if (error) redirect("/coaching/dashboard?error=Announcement+could+not+be+published");
  revalidatePath("/coaching/dashboard");
}

export async function addCoachingLiveSession(form: FormData) {
  const { supabase, userId } = await signedIn();
  const centre = await ownedCentre(form, supabase, userId);
  const title = text(form, "title", 180);
  const start = new Date(text(form, "starts_at", 40) + "+05:30");
  const end = new Date(text(form, "ends_at", 40) + "+05:30");
  const meetingUrl = text(form, "meeting_url", 500);
  const batchId = text(form, "batch_id", 80) || null;
  if (title.length < 3 || Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start || !meetingUrl.startsWith("https://")) redirect("/coaching/dashboard?error=Check+the+live+session+details");
  if (batchId) {
    const { data: batch } = await supabase.from("coaching_batches").select("id").eq("id", batchId).eq("centre_id", centre.id).maybeSingle();
    if (!batch) redirect("/coaching/dashboard?error=Selected+batch+does+not+belong+to+your+centre");
  }
  const { error } = await supabase.from("coaching_live_sessions").insert({ centre_id: centre.id, batch_id: batchId, title, starts_at: start.toISOString(), ends_at: end.toISOString(), meeting_url: meetingUrl, status: "scheduled" });
  if (error) redirect("/coaching/dashboard?error=Live+session+could+not+be+scheduled");
  revalidatePath("/coaching/dashboard");
}

export async function linkCoachingStudent(form: FormData) {
  const { supabase } = await signedIn();
  const centreId = text(form, "centre_id", 80);
  if (!centreId) redirect("/coaching/student?error=Select+a+coaching+centre");
  const { data, error } = await supabase.rpc("link_coaching_student", { p_centre_id: centreId });
  if (error || data !== true) redirect("/coaching/student?error=No+matching+student+record+was+found+for+your+signed-in+email");
  revalidatePath("/coaching/student");
  redirect("/coaching/student?linked=1");
}

export async function requestCoachingPromotion(form: FormData) {
  const { supabase, userId } = await signedIn();
  const centre = await ownedCentre(form, supabase, userId);
  const packageName = text(form, "package", 30);
  if (centre.verification_status !== "verified" || !["featured_7_days", "featured_30_days"].includes(packageName)) redirect("/coaching/dashboard?error=Featured+placement+is+available+after+verification");
  const { error } = await supabase.from("coaching_promotion_requests").insert({ centre_id: centre.id, package: packageName, owner_note: text(form, "owner_note", 800), status: "pending" });
  if (error) redirect("/coaching/dashboard?error=Featured+placement+request+could+not+be+submitted");
  revalidatePath("/coaching/dashboard");
  redirect("/coaching/dashboard?promotionRequested=1");
}

export async function reviewCoachingPromotion(form: FormData) {
  const { supabase, userId } = await signedIn();
  const { data: role } = await supabase.from("user_roles").select("role").eq("user_id", userId).eq("role", "admin").maybeSingle();
  if (!role) redirect("/admin");
  const id = text(form, "request_id", 80);
  const decision = text(form, "decision", 20);
  const note = text(form, "admin_note", 800);
  if (!id || !["approved", "rejected"].includes(decision)) redirect("/admin/coaching");
  const { data: request } = await supabase.from("coaching_promotion_requests").select("id,centre_id,package").eq("id", id).eq("status", "pending").maybeSingle();
  if (!request) redirect("/admin/coaching?error=Promotion+request+not+found");
  const { error } = await supabase.from("coaching_promotion_requests").update({ status: decision, admin_note: note || null, reviewed_by: userId, reviewed_at: new Date().toISOString() }).eq("id", id);
  if (error) redirect("/admin/coaching?error=Promotion+review+could+not+be+saved");
  if (decision === "approved") {
    const days = request.package === "featured_30_days" ? 30 : 7;
    const until = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
    const { error: featureError } = await supabase.from("coaching_centres").update({ featured_until: until }).eq("id", request.centre_id);
    if (featureError) redirect("/admin/coaching?error=Featured+placement+could+not+be+activated");
  }
  revalidatePath("/coaching");
  revalidatePath("/coaching/dashboard");
  revalidatePath("/admin/coaching");
}

export async function addCoachingResource(form: FormData) {
  const { supabase, userId } = await signedIn();
  const centre = await ownedCentre(form, supabase, userId);
  const title = text(form, "title", 180);
  const resourceUrl = text(form, "resource_url", 800);
  const type = text(form, "resource_type", 30);
  const batchId = text(form, "batch_id", 80) || null;
  const courseId = text(form, "course_id", 80) || null;
  if (title.length < 3 || !resourceUrl.startsWith("https://") || !["recorded_video","study_notes","practice_test","other"].includes(type)) redirect("/coaching/dashboard?error=Check+the+learning+resource+details");
  if (batchId) {
    const { data } = await supabase.from("coaching_batches").select("id").eq("id", batchId).eq("centre_id", centre.id).maybeSingle();
    if (!data) redirect("/coaching/dashboard?error=Selected+batch+does+not+belong+to+your+centre");
  }
  if (courseId) {
    const { data } = await supabase.from("coaching_courses").select("id").eq("id", courseId).eq("centre_id", centre.id).maybeSingle();
    if (!data) redirect("/coaching/dashboard?error=Selected+course+does+not+belong+to+your+centre");
  }
  const { error } = await supabase.from("coaching_learning_resources").insert({ centre_id: centre.id, batch_id: batchId, course_id: courseId, title, description: text(form, "description", 1500), resource_type: type, resource_url: resourceUrl, created_by: userId });
  if (error) redirect("/coaching/dashboard?error=Learning+resource+could+not+be+published");
  revalidatePath("/coaching/dashboard");
  revalidatePath("/coaching/student");
}
