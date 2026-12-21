import { createHash } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
type Question = { prompt: string; options: string[]; correct_answer: string; explanation?: string; marks?: number; negative_marks?: number; difficulty?: string };
const licenceTypes = ["owned", "written_permission", "public_domain", "official_reuse_policy"];

export async function POST(request: NextRequest) {
  const authorization = request.headers.get("authorization") ?? "";
  const match = authorization.match(/^Bearer (rap_[A-Za-z0-9_-]{40,80})$/);
  if (!match) return NextResponse.json({ error: "Provide a valid partner API key in Authorization: Bearer." }, { status: 401 });
  let body: Record<string, unknown>;
  try {
    const rawBody = await request.text();
    if (Buffer.byteLength(rawBody, "utf8") > 900_000) return NextResponse.json({ error: "Request is too large. Maximum payload is 900 KB." }, { status: 413 });
    const parsed: unknown = JSON.parse(rawBody);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Invalid body");
    body = parsed as Record<string, unknown>;
  } catch { return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 }); }
  const questions = body.questions as Question[];
  const title = String(body.title ?? "").trim();
  const sourceUrl = String(body.sourceUrl ?? "");
  const licenceType = String(body.licenceType ?? "");
  const catalogNodeId = String(body.catalogNodeId ?? "");
  if (title.length < 3 || title.length > 180 || !/^https:\/\//i.test(sourceUrl) || sourceUrl.length > 2048 || !/^[0-9a-f-]{36}$/i.test(catalogNodeId) || !licenceTypes.includes(licenceType) || !Array.isArray(questions) || questions.length < 1 || questions.length > 200) {
    return NextResponse.json({ error: "Required: title, catalogNodeId, HTTPS sourceUrl, licenceType and 1–200 MCQ questions." }, { status: 400 });
  }
  for (const [index, q] of questions.entries()) {
    if (!q || typeof q.prompt !== "string" || !q.prompt.trim() || q.prompt.length > 12000 || !Array.isArray(q.options) || q.options.length < 2 || q.options.length > 8 || q.options.some((option) => typeof option !== "string" || !option.trim() || option.length > 1000) || typeof q.correct_answer !== "string" || !q.options.includes(q.correct_answer) || (q.explanation && q.explanation.length > 4000) || (q.marks !== undefined && (!Number.isFinite(Number(q.marks)) || Number(q.marks) < 0 || Number(q.marks) > 100)) || (q.negative_marks !== undefined && (!Number.isFinite(Number(q.negative_marks)) || Number(q.negative_marks) < 0 || Number(q.negative_marks) > 100))) {
      return NextResponse.json({ error: "Question " + (index + 1) + " has an invalid prompt, options or answer key." }, { status: 400 });
    }
  }
  const keyHash = createHash("sha256").update(match[1]).digest("hex");
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("submit_partner_question_pack_with_key", {
    p_key_hash: keyHash, p_title: title, p_catalog_node_id: catalogNodeId, p_source_url: sourceUrl, p_licence_type: licenceType, p_questions: questions
  });
  if (error) {
    const message = error.message.includes("rate limit") ? "Partner submission rate limit exceeded. Maximum 20 packs per hour." : error.message.includes("invalid or revoked") ? "Partner API key is invalid or revoked." : "Question pack rejected: " + error.message;
    return NextResponse.json({ error: message }, { status: error.message.includes("invalid or revoked") ? 401 : error.message.includes("rate limit") ? 429 : 400 });
  }
  return NextResponse.json({ submitted: true, submissionId: data, status: "pending_review" }, { status: 201 });
}