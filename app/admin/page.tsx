import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { indiaStatesAndTerritories } from "@/lib/india-states";
import { SiteHeader } from "@/app/components/site-header";
import { SiteFooter } from "@/app/components/site-footer";
import { createOpportunityDraft, publishOpportunity, createExamDraft, publishExamEvent, reviewTeacherApplication, createScholarshipDraft, publishScholarship, createCourseDraft, publishCourse, reviewDataRequest, createCourseSection, createCourseLesson, publishTeacherLesson, updateOpportunityDraft, updateExamDraft, updateScholarshipDraft, updateCourseDraft, withdrawEditorialRecord, correctPublishedEditorialRecord, reviewEditorialSubmission, permanentlyDeleteEditorialRecord, reviewExamNoticeCandidate } from "./actions";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function AdminPage({ searchParams }: Props) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: claims, error: authError } = await supabase.auth.getClaims();
  if (authError || !claims?.claims) redirect("/login");
  const userId = String(claims.claims.sub);
  const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", userId);
  const isAdmin = (roles ?? []).some((item) => item.role === "admin");
  if (!(roles ?? []).some((item) => item.role === "admin" || item.role === "editor")) redirect("/dashboard");

  const [{ data: drafts }, { data: examDrafts }, { data: teacherApplications }, { data: scholarshipDrafts }, { data: courseDrafts }, { data: approvedTeachers }, { data: dataRequests }] = await Promise.all([
    supabase.from("opportunities").select("id,title,summary,eligibility,location,deadline,official_notice_url,publication_date,minimum_qualification,age_minimum,age_maximum,eligible_categories").eq("status", "draft").order("created_at", { ascending: false }).limit(50),
    supabase.from("exam_events").select("id,title,exam_name,event_type,event_date,date_status,official_notice_url,publication_date").eq("status", "draft").order("created_at", { ascending: false }).limit(50),
    supabase.from("teacher_applications").select("id,display_name,subject,experience_summary,credentials_url,submitted_at").eq("status", "pending").order("submitted_at", { ascending: true }).limit(50),
    supabase.from("scholarships").select("id,title,summary,eligibility,location,deadline,official_notice_url,publication_date,minimum_qualification,age_minimum,age_maximum,eligible_categories").eq("status", "draft").order("created_at", { ascending: false }).limit(50),
    supabase.from("courses").select("id,title,description,subject,level,delivery_mode,access_type,price_inr,enrollment_url").eq("status", "draft").order("created_at", { ascending: false }).limit(50),
    supabase.from("teacher_profiles").select("user_id,display_name,subjects").eq("approved", true).order("display_name", { ascending: true }).limit(100),
    isAdmin ? supabase.from("user_data_requests").select("id,user_id,request_type,details,status,created_at").in("status", ["pending", "in_progress"]).order("created_at", { ascending: true }).limit(100) : Promise.resolve({ data: [] }),
  ]);

  const [{ data: contentCourses }, { data: contentSections }, { data: contentLessons }, { data: editorialLogs }, { data: liveOpportunities }, { data: liveScholarships }, { data: liveExams }] = await Promise.all([
    supabase.from("courses").select("id,title,status,description,subject,level,delivery_mode,access_type,price_inr,enrollment_url").in("status", ["draft", "published"]).order("title").limit(100),
    supabase.from("course_sections").select("id,title,course_id").order("title").limit(200),
    supabase.from("course_lessons").select("id,section_id,title,lesson_type,body_markdown,content_url,duration_minutes,created_at").eq("published", false).order("created_at", { ascending: true }).limit(200),
    isAdmin ? supabase.from("editorial_audit_log").select("id,table_name,record_id,action,changed_at,actor_id,old_record,new_record").order("changed_at", { ascending: false }).limit(50) : Promise.resolve({ data: [] }),
    isAdmin ? supabase.from("opportunities").select("id,title,status,deadline,summary,eligibility,location,official_notice_url,publication_date,minimum_qualification,age_minimum,age_maximum,eligible_categories").in("status", ["published", "tentative"]).order("deadline").limit(100) : Promise.resolve({ data: [] }),
    isAdmin ? supabase.from("scholarships").select("id,title,status,deadline,summary,eligibility,location,official_notice_url,publication_date,minimum_qualification,age_minimum,age_maximum,eligible_categories").in("status", ["published", "tentative"]).order("deadline").limit(100) : Promise.resolve({ data: [] }),
    isAdmin ? supabase.from("exam_events").select("id,title,exam_name,event_type,event_date,date_status,official_notice_url,publication_date").eq("status", "published").order("event_date").limit(100) : Promise.resolve({ data: [] }),
  ]);

  const { data: examNoticeCandidates } = await supabase.rpc("list_exam_notice_candidates");
  const examNoticeCandidateRows = (examNoticeCandidates ?? []) as unknown as Array<{
    id: string;
    authority_name: string;
    authority_url: string;
    title: string;
    exam_name: string | null;
    notice_type: string;
    canonical_url: string;
    extracted_dates: { mention: string; status: string }[];
    source_excerpt: string;
    verification_status: string;
    last_seen_at: string;
  }>;

  const { data: editorialReviewQueue } = await supabase
    .from("editorial_review_requests")
    .select("id,table_name,record_id,submitted_by,submitted_at")
    .eq("status", "pending")
    .order("submitted_at", { ascending: true })
    .limit(100);

  const [{ data: deletableOpportunities }, { data: deletableScholarships }, { data: deletableExams }, { data: archivedCourses }] = await Promise.all([
    isAdmin ? supabase.from("opportunities").select("id,title,status").in("status", ["withdrawn", "expired"]).order("updated_at", { ascending: false }).limit(100) : Promise.resolve({ data: [] }),
    isAdmin ? supabase.from("scholarships").select("id,title,status").in("status", ["withdrawn", "expired"]).order("updated_at", { ascending: false }).limit(100) : Promise.resolve({ data: [] }),
    isAdmin ? supabase.from("exam_events").select("id,title,status").eq("status", "withdrawn").order("event_date", { ascending: false }).limit(100) : Promise.resolve({ data: [] }),
    isAdmin ? supabase.from("courses").select("id,title,status").eq("status", "archived").order("updated_at", { ascending: false }).limit(100) : Promise.resolve({ data: [] }),
  ]);

  const deletableRecords = [
    ...(deletableOpportunities ?? []).map((item) => ({ ...item, table: "opportunities" as const })),
    ...(deletableScholarships ?? []).map((item) => ({ ...item, table: "scholarships" as const })),
    ...(deletableExams ?? []).map((item) => ({ ...item, table: "exam_events" as const })),
    ...(archivedCourses ?? []).map((item) => ({ ...item, table: "courses" as const })),
  ];

  return (
    <>
      <SiteHeader />
      <datalist id="india-states">{indiaStatesAndTerritories.map((state) => <option key={state} value={state} />)}</datalist>
      <main id="main-content" className="page-wrap content-section">
    <div className="teacher-control-actions"><Link className="button button-dark" href="/admin/overview">Website command centre ↗</Link><Link className="button button-quiet" href="/admin/payroll">Manage teacher payroll ↗</Link></div>
        <div className="admin-layout">
          <span className="eyebrow">R-ALPHA AEGIS · KNOWLEDGE STEWARDSHIP</span>
          <h1 className="page-hero-title">Publish with <em>proof.</em></h1>
          <p className="page-lead">Create sourced drafts, verify the issuing authority and original notice, then publish only after a human review.</p>
          {["saved","published","exam-saved","exam-published","exam-candidate-reviewed","data-request-reviewed","withdrawn"].some((key) => params[key] === "1") && <p className="auth-message" role="status">Your editorial action was saved.</p>}
          {params.error && <p className="auth-error" role="alert">The action could not be completed. Check the required details, official URLs and your editor permissions.</p>}

          <form action={createOpportunityDraft} className="admin-form">
            <h2>New opportunity draft</h2>
            <div className="admin-form-grid">
              <label>Issuing authority<input name="sourceName" required maxLength={160} placeholder="e.g. Staff Selection Commission" /></label>
              <label>Official source directory URL<input name="sourceUrl" type="url" required placeholder="https://..." /></label>
              <label>Opportunity title<input name="title" required maxLength={200} /></label>
              <label>Official notice URL<input name="noticeUrl" type="url" required placeholder="https://..." /></label>
              <label>Publication date<input name="publicationDate" type="date" /></label>
              <label>Application deadline<input name="deadline" type="date" /></label>
              <label>Location or state <span className="optional">(optional)</span><input name="location" list="india-states" maxLength={120} placeholder="e.g. All India / Uttar Pradesh" /></label>
              <label>Minimum qualification <span className="optional">(optional)</span><input name="minimumQualification" maxLength={160} placeholder="e.g. 10+2 / Graduate / Diploma" /></label>
              <label>Minimum age <span className="optional">(optional)</span><input name="ageMinimum" type="number" min="0" max="100" /></label>
              <label>Maximum age <span className="optional">(optional)</span><input name="ageMaximum" type="number" min="0" max="100" /></label>
              <label>Eligible categories <span className="optional">(comma-separated, optional)</span><input name="eligibleCategories" maxLength={300} placeholder="General, OBC, SC, ST, EWS" /></label>
              <label>Short summary<textarea name="summary" required maxLength={1200} /></label>
              <label>Eligibility<textarea name="eligibility" required maxLength={1200} /></label>
            </div>
            <button className="button button-dark" type="submit">Save opportunity draft <span>↗</span></button>
          </form>

          <form action={createExamDraft} className="admin-form">
            <h2>New exam notice draft</h2>
            <div className="admin-form-grid">
              <label>Issuing authority<input name="examSourceName" required maxLength={160} placeholder="e.g. UPSC" /></label>
              <label>Official authority URL<input name="examSourceUrl" type="url" required placeholder="https://..." /></label>
              <label>Notice title<input name="examTitle" required maxLength={200} /></label>
              <label>Exam name<input name="examName" required maxLength={160} /></label>
              <label>Event type<input name="eventType" required maxLength={80} placeholder="Application / Admit card / Exam / Result" /></label>
              <label>Official notice URL<input name="examNoticeUrl" type="url" required placeholder="https://..." /></label>
              <label>Event date<input name="eventDate" type="date" /></label>
              <label>Date status<select name="dateStatus" defaultValue="notice_only"><option value="notice_only">Notice only, no date stated</option><option value="confirmed">Confirmed by official notice</option><option value="tentative">Tentative schedule</option></select></label>
              <label>Notice publication date<input name="examPublicationDate" type="date" /></label>
            </div>
            <button className="button button-dark" type="submit">Save exam notice draft <span>↗</span></button>
          </form>

          <form action={createScholarshipDraft} className="admin-form">
            <h2>New scholarship draft</h2>
            <div className="admin-form-grid">
              <label>Issuing authority<input name="scholarshipSourceName" required maxLength={160} placeholder="e.g. National Scholarship Portal" /></label>
              <label>Official authority URL<input name="scholarshipSourceUrl" type="url" required placeholder="https://..." /></label>
              <label>Scheme or scholarship title<input name="scholarshipTitle" required maxLength={200} /></label>
              <label>Official scheme notice URL<input name="scholarshipNoticeUrl" type="url" required placeholder="https://..." /></label>
              <label>Publication date<input name="scholarshipPublicationDate" type="date" /></label>
              <label>Application deadline<input name="scholarshipDeadline" type="date" /></label>
              <label>State or coverage <span className="optional">(optional)</span><input name="scholarshipLocation" list="india-states" maxLength={120} placeholder="e.g. All India" /></label>
              <label>Minimum qualification <span className="optional">(optional)</span><input name="scholarshipMinimumQualification" maxLength={160} placeholder="e.g. Class 12 / Undergraduate" /></label>
              <label>Minimum age <span className="optional">(optional)</span><input name="scholarshipAgeMinimum" type="number" min="0" max="100" /></label>
              <label>Maximum age <span className="optional">(optional)</span><input name="scholarshipAgeMaximum" type="number" min="0" max="100" /></label>
              <label>Eligible categories <span className="optional">(comma-separated, optional)</span><input name="scholarshipCategories" maxLength={300} placeholder="General, OBC, SC, ST, EWS" /></label>
              <label>Short summary<textarea name="scholarshipSummary" required maxLength={1200} /></label>
              <label>Eligibility<textarea name="scholarshipEligibility" required maxLength={1200} /></label>
            </div>
            <button className="button button-dark" type="submit">Save scholarship draft <span>↗</span></button>
          </form>

          <form action={createCourseDraft} className="admin-form">
            <h2>New course draft</h2>
            <div className="admin-form-grid">
              <label>Course title<input name="courseTitle" required maxLength={180} /></label>
              <label>Subject<input name="courseSubject" required maxLength={100} /></label>
              <label>Level or exam family<input name="courseLevel" required maxLength={100} placeholder="e.g. Beginner / SSC CGL" /></label>
              <label>Delivery format<select name="deliveryMode" defaultValue="self_paced"><option value="self_paced">Self-paced</option><option value="live">Live classes</option><option value="cohort">Cohort / batch</option></select></label>
              <label>Access type<select name="accessType" defaultValue="free"><option value="free">Free</option><option value="paid">Paid</option></select></label>
              <label>Price in INR<input name="priceInr" type="number" min="0" step="1" defaultValue="0" /></label>
              <label>Approved teacher <span className="optional">(optional)</span><select name="instructorId" defaultValue=""><option value="">No instructor assigned</option>{(approvedTeachers ?? []).map((teacher) => <option key={teacher.user_id} value={teacher.user_id}>{teacher.display_name} · {teacher.subjects.join(", ")}</option>)}</select></label>
              <label>Course or enrollment URL<input name="enrollmentUrl" type="url" required placeholder="https://..." /></label>
              <label>Course description<textarea name="courseDescription" required maxLength={1600} /></label>
            </div>
            <button className="button button-dark" type="submit">Save course draft <span>↗</span></button>
          </form>

          <section>
            <div className="section-intro compact">
              <div><span className="eyebrow">AWAITING HUMAN REVIEW</span><h2>Opportunity <em>drafts.</em></h2></div>
              <p>Drafts stay private. Open each original notice and verify eligibility, dates and status before publishing.</p>
            </div>
            {(drafts ?? []).length === 0 ? <div className="admin-empty">No opportunity drafts yet.</div> : (drafts ?? []).map((item) => (
              <article className="admin-record" key={item.id}>
                <div><span className="eyebrow">DRAFT · NOT PUBLIC</span><h3>{item.title}</h3><p>{item.summary}</p><p>Deadline: {item.deadline ?? "Not specified"} · Publication: {item.publication_date ?? "Not specified"}</p><Link className="underlined-link" href={item.official_notice_url} target="_blank" rel="noreferrer">Open official notice ↗</Link></div>
                <details className="admin-edit"><summary>Edit draft details</summary><form action={updateOpportunityDraft} className="admin-form"><input type="hidden" name="id" value={item.id}/><label>Title<input name="title" required defaultValue={item.title}/></label><label>Summary<textarea name="summary" required defaultValue={item.summary}/></label><label>Eligibility<textarea name="eligibility" required defaultValue={item.eligibility}/></label><label>Notice URL<input name="noticeUrl" type="url" required defaultValue={item.official_notice_url}/></label><label>Location<input name="location" list="india-states" defaultValue={item.location ?? ""}/></label><label>Publication date<input name="publicationDate" type="date" defaultValue={item.publication_date ?? ""}/></label><label>Deadline<input name="deadline" type="date" defaultValue={item.deadline ?? ""}/></label><label>Minimum qualification<input name="minimumQualification" defaultValue={item.minimum_qualification ?? ""}/></label><label>Minimum age<input name="ageMinimum" type="number" min="0" max="100" defaultValue={item.age_minimum ?? ""}/></label><label>Maximum age<input name="ageMaximum" type="number" min="0" max="100" defaultValue={item.age_maximum ?? ""}/></label><label>Eligible categories<input name="eligibleCategories" defaultValue={(item.eligible_categories ?? []).join(", ")}/></label><button type="submit">Save draft changes</button></form></details><form action={publishOpportunity}><input type="hidden" name="id" value={item.id} /><label><input type="checkbox" name="confirmed" value="yes" required /> I verified this notice</label><button type="submit">Submit for independent review</button></form>
              </article>
            ))}
          </section>

          <section className="admin-calendar-section">
            <div className="section-intro compact">
              <div><span className="eyebrow">EXAM NOTICE REVIEW</span><h2>Calendar <em>drafts.</em></h2></div>
              <p>Confirmed dates require an official notice. Tentative schedules remain explicitly labelled.</p>
            </div>
            {(examDrafts ?? []).length === 0 ? <div className="admin-empty">No exam notice drafts yet.</div> : (examDrafts ?? []).map((item) => (
              <article className="admin-record" key={item.id}>
                <div><span className="eyebrow">DRAFT · NOT PUBLIC</span><h3>{item.title}</h3><p>{item.exam_name} · {item.event_type} · {item.date_status.replace("_"," ")}</p><p>Event date: {item.event_date ?? "Not stated"} · Notice date: {item.publication_date ?? "Not stated"}</p><Link className="underlined-link" href={item.official_notice_url} target="_blank" rel="noreferrer">Open official notice ↗</Link></div>
                <details className="admin-edit"><summary>Edit draft details</summary><form action={updateExamDraft} className="admin-form"><input type="hidden" name="examId" value={item.id}/><label>Title<input name="title" required defaultValue={item.title}/></label><label>Exam name<input name="examName" required defaultValue={item.exam_name}/></label><label>Event type<input name="eventType" required defaultValue={item.event_type}/></label><label>Event date<input name="eventDate" type="date" defaultValue={item.event_date ?? ""}/></label><label>Date status<select name="dateStatus" defaultValue={item.date_status}><option value="notice_only">Notice only</option><option value="confirmed">Confirmed</option><option value="tentative">Tentative</option></select></label><label>Publication date<input name="publicationDate" type="date" defaultValue={item.publication_date ?? ""}/></label><label>Notice URL<input name="noticeUrl" type="url" required defaultValue={item.official_notice_url}/></label><button type="submit">Save draft changes</button></form></details><form action={publishExamEvent}><input type="hidden" name="examId" value={item.id} /><label><input type="checkbox" name="examConfirmed" value="yes" required /> I verified this notice</label><button type="submit">Submit for independent review</button></form>
              </article>
            ))}
          </section>
          <section className="admin-calendar-section">
            <div className="section-intro compact">
              <div><span className="eyebrow">AUTOMATED OFFICIAL-SOURCE MONITOR</span><h2>Discovered exam <em>notices.</em></h2></div>
              <p>Items are collected from allowlisted official authorities. Extracted dates are unverified until you inspect the original notice.</p>
            </div>
            {examNoticeCandidateRows.length === 0 ? <div className="admin-empty">No discovered exam notices are waiting for review. Check the collector run status.</div> : examNoticeCandidateRows.map((item) => (
              <article className="admin-record" key={item.id}>
                <div>
                  <span className="eyebrow">{item.verification_status === "verified_official" ? "SOURCE VERIFIED · DRAFT NOT YET CREATED" : "AUTOMATICALLY DISCOVERED · REVIEW REQUIRED"}</span>
                  <h3>{item.title}</h3>
                  <p>{item.authority_name} · {item.notice_type.replaceAll("_", " ")}</p>
                  <p>Date mentions: {item.extracted_dates?.length ? item.extracted_dates.map((date) => date.mention).join(" · ") : "No date pattern extracted"} <strong>(unverified)</strong></p>
                  <p>{item.source_excerpt.slice(0, 650)}{item.source_excerpt.length > 650 ? "…" : ""}</p>
                  <Link className="underlined-link" href={item.canonical_url} target="_blank" rel="noreferrer">Open original authority notice ↗</Link>
                  <p><small>Last seen: {new Date(item.last_seen_at).toLocaleString("en-IN")}</small></p>
                </div>
                {item.verification_status === "pending_review" ? (
                  <form action={reviewExamNoticeCandidate} className="admin-form">
                    <input type="hidden" name="candidateId" value={item.id}/>
                    <label>Review note <textarea name="reviewerNote" maxLength={1200} placeholder="Record the notice date, relevant section and any corrigendum checked."/></label>
                    <div className="form-actions">
                      <button type="submit" name="decision" value="verified_official">Verify official source</button>
                      <button type="submit" name="decision" value="rejected">Reject candidate</button>
                    </div>
                  </form>
                ) : (
                  <form action={createExamDraft} className="admin-form">
                    <input type="hidden" name="examSourceName" value={item.authority_name}/>
                    <input type="hidden" name="examSourceUrl" value={item.authority_url}/>
                    <input type="hidden" name="examTitle" value={item.title}/>
                    <input type="hidden" name="examName" value={item.exam_name ?? item.title}/>
                    <input type="hidden" name="eventType" value={item.notice_type.replaceAll("_", " ")}/>
                    <input type="hidden" name="examNoticeUrl" value={item.canonical_url}/>
                    <input type="hidden" name="eventDate" value=""/>
                    <input type="hidden" name="dateStatus" value="notice_only"/>
                    <input type="hidden" name="examPublicationDate" value=""/>
                    <p className="roadmap-footnote">Source verified. Create a private exam draft, then enter the exact date and submit it through the independent publication review.</p>
                    <button className="button button-dark" type="submit">Create exam calendar draft</button>
                  </form>
                )}
              </article>
            ))}
          </section>

          <section className="admin-calendar-section">
            <div className="section-intro compact">
              <div><span className="eyebrow">SCHOLARSHIP NOTICE REVIEW</span><h2>Scholarship <em>drafts.</em></h2></div>
              <p>Verify the official scheme notice, eligibility rules and application window before publication.</p>
            </div>
            {(scholarshipDrafts ?? []).length === 0 ? <div className="admin-empty">No scholarship drafts yet.</div> : (scholarshipDrafts ?? []).map((item) => (
              <article className="admin-record" key={item.id}>
                <div><span className="eyebrow">DRAFT · NOT PUBLIC</span><h3>{item.title}</h3><p>{item.summary}</p><p>Deadline: {item.deadline ?? "Not specified"} · Publication: {item.publication_date ?? "Not specified"}</p><Link className="underlined-link" href={item.official_notice_url} target="_blank" rel="noreferrer">Open official scheme notice ↗</Link></div>
                <details className="admin-edit"><summary>Edit draft details</summary><form action={updateScholarshipDraft} className="admin-form"><input type="hidden" name="scholarshipId" value={item.id}/><label>Title<input name="title" required defaultValue={item.title}/></label><label>Summary<textarea name="summary" required defaultValue={item.summary}/></label><label>Eligibility<textarea name="eligibility" required defaultValue={item.eligibility}/></label><label>Notice URL<input name="noticeUrl" type="url" required defaultValue={item.official_notice_url}/></label><label>Location<input name="location" list="india-states" defaultValue={item.location ?? ""}/></label><label>Publication date<input name="publicationDate" type="date" defaultValue={item.publication_date ?? ""}/></label><label>Deadline<input name="deadline" type="date" defaultValue={item.deadline ?? ""}/></label><label>Minimum qualification<input name="minimumQualification" defaultValue={item.minimum_qualification ?? ""}/></label><label>Minimum age<input name="ageMinimum" type="number" min="0" max="100" defaultValue={item.age_minimum ?? ""}/></label><label>Maximum age<input name="ageMaximum" type="number" min="0" max="100" defaultValue={item.age_maximum ?? ""}/></label><label>Eligible categories<input name="eligibleCategories" defaultValue={(item.eligible_categories ?? []).join(", ")}/></label><button type="submit">Save draft changes</button></form></details><form action={publishScholarship}><input type="hidden" name="scholarshipId" value={item.id} /><label><input type="checkbox" name="scholarshipConfirmed" value="yes" required /> I verified this scheme</label><button type="submit">Submit for independent review</button></form>
              </article>
            ))}
          </section>
          <section className="admin-calendar-section">
            <div className="section-intro compact">
              <div><span className="eyebrow">COURSE REVIEW</span><h2>Course <em>drafts.</em></h2></div>
              <p>Review the syllabus, delivery format, instructor and destination before listing a course publicly.</p>
            </div>
            {(courseDrafts ?? []).length === 0 ? <div className="admin-empty">No course drafts yet.</div> : (courseDrafts ?? []).map((item) => (
              <article className="admin-record" key={item.id}>
                <div><span className="eyebrow">DRAFT · NOT PUBLIC</span><h3>{item.title}</h3><p>{item.subject} · {item.level} · {item.delivery_mode.replace("_"," ")} · {item.access_type === "free" ? "Free" : `₹${item.price_inr}`}</p><p>{item.description}</p><Link className="underlined-link" href={item.enrollment_url} target="_blank" rel="noreferrer">Review course destination ↗</Link></div>
                <details className="admin-edit"><summary>Edit draft details</summary><form action={updateCourseDraft} className="admin-form"><input type="hidden" name="courseId" value={item.id}/><label>Title<input name="title" required defaultValue={item.title}/></label><label>Description<textarea name="description" required defaultValue={item.description}/></label><label>Subject<input name="subject" required defaultValue={item.subject}/></label><label>Level<input name="level" required defaultValue={item.level}/></label><label>Delivery format<select name="deliveryMode" defaultValue={item.delivery_mode}><option value="self_paced">Self-paced</option><option value="live">Live classes</option><option value="cohort">Cohort</option></select></label><label>Access type<select name="accessType" defaultValue={item.access_type}><option value="free">Free</option><option value="paid">Paid</option></select></label><label>Price in INR<input name="priceInr" type="number" min="0" defaultValue={item.price_inr}/></label><label>Enrollment URL<input name="enrollmentUrl" type="url" required defaultValue={item.enrollment_url}/></label><button type="submit">Save draft changes</button></form></details><form action={publishCourse}><input type="hidden" name="courseId" value={item.id} /><label><input type="checkbox" name="courseConfirmed" value="yes" required /> I reviewed this course</label><button type="submit">Submit for independent review</button></form>
              </article>
            ))}
          </section>
          <section className="admin-calendar-section">
            <div className="section-intro compact"><div><span className="eyebrow">COURSE CONTENT AUTHORING</span><h2>Build the <em>lessons.</em></h2></div><p>Add ordered sections and lesson resources to reviewed courses. Publish a lesson only after checking its material and rights.</p></div>
            <form action={createCourseSection} className="admin-form">
              <h3>Add course section</h3>
              <label>Course<select name="courseId" required defaultValue=""><option value="" disabled>Select a course</option>{(contentCourses ?? []).map((course) => <option key={course.id} value={course.id}>{course.title} · {course.status}</option>)}</select></label>
              <label>Section title<input name="sectionTitle" required maxLength={180}/></label>
              <label>Description<textarea name="sectionDescription" maxLength={800}/></label>
              <label>Position<input name="sectionPosition" type="number" min="0" max="500" defaultValue="0"/></label>
              <button className="button button-dark" type="submit">Save section</button>
            </form>
            <form action={createCourseLesson} className="admin-form">
              <h3>Add lesson</h3>
              <label>Section<select name="sectionId" required defaultValue=""><option value="" disabled>Select a section</option>{(contentSections ?? []).map((section) => <option key={section.id} value={section.id}>{section.title} · {(contentCourses ?? []).find((course) => course.id === section.course_id)?.title ?? "Course"}</option>)}</select></label>
              <label>Lesson title<input name="lessonTitle" required maxLength={180}/></label>
              <label>Type<select name="lessonType" defaultValue="text"><option value="text">Text / notes</option><option value="video">Video link</option><option value="external">External resource</option></select></label>
              <label>Lesson notes<textarea name="lessonBody" maxLength={12000} rows={5}/></label>
              <label>HTTPS resource URL<input name="lessonUrl" type="url" placeholder="https://..."/></label>
              <label>Duration (minutes)<input name="lessonDuration" type="number" min="0" max="600" defaultValue="0"/></label>
              <label>Position<input name="lessonPosition" type="number" min="0" max="1000" defaultValue="0"/></label>
              <label><input type="checkbox" name="lessonPreview" value="yes"/> Free preview lesson</label>
              <label><input type="checkbox" name="lessonPublish" value="yes"/> Publish lesson now</label>
              <label><input type="checkbox" name="lessonReviewed" value="yes"/> I reviewed the content and have permission to publish it</label>
              <button className="button button-dark" type="submit">Save lesson</button>
            </form>
            <div className="admin-calendar-section">
              <div className="section-intro compact"><div><span className="eyebrow">TEACHER CONTENT REVIEW</span><h3>Draft lessons awaiting <em>publication.</em></h3></div><p>Only publish after checking the lesson, the destination URL and the content reuse rights. The parent course must already be published.</p></div>
              {(contentLessons ?? []).length === 0 ? <div className="admin-empty">No teacher lesson drafts are waiting for review.</div> : (contentLessons ?? []).map((lesson) => {
                const section = (contentSections ?? []).find((item) => item.id === lesson.section_id);
                const course = (contentCourses ?? []).find((item) => item.id === section?.course_id);
                return <article className="admin-record" key={lesson.id}>
                  <div><span className="eyebrow">{course?.title ?? "Course"} · {section?.title ?? "Section"} · {lesson.lesson_type}</span><h3>{lesson.title}</h3><p>{lesson.duration_minutes} minutes · Submitted {new Date(lesson.created_at).toLocaleDateString("en-IN")}</p>{lesson.body_markdown && <p>{lesson.body_markdown.slice(0, 500)}{lesson.body_markdown.length > 500 ? "…" : ""}</p>}{lesson.content_url && <a className="underlined-link" href={lesson.content_url} target="_blank" rel="noreferrer">Review resource ↗</a>}</div>
                  <form action={publishTeacherLesson} className="admin-form"><input type="hidden" name="lessonId" value={lesson.id}/><label><input type="checkbox" name="preview" value="yes"/> Make this a free preview lesson</label><button className="button button-dark" type="submit" disabled={course?.status !== "published"}>Approve and publish lesson</button>{course?.status !== "published" && <p className="roadmap-footnote">Publish the parent course before releasing its lessons.</p>}</form>
                </article>;
              })}
            </div>
          </section>
          <section className="admin-calendar-section">
            <div className="section-intro compact">
              <div><span className="eyebrow">INDEPENDENT PUBLICATION GATE</span><h2>Second-person <em>review.</em></h2></div>
              <p>A different editor or administrator must approve each submission. The person who submitted a record cannot approve it.</p>
            </div>
            {(editorialReviewQueue ?? []).length === 0 ? <div className="admin-empty">No submissions are waiting for independent review.</div> : (editorialReviewQueue ?? []).map((item) => (
              <article className="admin-record" key={item.id}>
                <div><span className="eyebrow">PENDING · {item.table_name.replace("_"," ").toUpperCase()}</span><h3>Record awaiting approval</h3><p>Record ID: {item.record_id}</p><p>Submitted by: {item.submitted_by}</p><small>Submitted: {new Date(item.submitted_at).toLocaleString("en-IN")}</small></div>
                {item.submitted_by === userId
                  ? <p className="roadmap-footnote">You submitted this record. A different editor must review it.</p>
                  : <form action={reviewEditorialSubmission} className="admin-form">
                      <input type="hidden" name="reviewId" value={item.id}/>
                      <label>Reviewer note <textarea name="reviewerNote" maxLength={1200} placeholder="Evidence checked, corrections needed, or reason for rejection"/></label>
                      <div className="form-actions"><button type="submit" name="decision" value="approved">Approve and publish</button><button type="submit" name="decision" value="rejected">Reject submission</button></div>
                    </form>}
              </article>
            ))}
          </section>

          {isAdmin && (
            <section className="admin-calendar-section">
              <div className="section-intro compact">
                <div><span className="eyebrow">PUBLISHED CONTENT CONTROL</span><h2>Withdraw or <em>archive.</em></h2></div>
                <p>Remove outdated or withdrawn notices from public listings without deleting their audit history. Course archives remain in the database for enrolled learners and records.</p>
              </div>
              {!(liveOpportunities?.length || liveScholarships?.length || liveExams?.length || (contentCourses ?? []).some((item) => item.status === "published"))
                ? <div className="admin-empty">No published records to manage.</div>
                : <>
                  {(liveOpportunities ?? []).map((item) => <article className="admin-record" key={item.id}><div><span className="eyebrow">OPPORTUNITY · {item.status}</span><h3>{item.title}</h3><p>Deadline: {item.deadline ?? "Not specified"}</p></div><details className="admin-edit"><summary>Correct published record</summary><form action={correctPublishedEditorialRecord} className="admin-form"><input type="hidden" name="table" value="opportunities"/><input type="hidden" name="id" value={item.id}/><label>Title<input name="title" required defaultValue={item.title}/></label><label>Summary<textarea name="summary" required defaultValue={item.summary}/></label><label>Eligibility<textarea name="eligibility" required defaultValue={item.eligibility}/></label><label>Official notice URL<input name="noticeUrl" type="url" required defaultValue={item.official_notice_url}/></label><label>Location<input name="location" list="india-states" defaultValue={item.location ?? ""}/></label><label>Publication date<input name="publicationDate" type="date" defaultValue={item.publication_date ?? ""}/></label><label>Deadline<input name="deadline" type="date" defaultValue={item.deadline ?? ""}/></label><label>Minimum qualification<input name="minimumQualification" defaultValue={item.minimum_qualification ?? ""}/></label><label>Minimum age<input name="ageMinimum" type="number" min="0" max="100" defaultValue={item.age_minimum ?? ""}/></label><label>Maximum age<input name="ageMaximum" type="number" min="0" max="100" defaultValue={item.age_maximum ?? ""}/></label><label>Eligible categories<input name="eligibleCategories" defaultValue={(item.eligible_categories ?? []).join(", ")}/></label><button type="submit">Save correction and log audit</button></form></details><form action={withdrawEditorialRecord}><input type="hidden" name="table" value="opportunities"/><input type="hidden" name="id" value={item.id}/><label><input type="checkbox" name="confirmed" value="yes" required/> I confirm this notice should be withdrawn</label><button type="submit">Withdraw notice</button></form></article>)}
                  {(liveScholarships ?? []).map((item) => <article className="admin-record" key={item.id}><div><span className="eyebrow">SCHOLARSHIP · {item.status}</span><h3>{item.title}</h3><p>Deadline: {item.deadline ?? "Not specified"}</p></div><details className="admin-edit"><summary>Correct published record</summary><form action={correctPublishedEditorialRecord} className="admin-form"><input type="hidden" name="table" value="scholarships"/><input type="hidden" name="id" value={item.id}/><label>Title<input name="title" required defaultValue={item.title}/></label><label>Summary<textarea name="summary" required defaultValue={item.summary}/></label><label>Eligibility<textarea name="eligibility" required defaultValue={item.eligibility}/></label><label>Official notice URL<input name="noticeUrl" type="url" required defaultValue={item.official_notice_url}/></label><label>Location<input name="location" list="india-states" defaultValue={item.location ?? ""}/></label><label>Publication date<input name="publicationDate" type="date" defaultValue={item.publication_date ?? ""}/></label><label>Deadline<input name="deadline" type="date" defaultValue={item.deadline ?? ""}/></label><label>Minimum qualification<input name="minimumQualification" defaultValue={item.minimum_qualification ?? ""}/></label><label>Minimum age<input name="ageMinimum" type="number" min="0" max="100" defaultValue={item.age_minimum ?? ""}/></label><label>Maximum age<input name="ageMaximum" type="number" min="0" max="100" defaultValue={item.age_maximum ?? ""}/></label><label>Eligible categories<input name="eligibleCategories" defaultValue={(item.eligible_categories ?? []).join(", ")}/></label><button type="submit">Save correction and log audit</button></form></details><form action={withdrawEditorialRecord}><input type="hidden" name="table" value="scholarships"/><input type="hidden" name="id" value={item.id}/><label><input type="checkbox" name="confirmed" value="yes" required/> I confirm this scheme should be withdrawn</label><button type="submit">Withdraw scheme</button></form></article>)}
                  {(liveExams ?? []).map((item) => <article className="admin-record" key={item.id}><div><span className="eyebrow">EXAM NOTICE · PUBLISHED</span><h3>{item.title}</h3><p>{item.exam_name} · {item.event_date ?? "Date not stated"}</p></div><details className="admin-edit"><summary>Correct published record</summary><form action={correctPublishedEditorialRecord} className="admin-form"><input type="hidden" name="table" value="exam_events"/><input type="hidden" name="id" value={item.id}/><label>Title<input name="title" required defaultValue={item.title}/></label><label>Exam name<input name="examName" required defaultValue={item.exam_name}/></label><label>Event type<input name="eventType" required defaultValue={item.event_type}/></label><label>Event date<input name="eventDate" type="date" defaultValue={item.event_date ?? ""}/></label><label>Date status<select name="dateStatus" defaultValue={item.date_status}><option value="notice_only">Notice only</option><option value="confirmed">Confirmed</option><option value="tentative">Tentative</option></select></label><label>Publication date<input name="publicationDate" type="date" defaultValue={item.publication_date ?? ""}/></label><label>Official notice URL<input name="noticeUrl" type="url" required defaultValue={item.official_notice_url}/></label><button type="submit">Save correction and log audit</button></form></details><form action={withdrawEditorialRecord}><input type="hidden" name="table" value="exam_events"/><input type="hidden" name="id" value={item.id}/><label><input type="checkbox" name="confirmed" value="yes" required/> I confirm this notice should be withdrawn</label><button type="submit">Withdraw notice</button></form></article>)}
                  {(contentCourses ?? []).filter((item) => item.status === "published").map((item) => <article className="admin-record" key={item.id}><div><span className="eyebrow">COURSE · PUBLISHED</span><h3>{item.title}</h3><p>Archiving removes it from new enrolment and the public catalogue.</p></div><details className="admin-edit"><summary>Correct published course</summary><form action={correctPublishedEditorialRecord} className="admin-form"><input type="hidden" name="table" value="courses"/><input type="hidden" name="id" value={item.id}/><label>Title<input name="title" required defaultValue={item.title}/></label><label>Description<textarea name="description" required defaultValue={item.description}/></label><label>Subject<input name="subject" required defaultValue={item.subject}/></label><label>Level<input name="level" required defaultValue={item.level}/></label><label>Delivery format<select name="deliveryMode" defaultValue={item.delivery_mode}><option value="self_paced">Self-paced</option><option value="live">Live classes</option><option value="cohort">Cohort</option></select></label><label>Access type<select name="accessType" defaultValue={item.access_type}><option value="free">Free</option><option value="paid">Paid</option></select></label><label>Price in INR<input name="priceInr" type="number" min="0" defaultValue={item.price_inr}/></label><label>Enrollment URL<input name="enrollmentUrl" type="url" required defaultValue={item.enrollment_url}/></label><button type="submit">Save correction and log audit</button></form></details><form action={withdrawEditorialRecord}><input type="hidden" name="table" value="courses"/><input type="hidden" name="id" value={item.id}/><label><input type="checkbox" name="confirmed" value="yes" required/> I confirm this course should be archived</label><button type="submit">Archive course</button></form></article>)}
                </>}
            </section>
          )}
          {isAdmin && (
            <section className="admin-calendar-section">
              <div className="section-intro compact">
                <div><span className="eyebrow">TEACHER VERIFICATION</span><h2>Applicants <em>to review.</em></h2></div>
                <p>Only an administrator can approve teacher profiles. Check qualifications and references before deciding.</p>
              </div>
              {(teacherApplications ?? []).length === 0 ? <div className="admin-empty">No teacher applications awaiting review.</div> : (teacherApplications ?? []).map((item) => (
                <article className="admin-record" key={item.id}>
                  <div><span className="eyebrow">PENDING APPLICATION</span><h3>{item.display_name}</h3><p>Subject: {item.subject}</p><p>{item.experience_summary}</p>{item.credentials_url && <Link className="underlined-link" href={item.credentials_url} target="_blank" rel="noreferrer">Review credentials ↗</Link>}</div>
                  <form action={reviewTeacherApplication}><input type="hidden" name="applicationId" value={item.id} /><button name="decision" value="approved" type="submit">Approve profile</button><button name="decision" value="rejected" type="submit">Reject application</button></form>
                </article>
              ))}
            </section>
          )}

          {isAdmin && (
            <section className="admin-calendar-section">
              <div className="section-intro compact">
                <div><span className="eyebrow">ACCOUNT PRIVACY</span><h2>Student data <em>requests.</em></h2></div>
                <p>Handle export, correction and deletion requests. Marking a request complete records the review outcome; it does not automatically erase an account.</p>
              </div>
              {(dataRequests ?? []).length === 0 ? <div className="admin-empty">No open student data requests.</div> : (dataRequests ?? []).map((item) => (
                <article className="admin-record" key={item.id}>
                  <div><span className="eyebrow">{item.status.replace("_"," ")} · {item.request_type}</span><h3>{item.request_type === "deletion" ? "Account deletion request" : item.request_type === "export" ? "Data export request" : "Data correction request"}</h3><p>Account reference: {item.user_id}</p><p>{item.details || "No additional details."}</p><p>Submitted: {new Date(item.created_at).toLocaleDateString("en-IN")}</p></div>
                  <form action={reviewDataRequest}>
                    <input type="hidden" name="requestId" value={item.id} />
                    <label>Resolution note<input name="resolutionNote" maxLength={1000} placeholder="Internal handling note" /></label>
                    <button name="requestStatus" value="in_progress" type="submit">Mark in progress</button>
                    <button name="requestStatus" value="completed" type="submit">Mark completed</button>
                    <button name="requestStatus" value="rejected" type="submit">Reject request</button>
                  </form>
                </article>
              ))}
            </section>
          )}
          {isAdmin && (
            <section className="admin-calendar-section">
              <div className="section-intro compact"><div><span className="eyebrow">ADMIN AUDIT TRAIL</span><h2>Editorial <em>history.</em></h2></div><p>Recent changes to courses, opportunities, exam notices and scholarships.</p></div>
              {(editorialLogs ?? []).length === 0 ? <div className="admin-empty">No editorial changes recorded yet.</div> : (editorialLogs ?? []).map((item) => (
                <article className="admin-record" key={item.id}><div><span className="eyebrow">{item.action} · {item.table_name}</span><p>Record: {item.record_id}</p><small>{new Date(item.changed_at).toLocaleString("en-IN")} · {item.actor_id ?? "System"}</small><details className="admin-audit-detail"><summary>View recorded before / after values</summary><strong>Before</strong><pre>{JSON.stringify(item.old_record, null, 2) ?? "No previous record"}</pre><strong>After</strong><pre>{JSON.stringify(item.new_record, null, 2) ?? "Record deleted"}</pre></details></div></article>
              ))}
            </section>
          )}
          {isAdmin && (
            <section className="admin-calendar-section">
              <div className="section-intro compact">
                <div><span className="eyebrow">PERMANENT RECORD REMOVAL</span><h2>Archived record <em>cleanup.</em></h2></div>
                <p>Only terminal records appear here. Type DELETE to confirm. The database blocks removal when learner Passport, notifications, course enrolments, saved courses or lesson records depend on the item. Every permitted deletion is retained in the audit log.</p>
              </div>
              {deletableRecords.length === 0 ? <div className="admin-empty">No withdrawn, expired or archived records are eligible for cleanup.</div> : deletableRecords.map((item) => (
                <article className="admin-record" key={item.table + item.id}>
                  <div><span className="eyebrow">{item.table.replace("_"," ").toUpperCase()} · {item.status.toUpperCase()}</span><h3>{item.title}</h3><small>{item.id}</small></div>
                  <form action={permanentlyDeleteEditorialRecord} className="admin-form">
                    <input type="hidden" name="table" value={item.table}/>
                    <input type="hidden" name="id" value={item.id}/>
                    <label>Type DELETE to permanently remove this record<input name="confirmation" required pattern="DELETE" autoComplete="off" maxLength={6}/></label>
                    <button type="submit">Permanently delete</button>
                  </form>
                </article>
              ))}
            </section>
          )}
          <p className="roadmap-footnote">Publishing is an editorial attestation. Verify the original notice manually first. Do not publish guessed or unconfirmed dates as confirmed. The platform does not scrape or invent live vacancies.</p>
          <Link href="/dashboard" className="underlined-link">Return to student dashboard</Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
