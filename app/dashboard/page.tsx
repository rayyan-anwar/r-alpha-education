import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/app/components/site-header";
import { SiteFooter } from "@/app/components/site-footer";
import { LiveLearningDashboard } from "@/app/components/live-learning-dashboard";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims) redirect("/login");

  const userId = String(data.claims.sub);
  const [{ data: profile }, { data: roles }, { data: notices }, { data: opportunities }, { data: scholarships }, { data: teacherProfile }] = await Promise.all([
    supabase.from("profiles").select("display_name,state,education_level").eq("id", userId).maybeSingle(),
    supabase.from("user_roles").select("role").eq("user_id", userId),
    supabase.from("collected_notices").select("id,title,category,source_name,original_url,published_at").eq("status", "active").order("published_at", { ascending: false, nullsFirst: false }).limit(4),
    supabase.from("opportunities").select("id,title,summary,deadline,official_notice_url,status").in("status", ["published", "tentative"]).order("deadline", { ascending: true, nullsFirst: false }).limit(3),
    supabase.from("scholarships").select("id,title,summary,deadline,official_notice_url,status").in("status", ["published", "tentative"]).order("deadline", { ascending: true, nullsFirst: false }).limit(3),
    supabase.from("teacher_profiles").select("approved").eq("user_id", userId).maybeSingle(),
  ]);
  const roleNames = (roles ?? []).map((item) => item.role);
  const isEditor = roleNames.includes("editor") || roleNames.includes("admin");
  const isTeacher = roleNames.includes("teacher") && teacherProfile?.approved === true;
  const liveData = isTeacher
    ? await (async () => {
        const { data: teacherCourses } = await supabase.from("courses").select("id,title,subject,status").eq("instructor_id", userId).order("created_at", { ascending: false }).limit(100);
        const courseRows = teacherCourses ?? [];
        const courseIds = courseRows.map((course) => course.id);
        if (!courseIds.length) return { courses: [], students: [], assignments: [], submissions: [], attempts: [], contentViews: [], lessonsCompleted: 0, totalSubmissions: 0 };
        const [{ data: enrollments }, { data: assignmentRows }] = await Promise.all([
          supabase.from("course_enrollments").select("id,user_id,course_id,enrolled_at,status").in("course_id", courseIds).in("status", ["active", "completed"]).order("enrolled_at", { ascending: false }).limit(500),
          supabase.from("course_assignments").select("id,title,course_id,due_at,status").eq("teacher_id", userId).order("created_at", { ascending: false }).limit(200),
        ]);
        const enrollmentRows = enrollments ?? [];
        const assignmentList = assignmentRows ?? [];
        const studentIds = [...new Set(enrollmentRows.map((item) => item.user_id))];
        const assignmentIds = assignmentList.map((item) => item.id);
        const [{ data: studentProfiles }, { data: submissionRows }, { data: sectionRows }] = await Promise.all([
          studentIds.length ? supabase.from("profiles").select("id,display_name,state,education_level").in("id", studentIds) : Promise.resolve({ data: [] }),
          assignmentIds.length ? supabase.from("assignment_submissions").select("id,assignment_id,student_id,status,score,submitted_at").in("assignment_id", assignmentIds).order("submitted_at", { ascending: false }).limit(200) : Promise.resolve({ data: [] }),
          supabase.from("course_sections").select("id,course_id").in("course_id", courseIds),
        ]);
        const sectionIds = (sectionRows ?? []).map((item) => item.id);
        const { data: lessonRows } = sectionIds.length
          ? await supabase.from("course_lessons").select("id,section_id,title").in("section_id", sectionIds)
          : { data: [] };
        const lessonIds = (lessonRows ?? []).map((item) => item.id);
        const { data: viewRows } = lessonIds.length
          ? await supabase.from("lesson_views").select("id,lesson_id,course_id,viewer_id,first_viewed_at").in("lesson_id", lessonIds).order("first_viewed_at", { ascending: false }).limit(500)
          : { data: [] };
        const viewerIds = [...new Set([...studentIds, ...(viewRows ?? []).map((item) => item.viewer_id)])];
        const { data: viewProfiles } = viewerIds.length
          ? await supabase.from("profiles").select("id,display_name,state,education_level").in("id", viewerIds)
          : { data: [] };
        const profileMap = new Map((viewProfiles ?? studentProfiles ?? []).map((item) => [item.id, item]));
        const courseMap = new Map(courseRows.map((item) => [item.id, item]));
        const lessonMap = new Map((lessonRows ?? []).map((item) => [item.id, item]));
        const contentViews = (viewRows ?? []).map((item) => {
          const lesson = lessonMap.get(item.lesson_id);
          return {
            id: item.id,
            lesson_title: lesson?.title ?? "Lesson",
            course_title: courseMap.get(item.course_id)?.title ?? "Course",
            student_name: profileMap.get(item.viewer_id)?.display_name ?? "Student",
            first_viewed_at: item.first_viewed_at,
          };
        });
        const assignmentMap = new Map(assignmentList.map((item) => [item.id, item]));
        const students = enrollmentRows.map((enrollment) => {
          const student = profileMap.get(enrollment.user_id);
          return { id: enrollment.id, user_id: enrollment.user_id, display_name: student?.display_name ?? null, state: student?.state ?? null, education_level: student?.education_level ?? null, course_title: courseMap.get(enrollment.course_id)?.title ?? "Course" };
        });
        const submissions = (submissionRows ?? []).map((item) => ({
          id: item.id,
          assignment_id: item.assignment_id,
          assignment_title: assignmentMap.get(item.assignment_id)?.title ?? "Assignment",
          student_name: profileMap.get(item.student_id)?.display_name ?? "Student",
          status: item.status,
          score: item.score,
          submitted_at: item.submitted_at,
        }));
        return {
          courses: courseRows,
          students,
          assignments: assignmentList.map((item) => ({ id: item.id, title: item.title, course_title: courseMap.get(item.course_id)?.title ?? "Course", due_at: item.due_at, status: item.status })),
          submissions,
          attempts: [],
          contentViews,
          lessonsCompleted: 0,
          totalSubmissions: submissions.length,
        };
      })()
    : await (async () => {
        const [{ data: enrollmentRows }, { data: attemptRows }, { data: bankAttemptRows }, { data: progressRows }] = await Promise.all([
          supabase.from("course_enrollments").select("id,course_id,enrolled_at,status").eq("user_id", userId).order("enrolled_at", { ascending: false }).limit(100),
          supabase.from("quiz_attempts").select("id,score,max_score,correct_answers,wrong_answers,completed_at").eq("user_id", userId).order("completed_at", { ascending: false }).limit(20),
          supabase.from("question_attempts").select("id,score,max_score,correct_count,wrong_count,submitted_at").eq("user_id", userId).order("submitted_at", { ascending: false }).limit(20),
          supabase.from("lesson_progress").select("lesson_id,completed_at").eq("user_id", userId).order("completed_at", { ascending: false }).limit(500),
        ]);
        const enrollments = enrollmentRows ?? [];
        const courseIds = [...new Set(enrollments.map((item) => item.course_id))];
        const { data: courseRows } = courseIds.length
          ? await supabase.from("courses").select("id,title,subject").in("id", courseIds)
          : { data: [] };
        const courseMap = new Map((courseRows ?? []).map((item) => [item.id, item]));
        const { data: assignmentRows } = courseIds.length
          ? await supabase.from("course_assignments").select("id,title,course_id,due_at,status").in("course_id", courseIds).eq("status", "published").order("due_at", { ascending: true, nullsFirst: false }).limit(100)
          : { data: [] };
        const assignmentList = assignmentRows ?? [];
        const assignmentIds = assignmentList.map((item) => item.id);
        const { data: ownSubmissions } = assignmentIds.length
          ? await supabase.from("assignment_submissions").select("id,assignment_id,status,score,submitted_at").eq("student_id", userId).in("assignment_id", assignmentIds).order("submitted_at", { ascending: false }).limit(100)
          : { data: [] };
        return {
          courses: enrollments.map((item) => ({ id: item.id, title: courseMap.get(item.course_id)?.title ?? "Course", subject: courseMap.get(item.course_id)?.subject ?? "Subject", enrolled_at: item.enrolled_at, enrollment_status: item.status })),
          students: [],
          contentViews: [],
          assignments: assignmentList.map((item) => ({ id: item.id, title: item.title, course_title: courseMap.get(item.course_id)?.title ?? "Course", due_at: item.due_at, status: item.status })),
          submissions: (ownSubmissions ?? []).map((item) => ({ id: item.id, assignment_id: item.assignment_id, assignment_title: "", student_name: "You", status: item.status, score: item.score, submitted_at: item.submitted_at })),
          attempts: [
            ...(attemptRows ?? []).map((item) => ({ id: "starter-" + item.id, score: Number(item.score), max_score: Number(item.max_score), correct_answers: item.correct_answers, wrong_answers: item.wrong_answers, completed_at: item.completed_at })),
            ...(bankAttemptRows ?? []).map((item) => ({ id: "bank-" + item.id, score: Number(item.score), max_score: Number(item.max_score), correct_answers: item.correct_count, wrong_answers: item.wrong_count, completed_at: item.submitted_at })),
          ].sort((a, b) => new Date(b.completed_at).getTime() - new Date(a.completed_at).getTime()).slice(0, 20),
          lessonsCompleted: (progressRows ?? []).length,
          totalSubmissions: (ownSubmissions ?? []).length,
        };
      })();

  const tools = isTeacher ? [
    { href: "/teach", number: "01", eyebrow: "COURSE BUILDER", title: "Teaching workspace", description: "Manage your course submissions, curriculum sections and lesson drafts." },
    { href: "/assignments", number: "02", eyebrow: "COURSEWORK", title: "Assignments & grading", description: "Publish coursework, review student submissions and record feedback." },
    { href: "/messages", number: "03", eyebrow: "COMMUNICATION", title: "Student messages", description: "Have private course conversations with enrolled students." },
    { href: "/classroom", number: "04", eyebrow: "LIVE TEACHING", title: "Live classroom", description: "Schedule and manage Zoom or Google Meet sessions for your courses." },
    { href: "/practice#question-banks", number: "05", eyebrow: "ASSESSMENTS", title: "Question bank studio", description: "Create question banks and prepare structured practice tests." },
    { href: "/courses", number: "04", eyebrow: "COURSE DIRECTORY", title: "Explore published courses", description: "See the courses available to learners." },
    { href: "/analytics", number: "05", eyebrow: "PERFORMANCE", title: "Learning analytics", description: "Review your own saved practice history." },
    { href: "/library", number: "06", eyebrow: "DIGITAL LIBRARY", title: "Teaching resources", description: "Discover books, videos and open research." },
  ] : [
    { href: "/messages", number: "01", eyebrow: "TEACHER COMMUNICATION", title: "Message your teacher", description: "Ask questions and privately message teachers for your enrolled courses." },
    { href: "/classroom", number: "02", eyebrow: "LIVE LEARNING", title: "Live classroom", description: "View upcoming live sessions and join your teacher's Zoom or Google Meet class." },
    { href: "/library", number: "03", eyebrow: "DIGITAL LIBRARY", title: "Student digital library", description: "Discover books, lecture notes, research, videos and question papers through NDLI." },
    { href: "/passport", number: "02", eyebrow: "APPLICATION TRACKER", title: "Opportunity Passport", description: "Keep your applications and next steps in one place." },
    { href: "/roadmap", number: "04", eyebrow: "STUDY PLANNER", title: "Study Roadmap", description: "Build a steady weekly preparation habit." },
    { href: "/practice", number: "05", eyebrow: "PRACTICE", title: "Practice workspace", description: "Try questions and review explanations." },
    { href: "/analytics", number: "06", eyebrow: "PERFORMANCE", title: "Learning analytics", description: "Review attempts, accuracy and topic performance." },
    { href: "/calendar", number: "07", eyebrow: "EXAM NOTICES", title: "Official calendar", description: "Find issuing authorities and published notices." },
    { href: "/saved-courses", number: "08", eyebrow: "LEARNING LIST", title: "Saved courses", description: "Return to courses you want to explore." },
    { href: "/notifications", number: "09", eyebrow: "INBOX", title: "Notifications", description: "Review saved-opportunity and exam-notice alerts." },
    { href: "/settings/notifications", number: "10", eyebrow: "PREFERENCES", title: "Notification settings", description: "Choose the updates you want to receive." },
    { href: "/account", number: "11", eyebrow: "YOUR PROFILE", title: "Student profile", description: "Update your name, state and education level." },
    { href: "/teach/apply", number: "12", eyebrow: "TEACHER ONBOARDING", title: "Teach with R-Alpha", description: "Apply for a reviewed teacher profile." },
  ];

  return (
    <>
      <SiteHeader />
      <main id="main-content" className="page-wrap account-page">
        <span className="eyebrow">YOUR LEARNING SPACE</span>
        <h1>Good to have you <em>here.</em></h1>
        <p className="auth-lead">{profile?.display_name ? `Welcome, ${profile.display_name}.` : isTeacher ? "Your educator account is ready." : "Your student account is ready."} {isTeacher ? "Your courses, learners and coursework are gathered below." : "Your learning, preparation and opportunities are gathered below."}</p>

        <LiveLearningDashboard
          role={isTeacher ? "teacher" : "student"}
          userId={userId}
          courses={liveData.courses}
          students={liveData.students}
          assignments={liveData.assignments}
          submissions={liveData.submissions}
          attempts={liveData.attempts}
          contentViews={liveData.contentViews}
          lessonsCompleted={liveData.lessonsCompleted}
          totalSubmissions={liveData.totalSubmissions}
        />
        <section className="content-section">
          <div className="section-intro compact"><div><span className="eyebrow">YOUR DAILY BRIEFING</span><h2>What needs<br /><em>your attention.</em></h2></div><p>Recent notices and reviewed opportunities, with the original source kept one click away.</p></div>
          <div className="account-grid">
            {(notices ?? []).map((notice) => <a href={notice.original_url} target="_blank" rel="noreferrer" key={notice.id}><span>EXAM UPDATE · {notice.source_name}</span><strong>{notice.title}</strong><small>{notice.category} · {notice.published_at ? new Date(notice.published_at).toLocaleDateString("en-IN") : "Publication date not stated"} · Open original notice ↗</small></a>)}
            {(opportunities ?? []).map((item) => <a href={item.official_notice_url} target="_blank" rel="noreferrer" key={item.id}><span>OPPORTUNITY · {item.status}</span><strong>{item.title}</strong><small>Deadline: {item.deadline ?? "Not stated"} · Read official notice ↗</small></a>)}
            {(scholarships ?? []).map((item) => <a href={item.official_notice_url} target="_blank" rel="noreferrer" key={item.id}><span>SCHOLARSHIP · {item.status}</span><strong>{item.title}</strong><small>Deadline: {item.deadline ?? "Not stated"} · Read official notice ↗</small></a>)}
          </div>
          {!(notices?.length || opportunities?.length || scholarships?.length) && <p className="roadmap-footnote">Your briefing will show updates here when notices and reviewed opportunities are available.</p>}
          <p className="roadmap-footnote"><Link href="/exam-updates">View all exam updates ↗</Link> · <Link href="/opportunities">Browse opportunities ↗</Link> · <Link href="/scholarships">Browse scholarships ↗</Link></p>
        </section>

        {!isTeacher && (        <section className="student-practice-overview">
          <div><span className="eyebrow">STUDENT PRACTICE CENTRE</span><h2>Prepare. Practise.<br /><em>Track your progress.</em></h2><p>Start a practice session, review every answer, then use your private analytics dashboard to see accuracy and topics that need more work.</p></div>
          <div className="student-practice-actions"><Link className="button button-dark" href="/practice">Start practising ↗</Link><Link className="underlined-link" href="/analytics">View my learning dashboard ↗</Link></div>
        </section>
        )}
        <div className="section-intro compact"><div><span className="eyebrow">{isTeacher ? "YOUR TEACHING TOOLS" : "YOUR STUDENT TOOLS"}</span><h2>{isTeacher ? <>Run your<br /><em>classroom.</em></> : <>Everything for<br /><em>the next step.</em></>}</h2></div><p>Choose a workspace to continue learning, preparing, tracking progress or finding opportunities.</p></div>
        <div className="account-grid">
          {tools.map((tool) => <Link href={tool.href} key={tool.href}><span>{tool.number} · {tool.eyebrow}</span><strong>{tool.title}</strong><small>{tool.description}</small></Link>)}
          {isEditor && <Link href="/admin"><span>14 · CONTENT MANAGEMENT</span><strong>Editorial dashboard</strong><small>Review and publish sourced records.</small></Link>}
        </div>
        <section className="account-profile">
          <div><span className="eyebrow">ACCOUNT DETAILS</span><p>{String(data.claims.email ?? "")}</p><small>Role: {roleNames.join(", ") || "student"}</small></div>
          <form action="/auth/signout" method="post"><button className="button button-dark" type="submit">Sign out</button></form>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
