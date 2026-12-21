import { SiteHeader } from "../components/site-header";
import { SiteFooter } from "../components/site-footer";
import { createClient } from "@/lib/supabase/server";
import { indiaStatesAndTerritories } from "@/lib/india-states";

export const metadata = { title: "Scholarships and admissions | R-Alpha Education", description: "Reach official scholarship information and reviewed scholarship schemes." };

const dateFilter = (value?: string) => {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return "";
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value ? value : "";
};

type Props = { searchParams: Promise<{ q?: string; place?: string; qualification?: string; category?: string; age?: string; deadlineFrom?: string; deadlineTo?: string }> };

export default async function ScholarshipsPage({ searchParams }: Props) {
  const params = await searchParams;
  const query = (params.q ?? "").trim().slice(0, 60).replace(/[%_]/g, "");
  const place = (params.place ?? "").trim().slice(0, 60).replace(/[%_]/g, "");
  const qualification = (params.qualification ?? "").trim().slice(0, 80).replace(/[%_]/g, "");
  const category = (params.category ?? "").trim().slice(0, 40);
  const age = Number(params.age);
  const validAge = Boolean(params.age?.trim()) && Number.isInteger(age) && age >= 0 && age <= 100;
  const deadlineFrom = dateFilter(params.deadlineFrom);
  const deadlineTo = dateFilter(params.deadlineTo);
  const supabase = await createClient();
  let scholarshipQuery = supabase.from("scholarships")
    .select("id,title,summary,eligibility,location,deadline,publication_date,status,verified_at,official_notice_url,minimum_qualification,age_minimum,age_maximum,eligible_categories,sources(name)")
    .in("status", ["published", "tentative"]);
  if (query) scholarshipQuery = scholarshipQuery.ilike("title", `%${query}%`);
  if (place) scholarshipQuery = scholarshipQuery.ilike("location", `%${place}%`);
  if (qualification) scholarshipQuery = scholarshipQuery.ilike("minimum_qualification", `%${qualification}%`);
  if (category) scholarshipQuery = scholarshipQuery.contains("eligible_categories", [category]);
  if (validAge) scholarshipQuery = scholarshipQuery.or(`age_minimum.is.null,age_minimum.lte.${age}`).or(`age_maximum.is.null,age_maximum.gte.${age}`);
  if (deadlineFrom && (!deadlineTo || deadlineFrom <= deadlineTo)) scholarshipQuery = scholarshipQuery.gte("deadline", deadlineFrom);
  if (deadlineTo && (!deadlineFrom || deadlineFrom <= deadlineTo)) scholarshipQuery = scholarshipQuery.lte("deadline", deadlineTo);
  const { data: scholarships } = await scholarshipQuery.order("deadline", { ascending: true }).limit(100);

  return <><SiteHeader /><main id="main-content">
    <section className="page-hero page-wrap"><span className="eyebrow">04 / STUDENT SUPPORT</span><h1>Find support<br /><em>for what’s next.</em></h1><p className="page-lead">Scholarships, fellowships, entrance examinations and admissions information, with the official application source kept in view.</p></section>
    <section className="content-section page-wrap">
      <div className="section-intro compact"><div><span className="eyebrow">REVIEWED SCHOLARSHIP SCHEMES</span><h2>Support worth<br /><em>knowing about.</em></h2></div><p>Eligibility and application windows can change. Confirm the current rules on the relevant government or institution portal before applying.</p></div>
      <form className="opportunity-filters" method="get">
        <label>Search scheme<input name="q" maxLength={60} defaultValue={query} placeholder="Scholarship or scheme name" /></label>
        <label>State or coverage<input name="place" list="india-states" maxLength={60} defaultValue={place} placeholder="State or All India" /></label><datalist id="india-states">{indiaStatesAndTerritories.map((state) => <option key={state} value={state} />)}</datalist>
        <label>Qualification<input name="qualification" maxLength={80} defaultValue={qualification} placeholder="Class 12 / Undergraduate" /></label>
        <label>Category<input name="category" maxLength={40} defaultValue={category} placeholder="OBC / SC / ST / EWS" /></label>
        <label>Your age<input name="age" type="number" min="0" max="100" defaultValue={validAge ? age : ""} /></label>
        <label>Deadline from<input name="deadlineFrom" type="date" defaultValue={deadlineFrom} /></label>
        <label>Deadline to<input name="deadlineTo" type="date" defaultValue={deadlineTo} /></label>
        <button type="submit">Apply filters</button>
        {(query || place || qualification || category || validAge || deadlineFrom || deadlineTo) && <a href="/scholarships">Clear</a>}
      </form>
      {(scholarships ?? []).length === 0 ? <div className="calendar-empty"><span className="eyebrow">NO REVIEWED SCHEMES YET</span><h2>No scheme details<br /><em>without a source.</em></h2><p>There are no manually verified scholarship records in the catalogue right now. Check the official portals below for current scheme details and deadlines.</p></div> :
        <div className="live-listings">{(scholarships ?? []).map((item) => {
          const source = Array.isArray(item.sources) ? item.sources[0] : item.sources;
          return <article className="live-listing" key={item.id}>
            <div className="live-listing-top"><span>{source?.name ?? "Official authority"}</span><strong className={item.status === "tentative" ? "status-tentative" : ""}>{item.status === "tentative" ? "Tentative" : "Reviewed scheme"}</strong></div>
            <h3>{item.title}</h3><p>{item.summary}</p><p><b>Eligibility:</b> {item.eligibility}</p>
            <div className="live-listing-meta"><span>Coverage: {item.location ?? "Not specified"}</span><span>Published: {item.publication_date ?? "Not stated"}</span><span>Deadline: {item.deadline ?? "Not stated"}</span><span>Qualification: {item.minimum_qualification ?? item.eligibility}</span><span>Age: {item.age_minimum ?? "Not stated"}–{item.age_maximum ?? "Not stated"}</span><span>Categories: {item.eligible_categories?.length ? item.eligible_categories.join(", ") : "Not stated"}</span><span>Verified: {item.verified_at ? new Date(item.verified_at).toLocaleDateString("en-IN") : "Review pending"}</span></div>
            <a className="underlined-link" href={item.official_notice_url} target="_blank" rel="noreferrer">Read official scheme notice ↗</a>
          </article>;
        })}</div>
      }
      <div className="section-intro compact source-section-heading"><div><span className="eyebrow">OFFICIAL PORTALS</span><h2>Start with the<br /><em>issuing authority.</em></h2></div><p>These links lead to official information sources. They do not imply that a particular scholarship is currently open.</p></div>
      <div className="opportunity-directory">
        <a href="https://scholarships.gov.in/" target="_blank" rel="noreferrer"><span className="directory-number">01</span><span><strong>National Scholarship Portal</strong><small>Central and participating scholarship schemes</small></span><b>↗</b></a>
        <a href="https://www.education.gov.in/" target="_blank" rel="noreferrer"><span className="directory-number">02</span><span><strong>Ministry of Education</strong><small>Education policy, institutions and official announcements</small></span><b>↗</b></a>
        <a href="https://scholarship.up.gov.in/" target="_blank" rel="noreferrer"><span className="directory-number">03</span><span><strong>Uttar Pradesh Scholarship & Fee Reimbursement</strong><small>UP state scholarship portal</small></span><b>↗</b></a>
        <a href="https://www.aicte-india.org/" target="_blank" rel="noreferrer"><span className="directory-number">04</span><span><strong>AICTE</strong><small>Technical education and official student schemes</small></span><b>↗</b></a>
        <a href="https://www.ugc.gov.in/" target="_blank" rel="noreferrer"><span className="directory-number">05</span><span><strong>University Grants Commission</strong><small>Higher education fellowships and notices</small></span><b>↗</b></a>
      </div>
      <div className="status-note"><strong>Our publishing standard</strong><p>Each published scheme must include an official notice, eligibility details, application deadline or explicit statement that no deadline is stated, current status and a verification timestamp. This page does not provide a personalised eligibility assessment.</p></div>
    </section>
  </main><SiteFooter /></>;
}
