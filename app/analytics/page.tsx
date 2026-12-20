import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { starterQuestions, starterQuizKey } from "@/lib/quiz";
import { SiteHeader } from "@/app/components/site-header";
import { SiteFooter } from "@/app/components/site-footer";

export const metadata = { title: "Learning analytics | R-Alpha Education", description: "Review practice history, accuracy and topic-level performance." };

export default async function AnalyticsPage() {
  const supabase = await createClient();
  const { data: claims, error } = await supabase.auth.getClaims();
  if (error || !claims?.claims) redirect("/login");
  const userId = String(claims.claims.sub);
  const { data: attempts } = await supabase.from("quiz_attempts")
    .select("id,score,max_score,total_questions,correct_answers,wrong_answers,unanswered_questions,duration_seconds,answers,completed_at")
    .eq("user_id", userId).eq("quiz_key", starterQuizKey)
    .order("completed_at", { ascending: false }).limit(100);

  const rows = attempts ?? [];
  const totalAnswered = rows.reduce((sum, row) => sum + row.correct_answers + row.wrong_answers, 0);
  const totalCorrect = rows.reduce((sum, row) => sum + row.correct_answers, 0);
  const average = rows.length ? Math.round(rows.reduce((sum, row) => sum + (row.correct_answers + row.wrong_answers ? row.correct_answers / (row.correct_answers + row.wrong_answers) : 0) * 100, 0) / rows.length) : 0;
  const best = rows.length ? Math.max(...rows.map((row) => Math.round((row.correct_answers + row.wrong_answers ? row.correct_answers / (row.correct_answers + row.wrong_answers) : 0) * 100))) : 0;
  const topics = new Map<string, { correct: number; answered: number }>();
  for (const question of starterQuestions) topics.set(question.topic, { correct: 0, answered: 0 });
  for (const row of rows) {
    if (!Array.isArray(row.answers)) continue;
    row.answers.forEach((answer, index) => {
      const question = starterQuestions[index];
      if (!question || answer === null || typeof answer !== "number") return;
      const stats = topics.get(question.topic)!;
      stats.answered += 1;
      if (answer === question.answer) stats.correct += 1;
    });
  }

  return <><SiteHeader /><main id="main-content" className="page-wrap content-section">
    <section className="page-hero"><span className="eyebrow">YOUR LEARNING DATA</span><h1>Progress, made<br /><em>visible.</em></h1><p className="page-lead">A private summary of your saved starter mock attempts. These figures describe this practice set only, not an official exam rank or prediction.</p></section>
    {rows.length === 0 ? <div className="calendar-empty"><h2>Your first result starts here.</h2><p>Complete the 24-question starter mock while signed in. Your results will appear here.</p><Link className="underlined-link" href="/practice">Start practice ↗</Link></div> : <>
      <section className="account-grid">
        <article><span>MOCK ATTEMPTS</span><strong>{rows.length}</strong><small>Latest 100 saved attempts</small></article>
        <article><span>AVERAGE ACCURACY</span><strong>{average}%</strong><small>Across saved attempts</small></article>
        <article><span>BEST ACCURACY</span><strong>{best}%</strong><small>Highest single attempt</small></article>
        <article><span>QUESTIONS ANSWERED</span><strong>{totalAnswered}</strong><small>{totalCorrect} correct answers</small></article>
      </section>
      <section className="admin-calendar-section"><div className="section-intro compact"><div><span className="eyebrow">TOPIC BREAKDOWN</span><h2>Where to focus<br /><em>next.</em></h2></div><p>Based on answered questions across your saved attempts.</p></div>
        {[...topics.entries()].map(([topic, stats]) => {
          const accuracy = stats.answered ? Math.round((stats.correct / stats.answered) * 100) : 0;
          return <article className="admin-record" key={topic}><div><h3>{topic}</h3><p>{stats.correct} correct out of {stats.answered} answered · {stats.answered ? accuracy + "% accuracy" : "Not attempted yet"}</p><div className="progress-track" role="progressbar" aria-label={topic + " accuracy"} aria-valuemin={0} aria-valuemax={100} aria-valuenow={accuracy}><span style={{ width: accuracy + "%" }}/></div></div></article>;
        })}
      </section>
      <section className="admin-calendar-section"><span className="eyebrow">RECENT ATTEMPTS</span>{rows.slice(0, 10).map((row) => <article className="admin-record" key={row.id}><div><h3>{row.score.toFixed(2)} / {row.max_score.toFixed(2)} marks</h3><p>{row.correct_answers} correct · {row.wrong_answers} wrong · {row.unanswered_questions} unanswered · {Math.floor(row.duration_seconds / 60)}m {row.duration_seconds % 60}s · {new Date(row.completed_at).toLocaleDateString("en-IN")}</p></div></article>)}</section>
    </>}
    <Link className="underlined-link" href="/practice">Return to practice ↗</Link>
  </main><SiteFooter /></>;
}
