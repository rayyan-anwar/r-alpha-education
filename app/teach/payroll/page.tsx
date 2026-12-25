import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/app/components/site-header";
import { SiteFooter } from "@/app/components/site-footer";
import type { SupabaseClient } from "@supabase/supabase-js";

export const metadata = { title: "My payslips | R-Alpha Education", description: "View your compensation agreements and monthly teacher payslips." };
type Agreement = { id:string; compensation_model:string; monthly_salary_inr:number|null; per_lecture_rate_inr:number|null; revenue_share_percent:number|null; effective_from:string; effective_to:string|null; status:string; terms:string };
type Payslip = { id:string; period_start:string; fixed_pay_inr:number; variable_earnings_inr:number; deductions_inr:number; gross_pay_inr:number; net_pay_inr:number; status:string; payment_reference:string|null; payment_method:string|null; paid_at:string|null; created_at:string };
type Earning = { id:string; payslip_id:string|null; earning_type:string; description:string; amount_inr:number; pay_period_start:string };
const inr=(amount:number|null)=>"₹"+Number(amount??0).toLocaleString("en-IN",{maximumFractionDigits:2});

export default async function TeacherPayrollPage(){
 const client=await createClient();
 const {data:claims,error}=await client.auth.getClaims();
 if(error||!claims?.claims) redirect("/login");
 const userId=String(claims.claims.sub);
 const {data:roles}=await client.from("user_roles").select("role").eq("user_id",userId);
 if(!(roles??[]).some(r=>r.role==="teacher")) redirect("/teach/apply");
 const {data:profile}=await client.from("teacher_profiles").select("display_name").eq("user_id",userId).eq("approved",true).maybeSingle();
 if(!profile) redirect("/teach/apply");
 const db=client as unknown as SupabaseClient;
 const [{data:agreements},{data:slips},{data:earnings}]=await Promise.all([
  db.from("payroll_agreements").select("*").eq("teacher_id",userId).order("effective_from",{ascending:false}),
  db.from("teacher_payslips").select("*").eq("teacher_id",userId).order("period_start",{ascending:false}),
  db.from("payroll_earnings").select("id,payslip_id,earning_type,description,amount_inr,pay_period_start").eq("teacher_id",userId).order("created_at",{ascending:false}).limit(200)
 ]);
 const agreementRows=(agreements??[]) as Agreement[], slipRows=(slips??[]) as Payslip[], earningRows=(earnings??[]) as Earning[];
 return <><SiteHeader/><main id="main-content" className="page-wrap content-section">
  <section className="page-hero"><span className="eyebrow">TEACHER WORKSPACE / COMPENSATION</span><h1>Your pay,<br/><em>clearly recorded.</em></h1><p className="page-lead">{profile.display_name}, view your agreed compensation terms, monthly payslips and payment references.</p><Link className="underlined-link" href="/teach">← Back to teaching workspace</Link></section>
  <section className="admin-calendar-section"><div className="section-intro compact"><div><span className="eyebrow">YOUR AGREEMENTS</span><h2>Compensation <em>terms.</em></h2></div></div>
   {agreementRows.length===0?<p className="admin-empty">No compensation agreement has been issued to your account yet. Contact the R-Alpha administrator for details.</p>:agreementRows.map(a=><article className="admin-record" key={a.id}><div><span className="eyebrow">{a.status.toUpperCase()} · {a.compensation_model.replaceAll("_"," ")}</span><h3>{a.compensation_model==="fixed_monthly"?inr(a.monthly_salary_inr)+" / month":a.compensation_model==="per_lecture"?inr(a.per_lecture_rate_inr)+" / lecture":a.revenue_share_percent+"% eligible course revenue"}</h3><p>Effective {a.effective_from} to {a.effective_to??"until further notice"}</p>{a.terms&&<p>{a.terms}</p>}</div></article>)}
  </section>
  <section className="admin-calendar-section"><div className="section-intro compact"><div><span className="eyebrow">MONTHLY PAY STATEMENTS</span><h2>Your <em>payslips.</em></h2></div></div>
   {slipRows.length===0?<p className="admin-empty">Your payslips will appear here after the administrator processes payroll.</p>:slipRows.map(s=><article className="admin-record payslip-card" key={s.id}><div><span className="eyebrow">{s.status.toUpperCase()} · {s.period_start.slice(0,7)}</span><h3>Net pay: {inr(s.net_pay_inr)}</h3><p>Fixed pay {inr(s.fixed_pay_inr)} · Variable earnings {inr(s.variable_earnings_inr)} · Deductions {inr(s.deductions_inr)}</p><p>Gross pay: {inr(s.gross_pay_inr)}</p>{s.status==="paid"&&<p>Paid via {s.payment_method??"recorded method"} · Reference {s.payment_reference??"not supplied"} · {s.paid_at?new Date(s.paid_at).toLocaleDateString("en-IN"):""}</p>}
    <details><summary>View payslip entries</summary>{earningRows.filter(e=>e.payslip_id===s.id).map(e=><p key={e.id}>{e.earning_type.replace("_"," ")} · {e.description} · {inr(e.amount_inr)}</p>)}</details>
   </div><button className="button button-dark" type="button" onClick="window.print()">Print payslip</button></article>)}
  </section>
  <p className="roadmap-footnote">This dashboard records amounts and payment references. It does not itself transfer money, calculate statutory deductions, or replace a legally required payslip or signed agreement.</p>
 </main><SiteFooter/></>;
}
