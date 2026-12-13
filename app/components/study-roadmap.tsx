"use client";

import { useEffect, useState } from "react";

const tasks = [
  { day: "01", title: "Read the official syllabus", detail: "Mark topics as familiar, new or difficult." },
  { day: "02", title: "Set a realistic weekly target", detail: "Choose a small number of topics you can finish." },
  { day: "03", title: "Study one core topic", detail: "Use your prescribed book or a trusted learning resource." },
  { day: "04", title: "Practise recall", detail: "Write key points from memory before checking notes." },
  { day: "05", title: "Attempt practice questions", detail: "Review why each answer is correct or incorrect." },
  { day: "06", title: "Revise difficult areas", detail: "Return to topics that need another pass." },
  { day: "07", title: "Review and reset", detail: "Record progress and plan the next week." },
];
const key = "ralpha-education-roadmap-v1";

export function StudyRoadmap() {
  const [done, setDone] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [accountSync, setAccountSync] = useState(false);
  const [syncMessage, setSyncMessage] = useState("");

  useEffect(() => {
    try { const value = window.localStorage.getItem(key); if (value) { const parsed: unknown = JSON.parse(value); if (Array.isArray(parsed)) { const savedDone = parsed.filter((item): item is string => typeof item === "string" && tasks.some((task) => task.day === item)); queueMicrotask(() => setDone(savedDone)); } } } catch { /* Keep a usable in-session checklist. */ }
    setLoaded(true);
    fetch("/api/progress").then(async (response) => {
      if (!response.ok) return;
      const result = await response.json();
      if (Array.isArray(result.done)) {
        setDone(result.done.filter((item: unknown): item is string => typeof item === "string" && tasks.some((task) => task.day === item)));
        setAccountSync(true);
        setSyncMessage("Progress syncs to your student account.");
      }
    }).catch(() => undefined);
  }, []);

  useEffect(() => { if (loaded) { try { window.localStorage.setItem(key, JSON.stringify(done)); } catch { /* Storage is optional. */ } } }, [done, loaded]);

  const toggle = (day: string) => {
    const completed = !done.includes(day);
    setDone((current) => completed ? [...current, day] : current.filter((item) => item !== day));
    if (accountSync) {
      fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task_key: day, completed }),
      }).then((response) => {
        if (!response.ok) setSyncMessage("Could not sync this change. Please refresh and try again.");
      }).catch(() => setSyncMessage("Could not sync this change. Please check your connection."));
    }
  };

  return <div className="roadmap">
    <div className="roadmap-progress"><div><span className="eyebrow">YOUR WEEKLY CHECKLIST</span><strong>{done.length} <small>/ 7 completed</small></strong></div><div className="progress-track" role="progressbar" aria-label="Weekly study plan progress" aria-valuemin={0} aria-valuemax={7} aria-valuenow={done.length}><span style={{ width: `${done.length / 7 * 100}%` }} /></div></div>
    <div className="roadmap-list">{tasks.map((task) => <label className={`roadmap-task ${done.includes(task.day) ? "is-done" : ""}`} key={task.day}><input type="checkbox" checked={done.includes(task.day)} onChange={() => toggle(task.day)} /><span className="roadmap-day">{task.day}</span><span className="roadmap-copy"><strong>{task.title}</strong><small>{task.detail}</small></span><span className="roadmap-check" aria-hidden="true">{done.includes(task.day) ? "✓" : "+"}</span></label>)}</div>
    <p className="roadmap-footnote">{syncMessage || "Sign in to sync your checklist across devices. Otherwise, progress stays in this browser."} This is a reusable planning template, not an exam-specific syllabus.</p>
  </div>;
}
