"use client";

import { useMemo, useState } from "react";

const boards = [
  { value: "CBSE", label: "CBSE" },
  { value: "CISCE ICSE ISC", label: "CISCE (ICSE / ISC)" },
  { value: "NIOS", label: "NIOS" },
  { value: "IB International Baccalaureate", label: "International Baccalaureate (IB)" },
  { value: "Cambridge IGCSE A Level", label: "Cambridge (IGCSE / A Level)" },
  { value: "NCERT", label: "NCERT / National curriculum" },
  { value: "Andhra Pradesh Board BSEAP AP", label: "Andhra Pradesh" },
  { value: "Arunachal Pradesh State Board", label: "Arunachal Pradesh" },
  { value: "Assam SEBA AHSEC", label: "Assam" },
  { value: "Bihar BSEB", label: "Bihar" },
  { value: "Chhattisgarh CGBSE", label: "Chhattisgarh" },
  { value: "Goa GBSHSE", label: "Goa" },
  { value: "Gujarat GSEB", label: "Gujarat" },
  { value: "Haryana HBSE BSEH", label: "Haryana" },
  { value: "Himachal Pradesh HPBOSE", label: "Himachal Pradesh" },
  { value: "Jharkhand JAC", label: "Jharkhand" },
  { value: "Karnataka KSEAB", label: "Karnataka" },
  { value: "Kerala DHSE Kerala Pareeksha Bhavan", label: "Kerala" },
  { value: "Madhya Pradesh MPBSE", label: "Madhya Pradesh" },
  { value: "Maharashtra MSBSHSE", label: "Maharashtra" },
  { value: "Manipur COHSEM BSEM", label: "Manipur" },
  { value: "Meghalaya MBOSE", label: "Meghalaya" },
  { value: "Mizoram MBSE", label: "Mizoram" },
  { value: "Nagaland NBSE", label: "Nagaland" },
  { value: "Odisha BSE Odisha CHSE", label: "Odisha" },
  { value: "Punjab PSEB", label: "Punjab" },
  { value: "Rajasthan RBSE BSER", label: "Rajasthan" },
  { value: "Sikkim State Board", label: "Sikkim" },
  { value: "Tamil Nadu State Board TNBSE DGE", label: "Tamil Nadu" },
  { value: "Telangana BSE Telangana TSBIE", label: "Telangana" },
  { value: "Tripura TBSE", label: "Tripura" },
  { value: "Uttar Pradesh UPMSP UP Board", label: "Uttar Pradesh (UP Board)" },
  { value: "Uttarakhand UBSE", label: "Uttarakhand" },
  { value: "West Bengal WBBSE WBCHSE", label: "West Bengal" },
  { value: "Jammu and Kashmir JKBOSE", label: "Jammu & Kashmir" },
  { value: "Ladakh JKBOSE", label: "Ladakh" },
  { value: "Delhi Directorate of Education", label: "Delhi" },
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
  const [confirmed, setConfirmed] = useState(false);

  const query = useMemo(() => [
    board, `Class ${grade}`, subject, chapter.trim(), resourceType, language,
  ].filter(Boolean).join(" "), [board, grade, subject, chapter, resourceType, language]);

  const searchUrl = (domain: string) =>
    "https://www.google.com/search?" + new URLSearchParams({ q: `site:${domain} ${query}` }).toString();

  return <section className="online-practice-finder" aria-labelledby="online-practice-title">
    <div className="online-practice-heading">
      <span className="eyebrow">TARGETED SOURCE SEARCH</span>
      <h3 id="online-practice-title">Find practice material<br /><em>for the right class.</em></h3>
      <p>Choose CBSE, ICSE/ISC, NIOS, international curricula or your state board, then select class and subject. Open targeted searches on selected education websites. Results are provided by the search engine and remain on their original publisher sites. Results stay with their original publishers; R-Alpha does not copy restricted papers.</p>
    </div>
    <div className="online-practice-form">
      <label>Board / curriculum<select value={board} onChange={(event) => { setBoard(event.target.value); setConfirmed(false); }}>{boards.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
      <label>Class<select value={grade} onChange={(event) => { setGrade(event.target.value); setConfirmed(false); }}>{Array.from({ length: 12 }, (_, index) => String(index + 1)).map((item) => <option key={item} value={item}>Class {item}</option>)}</select></label>
      <label>Subject<select value={subject} onChange={(event) => { setSubject(event.target.value); setConfirmed(false); }}>{subjects.map((item) => <option key={item}>{item}</option>)}</select></label>
      <label>Material type<select value={resourceType} onChange={(event) => { setResourceType(event.target.value); setConfirmed(false); }}>{resourceTypes.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
      <label>Chapter / topic (optional)<input value={chapter} onChange={(event) => { setChapter(event.target.value); setConfirmed(false); }} placeholder="e.g. Real Numbers" maxLength={100} /></label>
      <label>Language<select value={language} onChange={(event) => { setLanguage(event.target.value); setConfirmed(false); }}><option>English</option><option>Hindi</option><option>Urdu</option></select></label>
    </div>
    <div className="online-practice-confirm"><div><span className="eyebrow">YOUR SELECTION</span><strong>{board} · Class {grade} · {subject}</strong><small>{resourceTypes.find((item) => item.value === resourceType)?.label} · {language}{chapter.trim() ? " · " + chapter.trim() : ""}</small></div><button className="button button-dark" type="button" onClick={() => setConfirmed(true)}>{confirmed ? "Selection confirmed" : "Done · Find my material"}</button></div>
    {confirmed && <><div className="online-practice-query"><span>SEARCH QUERY</span><p>{query}</p></div>
    <div className="online-practice-sources">{sources.map((source) => <article className="online-practice-source" key={source.domain}>
      <div><strong>{source.name}</strong><small>{source.note}</small></div>
      <a href={searchUrl(source.domain)} target="_blank" rel="noopener noreferrer">Search source <span aria-hidden="true">↗</span></a>
    </article>)}</div>
    <p className="online-practice-disclaimer">Search results are live links to third-party publishers, not questions imported into R-Alpha. Check the paper year, syllabus and answer key before using a resource. Reuse or redistribution requires the publisher&apos;s licence or permission.</p></>}
  </section>;
}
