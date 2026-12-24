import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { starterQuestions, starterQuizKey } from "@/lib/quiz";
import { SiteHeader } from "@/app/components/site-header";
import { SiteFooter } from "@/app/components/site-footer";

export const metadata = { title: "Learning analytics | R-Alpha Education", description: "Review starter mock and published question-bank attempts, accuracy and topic-level performance." };

export default async function AnalyticsPage() {
  const supabase = await createClient();
  const { data: claims, error } = await supabase.auth.getClaims();
  if (error || !claims?.claims) redirect("/login");
  const userId = String(claims.claims.sub);

  const [{ data: starterAttempts }, { data: bankAttempts }] = await Promise.all([
    supabase.from("quiz_attempts")
      .select("id,score,max_score,total_questions,correct_answers,wrong_answers,unanswered_questions,duration_seconds,answers,completed_at")
      .eq("user_id", userId).eq("quiz_key", starterQuizKey)
      .order("completed_at", { ascending: false }).limit(100),
    supabase.from("question_attempts")
      .select("id,bank_id,score,max_score,correct_count,wrong_count,unanswered_count,duration_seconds,submitted_at")
      .eq("user_id", userId)
      .order("submitted_at", { ascending: false }).limit(100),
  ]);

  const bankIds = [...new Set((bankAttempts ?? []).map((row) => row.bank_id))];
  const { data: banks } = bankIds.length
    ? await supabase.from("question_banks").select("id,title").in("id", bankIds)
    : { data: [] };
  const bankTitles = new Map((banks ?? []).map((bank) => [bank.id, bank.title]));

  const rows = [
    ...(starterAttempts ?? []).map((row) => ({
      id: "starter-" + row.id,
      label: "Mixed aptitude starter",
      kind: "SAMPLE MOCK",
      score: Number(row.score),
      maxScore: Number(row.max_score),
      correct: row.correct_answers,
      wrong: row.wrong_answers,
      unanswered: row.unanswered_questions,
      duration: row.duration_seconds,
      date: row.completed_at,
    })),
    ...(bankAttempts ?? []).map((row) => ({
      id: "bank-" + row.id,
      label: bankTitles.get(row.bank_id) ?? "Question bank",
      kind: "QUESTION BANK",
      score: Number(row.score),
      maxScore: Number(row.max_score),
      correct: row.correct_count,
      wrong: row.wrong_count,
      unanswered: row.unanswered_count,
      duration: row.duration_seconds,
      date: row.submitted_at,
    })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const totalCorrect = rows.reduce((sum, row) => sum + row.correct, 0);
  const totalWrong = rows.reduce((sum, row) => sum + row.wrong, 0);
  const totalAnswered = totalCorrect + totalWrong;
  const average = rows.length
    ? Math.round(rows.reduce((sum, row) => sum + (row.correct + row.wrong ? row.correct / (row.correct + row.wrong) : 0), 0) / rows.length * 100)
    : 0;
  const best = rows.length
    ? Math.max(...rows.map((row) => Math.round((row.correct + row.wrong ? row.correct / (row.correct + row.wrong) : 0) * 100)))
    : 0;

  const topics = new Map<string, { correct: number; answered: number }>();
  for (const question of starterQuestions) {
    if (!topics.has(question.topic)) topics.set(question.topic, { correct: 0, answered: 0 });
  }
  for (const row of starterAttempts ?? []) {
    if (!Array.isArray(row.answers)) continue;
    row.answers.forEach((answer, index) => {
      const question = starterQuestions[index];
      if (!question || answer === null || typeof answer !== "number") return;
      const stats = topics.get(question.topic)!;
      stats.answered += 1;
      if (answer === question.answer) stats.correct += 1;
    });
  }
  for (const row of bankAttempts ?? []) {
    const label = "Question bank · " + (bankTitles.get(row.bank_id) ?? "Unlisted bank");
    const stats = topics.get(label) ?? { correct: 0, answered: 0 };
    stats.correct += row.correct_count;
    stats.answered += row.correct_count + row.wrong_count;
    topics.set(label, stats);
  }

  return <><SiteHeader /><main id="main-content" className="page-wrap content-section">
    <section className="page-hero"><span className="eyebrow">YOUR LEARNING DATA</span><h1>Progress, made<br /><em>visible.</em></h1><p className="page-lead">A private summary of your saved sample mock and published question-bank attempts. These figures describe your saved practice only, not an official exam rank or prediction.</p></section>
    {rows.length === 0 ? <div className="calendar-empty"><h2>Your first result starts here.</h2><p>Complete the 24-question starter mock or a published question-bank test while signed in. Your results will appear here.</p><Link className="underlined-link" href="/practice">Start practice ↗</Link></div> : <>
      <section className="account-grid">
        <article><span>MOCK ATTEMPTS</span><strong>{rows.length}</strong><small>Latest 200 saved attempts</small></article>
        <article><span>AVERAGE ACCURACY</span><strong>{average}%</strong><small>Across saved attempts</small></article>
        <article><span>BEST ACCURACY</span><strong>{best}%</strong><small>Highest single attempt</small></article>
        <article><span>QUESTIONS ANSWERED</span><strong>{totalAnswered}</strong><small>{totalCorrect} correct · {totalWrong} wrong</small></article>
      </section>
      <section className="admin-calendar-section"><div className="section-intro compact"><div><span className="eyebrow">TOPIC AND TEST BREAKDOWN</span><h2>Where to focus<br /><em>next.</em></h2></div><p>Starter-test topics and published question-bank results, based on answered questions.</p></div>
        {[...topics.entries()].map(([topic, stats]) => {
          const accuracy = stats.answered ? Math.round((stats.correct / stats.answered) * 100) : 0;
          return <article className="admin-record" key={topic}><div><h3>{topic}</h3><p>{stats.correct} correct out of {stats.answered} answered · {stats.answered ? accuracy + "% accuracy" : "Not attempted yet"}</p><div className="progress-track" role="progressbar" aria-label={topic + " accuracy"} aria-valuemin={0} aria-valuemax={100} aria-valuenow={accuracy}><span style={{ width: accuracy + "%" }}/></div></div></article>;
        })}
      </section>
      <section className="admin-calendar-section"><span className="eyebrow">RECENT ATTEMPTS</span>{rows.slice(0, 20).map((row) => <article className="admin-record" key={row.id}><div><span className="eyebrow">{row.kind}</span><h3>{row.label} · {row.score.toFixed(2)} / {row.maxScore.toFixed(2)} marks</h3><p>{row.correct} correct · {row.wrong} wrong · {row.unanswered} unanswered · {Math.floor(row.duration / 60)}m {row.duration % 60}s · {new Date(row.date).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}</p></div></article>)}</section>
    </>}
    <Link className="underlined-link" href="/practice">Return to practice ↗</Link>
  </main><SiteFooter /></>;
}
