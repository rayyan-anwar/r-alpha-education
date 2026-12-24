import Link from "next/link";
import { SiteHeader } from "../components/site-header";
import { SiteFooter } from "../components/site-footer";
import { EducationSearch } from "../components/education-search";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Learning hub | R-Alpha Education",
  description: "A connected student workspace for classes, practice, study planning, attendance and progress.",
};

const learningTools = [
  { number: "01", title: "Course library", description: "Find academic classes, skill programmes and reviewed teachers. Open lesson pages for recorded videos, class links and study material.", href: "/courses", action: "Explore courses", tag: "CLASSES & LESSONS" },
  { number: "02", title: "Study roadmap", description: "Turn a broad goal into a seven-day routine with focused study, revision and practice steps.", href: "/roadmap", action: "Plan this week", tag: "STUDY PLANNER" },
  { number: "03", title: "Practice tests", description: "Attempt a timed, section-based starter mock, review explanations and build a regular practice habit.", href: "/practice", action: "Start practicing", tag: "TESTS & PRACTICE" },
  { number: "04", title: "Performance analytics", description: "Review saved attempts, accuracy, topic-level strengths and areas that need another round of work.", href: "/analytics", action: "Review progress", tag: "PROGRESS REPORT" },
  { number: "05", title: "Attendance & lecture history", description: "When your college connects CampusPulse, review attendance, subject-wise participation and recorded lecture history.", href: "/attendance", action: "View attendance", tag: "CAMPUSPULSE" },
  { number: "06", title: "Exam calendar", description: "Track published exam notices and dates with links back to the issuing authority.", href: "/calendar", action: "View exam notices", tag: "EXAM SCHEDULE" },
  { number: "07", title: "Verified teachers", description: "Discover educator profiles that have passed the platform's review process.", href: "/teachers", action: "Meet teachers", tag: "EDUCATORS" },
  { number: "08", title: "Scholarships & opportunities", description: "Find education support, admissions and career opportunities with source and eligibility details.", href: "/scholarships", action: "Find opportunities", tag: "NEXT STEPS" },
  { number: "09", title: "Assignments & feedback", description: "See coursework from your enrolled courses, submit your work and review teacher feedback and scores.", href: "/assignments", action: "Open assignments", tag: "COURSEWORK" },
];

const studyFlow = [
  ["Choose", "Pick a course, subject or exam goal."],
  ["Schedule", "Set a realistic weekly study plan."],
  ["Learn", "Attend a class or use its recorded lesson and material."],
  ["Practice", "Test what you understood and review each explanation."],
  ["Improve", "Use your results and attendance history to decide what to do next."],
];

export default async function LearnPage() {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const isSignedIn = !!claims?.claims;
  return <><SiteHeader /><main id="main-content">
    <section className="page-hero page-wrap">
      <span className="eyebrow">01 / STUDENT LEARNING HUB</span>
      <h1>One place to learn.<br /><em>A clearer next step.</em></h1>
      <p className="page-lead">Classes, study planning, practice, attendance and progress tools connected in one student workspace. Start with what you need today, then keep moving.</p>
      <div className="hero-actions"><Link className="button button-dark" href="/courses">Explore classes <span>↗</span></Link>{isSignedIn && <Link className="underlined-link" href="/dashboard">Open my workspace</Link>}</div>
    </section>
    <section className="content-section page-wrap">
      <div className="section-intro compact"><div><span className="eyebrow">YOUR LEARNING TOOLKIT</span><h2>Learn. Practice.<br /><em>See your progress.</em></h2></div><p>Use each tool independently or follow the learning cycle below. Your saved practice history and account-based progress are available when you sign in.</p></div>
      <div className="learning-tool-grid">
        {learningTools.filter((tool) => isSignedIn || !["Study roadmap", "Performance analytics", "Attendance & lecture history", "Assignments & feedback"].includes(tool.title)).map((tool) => <article className="learning-tool-card" key={tool.number}>
          <div className="learning-tool-top"><span>{tool.number}</span><small>{tool.tag}</small></div>
          <h2>{tool.title}</h2>
          <p>{tool.description}</p>
          <Link className="underlined-link" href={tool.href}>{tool.action} ↗</Link>
        </article>)}
      </div>
    </section>
    <section className="principle-band">
      <div className="page-wrap principle-inner">
        <span className="eyebrow">A SIMPLE LEARNING CYCLE</span>
        <h2>Progress comes from<br /><em>what you do next.</em></h2>
        <div className="learning-flow">
          {studyFlow.map(([title, description], index) => <div className="learning-flow-step" key={title}>
            <span>0{index + 1}</span><strong>{title}</strong><p>{description}</p>
          </div>)}
        </div>
      </div>
    </section>
    <section className="content-section page-wrap"><EducationSearch /></section>
    <section className="content-section page-wrap">
      <div className="section-intro compact"><div><span className="eyebrow">BUILT AROUND STUDENTS</span><h2>Useful first.<br /><em>Transparent always.</em></h2></div><p>Core discovery and essential student information stay free to access. Paid courses must show their price and provider before you leave R-Alpha.</p></div>
      <div className="status-note"><strong>Content and data integrity</strong><p>Course lessons appear only after a provider publishes them and the course passes review. Practice results are labelled according to the question set used. Attendance is sourced from CampusPulse. Exam and opportunity notices link to their original authorities. No fake course counts, rankings, vacancies or deadlines.</p></div>
    </section>
  </main><SiteFooter /></>;
}
