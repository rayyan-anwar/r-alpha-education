import Link from "next/link";
import { SiteHeader } from "../components/site-header";
import { SiteFooter } from "../components/site-footer";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Approved teachers", description: "Meet educators whose applications have been reviewed by R-Alpha Education." };

export default async function TeachersPage() {
  const supabase = await createClient();
  const [{ data: teachers }, { data: claims }] = await Promise.all([supabase.from("teacher_profiles")
    .select("user_id,display_name,subjects,bio,updated_at")
    .eq("approved", true)
    .order("display_name", { ascending: true })
    .limit(100), supabase.auth.getClaims()]);
  const isSignedIn = !!claims?.claims;

  return <><SiteHeader /><main id="main-content">
    <section className="page-hero page-wrap"><span className="eyebrow">LEARNING / VERIFIED TEACHERS</span><h1>Learn from<br /><em>reviewed educators.</em></h1><p className="page-lead">Teacher profiles appear only after an administrator has reviewed the application and supporting information.</p></section>
    <section className="content-section page-wrap">
      {(teachers ?? []).length === 0 ? <div className="calendar-empty"><span className="eyebrow">TEACHER DIRECTORY</span><h2>Quality before<br /><em>quantity.</em></h2><p>No teacher profiles have been approved yet. Educators can sign in and submit an application for review.</p>{isSignedIn && <Link className="underlined-link" href="/teach/apply">Apply to teach on R-Alpha ↗</Link>}</div> :
        <div className="teacher-directory">{(teachers ?? []).map((teacher) => <article className="teacher-card" key={teacher.user_id}>
          <span className="eyebrow">APPROVED TEACHER PROFILE</span><h2>{teacher.display_name}</h2><div className="teacher-subjects">{teacher.subjects.map((subject: string) => <span key={subject}>{subject}</span>)}</div><p>{teacher.bio}</p>
        </article>)}</div>}
      <div className="status-note"><strong>What reviewed means</strong><p>Profiles are approved by an administrator after a manual review of the application and any public references supplied. This is not government accreditation, a guarantee of examination results or a promise of learning outcomes. Students should independently evaluate teaching fit before enrolling.</p></div>
    </section>
  </main><SiteFooter /></>;
}
