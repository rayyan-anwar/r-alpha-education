import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
export const dynamic = "force-dynamic";
export async function GET(request: NextRequest) {
 const supabase = await createClient();
 const { data: claims } = await supabase.auth.getClaims();
 const userId = claims?.claims?.sub ? String(claims.claims.sub) : null;
 const bankId = request.nextUrl.searchParams.get("bankId");
 const [catalogue, banks] = await Promise.all([
  supabase.from("education_catalog_nodes").select("id,parent_id,node_type,slug,title,sort_order").eq("is_active", true).order("sort_order").order("title").limit(1500),
  userId
    ? supabase.from("question_banks").select("id,catalog_node_id,title,slug,description,question_mode,difficulty,duration_minutes,negative_marks,status").or("status.eq.published,created_by.eq." + userId).order("title").limit(500)
    : supabase.from("question_banks").select("id,catalog_node_id,title,slug,description,question_mode,difficulty,duration_minutes,negative_marks,status").eq("status", "published").order("title").limit(500)
 ]);
 if (catalogue.error || banks.error) return NextResponse.json({ error: "Question catalogue is temporarily unavailable." }, { status: 503 });
 let questions: unknown[] = [];
 if (bankId) {
  const result = await supabase.from("question_items").select("id,bank_id,catalog_node_id,prompt,question_type,options,marks,negative_marks,difficulty,source_type,source_reference,source_url").eq("bank_id", bankId).eq("status", "published").order("created_at").limit(200);
  if (result.error) return NextResponse.json({ error: "Could not load this question set." }, { status: 503 });
  questions = result.data ?? [];
 }
 return NextResponse.json({ catalogue: catalogue.data ?? [], banks: banks.data ?? [], questions });
}
export async function POST(request: NextRequest) {
 const supabase = await createClient();
 const { data: claims, error: authError } = await supabase.auth.getClaims();
 const userId = claims?.claims?.sub ? String(claims.claims.sub) : null;
 if (authError || !userId) return NextResponse.json({ error: "Sign in to create content or submit an attempt." }, { status: 401 });
 const { data: allowed, error: limitError } = await supabase.rpc("consume_api_rate_limit", { p_bucket: "question_bank_actions" });
 if (limitError || !allowed) return NextResponse.json({ error: "Too many requests. Wait one minute and try again." }, { status: 429 });
 let body: Record<string, unknown>;
 try { const value: unknown = await request.json(); if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Invalid"); body = value as Record<string, unknown>; }
 catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }
 if (body.action === "create_bank") {
  const title = String(body.title ?? "").trim(); const slug = String(body.slug ?? "").trim().toLowerCase(); const catalogNodeId = String(body.catalogNodeId ?? "");
  if (!title || !/^[a-z0-9]+(?:[-_][a-z0-9]+)*$/.test(slug) || !catalogNodeId) return NextResponse.json({ error: "Enter a title, valid slug and category." }, { status: 400 });
  const durationMinutes = body.durationMinutes == null || body.durationMinutes === "" ? null : Number(body.durationMinutes); const negativeMarks = Number(body.negativeMarks ?? 0); if ((durationMinutes !== null && (!Number.isInteger(durationMinutes) || durationMinutes < 1 || durationMinutes > 600)) || !Number.isFinite(negativeMarks) || negativeMarks < 0 || negativeMarks > 100) return NextResponse.json({ error: "Enter a valid time limit (1–600 minutes) and negative marks (0–100)." }, { status: 400 });
  const { data, error } = await supabase.from("question_banks").insert({ catalog_node_id: catalogNodeId, title, slug, description: String(body.description ?? ""), duration_minutes: durationMinutes, negative_marks: negativeMarks, created_by: userId }).select("id,catalog_node_id,title,slug,description,question_mode,difficulty,duration_minutes,negative_marks,status").single();
  if (error || !data) return NextResponse.json({ error: error?.message ?? "Could not create bank." }, { status: 400 });
  return NextResponse.json({ bank: data }, { status: 201 });
 }
 if (body.action === "save_question") {
  const options = Array.isArray(body.options) ? body.options.map(String) : []; const correctAnswer = String(body.correctAnswer ?? "");
  if (!body.bankId || !body.catalogNodeId || !String(body.prompt ?? "").trim() || !options.length || !options.includes(correctAnswer)) return NextResponse.json({ error: "Complete the question, options and correct answer." }, { status: 400 });
  const { data: bank, error: bankError } = await supabase.from("question_banks").select("negative_marks").eq("id", String(body.bankId)).single();
  if (bankError || !bank) return NextResponse.json({ error: "Question bank not found or not accessible." }, { status: 404 });
  const { data, error } = await supabase.rpc("save_question_item", { p_question_id: null, p_bank_id: String(body.bankId), p_catalog_node_id: String(body.catalogNodeId), p_prompt: String(body.prompt), p_question_type: "mcq", p_options: options.map((label, index) => ({ id: String(index), label })), p_correct_answer: { value: correctAnswer }, p_marks: Number(body.marks ?? 1), p_negative_marks: Number(body.negativeMarks ?? bank.negative_marks), p_difficulty: String(body.difficulty ?? "medium"), p_explanation: String(body.explanation ?? ""), p_source_type: "teacher_created", p_source_reference: null, p_source_url: null });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ questionId: data }, { status: 201 });
 }
 if (body.action === "submit_attempt") {
  if (!body.bankId || !Array.isArray(body.answers)) return NextResponse.json({ error: "Invalid attempt." }, { status: 400 });
  const { data, error } = await supabase.rpc("submit_question_attempt", { p_bank_id: String(body.bankId), p_answers: body.answers, p_duration_seconds: Number(body.durationSeconds ?? 0) });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ result: data }, { status: 201 });
 }
 if (body.action === "submit_for_review") {
  const bankId = String(body.bankId ?? "");
  const { data, error } = await supabase.rpc("submit_question_bank_review", { p_bank_id: bankId });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ submitted: true, reviewId: data });
 }
 return NextResponse.json({ error: "Unknown action." }, { status: 400 });
}