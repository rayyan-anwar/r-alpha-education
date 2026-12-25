import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/app/components/site-header";
import { SiteFooter } from "@/app/components/site-footer";
import { createPayrollAgreement, addPayrollEarning, generateTeacherPayslip, markTeacherPayslipPaid } from "./actions";
import type { SupabaseClient } from "@supabase/supabase-js";

export const metadata = { title: "Teacher payroll | R-Alpha Education", description: "Manage teacher compensation agreements, earnings and payslips." };

type Agreement = { id: string; teacher_id: string; compensation_model: string; monthly_salary_inr: number | null; per_lecture_rate_inr: number | null; revenue_share_percent: number | null; effective_from: string; effective_to: string | null; status: string; terms: string };
type Payslip = { id: string; teacher_id: string; period_start: string; fixed_pay_inr: number; variable_earnings_inr: number; deductions_inr: number; gross_pay_inr: number; net_pay_inr: number; status: string; payment_reference: string | null; payment_method: string | null; created_at: string };
const inr = (amount: number | null) => "₹" + Number(amount ?? 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

export default async function AdminPayrollPage() {
  const client = await createClient();
  const { data: claims, error } = await client.auth.getClaims();
  if (error || !claims?.claims) redirect("/login");
  const userId = String(claims.claims.sub);
  const { data: roles } = await client.from("user_roles").select("role").eq("user_id", userId);
  if (!(roles ?? []).some((role) => role.role === "admin")) redirect("/dashboard");
  const db = client as unknown as SupabaseClient;
  const [{ data: teachers }, { data: agreements }, { data: slips }, { data: earnings }] = await Promise.all([
    db.from("teacher_profiles").select("user_id,display_name,subjects").eq("approved", true).order("display_name"),
    db.from("payroll_agreements").select("*").order("created_at", { ascending: false }).limit(200),
    db.from("teacher_payslips").select("*").order("period_start", { ascending: false }).limit(200),
    db.from("payroll_earnings").select("id,teacher_id,agreement_id,earning_type,description,pay_period_start,amount_inr,payslip_id,approval_status").order("created_at", { ascending: false }).limit(300),
  ]);
  const teacherRows = (teachers ?? []) as Array<{ user_id: string; display_name: string; subjects: string[] }>;
  const agreementRows = (agreements ?? []) as Agreement[];
  const slipRows = (slips ?? []) as Payslip[];
  const earningRows = (earnings ?? []) as Array<{ id: string; teacher_id: string; agreement_id: string; earning_type: string; description: string; pay_period_start: string; amount_inr: number; payslip_id: string | null; approval_status: string }>;
  const names = new Map(teacherRows.map((teacher) => [teacher.user_id, teacher.display_name]));
  return <><SiteHeader/><main id="main-content" className="page-wrap content-section">
    <section className="page-hero"><span className="eyebrow">ADMINISTRATION / PEOPLE OPERATIONS</span><h1>Teacher <em>payroll.</em></h1><p className="page-lead">Set compensation agreements, record approved teaching and revenue activity, generate monthly payslips and reconcile payments. All figures are in INR.</p><Link className="underlined-link" href="/admin">← Return to administration</Link></section>
    <section className="teacher-profile-editor admin-form">
      <span className="eyebrow">NEW COMPENSATION AGREEMENT</span><h2>Set teacher terms</h2>
      <form action={createPayrollAgreement} className="admin-form-grid">
        <label>Approved teacher<select name="teacherId" required defaultValue=""><option value="" disabled>Select teacher</option>{teacherRows.map((t)=><option key={t.user_id} value={t.user_id}>{t.display_name} · {t.subjects.join(", ")}</option>)}</select></label>
        <label>Payment model<select name="compensationModel" defaultValue="revenue_share"><option value="fixed_monthly">Fixed monthly salary</option><option value="per_lecture">Per lecture / session</option><option value="revenue_share">Course revenue sharing</option></select></label>
        <label>Monthly salary (₹)<input name="monthlySalary" type="number" min="1" step="0.01" defaultValue="25000"/></label>
        <label>Per lecture rate (₹)<input name="lectureRate" type="number" min="1" step="0.01" defaultValue="500"/></label>
        <label>Revenue share (%)<input name="revenueShare" type="number" min="0.01" max="100" step="0.01" defaultValue="50"/></label>
        <label>Effective from<input name="effectiveFrom" type="date" required/></label>
        <label>Effective to (optional)<input name="effectiveTo" type="date"/></label>
        <label>Agreement terms<textarea name="terms" rows={3} maxLength={3000} placeholder="Signed agreement reference, course scope, revenue source (platform/teacher), net receipts definition, refunds, gateway fees and payout date..."/></label>
        <button className="button button-dark" type="submit">Create active agreement ↗</button>
      </form>
      <p className="roadmap-footnote">An agreement is a compensation record, not a substitute for a signed employment/contractor agreement. Confirm applicable Indian labour, tax, TDS, GST and social-security treatment before paying.</p>
    </section>
    <section className="admin-calendar-section"><div className="section-intro compact"><div><span className="eyebrow">ACTIVE AND PAST TERMS</span><h2>Compensation <em>agreements.</em></h2></div></div>
      {agreementRows.length===0?<p className="admin-empty">No teacher agreements created yet.</p>:agreementRows.map(a=><article className="admin-record" key={a.id}><div><span className="eyebrow">{a.status.replace("_"," ")} · {a.compensation_model.replaceAll("_"," ")}</span><h3>{names.get(a.teacher_id)??"Teacher"}</h3><p>{a.compensation_model==="fixed_monthly"?inr(a.monthly_salary_inr)+" per month":a.compensation_model==="per_lecture"?inr(a.per_lecture_rate_inr)+" per lecture":a.revenue_share_percent+"% of eligible course revenue"}</p><p>{a.effective_from} to {a.effective_to??"Open-ended"}</p>{a.terms&&<p>{a.terms}</p>}</div></article>)}
    </section>
    <section className="teacher-profile-editor admin-form"><span className="eyebrow">APPROVED EARNING ENTRY</span><h2>Record lectures and revenue</h2><p className="auth-lead">Entries are admin-created and approved. Lecture and revenue amounts are calculated from the selected agreement. Bonus and deduction entries require a manually entered amount.</p>
      <form action={addPayrollEarning} className="admin-form-grid">
        <label>Active agreement<select name="agreementId" required defaultValue=""><option value="" disabled>Select agreement</option>{agreementRows.filter(a=>a.status==="active").map(a=><option key={a.id} value={a.id}>{names.get(a.teacher_id)??"Teacher"} · {a.compensation_model.replaceAll("_"," ")} · {a.effective_from}</option>)}</select></label>
        <label>Entry type<select name="earningType" defaultValue="lecture"><option value="lecture">Completed lecture</option><option value="revenue">Eligible course revenue</option><option value="bonus">Bonus / incentive</option><option value="deduction">Deduction</option></select></label>
        <label>Payroll month<input name="periodStart" type="month" required/></label>
        <label>Units / lectures<input name="units" type="number" min="0.01" step="0.01" defaultValue="1"/></label>
        <label>Eligible course revenue base (₹)<input name="revenueBase" type="number" min="0" step="0.01" defaultValue="0"/></label>
        <label>Manual bonus / deduction amount (₹)<input name="manualAmount" type="number" min="0" step="0.01" defaultValue="0"/></label>
        <label>Description<input name="description" required maxLength={300} placeholder="e.g. 8 live mathematics sessions"/></label>
        <button className="button button-dark" type="submit">Add approved earning entry ↗</button>
      </form>
    </section>
    <section className="teacher-profile-editor admin-form"><span className="eyebrow">MONTH-END PROCESSING</span><h2>Generate a payslip</h2><p className="auth-lead">The system totals active fixed agreements plus approved, unassigned earnings and deductions for the selected month. One payslip per teacher per month.</p>
      {teacherRows.map(t=><form action={generateTeacherPayslip} className="admin-form-grid" key={t.user_id}><input type="hidden" name="teacherId" value={t.user_id}/><strong>{t.display_name}</strong><label>Payroll month<input name="periodStart" type="month" required/></label><button className="button button-dark" type="submit">Generate payslip ↗</button></form>)}
    </section>
    <section className="admin-calendar-section"><div className="section-intro compact"><div><span className="eyebrow">PAYMENT REGISTER</span><h2>Issued <em>payslips.</em></h2></div></div>
      {slipRows.length===0?<p className="admin-empty">No payslips generated yet.</p>:slipRows.map(s=><article className="admin-record" key={s.id}><div><span className="eyebrow">{s.status.toUpperCase()} · {s.period_start.slice(0,7)}</span><h3>{names.get(s.teacher_id)??"Teacher"}</h3><p>Fixed {inr(s.fixed_pay_inr)} · Variable {inr(s.variable_earnings_inr)} · Deductions {inr(s.deductions_inr)}</p><strong>Net payable: {inr(s.net_pay_inr)}</strong>{s.payment_reference&&<p>{s.payment_method} · Ref: {s.payment_reference}</p>}</div>
        {s.status==="issued"&&<form action={markTeacherPayslipPaid} className="admin-form-grid"><input type="hidden" name="payslipId" value={s.id}/><label>Payment method<select name="paymentMethod"><option>UPI</option><option>Bank transfer</option><option>Cash</option><option>Other</option></select></label><label>Transaction / UTR reference<input name="paymentReference" required minLength={3} maxLength={180}/></label><button className="button button-dark" type="submit">Mark paid ↗</button></form>}</article>)}
    </section>
    <section className="admin-calendar-section"><div className="section-intro compact"><div><span className="eyebrow">UNASSIGNED ENTRIES</span><h2>Approved <em>earnings.</em></h2></div></div>
      {earningRows.filter(e=>!e.payslip_id).length===0?<p className="admin-empty">No unassigned earning entries.</p>:earningRows.filter(e=>!e.payslip_id).map(e=><article className="admin-record" key={e.id}><div><h3>{names.get(e.teacher_id)??"Teacher"} · {e.earning_type}</h3><p>{e.description} · {e.pay_period_start.slice(0,7)} · {inr(e.amount_inr)}</p></div></article>)}
    </section>
  </main><SiteFooter/></>;
}
