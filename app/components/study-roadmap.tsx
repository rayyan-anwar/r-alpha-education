"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";

const tasks = [
  { day: "01", title: "Read the official syllabus", detail: "Mark topics as familiar, new or difficult." },
  { day: "02", title: "Set a realistic weekly target", detail: "Choose a small number of topics you can finish." },
  { day: "03", title: "Study one core topic", detail: "Use your prescribed book or a trusted learning resource." },
  { day: "04", title: "Practise recall", detail: "Write key points from memory before checking notes." },
  { day: "05", title: "Attempt practice questions", detail: "Review why each answer is correct or incorrect." },
  { day: "06", title: "Revise difficult areas", detail: "Return to topics that need another pass." },
  { day: "07", title: "Review and reset", detail: "Record progress and plan the next week." },
];
const storageKey = "ralpha-education-roadmap-v1";
const changeEvent = "ralpha-roadmap-change";

function subscribeToLocalProgress(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(changeEvent, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(changeEvent, onChange);
  };
}

function getLocalProgress() {
  try { return window.localStorage.getItem(storageKey) ?? "[]"; }
  catch { return "[]"; }
}

function getServerProgress() {
  return "[]";
}

function parseProgress(value: string) {
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string" && tasks.some((task) => task.day === item))
      : [];
  } catch {
    return [];
  }
}

