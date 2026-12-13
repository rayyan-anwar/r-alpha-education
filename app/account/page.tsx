import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/app/components/site-header";
import { SiteFooter } from "@/app/components/site-footer";
import { updateProfile } from "./actions";

type Props = { searchParams: Promise<{ saved?: string; error?: string }> };

export default async function AccountPage({ searchParams }: Props) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: claims, error } = await supabase.auth.getClaims();
  if (error || !claims?.claims) redirect("/login");
  const id = String(claims.claims.sub);
  const { data: profile } = await supabase.from("profiles").select("display_name,state,education_level").eq("id", id).maybeSingle();

  return <><SiteHeader /><main id="main-content" className="page-wrap auth-page">
    <section className="auth-card">
      <span className="eyebrow">YOUR STUDENT PROFILE</span>
      <h1>Make it <em>yours.</em></h1>
      <p className="auth-lead">Add only the details that help tailor learning and opportunity information. Your profile is private by default.</p>
      {params.saved === "1" && <p className="auth-message" role="status">Profile updated.</p>}
      {params.error && <p className="auth-error" role="alert">Please check the required name and try saving again.</p>}
      <form action={updateProfile} className="auth-form">
        <label htmlFor="display_name">Name</label><input id="display_name" name="display_name" required maxLength={120} defaultValue={profile?.display_name ?? ""} />
        <label htmlFor="state">State or union territory</label><input id="state" name="state" maxLength={80} defaultValue={profile?.state ?? ""} placeholder="e.g. Uttar Pradesh" />
        <label htmlFor="education_level">Current education level</label><input id="education_level" name="education_level" maxLength={100} defaultValue={profile?.education_level ?? ""} placeholder="e.g. Undergraduate" />
        <button className="button button-dark" type="submit">Save profile <span>↗</span></button>
      </form>
      <Link className="underlined-link" href="/dashboard">Back to dashboard</Link>
    </section>
  </main><SiteFooter /></>;
}
