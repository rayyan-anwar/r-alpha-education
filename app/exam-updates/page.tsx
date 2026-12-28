import { SiteHeader } from "../components/site-header";
import { SiteFooter } from "../components/site-footer";
import { OfficialSourceStatus } from "../components/official-source-status";
import { LiveExamUpdates } from "../components/live-exam-updates";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admit cards, results and exam updates",
  description: "Find Indian government exam admit cards, results, answer keys, recruitment notices and official download portals.",
};

const discoverySources = [
  { name: "Sarkari Result", detail: "Independent exam-information portal", coverage: "Latest jobs, online forms, admit cards, results, answer keys, syllabus and admissions.", url: "https://www.sarkariresult.com/" },
  { name: "FreeJobAlert", detail: "Independent exam-information portal", coverage: "Recruitment notices, application status, hall tickets, answer keys, results and state-wise updates.", url: "https://www.freejobalert.com/" },
  { name: "Employment News", detail: "Government employment publication", coverage: "Government recruitment advertisements, career notices and application information.", url: "https://employmentnews.gov.in/" },
  { name: "National Career Service", detail: "Government career service", coverage: "Employment services, career guidance, job fairs and vacancies.", url: "https://www.ncs.gov.in/" },
];

const authorities = [
  { name: "UPSC", detail: "Civil services, NDA, CDS, CAPF and recruitment tests", coverage: "Exam notices, e-Admit Cards, results, answer keys and cut-offs", url: "https://www.upsc.gov.in/", admit: "https://upsconline.nic.in/", results: "https://www.upsc.gov.in/results/examination-written-results/archive/", notices: "https://www.upsc.gov.in/examinations" },
  { name: "SSC", detail: "CGL, CHSL, MTS, GD, CPO and Selection Posts", coverage: "Regional admit cards, application status, answer keys, response sheets and results", url: "https://ssc.gov.in/", admit: "https://ssc.gov.in/", results: "https://ssc.gov.in/", notices: "https://ssc.gov.in/" },
  { name: "Railway Recruitment Boards", detail: "NTPC, ALP, Technician, Group D and other railway recruitment", coverage: "City intimation, e-call letters, answer keys and result notices", url: "https://www.rrbcdg.gov.in/", admit: "https://www.rrbapply.gov.in/", results: "https://www.rrbcdg.gov.in/", notices: "https://www.rrbcdg.gov.in/" },
  { name: "IBPS", detail: "Bank PO, Clerk, SO and RRB recruitment", coverage: "Call letters, examination notices, scorecards and results", url: "https://www.ibps.in/", admit: "https://www.ibps.in/", results: "https://www.ibps.in/", notices: "https://www.ibps.in/" },
  { name: "National Testing Agency", detail: "JEE, NEET, CUET, CMAT and other examinations", coverage: "Exam city slips, admit cards, answer keys, scorecards and results", url: "https://nta.ac.in/", admit: "https://nta.ac.in/AdmitCard", results: "https://nta.ac.in/examresult", notices: "https://nta.ac.in/Downloads" },
  { name: "UPPSC", detail: "Uttar Pradesh Public Service Commission examinations", coverage: "Recruitment notices, admit cards, answer keys and results", url: "https://uppsc.up.nic.in/", admit: "https://uppsc.up.nic.in/", results: "https://uppsc.up.nic.in/", notices: "https://uppsc.up.nic.in/" },
  { name: "UPSSSC", detail: "Uttar Pradesh subordinate services recruitment", coverage: "Application notices, examination updates, admit cards and results", url: "https://upsssc.gov.in/", admit: "https://upsssc.gov.in/upssscadmitcard/admitCard.aspx?ID=MAIN", results: "https://upsssc.gov.in/ResultsDire.aspx", notices: "https://upsssc.gov.in/AllNotifications.aspx" },
  { name: "CBSE", detail: "Class 10 and 12 board examinations", coverage: "Date sheets, admit cards, sample papers, results and circulars", url: "https://www.cbse.gov.in/", admit: "https://www.cbse.gov.in/", results: "https://results.cbse.nic.in/", notices: "https://www.cbse.gov.in/" },
  { name: "CISCE", detail: "ICSE and ISC board examinations", coverage: "Timetables, examination notices, results and circulars", url: "https://cisce.org/", admit: "https://cisce.org/", results: "https://results.cisce.co.in/", notices: "https://cisce.org/" },
  { name: "CTET", detail: "Central Teacher Eligibility Test", coverage: "Information bulletins, city slips, admit cards, answer keys and results", url: "https://ctet.nic.in/", admit: "https://ctet.nic.in/", results: "https://results.cbse.nic.in/", notices: "https://ctet.nic.in/" },
];

