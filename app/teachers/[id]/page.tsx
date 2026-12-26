/* eslint-disable @next/next/no-img-element -- These images use user/provider-controlled remote URLs; keep native loading and avoid remote image-host allowlisting. */
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/app/components/site-header";
import { SiteFooter } from "@/app/components/site-footer";
import { toggleTeacherFollow } from "../actions";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: teacher } = await supabase.from("teacher_profiles").select("display_name,subjects").eq("user_id", id).eq("approved", true).maybeSingle();
  return { title: teacher ? teacher.display_name + " | Educator profile" : "Educator profile", description: teacher ? "Approved educator profile and courses on R-Alpha Education." : "Approved educator profile." };
}

export default async function TeacherProfilePage({ params }: Props) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  const [{ data: teacher }, { data: courses }, { data: claims }] = await Promise.all([
    supabase.from("teacher_profiles").select("user_id,display_name,subjects,bio,tagline,avatar_url,youtube_url,instagram_url,linkedin_url,website_url,telegram_url,updated_at").eq("user_id", id).eq("approved", true).maybeSingle(),
    supabase.from("courses").select("id,title,subject,level,access_type,price_inr,description").eq("instructor_id", id).eq("status", "published").order("created_at", { ascending: false }).limit(30),
    supabase.auth.getClaims(),
  ]);
  if (!teacher) notFound();
  const userId = claims?.claims ? String(claims.claims.sub) : null;
  const { data: follow } = userId && userId !== id
    ? await supabase.from("teacher_follows").select("teacher_id").eq("follower_id", userId).eq("teacher_id", id).maybeSingle()
    : { data: null };
  const links = [["YouTube channel", teacher.youtube_url], ["Instagram", teacher.instagram_url], ["LinkedIn", teacher.linkedin_url], ["Personal website", teacher.website_url], ["Telegram", teacher.telegram_url]].filter((item): item is [string, string] => Boolean(item[1]));
  return <><SiteHeader/><main id="main-content" className="page-wrap content-section">
    <section className="teacher-profile-hero">
      {teacher.avatar_url && <img className="teacher-avatar teacher-avatar-large" src={teacher.avatar_url} alt={teacher.display_name + " profile"}/>}
      <span className="eyebrow">R-ALPHA VERIFIED EDUCATOR</span><h1>{teacher.display_name}</h1>
      {teacher.tagline && <p className="teacher-tagline">{teacher.tagline}</p>}
      <div className="teacher-subjects">{teacher.subjects.map((subject: string) => <span key={subject}>{subject}</span>)}</div>
      <p className="page-lead">{teacher.bio}</p>
      <div className="teacher-social-links">{links.map(([label, href]) => <a key={label} href={href} target="_blank" rel="noopener noreferrer">{label} ↗</a>)}</div>
      {userId !== id && <form action={toggleTeacherFollow} className="teacher-profile-follow"><input type="hidden" name="teacherId" value={id}/><input type="hidden" name="returnTo" value={"/teachers/" + id}/><button className="button button-dark" type="submit">{follow ? "Following · Unfollow" : "Follow this teacher"} ↗</button></form>}
    </section>
    <section className="admin-calendar-section"><div className="section-intro compact"><div><span className="eyebrow">TEACHER CATALOGUE</span><h2>Courses and<br/><em>learning paths.</em></h2></div><p>Explore reviewed courses published by this educator on R-Alpha Education.</p></div>
      {(courses ?? []).length ? <div className="teacher-course-list">{(courses ?? []).map(course => <article className="teacher-course-item" key={course.id}><span className="eyebrow">{course.subject} · {course.level}</span><h3>{course.title}</h3><p>{course.description}</p><strong>{course.access_type === "free" ? "Free" : "₹" + Number(course.price_inr).toLocaleString("en-IN")}</strong><Link className="underlined-link" href={"/courses/" + course.id}>View course ↗</Link></article>)}</div> : <p className="roadmap-footnote">This educator has not published a course yet. Follow their profile to find new learning material.</p>}
    </section>
    <Link className="underlined-link" href="/teachers">← Back to approved teachers</Link>
  </main><SiteFooter/></>;
}