export function StudyRoadmap() {
  const localSnapshot = useSyncExternalStore(subscribeToLocalProgress, getLocalProgress, getServerProgress);
  const localDone = useMemo(() => parseProgress(localSnapshot), [localSnapshot]);
  const [accountDone, setAccountDone] = useState<string[] | null>(null);
  const [syncMessage, setSyncMessage] = useState("");
  const [startDate, setStartDate] = useState(() => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10));
  const [examDate, setExamDate] = useState("");
  const [hoursPerDay, setHoursPerDay] = useState(3);
  const [studyDays, setStudyDays] = useState(6);
  const [planCreated, setPlanCreated] = useState(false);
  const daysRemaining = examDate ? Math.max(0, Math.ceil((new Date(examDate + "T12:00:00").getTime() - new Date(startDate + "T12:00:00").getTime()) / 86400000)) : 0;
  const totalHours = daysRemaining * hoursPerDay * studyDays / 7;
  const planBars = Array.from({ length: 7 }, (_, index) => ({ label: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][index], hours: index < studyDays ? hoursPerDay : 0 }));
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [examDate, setExamDate] = useState("");
  const [hoursPerDay, setHoursPerDay] = useState(3);
  const [studyDays, setStudyDays] = useState(6);
  const [planCreated, setPlanCreated] = useState(false);
  const daysRemaining = examDate ? Math.max(0, Math.ceil((new Date(examDate + "T12:00:00").getTime() - new Date(startDate + "T12:00:00").getTime()) / 86400000)) : 0;
  const totalHours = daysRemaining * hoursPerDay * studyDays / 7;
  const planBars = Array.from({ length: 7 }, (_, index) => ({ label: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][index], hours: index < studyDays ? hoursPerDay : 0 }));
  const accountSync = accountDone !== null;
  const done = accountDone ?? localDone;

  useEffect(() => {
    fetch("/api/progress").then(async (response) => {
      if (!response.ok) return;
      const result = await response.json();
      if (Array.isArray(result.done)) {
        const saved = result.done.filter((item: unknown): item is string => typeof item === "string" && tasks.some((task) => task.day === item));
        setAccountDone(saved);
        setSyncMessage("Progress syncs to your student account.");
      }
    }).catch(() => undefined);
  }, []);

  const toggle = (day: string) => {
    const completed = !done.includes(day);
    const nextDone = completed ? [...done, day] : done.filter((item) => item !== day);
    if (accountSync) {
      setAccountDone(nextDone);
      fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task_key: day, completed }),
      }).then((response) => {
        if (!response.ok) setSyncMessage("Could not sync this change. Please refresh and try again.");
      }).catch(() => setSyncMessage("Could not sync this change. Please check your connection."));
      return;
    }

    try {
      window.localStorage.setItem(storageKey, JSON.stringify(nextDone));
      window.dispatchEvent(new Event(changeEvent));
    } catch {
      setSyncMessage("Browser storage is unavailable. Progress will remain for this session only.");
    }
  };

  return <div className="roadmap">
    <section className="study-planner">
      <div><span className="eyebrow">PERSONALISED STUDY PLAN</span><h2>Plan around <em>your time.</em></h2><p>Enter your target exam date and realistic daily availability. The chart updates to show your weekly study allocation and estimated total hours.</p></div>
      <div className="study-planner-fields">
        <label>Plan starts<input type="date" value={startDate} onChange={(event) => {setStartDate(event.target.value);setPlanCreated(false);}} /></label>
        <label>Target exam date<input type="date" min={startDate} value={examDate} onChange={(event) => {setExamDate(event.target.value);setPlanCreated(false);}} /></label>
        <label>Study hours per day<input type="number" min="1" max="16" value={hoursPerDay} onChange={(event) => {setHoursPerDay(Math.min(16,Math.max(1,Number(event.target.value)||1)));setPlanCreated(false);}} /></label>
        <label>Days per week<select value={studyDays} onChange={(event) => {setStudyDays(Number(event.target.value));setPlanCreated(false);}}><option value="5">5 days</option><option value="6">6 days</option><option value="7">7 days</option></select></label>
        <button type="button" className="button button-dark" onClick={() => setPlanCreated(true)} disabled={!examDate || examDate < startDate}>Analyse my schedule</button>
      </div>
      {planCreated && <div className="study-plan-analysis" aria-live="polite">
        <div className="study-plan-metrics"><article><small>DAYS TO TARGET</small><strong>{daysRemaining}</strong></article><article><small>ESTIMATED STUDY HOURS</small><strong>{Math.round(totalHours)}</strong></article><article><small>WEEKLY HOURS</small><strong>{hoursPerDay * studyDays}</strong></article></div>
        <div className="study-plan-chart" role="img" aria-label={planBars.map((day) => day.label + " " + day.hours + " hours").join(", ")}>
          {planBars.map((day) => <div className="study-plan-bar-column" key={day.label}><div className="study-plan-bar-track"><span style={{height: day.hours ? (day.hours / 16 * 100) + "%" : "0%"}} /></div><strong>{day.hours}h</strong><small>{day.label}</small></div>)}
        </div>
        <p className="roadmap-footnote">This is a time-allocation estimate, not a prediction of exam success. Include breaks, revision and mock-test time in your daily hours.</p>
      </div>}
    </section>
    <div className="roadmap-progress"><div><span className="eyebrow">YOUR WEEKLY CHECKLIST</span><strong>{done.length} <small>/ 7 completed</small></strong></div><div className="progress-track" role="progressbar" aria-label="Weekly study plan progress" aria-valuemin={0} aria-valuemax={7} aria-valuenow={done.length}><span style={{ width: `${done.length / 7 * 100}%` }} /></div></div>
    <div className="roadmap-list">{tasks.map((task) => <label className={`roadmap-task ${done.includes(task.day) ? "is-done" : ""}`} key={task.day}><input type="checkbox" checked={done.includes(task.day)} onChange={() => toggle(task.day)} /><span className="roadmap-day">{task.day}</span><span className="roadmap-copy"><strong>{task.title}</strong><small>{task.detail}</small></span><span className="roadmap-check" aria-hidden="true">{done.includes(task.day) ? "✓" : "+"}</span></label>)}</div>
    <p className="roadmap-footnote">{syncMessage || "Sign in to sync your checklist across devices. Otherwise, progress stays in this browser."} This is a reusable planning template, not an exam-specific syllabus.</p>
  </div>;
}