const categories = [
  ["01", "Admit cards & hall tickets", "Download instructions and candidate-login links from the issuing authority."],
  ["02", "Exam city & application status", "Check city intimation, application acceptance and correction-window notices."],
  ["03", "Answer keys & objections", "Find provisional and final answer keys, response sheets and objection windows."],
  ["04", "Results & scorecards", "Check stage-wise results, marks, scorecards and qualifying status."],
  ["05", "Cut-offs & merit lists", "Review official cut-offs, selection lists, waiting lists and document-verification notices."],
  ["06", "Recruitment & online forms", "Find vacancies, eligibility, application dates, fees and official advertisements."],
  ["07", "Exam dates & syllabus", "Track official calendars, revised schedules, syllabus and exam pattern notices."],
  ["08", "Admissions & scholarships", "Find entrance admissions, counselling schedules and scholarship notices."],
];

export default function ExamUpdatesPage() {
  return <><SiteHeader /><main id="main-content">
    <section className="page-hero page-wrap"><span className="eyebrow">EXAM INFORMATION / LIVE SOURCE DIRECTORY</span><h1>Every exam stage.<br /><em>One starting point.</em></h1><p className="page-lead">Find admit cards, results, answer keys, application status, recruitment notices and exam schedules. Discover updates through trusted information portals, then verify and complete every action on the official authority website.</p></section>
    <section className="content-section page-wrap">
      <OfficialSourceStatus />
      <LiveExamUpdates />
      <div className="section-intro compact"><div><span className="eyebrow">WHAT YOU CAN FIND</span><h2>From application<br /><em>to final result.</em></h2></div><p>Follow the full examination lifecycle. The page links to source websites; it does not pretend to host a live government feed or issue official documents.</p></div>
      <div className="question-source-grid">{categories.map(([number,title,detail]) => <article className="question-source-card" key={number}><div><span className="question-source-index">{number}</span><span className="question-source-tag">Exam lifecycle</span></div><h4>{title}</h4><p>{detail}</p></article>)}</div>
      <div className="section-intro compact source-section-heading"><div><span className="eyebrow">DISCOVERY PORTALS</span><h2>Find the update.<br /><em>Trace its source.</em></h2></div><p>These independent portals can help surface notices across many departments. They are not government authorities. Use them for discovery, not as the final source for applications, payments or downloads.</p></div>
      <div className="question-source-grid">{discoverySources.map((source,index) => <article className="question-source-card" key={source.name}><div><span className="question-source-index">0{index+1}</span><span className="question-source-tag">{source.detail}</span></div><h4>{source.name}</h4><strong>{source.coverage}</strong><a href={source.url} target="_blank" rel="noreferrer">Open source website ↗</a></article>)}</div>
      <div className="section-intro compact source-section-heading"><div><span className="eyebrow">OFFICIAL DOWNLOAD & RESULT PORTALS</span><h2>Final confirmation<br /><em>belongs to the authority.</em></h2></div><p>Use these issuing bodies to verify the notice number, exam cycle, candidate login, admit card, result PDF and subsequent corrigenda.</p></div>
      <div className="opportunity-directory authority-link-grid">{authorities.map((authority,index) => <article className="question-source-card authority-link-card" key={authority.name}><div><span className="question-source-index">0{index+1}</span><span className="question-source-tag">Official authority</span></div><h4>{authority.name}</h4><p>{authority.detail}</p><small>{authority.coverage}</small><div className="authority-actions"><a href={authority.admit} target="_blank" rel="noopener noreferrer">Admit card / candidate login ↗</a><a href={authority.results} target="_blank" rel="noopener noreferrer">Results / scorecards ↗</a><a href={authority.notices} target="_blank" rel="noopener noreferrer">Notices / answer keys ↗</a></div></article>)}</div>
      <div className="verification-panel"><span className="eyebrow">CANDIDATE SAFETY</span><h3>Never hand over your login.</h3><p>R-Alpha Education will not ask for your application password, OTP, Aadhaar details or exam login. Do not enter these details on an aggregator or send them to anyone. For an admit card, result scorecard, objection or application payment, move to the official authority portal and check the domain before signing in.</p></div>
      <p className="roadmap-footnote">R-Alpha Education is an independent education platform and is not affiliated with Sarkari Result, FreeJobAlert, UPSC, SSC, NTA, RRB, IBPS or any examination authority. External websites own and maintain their content. Always follow the latest official notice.</p>
    </section>
  </main><SiteFooter /></>;
}
