import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/app/components/site-header";
import { SiteFooter } from "@/app/components/site-footer";
import { updateProfile, submitDataRequest } from "./actions";

type Props = { searchParams: Promise<{ saved?: string; error?: string; requestSent?: string; requestError?: string }> };

export default async function AccountPage({ searchParams }: Props) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: claims, error } = await supabase.auth.getClaims();
  if (error || !claims?.claims) redirect("/login");
  const id = String(claims.claims.sub);
  const [{ data: profile }, { data: requests }] = await Promise.all([
    supabase.from("profiles").select("display_name,state,education_level,avatar_url,bio").eq("id", id).maybeSingle(),
    supabase.from("user_data_requests").select("id,request_type,status,created_at").eq("user_id", id).order("created_at", { ascending: false }).limit(10),
  ]);

  return <><SiteHeader /><main id="main-content" className="page-wrap auth-page">
    <section className="auth-card">
      <span className="eyebrow">YOUR PERSONAL PROFILE</span>
      <h1>Make it <em>yours.</em></h1>
      <p className="auth-lead">Add a profile photo, short introduction and learning details. Your profile stays private unless a feature explicitly displays an approved teacher profile.</p>
      {params.saved === "1" && <p className="auth-message" role="status">Profile updated.</p>}
      {params.error && <p className="auth-error" role="alert">{params.error === "image" ? "Choose a JPG, PNG or WebP image up to 5 MB." : params.error === "upload" ? "The profile photo could not be uploaded. Check Storage access and try again." : "Please check the required name and try saving again."}</p>}
      {profile?.avatar_url && <img src={profile.avatar_url} alt="Your profile" width={112} height={112} className="account-avatar" />}
      <form action={updateProfile} className="auth-form" encType="multipart/form-data">
        <label htmlFor="avatar">Profile photo <span className="optional">(JPG, PNG or WebP, up to 5 MB)</span></label><input id="avatar" name="avatar" type="file" accept="image/jpeg,image/png,image/webp" />
        <label htmlFor="display_name">Name</label><input id="display_name" name="display_name" required maxLength={120} defaultValue={profile?.display_name ?? ""} />
        <label htmlFor="state">State or union territory</label><input id="state" name="state" maxLength={80} defaultValue={profile?.state ?? ""} placeholder="e.g. Uttar Pradesh" />
        <label htmlFor="education_level">Current education level</label><input id="education_level" name="education_level" maxLength={100} defaultValue={profile?.education_level ?? ""} placeholder="e.g. Undergraduate" />
        <label htmlFor="bio">About you</label><textarea id="bio" name="bio" maxLength={500} rows={4} defaultValue={profile?.bio ?? ""} placeholder="Your interests, goals, teaching focus or a short introduction." />
        <button className="button button-dark" type="submit">Save profile <span>↗</span></button>
      </form>
      <Link className="underlined-link" href="/dashboard">Back to dashboard</Link>
      <section className="data-rights-section">
        <span className="eyebrow">PRIVACY & DATA RIGHTS</span>
        <h2>Stay in <em>control.</em></h2>
        <p className="auth-lead">Request a copy of your account data, correction of details or account deletion. Requests are reviewed by an administrator; a submitted request is not an instant deletion.</p>
        {params.requestSent === "1" && <p className="auth-message" role="status">Your request has been submitted for review.</p>}
        {params.requestError && <p className="auth-error" role="alert">The request could not be submitted. Please try again.</p>}
        <form action={submitDataRequest} className="auth-form">
          <label htmlFor="request_type">Request type</label>
          <select id="request_type" name="request_type" required defaultValue="export">
            <option value="export">Request a copy of my data</option>
            <option value="correction">Request data correction</option>
            <option value="deletion">Request account and data deletion</option>
          </select>
          <label htmlFor="details">Additional details <span className="optional">(optional)</span></label>
          <textarea id="details" name="details" maxLength={1000} rows={3} placeholder="Tell us what you need." />
          <button className="button button-dark" type="submit">Submit privacy request <span>↗</span></button>
        </form>
        <div className="data-request-history">
          <strong>Recent requests</strong>
          {(requests ?? []).length === 0 ? <p>No requests submitted.</p> : (requests ?? []).map((request) => (
            <p key={request.id}>{request.request_type} · {request.status.replace("_"," ")} · {new Date(request.created_at).toLocaleDateString("en-IN")}</p>
          ))}
        </div>
      </section>
      <p className="auth-footnote">Read our <Link href="/privacy">Privacy Notice</Link> and <Link href="/terms">Terms of Use</Link>.</p>
    </section>
  </main><SiteFooter /></>;
}
