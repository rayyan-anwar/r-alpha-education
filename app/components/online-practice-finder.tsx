"use client";

import { useMemo, useState } from "react";

const boards = [
  { value: "CBSE", label: "CBSE" },
  { value: "ICSE ISC", label: "ICSE / ISC" },
  { value: "UP Board UPMSP", label: "UP Board" },
  { value: "NCERT", label: "NCERT / General" },
  { value: "State Board", label: "Other State Board" },
];
const subjects = ["Mathematics", "Science", "Physics", "Chemistry", "Biology", "English", "Hindi", "Social Science", "History", "Geography", "Political Science", "Economics", "Computer Science"];
const resourceTypes = [
  { value: "practice questions MCQ with answers", label: "Practice questions / MCQs" },
  { value: "chapter wise worksheet questions with solutions", label: "Chapter-wise worksheets" },
  { value: "previous year question paper answer key", label: "Previous-year papers" },
  { value: "sample question paper marking scheme", label: "Sample papers and marking schemes" },
];
const sources = [
  { name: "DIKSHA", domain: "diksha.gov.in", note: "Government learning resources and curriculum-linked material" },
  { name: "NCERT", domain: "ncert.nic.in", note: "Textbook-aligned learning and assessment material" },
  { name: "CBSE", domain: "cbseacademic.nic.in", note: "CBSE curriculum, sample papers and question resources" },
  { name: "UP Board", domain: "upmsp.edu.in", note: "UPMSP syllabus, model papers and official resources" },
  { name: "CISCE", domain: "cisce.org", note: "ICSE and ISC curriculum and examination resources" },
];

export function OnlinePracticeFinder() {
  const [board, setBoard] = useState("CBSE");
  const [grade, setGrade] = useState("10");
  const [subject, setSubject] = useState("Mathematics");
  const [chapter, setChapter] = useState("");
  const [resourceType, setResourceType] = useState(resourceTypes[0].value);
  const [language, setLanguage] = useState("English");

  const query = useMemo(() => [
    board, `Class ${grade}`, subject, chapter.trim(), resourceType, language,
  ].filter(Boolean).join(" "), [board, grade, subject, chapter, resourceType, language]);

  const searchUrl = (domain: string) =>
    "https://www.google.com/search?" + new URLSearchParams({ q: `site:${domain} ${query}` }).toString();

  return <section className="online-practice-finder" aria-labelledby="online-practice-title">
    <div className="online-practice-heading">
      <span className="eyebrow">LIVE WEB DISCOVERY</span>
      <h3 id="online-practice-title">Find practice material<br /><em>for the right class.</em></h3>
      <p>Choose a board, class and subject. Open targeted searches across trusted education websites. Results stay with their original publishers; R-Alpha does not copy restricted papers.</p>
    </div>
    <div className="online-practice-form">
      <label>Board / curriculum<select value={board} onChange={(event) => setBoard(event.target.value)}>{boards.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
      <label>Class<select value={grade} onChange={(event) => setGrade(event.target.value)}>{Array.from({ length: 12 }, (_, index) => String(index + 1)).map((item) => <option key={item} value={item}>Class {item}</option>)}<option value="11">Class 11</option><option value="12">Class 12</option></select></label>
      <label>Subject<select value={subject} onChange={(event) => setSubject(event.target.value)}>{subjects.map((item) => <option key={item}>{item}</option>)}</select></label>
      <label>Material type<select value={resourceType} onChange={(event) => setResourceType(event.target.value)}>{resourceTypes.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
      <label>Chapter / topic (optional)<input value={chapter} onChange={(event) => setChapter(event.target.value)} placeholder="e.g. Real Numbers" maxLength={100} /></label>
      <label>Language<select value={language} onChange={(event) => setLanguage(event.target.value)}><option>English</option><option>Hindi</option><option>Urdu</option></select></label>
    </div>
    <div className="online-practice-query"><span>SEARCH QUERY</span><p>{query}</p></div>
    <div className="online-practice-sources">{sources.map((source) => <article className="online-practice-source" key={source.domain}>
      <div><strong>{source.name}</strong><small>{source.note}</small></div>
      <a href={searchUrl(source.domain)} target="_blank" rel="noopener noreferrer">Search source <span aria-hidden="true">↗</span></a>
    </article>)}</div>
    <p className="online-practice-disclaimer">Search results are live links to third-party publishers, not questions imported into R-Alpha. Check the paper year, syllabus and answer key before using a resource. Reuse or redistribution requires the publisher's licence or permission.</p>
  </section>;
}
