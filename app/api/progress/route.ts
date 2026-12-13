import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

const allowedTasks = new Set(["01", "02", "03", "04", "05", "06", "07"]);

async function signedInClient() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims) return null;
  return { supabase, userId: String(data.claims.sub) };
}

export async function GET() {
  const auth = await signedInClient();
  if (!auth) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const { data, error } = await auth.supabase.from("study_progress")
    .select("task_key,completed").eq("user_id", auth.userId).eq("plan_key", "weekly-basics");
  if (error) return NextResponse.json({ error: "Could not load progress." }, { status: 500 });
  return NextResponse.json({ done: (data ?? []).filter((item) => item.completed).map((item) => item.task_key) });
}

export async function POST(request: NextRequest) {
  const auth = await signedInClient();
  if (!auth) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const { data: withinLimit, error: rateLimitError } = await auth.supabase.rpc("consume_api_rate_limit", { p_bucket: "study_progress" });
  if (rateLimitError || !withinLimit) return NextResponse.json({ error: "Too many requests. Please wait one minute and try again." }, { status: 429 });
  const body = await request.json().catch(() => null);
  const taskKey = typeof body?.task_key === "string" ? body.task_key : "";
  const completed = body?.completed;
  if (!allowedTasks.has(taskKey) || typeof completed !== "boolean") {
    return NextResponse.json({ error: "Invalid progress update." }, { status: 400 });
  }
  const { error } = await auth.supabase.from("study_progress").upsert({
    user_id: auth.userId,
    plan_key: "weekly-basics",
    task_key: taskKey,
    completed,
    updated_at: new Date().toISOString(),
  }, { onConflict: "user_id,plan_key,task_key" });
  if (error) return NextResponse.json({ error: "Could not save progress." }, { status: 500 });
  return NextResponse.json({ success: true });
}
