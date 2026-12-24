import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: claims, error: authError } = await supabase.auth.getClaims();
  if (authError || !claims?.claims) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const lessonId = typeof body?.lessonId === "string" ? body.lessonId : "";
  if (!/^[0-9a-f-]{36}$/i.test(lessonId)) {
    return NextResponse.json({ error: "Invalid lesson." }, { status: 400 });
  }

  const { data: withinLimit, error: rateLimitError } = await supabase.rpc("consume_api_rate_limit", { p_bucket: "lesson_views" });
  if (rateLimitError || !withinLimit) {
    return NextResponse.json({ error: "Too many view events. Please try again shortly." }, { status: 429 });
  }

  const { error } = await supabase.rpc("record_lesson_view", { p_lesson_id: lessonId });
  if (error) {
    return NextResponse.json({ error: "Lesson view could not be recorded." }, { status: 403 });
  }
  return NextResponse.json({ success: true });
}
