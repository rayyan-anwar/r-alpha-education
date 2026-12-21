import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
type PartnerQuestion = { prompt: string; options: string[]; correct_answer: string; explanation?: string; marks?: number; negative_marks?: number; difficulty?: string };
function isHttps(value: unknown): value is string { return typeof value === "string" && /^https:\/\//i.test(value) && value.length <= 2048; }

export async function GET() {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub ? String(claims.claims.sub) : null;
  const now = new Date().toISOString();
  const [practiceAds, reviewPermission, adminPermission] = await Promise.all([
    supabase.from("ad_campaigns").select("id,sponsor_name,headline,body,image_url,click_url,placement").eq("status", "approved").eq("placement", "practice_top").lte("starts_at", now).or("ends_at.is.null,ends_at.gt." + now).limit(3),
    userId ? supabase.rpc("can_review_partner_submissions") : Promise.resolve({ data: false, error: null }),
    userId ? supabase.rpc("can_manage_ad_campaigns") : Promise.resolve({ data: false, error: null })
  ]);
  if (practiceAds.error) return NextResponse.json({ error: "Sponsored placements are temporarily unavailable." }, { status: 503 });
  const canReview = Boolean(reviewPermission.data);
  const canManageAds = Boolean(adminPermission.data);
  const submissions = userId ? await supabase.from("partner_question_submissions").select("id,provider_name,title,status,reviewer_note,created_at").order("created_at", { ascending: false }).limit(50) : { data: [], error: null };
  const [eventRows, adInquiries] = canManageAds ? await Promise.all([supabase.from("ad_events").select("event_type").limit(5000), supabase.from("ad_inquiries").select("id,organization,contact_name,email,placement,budget_range,status,created_at").order("created_at", { ascending: false }).limit(50)]) : [{ data: [], error: null }, { data: [], error: null }];
  return NextResponse.json({ ads: practiceAds.data ?? [], submissions: submissions.data ?? [], canReview, canManageAds, events: eventRows.data ?? [], adInquiries: adInquiries.data ?? [] });
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  let body: Record<string, unknown>;
  try { const value: unknown = await request.json(); if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Invalid"); body = value as Record<string, unknown>; }
  catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }

  if (body.action === "submit_ad_inquiry") {
    const organization = String(body.organization ?? "").trim();
    const contactName = String(body.contactName ?? "").trim();
    const email = String(body.email ?? "").trim();
    const placement = String(body.placement ?? "");
    const budgetRange = String(body.budgetRange ?? "discuss");
    if (organization.length < 2 || contactName.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !["practice_top"].includes(placement) || !["under_5000", "5000_25000", "25000_100000", "above_100000", "discuss"].includes(budgetRange)) return NextResponse.json({ error: "Complete the advertiser details with a valid email and placement." }, { status: 400 });
    const { error } = await supabase.from("ad_inquiries").insert({ organization, contact_name: contactName, email, website: isHttps(body.website) ? body.website : null, placement, budget_range: budgetRange, message: String(body.message ?? "").slice(0, 1000) });
    if (error) return NextResponse.json({ error: "Could not submit the advertising enquiry." }, { status: 400 });
    return NextResponse.json({ submitted: true }, { status: 201 });
  }

  if (body.action === "record_ad_event") {
    const { error } = await supabase.rpc("record_ad_event", { p_campaign_id: String(body.campaignId ?? ""), p_event_type: String(body.eventType ?? ""), p_placement: String(body.placement ?? ""), p_session_key: String(body.sessionKey ?? "") });
    if (error) return NextResponse.json({ error: "Ad event could not be recorded." }, { status: 400 });
    return NextResponse.json({ recorded: true });
  }

  const { data: claims, error: authError } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub ? String(claims.claims.sub) : null;
  if (authError || !userId) return NextResponse.json({ error: "Sign in to submit a question set." }, { status: 401 });
  const { data: allowed, error: limitError } = await supabase.rpc("consume_api_rate_limit", { p_bucket: "question_bank_actions" });
  if (limitError || !allowed) return NextResponse.json({ error: "Too many requests. Wait one minute and try again." }, { status: 429 });

  if (body.action === "submit_partner_questions") {
    const questions = body.questions as PartnerQuestion[];
    const providerName = String(body.providerName ?? "").trim();
    const title = String(body.title ?? "").trim();
    const email = String(body.contactEmail ?? "").trim();
    const website = body.providerWebsite;
    const sourceUrl = body.sourceUrl;
    const licenceType = String(body.licenceType ?? "");
    if (providerName.length < 2 || providerName.length > 120 || title.length < 3 || title.length > 180 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !isHttps(website) || !isHttps(sourceUrl) || !["owned", "written_permission", "public_domain", "official_reuse_policy"].includes(licenceType) || body.licenceConfirmed !== true || !Array.isArray(questions) || questions.length < 1 || questions.length > 200 || JSON.stringify(questions).length > 700000) return NextResponse.json({ error: "Complete the provider, source, licence and question details. A pack must contain 1–200 questions." }, { status: 400 });
    for (const [index, question] of questions.entries()) {
      if (!question || typeof question.prompt !== "string" || !question.prompt.trim() || question.prompt.length > 12000 || !Array.isArray(question.options) || question.options.length < 2 || question.options.length > 8 || question.options.some((option) => typeof option !== "string" || !option.trim() || option.length > 1000) || typeof question.correct_answer !== "string" || !question.options.includes(question.correct_answer) || (question.explanation && question.explanation.length > 4000) || (question.marks !== undefined && (!Number.isFinite(Number(question.marks)) || Number(question.marks) < 0 || Number(question.marks) > 100)) || (question.negative_marks !== undefined && (!Number.isFinite(Number(question.negative_marks)) || Number(question.negative_marks) < 0 || Number(question.negative_marks) > 100))) return NextResponse.json({ error: "Question " + (index + 1) + " has an invalid prompt, options or answer key." }, { status: 400 });
    }
    const { error } = await supabase.from("partner_question_submissions").insert({ submitted_by: userId, provider_name: providerName, provider_website: website, contact_email: email, title, catalog_node_id: String(body.catalogNodeId ?? ""), source_url: sourceUrl, licence_type: licenceType, licence_confirmed: true, questions });
    if (error) return NextResponse.json({ error: "Could not submit the question pack. Check the selected education category." }, { status: 400 });
    return NextResponse.json({ submitted: true }, { status: 201 });
  }

  if (body.action === "review_partner_submission") {
    const { data, error } = await supabase.rpc("review_partner_question_submission", { p_submission_id: String(body.submissionId ?? ""), p_decision: String(body.decision ?? ""), p_note: String(body.note ?? "") });
    if (error) return NextResponse.json({ error: error.message }, { status: 403 });
    return NextResponse.json({ reviewed: true, bankId: data ?? null });
  }

  if (body.action === "create_ad_campaign") {
    const sponsorName = String(body.sponsorName ?? "").trim();
    const headline = String(body.headline ?? "").trim();
    const clickUrl = body.clickUrl;
    const placement = String(body.placement ?? "");
    if (sponsorName.length < 2 || headline.length < 3 || !isHttps(clickUrl) || !["practice_top", "course_inline", "results_bottom"].includes(placement) || (body.imageUrl && !isHttps(body.imageUrl))) return NextResponse.json({ error: "Enter a sponsor, headline, HTTPS destination and valid placement." }, { status: 400 });
    const { error } = await supabase.from("ad_campaigns").insert({ sponsor_name: sponsorName, headline, body: String(body.body ?? "").slice(0, 360), image_url: body.imageUrl || null, click_url: clickUrl, placement, status: "approved", starts_at: new Date().toISOString(), created_by: userId, approved_by: userId, approved_at: new Date().toISOString() });
    if (error) return NextResponse.json({ error: "Only an administrator can publish ad campaigns." }, { status: 403 });
    return NextResponse.json({ created: true }, { status: 201 });
  }
  return NextResponse.json({ error: "Unknown action." }, { status: 400 });
}
