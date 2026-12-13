import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

const toDbStage: Record<string, string> = {
  Saved: "interested",
  Preparing: "preparing",
  Applied: "applied",
  Exam: "assessment",
  Interview: "interview",
  Result: "selected",
  Closed: "not_selected",
};
const fromDbStage: Record<string, string> = Object.fromEntries(
  Object.entries(toDbStage).map(([ui, db]) => [db, ui])
);

async function signedInClient() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims) return null;
  return { supabase, userId: String(data.claims.sub) };
}

export async function GET() {
  const auth = await signedInClient();
  if (!auth) return NextResponse.json({ error: "Sign in required." }, { status: 401 });

  const { data, error } = await auth.supabase.from("opportunity_applications")
    .select("id,manual_title,manual_organisation,manual_source_url,manual_deadline,stage,created_at")
    .eq("user_id", auth.userId)
    .order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: "Could not load passport." }, { status: 500 });

  const entries = (data ?? []).map((row) => ({
    id: row.id,
    title: row.manual_title ?? "Saved opportunity",
    organisation: row.manual_organisation ?? "Official opportunity",
    source: row.manual_source_url ?? "",
    deadline: row.manual_deadline ?? "",
    stage: fromDbStage[row.stage] ?? "Saved",
    createdAt: new Date(row.created_at).getTime(),
  }));
  return NextResponse.json({ entries });
}

export async function POST(request: NextRequest) {
  const auth = await signedInClient();
  if (!auth) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const { data: withinLimit, error: rateLimitError } = await auth.supabase.rpc("consume_api_rate_limit", { p_bucket: "passport" });
  if (rateLimitError || !withinLimit) return NextResponse.json({ error: "Too many requests. Please wait one minute and try again." }, { status: 429 });
  const body = await request.json().catch(() => null);
  const title = typeof body?.title === "string" ? body.title.trim().slice(0, 120) : "";
  const organisation = typeof body?.organisation === "string" ? body.organisation.trim().slice(0, 120) : "";
  const source = typeof body?.source === "string" ? body.source.trim().slice(0, 500) : "";
  const deadline = typeof body?.deadline === "string" && body.deadline ? body.deadline : null;
  if (!title || !organisation) return NextResponse.json({ error: "Title and organisation are required." }, { status: 400 });
  if (source) {
    try { if (!["http:", "https:"].includes(new URL(source).protocol)) throw new Error(); }
    catch { return NextResponse.json({ error: "Source URL must be valid." }, { status: 400 }); }
  }

  const { data, error } = await auth.supabase.from("opportunity_applications").insert({
    user_id: auth.userId,
    opportunity_id: null,
    manual_title: title,
    manual_organisation: organisation,
    manual_source_url: source || null,
    manual_deadline: deadline,
    stage: "interested",
  }).select("id,manual_title,manual_organisation,manual_source_url,manual_deadline,stage,created_at").single();
  if (error || !data) return NextResponse.json({ error: "Could not save passport entry." }, { status: 500 });
  return NextResponse.json({ entry: {
    id: data.id, title: data.manual_title, organisation: data.manual_organisation,
    source: data.manual_source_url ?? "", deadline: data.manual_deadline ?? "",
    stage: "Saved", createdAt: new Date(data.created_at).getTime(),
  } }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const auth = await signedInClient();
  if (!auth) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const { data: withinLimit, error: rateLimitError } = await auth.supabase.rpc("consume_api_rate_limit", { p_bucket: "passport" });
  if (rateLimitError || !withinLimit) return NextResponse.json({ error: "Too many requests. Please wait one minute and try again." }, { status: 429 });
  const body = await request.json().catch(() => null);
  const id = typeof body?.id === "string" ? body.id : "";
  const stage = typeof body?.stage === "string" ? toDbStage[body.stage] : "";
  if (!id || !stage) return NextResponse.json({ error: "Invalid entry or stage." }, { status: 400 });
  const { error } = await auth.supabase.from("opportunity_applications")
    .update({ stage, updated_at: new Date().toISOString() })
    .eq("id", id).eq("user_id", auth.userId);
  if (error) return NextResponse.json({ error: "Could not update stage." }, { status: 500 });
  return NextResponse.json({ success: true });
}

export async function DELETE(request: NextRequest) {
  const auth = await signedInClient();
  if (!auth) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const { data: withinLimit, error: rateLimitError } = await auth.supabase.rpc("consume_api_rate_limit", { p_bucket: "passport" });
  if (rateLimitError || !withinLimit) return NextResponse.json({ error: "Too many requests. Please wait one minute and try again." }, { status: 429 });
  const id = request.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Entry ID is required." }, { status: 400 });
  const { error } = await auth.supabase.from("opportunity_applications").delete().eq("id", id).eq("user_id", auth.userId);
  if (error) return NextResponse.json({ error: "Could not remove entry." }, { status: 500 });
  return NextResponse.json({ success: true });
}
