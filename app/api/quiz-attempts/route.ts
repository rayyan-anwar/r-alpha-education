import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { starterQuestions, starterQuizKey } from "@/lib/quiz";

export async function GET() {
  const supabase = await createClient();
  const { data: claims, error } = await supabase.auth.getClaims();
  if (error || !claims?.claims) return NextResponse.json({ error: "Sign in to view saved results." }, { status: 401 });

  const { data, error: queryError } = await supabase
    .from("quiz_attempts")
    .select("id,score,total_questions,duration_seconds,completed_at")
    .eq("user_id", String(claims.claims.sub))
    .eq("quiz_key", starterQuizKey)
    .order("completed_at", { ascending: false })
    .limit(10);

  if (queryError) return NextResponse.json({ error: "Could not load quiz history." }, { status: 500 });
  return NextResponse.json({ attempts: data ?? [] });
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: claims, error } = await supabase.auth.getClaims();
  if (error || !claims?.claims) return NextResponse.json({ error: "Sign in to save this result." }, { status: 401 });

  const { data: withinLimit, error: rateLimitError } = await supabase.rpc("consume_api_rate_limit", { p_bucket: "quiz_attempts" });
  if (rateLimitError || !withinLimit) {
    return NextResponse.json({ error: "Too many attempts in a short period. Please wait one minute and try again." }, { status: 429 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (!payload || typeof payload !== "object") {
    return NextResponse.json({ error: "Invalid quiz result." }, { status: 400 });
  }

  const body = payload as { quizKey?: unknown; answers?: unknown; durationSeconds?: unknown };
  if (body.quizKey !== starterQuizKey || !Array.isArray(body.answers) || body.answers.length !== starterQuestions.length) {
    return NextResponse.json({ error: "Quiz version or answer count is invalid." }, { status: 400 });
  }

  const answers = body.answers;
  const validAnswers = answers.every((answer, index) =>
    answer === null || (Number.isInteger(answer) && Number(answer) >= 0 && Number(answer) < starterQuestions[index].options.length)
  );
  const duration = Number(body.durationSeconds);
  if (!validAnswers || !Number.isInteger(duration) || duration < 0 || duration > 3600) {
    return NextResponse.json({ error: "Quiz answers or duration are invalid." }, { status: 400 });
  }

  const score = answers.reduce<number>((total, answer, index) =>
    total + (answer === starterQuestions[index].answer ? 1 : 0), 0
  );

  const { data: attempt, error: insertError } = await supabase
    .from("quiz_attempts")
    .insert({
      user_id: String(claims.claims.sub),
      quiz_key: starterQuizKey,
      score,
      total_questions: starterQuestions.length,
      duration_seconds: duration,
      answers,
    })
    .select("id,score,total_questions,duration_seconds,completed_at")
    .single();

  if (insertError || !attempt) return NextResponse.json({ error: "Could not save this result." }, { status: 500 });
  return NextResponse.json({ attempt }, { status: 201 });
}
