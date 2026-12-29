"use client";
import "./exam-preparation-hub.css";

import { useEffect, useMemo, useState } from "react";

type Pathway = {
  id: string; name: string; category: string; level: string; subjects: string[];
  authority: string; official: string; papers: string; description: string;
};
const pathways: Pathway[] = [
  { id:"upsc-cse",name:"UPSC Civil Services",category:"Civil Services",level:"Graduate",subjects:["History","Geography","Polity","Economy","Environment","Science & Technology","Current Affairs","CSAT"],authority:"UPSC",official:"https://upsc.gov.in/",papers:"https://upsc.gov.in/exam-documents/question-papers/",description:"Prelims, Mains and interview preparation with GS, CSAT and answer-writing practice." },
  { id:"upsc-nda-cds",name:"NDA & CDS",category:"Defence",level:"10+2 / Graduate",subjects:["Mathematics","English","General Knowledge","Current Affairs"],authority:"UPSC",official:"https://upsc.gov.in/",papers:"https://upsc.gov.in/exam-documents/question-papers/",description:"Officer-entry preparation with mathematics, English and general knowledge." },
  { id:"ssc",name:"SSC CGL, CHSL, MTS, GD & CPO",category:"Government Jobs",level:"10th / 12th / Graduate",subjects:["Quantitative Aptitude","Reasoning","English","General Awareness","Computer Knowledge"],authority:"SSC",official:"https://ssc.gov.in/",papers:"https://ssc.gov.in/",description:"Tier-wise practice for central recruitment examinations." },
  { id:"railway",name:"RRB NTPC, ALP & Group D",category:"Government Jobs",level:"10th / 12th / Graduate",subjects:["Mathematics","General Intelligence","General Science","General Awareness"],authority:"Railway Recruitment Boards",official:"https://www.rrbcdg.gov.in/",papers:"https://www.rrbcdg.gov.in/",description:"CBT-focused practice and technical or non-technical subject revision." },
  { id:"banking",name:"IBPS, SBI & RBI",category:"Banking",level:"Graduate",subjects:["Quantitative Aptitude","Reasoning","English","Banking Awareness","Computer Aptitude"],authority:"IBPS / SBI / RBI",official:"https://www.ibps.in/",papers:"https://www.ibps.in/",description:"Prelims, Mains, sectional speed and banking-awareness preparation." },
  { id:"state-psc",name:"UPPSC & State PSC",category:"Civil Services",level:"Graduate",subjects:["State GK","History","Geography","Polity","Economy","Environment","Current Affairs"],authority:"UPPSC",official:"https://uppsc.up.nic.in/",papers:"https://uppsc.up.nic.in/",description:"State-specific general studies alongside common civil-services subjects." },
  { id:"upsssc",name:"UPSSSC & State Recruitment",category:"Government Jobs",level:"10th / 12th / Graduate",subjects:["General Knowledge","Hindi","Reasoning","Mathematics","Computer Knowledge"],authority:"UPSSSC",official:"https://upsssc.gov.in/",papers:"https://upsssc.gov.in/",description:"State recruitment preparation; verify the qualification and syllabus in each notice." },
  { id:"teaching",name:"CTET, UPTET & Teaching Exams",category:"Teaching",level:"12th / Graduate / B.Ed",subjects:["Child Development","Pedagogy","Language I","Language II","Mathematics","EVS / Subject Knowledge"],authority:"CTET",official:"https://ctet.nic.in/",papers:"https://ctet.nic.in/",description:"Paper I and II pedagogy, language and subject practice." },
  { id:"defence",name:"AFCAT & Agniveer",category:"Defence",level:"10+2 / Graduate",subjects:["English","General Awareness","Numerical Ability","Reasoning","Military Aptitude"],authority:"Indian Air Force",official:"https://afcat.cdac.in/",papers:"https://afcat.cdac.in/",description:"Defence-entry preparation. Check the current notification for eligibility and pattern." },
  { id:"neet",name:"NEET UG",category:"Medical",level:"10+2",subjects:["Physics","Chemistry","Botany","Zoology"],authority:"NTA",official:"https://nta.ac.in/",papers:"https://nta.ac.in/",description:"NCERT-aligned PCB practice, timed sections and full-length mock preparation." },
  { id:"jee",name:"JEE Main & Advanced",category:"Engineering",level:"10+2",subjects:["Physics","Chemistry","Mathematics"],authority:"NTA / IITs",official:"https://jeemain.nta.nic.in/",papers:"https://nta.ac.in/",description:"Concept practice, numerical questions, timed papers and error analysis." },
  { id:"cuet",name:"CUET UG & PG",category:"Entrance",level:"12th / Graduate",subjects:["Language","Domain Subjects","General Test","Aptitude"],authority:"NTA",official:"https://cuet.nta.nic.in/",papers:"https://nta.ac.in/",description:"Subject-wise entrance preparation; select the subjects required by your target university." },
  { id:"boards",name:"CBSE, ICSE & State Boards",category:"School Boards",level:"Class 9–12",subjects:["Mathematics","Science","English","Social Science","Hindi","Commerce / Humanities"],authority:"CBSE / CISCE / State Boards",official:"https://www.cbse.gov.in/",papers:"https://www.cbse.gov.in/cbsenew/question-paper.html",description:"Class-wise revision, sample papers, marking schemes and board-style practice." },
  { id:"gate",name:"GATE & University Entrance",category:"Higher Education",level:"Graduate",subjects:["Core Subject","Engineering Mathematics","General Aptitude"],authority:"GATE Organising Institute",official:"https://gate2027.iitg.ac.in/",papers:"https://gate2027.iitg.ac.in/",description:"Core-subject revision, engineering mathematics and previous-paper analysis." },
  { id:"ugc-net",name:"UGC NET & SET",category:"Higher Education",level:"Postgraduate",subjects:["Teaching & Research Aptitude","Subject Paper","Research Methodology"],authority:"NTA",official:"https://ugcnet.nta.ac.in/",papers:"https://nta.ac.in/",description:"Paper I aptitude and subject-specific Paper II preparation." },
];
const categories = ["All","Civil Services","Government Jobs","Banking","Teaching","Defence","Medical","Engineering","Entrance","School Boards","Higher Education"];
const storageKey = "ralpha-exam-preparation-v1";

