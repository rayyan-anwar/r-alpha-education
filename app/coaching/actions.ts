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
  const name = text(form, "name", 160);
  const email = text(form, "contact_email", 254).toLowerCase();
  const phone = text(form, "phone", 24);
  const address = text(form, "address", 500);
  const city = text(form, "city", 100);
  const state = text(form, "state", 100);
  const pincode = text(form, "pincode", 10);
  const description = text(form, "description", 4000);
  const website = text(form, "website_url", 300);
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
  if (!id || name.length < 2 || !email.includes("@") || phone.length < 7 || address.length < 5 || !city || !state || !/^\\d{5,10}$/.test(pincode)) redirect("/coaching/dashboard?error=Please+check+the+centre+profile+fields");
  const { error } = await supabase.from("coaching_centres").update({
    name, contact_email: email, phone, address, city, state, pincode,
    description: text(form, "description", 4000),
    website_url: text(form, "website_url", 300).startsWith("https://") ? text(form, "website_url", 300) : null,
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
