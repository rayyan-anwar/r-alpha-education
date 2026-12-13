import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/app/components/site-header";
import { SiteFooter } from "@/app/components/site-footer";
import { createOpportunityDraft, publishOpportunity } from "./actions";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function AdminPage({ searchParams }: Props) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: claims, error: authError } = await supabase.auth.getClaims();
  if (authError || !claims?.claims) redirect("/login");
  const userId = String(claims.claims.sub);
  const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", userId);
  if (!(roles ?? []).some((item) => item.role === "admin" || item.role === "editor")) redirect("/dashboard");

  const { data: drafts } = await supabase
    .from("opportunities")
    .select("id,title,summary,deadline,official_notice_url,publication_date")
    .eq("status", "draft")
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <>
      <SiteHeader />
      <main className="page-wrap content-section">
        <div className="admin-layout">
          <span className="eyebrow">EDITORIAL CONTROL ROOM</span>
          <h1 className="page-hero-title">Publish with <em>proof.</em></h1>
          <p className="page-lead">Create draft listings, verify the issuing authority and original notice, then publish only after a human review.</p>
          {params.saved === "1" && <p className="auth-message" role="status">Draft saved. It is not visible in the public catalogue.</p>}
          {params.published === "1" && <p className="auth-message" role="status">Opportunity published.</p>}
          {params.error && <p className="auth-error" role="alert">The action could not be completed. Check the required details and your editor permissions.</p>}

          <form action={createOpportunityDraft} className="admin-form">
            <h2>New opportunity draft</h2>
            <div className="admin-form-grid">
              <label>Issuing authority<input name="sourceName" required maxLength={160} placeholder="e.g. Staff Selection Commission" /></label>
              <label>Official source directory URL<input name="sourceUrl" type="url" required placeholder="https://..." /></label>
              <label>Opportunity title<input name="title" required maxLength={200} /></label>
              <label>Official notice URL<input name="noticeUrl" type="url" required placeholder="https://..." /></label>
              <label>Publication date<input name="publicationDate" type="date" /></label>
              <label>Application deadline<input name="deadline" type="date" /></label>
              <label>Short summary<textarea name="summary" required maxLength={1200} /></label>
              <label>Eligibility<textarea name="eligibility" required maxLength={1200} /></label>
            </div>
            <button className="button button-dark" type="submit">Save as draft <span>↗</span></button>
          </form>

          <section>
            <div className="section-intro compact">
              <div><span className="eyebrow">AWAITING HUMAN REVIEW</span><h2>Draft <em>opportunities.</em></h2></div>
              <p>Drafts stay private. Open each original notice and verify eligibility, dates and status before publishing.</p>
            </div>
            {(drafts ?? []).length === 0 ? (
              <div className="admin-empty">No draft opportunities yet.</div>
            ) : (drafts ?? []).map((item) => (
              <article className="admin-record" key={item.id}>
                <div>
                  <span className="eyebrow">DRAFT · NOT PUBLIC</span>
                  <h3>{item.title}</h3>
                  <p>{item.summary}</p>
                  <p>Deadline: {item.deadline ?? "Not specified"} · Publication: {item.publication_date ?? "Not specified"}</p>
                  <Link className="underlined-link" href={item.official_notice_url} target="_blank" rel="noreferrer">Open official notice ↗</Link>
                </div>
                <form action={publishOpportunity}>
                  <input type="hidden" name="id" value={item.id} />
                  <label><input type="checkbox" name="confirmed" value="yes" required /> I verified this notice</label>
                  <button type="submit">Publish after review</button>
                </form>
              </article>
            ))}
          </section>
          <p className="roadmap-footnote">Publishing is an editorial attestation. Verify the original notice manually first. The platform does not scrape or invent live vacancies.</p>
          <Link href="/dashboard" className="underlined-link">Return to student dashboard</Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