export function ExamPreparationHub() {
  const [query,setQuery]=useState("");
  const [category,setCategory]=useState("All");
  const [selected,setSelected]=useState("upsc-cse");
  const [targetDate,setTargetDate]=useState("");
  const [done,setDone]=useState<string[]>([]);
  const [ready,setReady]=useState(false);\n  const [daysLeft,setDaysLeft]=useState<number|null>(null);
  useEffect(()=>{const timer=window.setTimeout(()=>{try{const raw=localStorage.getItem(storageKey);if(raw){const value=JSON.parse(raw);if(typeof value.selected==="string")setSelected(value.selected);if(typeof value.targetDate==="string"){setTargetDate(value.targetDate);setDaysLeft(Math.ceil((new Date(value.targetDate+"T23:59:59").getTime()-Date.now())/86400000));}if(Array.isArray(value.done))setDone(value.done.filter((x:unknown)=>typeof x==="string"));}}catch{}setReady(true);},0);return()=>window.clearTimeout(timer);},[]);
  useEffect(()=>{if(ready){try{localStorage.setItem(storageKey,JSON.stringify({selected,targetDate,done}));}catch{}}},[selected,targetDate,done,ready]);
  const filtered=useMemo(()=>pathways.filter(p=>(category==="All"||p.category===category)&&[p.name,p.category,p.level,p.authority,...p.subjects].join(" ").toLowerCase().includes(query.toLowerCase())),[category,query]);
  const exam=pathways.find(p=>p.id===selected)??pathways[0];
  const completion=exam.subjects.length?Math.round(exam.subjects.filter(s=>done.includes(exam.id+":"+s)).length/exam.subjects.length*100):0;
  
  function toggle(subject:string){const key=exam.id+":"+subject;setDone(current=>current.includes(key)?current.filter(x=>x!==key):[...current,key]);}
  return <div className="exam-prep-hub">
    <div className="account-grid exam-prep-metrics">
      <article><span>EXAM PATHWAYS</span><strong>{pathways.length}</strong><small>School to postgraduate entrance</small></article>
      <article><span>SUBJECT CHECKLIST</span><strong>{completion}%</strong><small>Selected pathway progress · saved on this device</small></article>
      <article><span>YOUR TARGET</span><strong>{daysLeft===null?"—":daysLeft<0?"Passed":daysLeft+"d"}</strong><small>{targetDate||"Add your target examination date"}</small></article>
      <article><span>PREPARATION TOOLS</span><strong>04</strong><small>Practice · PYQ · roadmap · analytics</small></article>
    </div>
    <section className="admin-calendar-section">
      <div className="section-intro compact"><div><span className="eyebrow">FIND YOUR EXAM</span><h2>Choose your<br /><em>pathway.</em></h2></div><p>Search and filter exam families. The official notification and syllabus remain the final authority for eligibility, pattern and dates.</p></div>
      <div className="exam-prep-filters"><label className="exam-prep-search"><span className="eyebrow">SEARCH EXAMS OR SUBJECTS</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Try SSC, NEET, reasoning, physics…" /></label><label className="exam-prep-search"><span className="eyebrow">CATEGORY</span><select value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select></label></div>
      <div className="exam-prep-pathways">{filtered.map(p=><button type="button" key={p.id} className={selected===p.id?"exam-prep-pathway is-active":"exam-prep-pathway"} onClick={()=>setSelected(p.id)} aria-pressed={selected===p.id}><span className="eyebrow">{p.category} · {p.level}</span><strong>{p.name}</strong><small>{p.description}</small><span className="exam-prep-select">{selected===p.id?"Selected":"View pathway"} ↗</span></button>)}</div>
      {filtered.length===0&&<p className="empty-state">No matching pathway. Try a broader exam name or category.</p>}
    </section>
    <section className="exam-prep-detail">
      <div className="section-intro compact"><div><span className="eyebrow">YOUR SELECTED PATHWAY</span><h2>{exam.name.split(" ").slice(0,3).join(" ")}<br /><em>preparation.</em></h2></div><p>{exam.description}</p></div>
      <div className="exam-prep-actions"><a className="button button-dark" href="/practice">Start practice ↗</a><a className="button button-outline" href="/roadmap">Build study roadmap ↗</a><a className="button button-outline" href="/analytics">View analytics ↗</a><a className="button button-outline" href="/calendar">Exam calendar ↗</a></div>
      <div className="exam-prep-target"><label><span className="eyebrow">MY TARGET EXAM DATE</span><input type="date" value={targetDate} onChange={e=>{const value=e.target.value;setTargetDate(value);setDaysLeft(value?Math.ceil((new Date(value+"T23:59:59").getTime()-Date.now())/86400000):null);}} min={new Date().toISOString().slice(0,10)} /></label><p>{daysLeft===null?"Set a target date to see your preparation countdown.":daysLeft<0?"Your target date has passed. Update it for your next attempt.":daysLeft===0?"Your target date is today.":daysLeft+" days remaining until your target date."}</p></div>
      <div className="admin-calendar-section"><div className="section-intro compact"><div><span className="eyebrow">SUBJECT CHECKLIST</span><h2>Track your<br /><em>coverage.</em></h2></div><p>This is a planning checklist, not an official syllabus. Compare it with the latest syllabus PDF from the examination authority.</p></div>
        {exam.subjects.map(subject=><label className="syllabus-topic" key={subject}><input type="checkbox" checked={done.includes(exam.id+":"+subject)} onChange={()=>toggle(subject)} /><span>{subject}</span><small>{done.includes(exam.id+":"+subject)?"Reviewed":"To review"}</small></label>)}
        <div className="progress-track" role="progressbar" aria-label="Selected pathway checklist progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={completion}><span style={{width:completion+"%"}}/></div>
        <p className="roadmap-footnote">Checklist progress is stored in this browser on this device. It is not yet synced to your student account.</p>
      </div>
      <div className="exam-prep-resources"><article><span className="eyebrow">OFFICIAL EXAM AUTHORITY</span><h3>{exam.authority}</h3><p>Notifications, eligibility, syllabus, application dates and corrigenda.</p><a className="underlined-link" href={exam.official} target="_blank" rel="noreferrer">Open official website ↗</a></article><article><span className="eyebrow">PREVIOUS PAPERS / ARCHIVE</span><h3>Practice from past papers</h3><p>Open the issuing authority’s paper archive where available. For authorities without a dedicated archive link, verify the current paper downloads on the official portal.</p><a className="underlined-link" href={exam.papers} target="_blank" rel="noreferrer">Open official paper resource ↗</a></article></div>
    </section>
    <section className="admin-calendar-section exam-prep-workflow"><div className="section-intro compact"><div><span className="eyebrow">YOUR DAILY WORKFLOW</span><h2>Study. Practise.<br /><em>Improve.</em></h2></div><p>Use the tools in sequence. Results are based on your saved attempts, not predicted ranks or guaranteed outcomes.</p></div><div className="exam-prep-tools"><a href="/library"><strong>01 · Study material</strong><span>Explore books and trusted learning resources ↗</span></a><a href="/practice"><strong>02 · Question banks & mock tests</strong><span>Attempt timed tests and reviewed question sets ↗</span></a><a href="/roadmap"><strong>03 · Weekly study roadmap</strong><span>Break the syllabus into manageable study sessions ↗</span></a><a href="/analytics"><strong>04 · Performance analysis</strong><span>Review accuracy, attempts and weak areas ↗</span></a><a href="/calendar"><strong>05 · Official exam calendar</strong><span>Track published dates and notice-only updates ↗</span></a><a href="/exam-updates"><strong>06 · Admit cards, answer keys & results</strong><span>Follow examination updates and official sources ↗</span></a></div></section>
  </div>;
}
