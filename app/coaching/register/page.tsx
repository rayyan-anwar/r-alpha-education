import Link from "next/link";
import { SiteHeader } from "@/app/components/site-header";
import { SiteFooter } from "@/app/components/site-footer";
import { createClient } from "@/lib/supabase/server";
import { registerCoachingCentre } from "../actions";

export const metadata = { title: "Register a coaching centre" };
export default async function RegisterCoachingPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) return <><SiteHeader/><main id="main-content" className="page-wrap content-section"><section className="page-hero"><span className="eyebrow">COACHING PARTNERS / REGISTRATION</span><h1>Bring your centre<br/><em>to more learners.</em></h1><p className="page-lead">Sign in to create and manage your coaching centre listing.</p><Link className="button button-dark" href="/login?next=%2Fcoaching%2Fregister">Log in to continue ↗</Link></section></main><SiteFooter/></>;
  return <><SiteHeader/><main id="main-content" className="page-wrap content-section"><section className="page-hero"><span className="eyebrow">COACHING PARTNERS / REGISTRATION</span><h1>Introduce your<br/><em>coaching centre.</em></h1><p className="page-lead">Submit accurate details. Your listing stays private until the R-Alpha team reviews it.</p></section>
    <form className="coaching-form" action={registerCoachingCentre}>
      {error && <p className="coaching-alert" role="alert">{error}</p>}
      <div className="coaching-form-grid"><label>Centre name *<input name="name" required minLength={2} maxLength={160} placeholder="Your registered coaching name"/></label><label>Contact email *<input name="contact_email" type="email" required maxLength={254}/></label><label>Phone / WhatsApp *<input name="phone" required minLength={7} maxLength={24}/></label><label>Website (https://)<input name="website_url" type="url" placeholder="https://example.com"/></label><label>Logo image URL (https://)<input name="logo_url" type="url" placeholder="https://example.com/logo.png"/></label><label className="coaching-span">Centre address *<input name="address" required maxLength={500}/></label><label>City *<input name="city" required maxLength={100}/></label><label>State *<input name="state" required maxLength={100}/></label><label>PIN code *<input name="pincode" required pattern="[0-9]{5,10}" inputMode="numeric"/></label><label className="coaching-span">About your centre<textarea name="description" rows={4} maxLength={4000} placeholder="Faculty, teaching approach, facilities and experience."/></label></div>
      <fieldset><legend>Teaching mode *</legend><div className="coaching-checks"><label><input type="checkbox" name="delivery_modes" value="offline" defaultChecked/> Offline</label><label><input type="checkbox" name="delivery_modes" value="online"/> Online</label><label><input type="checkbox" name="delivery_modes" value="hybrid"/> Hybrid</label></div></fieldset>
      <fieldset><legend>Exam categories</legend><div className="coaching-checks">{["UPSC","SSC","Banking","Railways","NEET","JEE","CUET","NDA","School boards","State exams","Other"].map(v=><label key={v}><input type="checkbox" name="exam_categories" value={v}/>{v}</label>)}</div></fieldset>
      <p className="roadmap-footnote">By submitting, you confirm that you are authorised to represent this centre and that the supplied contact and business details are accurate. Verification is manual and does not imply government accreditation.</p>
      <button className="button button-dark" type="submit">Submit for review ↗</button>
    </form></main><SiteFooter/></>;
}
