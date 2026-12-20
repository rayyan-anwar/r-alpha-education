import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { calculateMockTestResult, starterQuizConfig, starterQuestions } from "@/lib/quiz";

export async function GET() {
  const supabase = await createClient();
  const { data: claims, error } = await supabase.auth.getClaims();
  if (error || !claims?.claims) return NextResponse.json({ error: "Sign in to view saved results." }, { status: 401 });

  const { data, error: queryError } = await supabase
    .from("quiz_attempts")
    .select("id,score,max_score,total_questions,correct_answers,wrong_answers,unanswered_questions,marks_per_correct,negative_mark_per_wrong,duration_seconds,section_breakdown,completed_at")
    .eq("user_id", String(claims.claims.sub))
    .eq("quiz_key", starterQuizConfig.quizKey)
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
  if (body.quizKey !== starterQuizConfig.quizKey || !Array.isArray(body.answers) || body.answers.length !== starterQuestions.length) {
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

  const result = calculateMockTestResult(answers as Array<number | null>);

  const { data: attempt, error: insertError } = await supabase
    .from("quiz_attempts")
    .insert({
      user_id: String(claims.claims.sub),
      quiz_key: starterQuizConfig.quizKey,
      score: result.score,
      max_score: result.maxScore,
      total_questions: starterQuestions.length,
      correct_answers: result.correct,
      wrong_answers: result.wrong,
      unanswered_questions: result.unanswered,
      marks_per_correct: starterQuizConfig.marksPerCorrect,
      negative_mark_per_wrong: starterQuizConfig.negativeMarkPerWrong,
      section_breakdown: result.sectionBreakdown,
      duration_seconds: duration,
      answers,
    })
    .select("id,score,max_score,total_questions,correct_answers,wrong_answers,unanswered_questions,duration_seconds,section_breakdown,completed_at")
    .single();

  if (insertError || !attempt) return NextResponse.json({ error: "Could not save this result." }, { status: 500 });
  return NextResponse.json({ attempt }, { status: 201 });
}
