import Link from "next/link";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/app/components/site-header";
import { SiteFooter } from "@/app/components/site-footer";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Coaching staff workspace" };

type StaffRecord = { id: string; centre_id: string; full_name: string; email: string; designation: string };
type CentreRecord = { id: string; name: string; city: string; state: string; contact_email: string; phone: string; verification_status: string };

export default async function CoachingStaffPage() {
  const supabase = await createClient();
  const { data: claims, error: authError } = await supabase.auth.getClaims();
  const email = String(claims?.claims?.email ?? "").trim().toLowerCase();
  if (authError || !email) redirect("/login?role=coaching_staff");

  const { data: staff } = await supabase
    .from("coaching_staff")
    .select("id,centre_id,full_name,email,designation")
    .eq("email", email)
    .eq("status", "active")
    .limit(1)
    .maybeSingle();

  if (!staff) redirect("/login?role=coaching_staff&error=credentials");

  const { data: centre } = await supabase
    .from("coaching_centres")
    .select("id,name,city,state,contact_email,phone,verification_status")
    .eq("id", staff.centre_id)
    .maybeSingle();

  const person = staff as StaffRecord;
  const institute = centre as CentreRecord | null;

  return <>
    <SiteHeader />
    <main id="main-content" className="page-wrap content-section">
      <section className="page-hero">
        <span className="eyebrow">COACHING PARTNERS / STAFF WORKSPACE</span>
        <h1>Welcome back,<br /><em>{person.full_name}.</em></h1>
        <p className="page-lead">You are signed in as {person.designation}. This account is linked to the centre that registered your email address.</p>
      </section>
      <section className="coaching-workspace-panel">
        <span className="eyebrow">YOUR CENTRE</span>
        <h2>{institute?.name ?? "Centre details unavailable"}</h2>
        {institute && <>
          <p>{institute.city}, {institute.state}</p>
          <p>Centre status: {institute.verification_status.replaceAll("_", " ")}</p>
          <p>Centre contact: <a href={"mailto:" + institute.contact_email}>{institute.contact_email}</a> · <a href={"tel:" + institute.phone}>{institute.phone}</a></p>
        </>}
        <div className="coaching-workspace-row">
          <strong>{person.full_name}</strong>
          <span>{person.designation} · {person.email}</span>
        </div>
        <p className="auth-footnote">Your centre owner manages staff access. If your designation or centre details are incorrect, contact the centre owner.</p>
        <Link className="button button-dark" href="/coaching">Explore coaching directory ↗</Link>
      </section>
    </main>
    <SiteFooter />
  </>;
}
