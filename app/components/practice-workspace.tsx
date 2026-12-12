"use client";

import { useMemo, useState } from "react";

type Question = { topic: string; prompt: string; options: string[]; answer: number; explanation: string };
const questions: Question[] = [
  { topic: "Quantitative aptitude", prompt: "A number is increased by 20% and becomes 240. What was the original number?", options: ["180", "190", "200", "220"], answer: 2, explanation: "Original × 1.20 = 240, so the original is 240 ÷ 1.20 = 200." },
  { topic: "Reasoning", prompt: "Find the next number: 3, 6, 12, 24, __", options: ["30", "36", "42", "48"], answer: 3, explanation: "Each term is twice the previous term. 24 × 2 = 48." },
  { topic: "English", prompt: "Choose the grammatically correct sentence.", options: ["She have completed the work.", "She has completed the work.", "She having completed the work.", "She complete the work yesterday."], answer: 1, explanation: "The singular subject 'she' takes 'has' in the present perfect tense." },
  { topic: "General awareness", prompt: "Which part of the Indian Constitution deals with Fundamental Rights?", options: ["Part I", "Part II", "Part III", "Part IV"], answer: 2, explanation: "Fundamental Rights are set out in Part III of the Constitution." },
  { topic: "Quantitative aptitude", prompt: "What is 15% of 360?", options: ["36", "45", "54", "60"], answer: 2, explanation: "0.15 × 360 = 54." },
  { topic: "Reasoning", prompt: "If all roses are flowers and some flowers fade quickly, which statement must be true?", options: ["All roses fade quickly.", "Some roses fade quickly.", "All roses are flowers.", "No flowers are roses."], answer: 2, explanation: "Only the first premise guarantees that every rose belongs to the set of flowers." },
  { topic: "English", prompt: "Choose the closest meaning of 'concise'.", options: ["Brief and clear", "Confusing", "Unnecessarily long", "Uncertain"], answer: 0, explanation: "'Concise' means expressing something clearly in few words." },
  { topic: "General awareness", prompt: "The Reserve Bank of India began operations in which year?", options: ["1925", "1935", "1947", "1950"], answer: 1, explanation: "The Reserve Bank of India commenced operations on 1 April 1935." },
];
const topics = ["Quantitative aptitude", "Logical reasoning", "English language", "General awareness"];
const progressKey = "ralpha-education-practice-progress-v1";

export function PracticeWorkspace() {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [completed, setCompleted] = useState<string[]>([]);
  const score = useMemo(() => questions.reduce((total, question, index) => total + (answers[index] === question.answer ? 1 : 0), 0), [answers]);
  const choose = (index: number, option: number) => { if (!submitted) setAnswers((current) => ({ ...current, [index]: option })); };
  const submit = () => { setSubmitted(true); setCompleted((current) => current.includes("starter-quiz") ? current : [...current, "starter-quiz"]); try { window.localStorage.setItem(progressKey, JSON.stringify({ completedAt: new Date().toISOString(), score })); } catch { /* Results remain available in this session. */ } };
  const reset = () => { setAnswers({}); setSubmitted(false); };
  const toggleTopic = (topic: string) => setCompleted((current) => current.includes(topic) ? current.filter((item) => item !== topic) : [...current, topic]);
  return <div className="practice-workspace">
    <section className="practice-panel">
      <div className="practice-heading"><div><span className="eyebrow">STARTER QUESTION SET</span><h2>Build the habit<br /><em>of practice.</em></h2></div><span className="practice-count">08 QUESTIONS</span></div>
      <p className="practice-intro">A short, original mixed aptitude set for familiarisation. It is not an official exam paper or a substitute for an exam-specific syllabus.</p>
      {questions.map((question, index) => <fieldset className="practice-question" key={question.prompt} disabled={submitted}>
        <legend><span>{String(index + 1).padStart(2, "0")}</span>{question.prompt}</legend>
        <small className="practice-topic">{question.topic}</small>
        <div className="practice-options">{question.options.map((option, optionIndex) => <label className={submitted && optionIndex === question.answer ? "is-correct" : submitted && answers[index] === optionIndex ? "is-wrong" : ""} key={option}><input type="radio" name={"question-" + index} checked={answers[index] === optionIndex} onChange={() => choose(index, optionIndex)} /><span>{option}</span></label>)}</div>
        {submitted && <p className="practice-explanation"><strong>{answers[index] === question.answer ? "Correct." : "Review this one."}</strong> {question.explanation}</p>}
      </fieldset>)}
      <div className="practice-actions">{!submitted ? <button className="button button-dark" type="button" onClick={submit} disabled={Object.keys(answers).length !== questions.length}>Check answers <span>↗</span></button> : <><p className="practice-result">Your score <strong>{score} / {questions.length}</strong></p><button className="button button-dark" type="button" onClick={reset}>Try again <span>↻</span></button></>}</div>
    </section>
    <aside className="practice-sidebar">
      <span className="eyebrow">SYLLABUS CHECKLIST</span><h2>Know what<br /><em>to work on.</em></h2>
      <p>Use this general topic checklist as a starting point. Match it to the latest syllabus published by your exam authority.</p>
      {topics.map((topic) => <label className="syllabus-topic" key={topic}><input type="checkbox" checked={completed.includes(topic)} onChange={() => toggleTopic(topic)} /><span>{topic}</span><small>{completed.includes(topic) ? "Reviewed" : "To review"}</small></label>)}
      <p className="roadmap-footnote">Checklist state is held for this session. Account sync will be added with secure student sign-in.</p>
    </aside>
  </div>;
}
