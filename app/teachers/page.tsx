/* eslint-disable @next/next/no-img-element -- These images use user/provider-controlled remote URLs; keep native loading and avoid remote image-host allowlisting. */
import Link from "next/link";
import { SiteHeader } from "../components/site-header";
import { SiteFooter } from "../components/site-footer";
import { createClient } from "@/lib/supabase/server";
import { toggleTeacherFollow } from "./actions";

export const metadata = { title: "Approved teachers", description: "Meet educators whose applications have been reviewed by R-Alpha Education." };

export default async function TeachersPage() {
  const supabase = await createClient();
  const [{ data: teachers }, { data: claims }] = await Promise.all([
    supabase.from("teacher_profiles").select("user_id,display_name,subjects,bio,tagline,avatar_url,youtube_url,instagram_url,linkedin_url,website_url,telegram_url,updated_at").eq("approved", true).order("display_name", { ascending: true }).limit(100),
    supabase.auth.getClaims(),
  ]);
  const userId = claims?.claims ? String(claims.claims.sub) : null;
  const teacherIds = (teachers ?? []).map((teacher) => teacher.user_id);
  const { data: follows } = userId && teacherIds.length
    ? await supabase.from("teacher_follows").select("teacher_id").eq("follower_id", userId).in("teacher_id", teacherIds)
    : { data: [] };
  const followedIds = new Set((follows ?? []).map((item: { teacher_id: string }) => item.teacher_id));

  return <><SiteHeader /><main id="main-content">
    <section className="page-hero page-wrap"><span className="eyebrow">LEARNING / VERIFIED TEACHERS</span><h1>Learn from<br /><em>reviewed educators.</em></h1><p className="page-lead">Explore approved teachers, follow the educators you learn from and find their courses and verified public channels in one place.</p></section>
    <section className="content-section page-wrap">
      {(teachers ?? []).length === 0 ? <div className="calendar-empty"><span className="eyebrow">TEACHER DIRECTORY</span><h2>Quality before<br /><em>quantity.</em></h2><p>No teacher profiles have been approved yet. Educators can sign in and submit an application for review.</p><Link className="underlined-link" href="/login?role=teacher">Apply to teach on R-Alpha ↗</Link></div> :
        <div className="teacher-directory">{(teachers ?? []).map((teacher) => {
          const links = [["YouTube", teacher.youtube_url], ["Instagram", teacher.instagram_url], ["LinkedIn", teacher.linkedin_url], ["Website", teacher.website_url], ["Telegram", teacher.telegram_url]].filter((item): item is [string, string] => Boolean(item[1]));
          const followed = followedIds.has(teacher.user_id);
          return <article className="teacher-card teacher-creator-card" key={teacher.user_id}>
            {teacher.avatar_url && <img className="teacher-avatar" src={teacher.avatar_url} alt={teacher.display_name + " profile"} loading="lazy"/>}
            <span className="eyebrow">APPROVED TEACHER · VERIFIED PROFILE</span><h2>{teacher.display_name}</h2>
            {teacher.tagline && <p className="teacher-tagline">{teacher.tagline}</p>}
            <div className="teacher-subjects">{teacher.subjects.map((subject: string) => <span key={subject}>{subject}</span>)}</div><p>{teacher.bio}</p>
            <div className="teacher-social-links">{links.map(([label, href]) => <a key={label} href={href} target="_blank" rel="noopener noreferrer">{label} ↗</a>)}</div>
            <div className="teacher-card-actions"><Link className="underlined-link" href={"/teachers/" + teacher.user_id}>View educator profile ↗</Link>
              {userId !== teacher.user_id && <form action={toggleTeacherFollow}><input type="hidden" name="teacherId" value={teacher.user_id}/><input type="hidden" name="returnTo" value="/teachers"/><button className="teacher-follow-button" type="submit">{followed ? "Following · Unfollow" : "Follow teacher"}</button></form>}
            </div>
          </article>;
        })}</div>}
      <div className="status-note"><strong>What reviewed means</strong><p>Profiles are approved by an administrator after a manual review of the application and public references supplied. This is not government accreditation or a guarantee of learning outcomes. Students should independently evaluate teaching fit before enrolling.</p></div>
    </section>
  </main><SiteFooter /></>;
}
