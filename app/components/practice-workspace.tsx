"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  calculateMockTestResult,
  starterQuizConfig,
  starterQuestions,
  starterQuizDurationSeconds,
  starterQuizKey,
  type MockTestResult,
} from "@/lib/quiz";

const topics = ["Quantitative aptitude", "Logical reasoning", "English language", "General awareness"];
const historyKey = "ralpha-education-practice-history-v3";

type Attempt = {
  id?: string;
  score: number;
  max_score?: number;
  total_questions: number;
  correct_answers?: number;
  wrong_answers?: number;
  unanswered_questions?: number;
  duration_seconds: number;
  completed_at: string;
};

export function PracticeWorkspace() {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [completed, setCompleted] = useState<string[]>([]);
  const [hasStarted, setHasStarted] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [timeLeft, setTimeLeft] = useState(starterQuizDurationSeconds);
  const [finalResult, setFinalResult] = useState<MockTestResult | null>(null);
  const [saveMessage, setSaveMessage] = useState("");
  const [history, setHistory] = useState<Attempt[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [activeSection, setActiveSection] = useState("all");

  const answerList = useMemo(
    () => starterQuestions.map((_, index) => answers[index] ?? null),
    [answers],
  );
  const liveResult = useMemo(() => calculateMockTestResult(answerList), [answerList]);
  const answeredCount = Object.keys(answers).length;
  const visibleQuestions = starterQuestions
    .map((question, index) => ({ question, index }))
    .filter(({ question }) => activeSection === "all"
      || starterQuizConfig.sections.find((section) => section.id === activeSection)?.topic === question.topic);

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
    const localResult = calculateMockTestResult(answerList);

    setSubmitted(true);
    setFinalResult(localResult);
    setIsSaving(true);
    setSaveMessage("Saving your result…");

    try {
      const response = await fetch("/api/quiz-attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quizKey: starterQuizKey,
          answers: answerList,
          durationSeconds,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Account sync is unavailable.");

      const attempt: Attempt = data.attempt;
      setFinalResult({
        score: attempt.score,
        maxScore: attempt.max_score ?? starterQuestions.length,
        correct: attempt.correct_answers ?? localResult.correct,
        wrong: attempt.wrong_answers ?? localResult.wrong,
        unanswered: attempt.unanswered_questions ?? localResult.unanswered,
        sectionBreakdown: localResult.sectionBreakdown,
      });
      setHistory((current) => [attempt, ...current].slice(0, 10));
      setSaveMessage("Result saved to your account.");
    } catch {
      const guestAttempt: Attempt = {
        score: localResult.score,
        max_score: localResult.maxScore,
        total_questions: starterQuestions.length,
        correct_answers: localResult.correct,
        wrong_answers: localResult.wrong,
        unanswered_questions: localResult.unanswered,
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
  }, [answerList, hasStarted, submitted, timeLeft]);

  useEffect(() => {
    if (!hasStarted || submitted || isPaused) return;
    const timer = window.setInterval(() => {
      setTimeLeft((current) => Math.max(0, current - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [hasStarted, isPaused, submitted]);

  useEffect(() => {
    if (!hasStarted || isPaused || timeLeft !== 0 || submitted) return;
    const timeout = window.setTimeout(() => void finish(), 0);
    return () => window.clearTimeout(timeout);
  }, [finish, hasStarted, isPaused, submitted, timeLeft]);

  const choose = (index: number, option: number) => {
    if (submitted) return;
    if (!hasStarted) setHasStarted(true);
    setAnswers((current) => ({ ...current, [index]: option }));
  };

  const reset = () => {
    setAnswers({});
    setSubmitted(false);
    setHasStarted(false);
    setIsPaused(false);
    setTimeLeft(starterQuizDurationSeconds);
    setFinalResult(null);
    setSaveMessage("");
    setActiveSection("all");
  };

  const toggleTopic = (topic: string) => {
    setCompleted((current) => current.includes(topic)
      ? current.filter((item) => item !== topic)
      : [...current, topic]);
  };

  const sectionAnswered = (topic: string) => starterQuestions.reduce(
    (total, question, index) => total + (question.topic === topic && answers[index] !== undefined ? 1 : 0),
    0,
  );

  const minutes = String(Math.floor(timeLeft / 60)).padStart(2, "0");
  const seconds = String(timeLeft % 60).padStart(2, "0");
  const result = finalResult ?? liveResult;

  return <div className="practice-workspace">
    <section className="practice-panel">
      <div className="practice-heading">
        <div><span className="eyebrow">QUICK START · SAMPLE TEST</span><h2>Try a short<br /><em>practice test.</em></h2></div>
        <span className="practice-count">{String(starterQuestions.length).padStart(2, "0")} QUESTIONS</span>
      </div>
      <p className="practice-intro">This is a general sample test, not a test for one specific exam. It contains 24 questions from Maths, Reasoning, English and General Awareness. Choose one option for each question. Your 15-minute timer starts when you answer the first question. Submit when you finish to see your score and a simple explanation for every answer. There is no negative marking in this sample.</p>
      <div className="practice-howto" aria-label="How this practice test works"><div><b>1</b><span><strong>Read</strong><small>Read the question carefully.</small></span></div><div><b>2</b><span><strong>Choose</strong><small>Select one answer option.</small></span></div><div><b>3</b><span><strong>Review</strong><small>Submit to see explanations.</small></span></div></div>
      <div className="practice-live-controls" aria-live="polite">
        <div className="practice-timer-ring" style={{ "--timer-progress": ((timeLeft / starterQuizDurationSeconds) * 100) + "%" } as React.CSSProperties}><div><strong>{minutes}:{seconds}</strong><small>{submitted ? "FINISHED" : isPaused ? "PAUSED" : hasStarted ? "TIME LEFT" : "READY"}</small></div></div>
        <div className="practice-live-info"><span className="eyebrow">YOUR TEST CONTROL</span><strong>{answeredCount} / {starterQuestions.length} answered</strong><div className="practice-progress-track"><span style={{ width: ((answeredCount / starterQuestions.length) * 100) + "%" }} /></div><small>{!hasStarted ? "Start when you are ready. The clock will not run before you begin." : isPaused ? "Your timer is paused. Resume whenever you are ready." : "Your timer is running. You can pause and resume at any time."}</small><div className="practice-timer-actions">{!hasStarted && !submitted ? <button type="button" className="button button-dark" onClick={() => setHasStarted(true)}>Start test</button> : hasStarted && !submitted ? <button type="button" className="button button-outline" onClick={() => setIsPaused((value) => !value)}>{isPaused ? "Resume timer" : "Pause timer"}</button> : null}</div></div>
      </div>
      <nav className="practice-section-tabs" aria-label="Mock test sections">
        <button type="button" className={activeSection === "all" ? "practice-section-tab is-active" : "practice-section-tab"} aria-pressed={activeSection === "all"} onClick={() => setActiveSection("all")}>All sections · {starterQuestions.length}</button>
        {starterQuizConfig.sections.map((section) => {
          const count = starterQuestions.filter((question) => question.topic === section.topic).length;
          return <button type="button" key={section.id} className={activeSection === section.id ? "practice-section-tab is-active" : "practice-section-tab"} aria-pressed={activeSection === section.id} onClick={() => setActiveSection(section.id)}>{section.title} · {sectionAnswered(section.topic)}/{count}</button>;
        })}
      </nav>
      {visibleQuestions.map(({ question, index }) => <fieldset className="practice-question" key={question.prompt} disabled={submitted}>
        <legend><span>{String(index + 1).padStart(2, "0")}</span>{question.prompt}</legend>
        <small className="practice-topic">{question.topic} · Choose one answer</small>
        <div className="practice-options">{question.options.map((option, optionIndex) => <label className={submitted && optionIndex === question.answer ? "is-correct" : submitted && answers[index] === optionIndex ? "is-wrong" : ""} key={option}>
          <input type="radio" name={"question-" + index} checked={answers[index] === optionIndex} onChange={() => choose(index, optionIndex)} />
          <span>{option}</span>
        </label>)}</div>
        {submitted && <p className="practice-explanation"><strong>{answers[index] === question.answer ? "Correct." : "Review this one."}</strong> {question.explanation}</p>}
      </fieldset>)}
      <div className="practice-actions">
        {!submitted
          ? <button className="button button-dark" type="button" onClick={() => void finish()} disabled={answeredCount === 0 || isSaving}>{isSaving ? "Saving attempt…" : "Submit answers"} <span>↗</span></button>
          : <><p className="practice-result">Your score <strong>{result.score.toFixed(2)} / {result.maxScore.toFixed(2)}</strong></p><button className="button button-dark" type="button" onClick={reset}>Try again <span>↻</span></button></>}
      </div>
      {submitted && <p className="roadmap-footnote" role="status">{result.correct} correct · {result.wrong} wrong · {result.unanswered} unanswered · {starterQuizConfig.marksPerCorrect} mark per correct answer · {starterQuizConfig.negativeMarkPerWrong} deducted per wrong answer.</p>}
      {submitted && <section className="practice-section-results"><span className="eyebrow">SECTION RESULTS</span>{starterQuizConfig.sections.map((section) => {
        const stats = result.sectionBreakdown[section.id];
        return <p key={section.id}><strong>{section.title}</strong><span>{stats.correct} correct · {stats.wrong} wrong · {stats.unanswered} skipped · {stats.score.toFixed(2)}/{stats.maxScore.toFixed(2)}</span></p>;
      })}</section>}
      {saveMessage && <p className="roadmap-footnote" role="status">{saveMessage}</p>}
      {isSaving && <p className="roadmap-footnote">Saving attempt…</p>}
      {history.length > 0 && <section className="practice-history"><span className="eyebrow">RECENT ACCOUNT ATTEMPTS</span>{history.slice(0, 5).map((attempt, index) => <p key={attempt.id ?? attempt.completed_at + index}>{attempt.score.toFixed(2)}/{(attempt.max_score ?? attempt.total_questions).toFixed(2)} · {attempt.correct_answers ?? attempt.score} correct · {Math.floor(attempt.duration_seconds / 60)}m {attempt.duration_seconds % 60}s · {new Date(attempt.completed_at).toLocaleDateString("en-IN")}</p>)}</section>}
    </section>
    <aside className="practice-sidebar">
      <span className="eyebrow">SYLLABUS CHECKLIST</span><h2>Know what<br /><em>to work on.</em></h2>
      <p>Use this general topic checklist as a starting point. Match it to the latest syllabus published by your exam authority.</p>
      {topics.map((topic) => <label className="syllabus-topic" key={topic}><input type="checkbox" checked={completed.includes(topic)} onChange={() => toggleTopic(topic)} /><span>{topic}</span><small>{completed.includes(topic) ? "Reviewed" : "To review"}</small></label>)}
      <p className="roadmap-footnote">The starter set is original practice material. It is not affiliated with an examination authority.</p>
    </aside>
  </div>;
}
