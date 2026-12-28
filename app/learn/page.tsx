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
  { number: "01", title: "Course library", description: "Find classes, subjects and learning programmes.", href: "/courses", action: "Find a course", tag: "CLASSES" },
  { number: "02", title: "Practice tests", description: "Answer questions, check explanations and improve.", href: "/practice", action: "Start practicing", tag: "PRACTICE" },
  { number: "03", title: "Exam updates", description: "Find notices, admit cards, answer keys and results.", href: "/exam-updates", action: "View exam updates", tag: "EXAMS" },
  { number: "04", title: "Student digital library", description: "Search books, videos and open learning resources.", href: "/library", action: "Open the library", tag: "BOOKS & VIDEOS" },
];
const moreLearningTools = [
  { number: "05", title: "Study roadmap", description: "Make a simple weekly study plan.", href: "/roadmap", action: "Plan this week", tag: "STUDY PLAN" },
  { number: "06", title: "Exam calendar", description: "Keep track of published exam dates.", href: "/calendar", action: "View calendar", tag: "DATES" },
  { number: "07", title: "Scholarships & opportunities", description: "Find admissions, scholarships and career options.", href: "/scholarships", action: "Find support", tag: "NEXT STEPS" },
  { number: "08", title: "Verified teachers", description: "Discover educators reviewed by R-Alpha.", href: "/teachers", action: "Meet teachers", tag: "EDUCATORS" },
  { number: "09", title: "Assignments & feedback", description: "Submit coursework and review teacher feedback.", href: "/assignments", action: "Open assignments", tag: "COURSEWORK", requiresSignIn: true },
  { number: "10", title: "Learning progress", description: "Review your saved practice history and strengths.", href: "/analytics", action: "View progress", tag: "PROGRESS", requiresSignIn: true },
  { number: "11", title: "Live classroom", description: "Join a scheduled class or open its learning link.", href: "/classroom", action: "Open classroom", tag: "LIVE LEARNING", requiresSignIn: true },
];
const studyFlow = [
  ["Choose", "Pick a course, exam or subject."],
  ["Learn", "Use a class, book or video."],
  ["Practice", "Try questions and review what you learned."],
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
        {learningTools.map((tool) => <article className="learning-tool-card" key={tool.number}>
          <div className="learning-tool-top"><span>{tool.number}</span><small>{tool.tag}</small></div>
          <h2>{tool.title}</h2>
          <p>{tool.description}</p>
          <Link className="underlined-link" href={tool.href}>{tool.action} ↗</Link>
        </article>)}
      </div>
      <section className="learning-more-tools" aria-labelledby="more-learning-tools-title">
        <div className="section-intro compact">
          <div><span className="eyebrow">MORE WAYS TO LEARN</span><h2 id="more-learning-tools-title">Other learning<br /><em>tools and support.</em></h2></div>
          <p>All available tools are shown here. A few personal workspace features ask you to sign in first, so you can see what is available before creating an account.</p>
        </div>
        <div className="learning-tool-grid">
          {moreLearningTools.map((tool) => <article className="learning-tool-card" key={tool.number}>
            <div className="learning-tool-top"><span>{tool.number}</span><small>{tool.requiresSignIn ? "SIGN IN REQUIRED" : tool.tag}</small></div>
            <h2>{tool.title}</h2>
            <p>{tool.description}</p>
            <Link className="underlined-link" href={tool.href}>{tool.requiresSignIn && !isSignedIn ? "Sign in to open" : tool.action} ↗</Link>
          </article>)}
        </div>
      </section>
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
      <div className="status-note"><strong>Content and data integrity</strong><p>Course lessons appear only after a provider publishes them and the course passes review. Practice results are labelled according to the question set used. Attendance is shown from the connected attendance workspace. Exam and opportunity notices link to their original authorities. No fake course counts, rankings, vacancies or deadlines.</p></div>
    </section>
  </main><SiteFooter /></>;
}
