"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { starterQuestions, starterQuizDurationSeconds, starterQuizKey } from "@/lib/quiz";

const topics = ["Quantitative aptitude", "Logical reasoning", "English language", "General awareness"];
const historyKey = "ralpha-education-practice-history-v2";

type Attempt = {
  id?: string;
  score: number;
  total_questions: number;
  duration_seconds: number;
  completed_at: string;
};

export function PracticeWorkspace() {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [completed, setCompleted] = useState<string[]>([]);
  const [hasStarted, setHasStarted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(starterQuizDurationSeconds);
  const [finalScore, setFinalScore] = useState<number | null>(null);
  const [saveMessage, setSaveMessage] = useState("");
  const [history, setHistory] = useState<Attempt[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  const answeredCount = Object.keys(answers).length;
  const score = useMemo(
    () => starterQuestions.reduce((total, question, index) => total + (answers[index] === question.answer ? 1 : 0), 0),
    [answers],
  );

  useEffect(() => {
    fetch("/api/quiz-attempts")
      .then(async (response) => response.ok ? response.json() : null)
      .then((data) => {
        if (Array.isArray(data?.attempts)) setHistory(data.attempts);
      })
      .catch(() => undefined);
  }, []);

  const finish = useCallback(async () => {
    if (submitted) return;
    const durationSeconds = hasStarted ? starterQuizDurationSeconds - timeLeft : 0;
    const localScore = starterQuestions.reduce(
      (total, question, index) => total + (answers[index] === question.answer ? 1 : 0),
      0,
    );

    setSubmitted(true);
    setFinalScore(localScore);
    setIsSaving(true);
    setSaveMessage("Saving your result…");

    try {
      const response = await fetch("/api/quiz-attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quizKey: starterQuizKey,
          answers: starterQuestions.map((_, index) => answers[index] ?? null),
          durationSeconds,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Account sync is unavailable.");

      const attempt: Attempt = data.attempt;
      setFinalScore(attempt.score);
      setHistory((current) => [attempt, ...current].slice(0, 10));
      setSaveMessage("Result saved to your account.");
    } catch {
      const guestAttempt: Attempt = {
        score: localScore,
        total_questions: starterQuestions.length,
        duration_seconds: durationSeconds,
        completed_at: new Date().toISOString(),
      };
      try {
        const existing = JSON.parse(window.localStorage.getItem(historyKey) ?? "[]") as Attempt[];
        window.localStorage.setItem(historyKey, JSON.stringify([guestAttempt, ...existing].slice(0, 10)));
      } catch {
        // Keep the result visible in this session if local storage is unavailable.
      }
      setSaveMessage("Result kept on this device. Sign in to sync attempts across devices.");
    } finally {
      setIsSaving(false);
    }
  }, [answers, hasStarted, submitted, timeLeft]);

  useEffect(() => {
    if (!hasStarted || submitted) return;
    const timer = window.setInterval(() => {
      setTimeLeft((current) => Math.max(0, current - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [hasStarted, submitted]);

  useEffect(() => {
    if (!hasStarted || timeLeft !== 0 || submitted) return;
    const timeout = window.setTimeout(() => void finish(), 0);
    return () => window.clearTimeout(timeout);
  }, [finish, hasStarted, submitted, timeLeft]);

  const choose = (index: number, option: number) => {
    if (submitted) return;
    if (!hasStarted) setHasStarted(true);
    setAnswers((current) => ({ ...current, [index]: option }));
  };

  const reset = () => {
    setAnswers({});
    setSubmitted(false);
    setHasStarted(false);
    setTimeLeft(starterQuizDurationSeconds);
    setFinalScore(null);
    setSaveMessage("");
  };

  const toggleTopic = (topic: string) => {
    setCompleted((current) => current.includes(topic)
      ? current.filter((item) => item !== topic)
      : [...current, topic]);
  };

  const minutes = String(Math.floor(timeLeft / 60)).padStart(2, "0");
  const seconds = String(timeLeft % 60).padStart(2, "0");

  return <div className="practice-workspace">
    <section className="practice-panel">
      <div className="practice-heading">
        <div><span className="eyebrow">TIMED STARTER MOCK</span><h2>Build the habit<br /><em>of practice.</em></h2></div>
        <span className="practice-count">{String(starterQuestions.length).padStart(2, "0")} QUESTIONS</span>
      </div>
      <p className="practice-intro">An original mixed aptitude familiarisation set. This is not an official exam paper or a substitute for an exam-specific syllabus. You have 15 minutes once you answer the first question.</p>
      <div className="practice-heading" aria-live="polite">
        <span className="practice-topic">{answeredCount} of {starterQuestions.length} answered</span>
        <strong className="practice-count">TIME {minutes}:{seconds}</strong>
      </div>
      {starterQuestions.map((question, index) => <fieldset className="practice-question" key={question.prompt} disabled={submitted}>
        <legend><span>{String(index + 1).padStart(2, "0")}</span>{question.prompt}</legend>
        <small className="practice-topic">{question.topic}</small>
        <div className="practice-options">{question.options.map((option, optionIndex) => <label className={submitted && optionIndex === question.answer ? "is-correct" : submitted && answers[index] === optionIndex ? "is-wrong" : ""} key={option}>
          <input type="radio" name={"question-" + index} checked={answers[index] === optionIndex} onChange={() => choose(index, optionIndex)} />
          <span>{option}</span>
        </label>)}</div>
        {submitted && <p className="practice-explanation"><strong>{answers[index] === question.answer ? "Correct." : "Review this one."}</strong> {question.explanation}</p>}
      </fieldset>)}
      <div className="practice-actions">
        {!submitted
          ? <button className="button button-dark" type="button" onClick={() => void finish()} disabled={answeredCount !== starterQuestions.length || isSaving}>Submit answers <span>↗</span></button>
          : <><p className="practice-result">Your score <strong>{finalScore ?? score} / {starterQuestions.length}</strong></p><button className="button button-dark" type="button" onClick={reset}>Try again <span>↻</span></button></>}
      </div>
      {saveMessage && <p className="roadmap-footnote" role="status">{saveMessage}</p>}
      {isSaving && <p className="roadmap-footnote">Saving attempt…</p>}
      {history.length > 0 && <section className="practice-history"><span className="eyebrow">RECENT ACCOUNT ATTEMPTS</span>{history.slice(0, 5).map((attempt, index) => <p key={attempt.id ?? attempt.completed_at + index}>{attempt.score}/{attempt.total_questions} · {Math.floor(attempt.duration_seconds / 60)}m {attempt.duration_seconds % 60}s · {new Date(attempt.completed_at).toLocaleDateString("en-IN")}</p>)}</section>}
    </section>
    <aside className="practice-sidebar">
      <span className="eyebrow">SYLLABUS CHECKLIST</span><h2>Know what<br /><em>to work on.</em></h2>
      <p>Use this general topic checklist as a starting point. Match it to the latest syllabus published by your exam authority.</p>
      {topics.map((topic) => <label className="syllabus-topic" key={topic}><input type="checkbox" checked={completed.includes(topic)} onChange={() => toggleTopic(topic)} /><span>{topic}</span><small>{completed.includes(topic) ? "Reviewed" : "To review"}</small></label>)}
      <p className="roadmap-footnote">The starter set is original practice material. It is not affiliated with an examination authority.</p>
    </aside>
  </div>;
}
