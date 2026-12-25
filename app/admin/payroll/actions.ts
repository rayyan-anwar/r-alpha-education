"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { SupabaseClient } from "@supabase/supabase-js";

async function requirePayrollAdmin() {
  const client = await createClient();
  const { data, error } = await client.auth.getClaims();
  if (error || !data?.claims) redirect("/login");
  const userId = String(data.claims.sub);
  const { data: roles } = await client.from("user_roles").select("role").eq("user_id", userId);
  if (!(roles ?? []).some((role) => role.role === "admin")) redirect("/dashboard");
  return { supabase: client as unknown as SupabaseClient, userId };
}

function field(formData: FormData, name: string) {
  return String(formData.get(name) ?? "").trim();
}
function validId(value: string) { return /^[0-9a-f-]{36}$/i.test(value); }
function validDate(value: string) { return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)); }
function money(value: string) { return Number(value); }

export async function createPayrollAgreement(formData: FormData) {
  const { supabase, userId } = await requirePayrollAdmin();
  const teacherId = field(formData, "teacherId");
  const model = field(formData, "compensationModel");
  const effectiveFrom = field(formData, "effectiveFrom");
  const effectiveTo = field(formData, "effectiveTo") || null;
  const terms = field(formData, "terms").slice(0, 3000);
  const monthly = money(field(formData, "monthlySalary"));
  const lectureRate = money(field(formData, "lectureRate"));
  const share = money(field(formData, "revenueShare"));
  if (!validId(teacherId) || !validDate(effectiveFrom) || (effectiveTo && (!validDate(effectiveTo) || effectiveTo < effectiveFrom)) ||
      !["fixed_monthly", "per_lecture", "revenue_share"].includes(model) ||
      (model === "fixed_monthly" && (!Number.isFinite(monthly) || monthly <= 0)) ||
      (model === "per_lecture" && (!Number.isFinite(lectureRate) || lectureRate <= 0)) ||
      (model === "revenue_share" && (!Number.isFinite(share) || share <= 0 || share > 100))) {
    redirect("/admin/payroll?error=agreement");
  }
  const { data: teacher } = await supabase.from("teacher_profiles").select("user_id").eq("user_id", teacherId).eq("approved", true).maybeSingle();
  if (!teacher) redirect("/admin/payroll?error=teacher");
  const { error } = await supabase.from("payroll_agreements").insert({
    teacher_id: teacherId, compensation_model: model,
    monthly_salary_inr: model === "fixed_monthly" ? monthly : null,
    per_lecture_rate_inr: model === "per_lecture" ? lectureRate : null,
    revenue_share_percent: model === "revenue_share" ? share : null,
    effective_from: effectiveFrom, effective_to: effectiveTo,
    status: "active", terms, created_by: userId,
  });
  if (error) redirect("/admin/payroll?error=agreement-save");
  revalidatePath("/admin/payroll");
  revalidatePath("/teach/payroll");
  redirect("/admin/payroll?saved=agreement");
}

export async function addPayrollEarning(formData: FormData) {
  const { supabase, userId } = await requirePayrollAdmin();
  const agreementId = field(formData, "agreementId");
  const earningType = field(formData, "earningType");
  const periodInput = field(formData, "periodStart");
  const periodStart = /^\d{4}-\d{2}$/.test(periodInput) ? periodInput + "-01" : periodInput;
  const description = field(formData, "description").slice(0, 300);
  const units = money(field(formData, "units") || "1");
  const revenueBase = money(field(formData, "revenueBase") || "0");
  const manualAmount = money(field(formData, "manualAmount") || "0");
  if (!validId(agreementId) || !validDate(periodStart) || !periodStart.endsWith("-01") ||
      !["lecture", "revenue", "bonus", "deduction"].includes(earningType) ||
      description.length < 2 || !Number.isFinite(units) || units <= 0 ||
      !Number.isFinite(revenueBase) || revenueBase < 0 || !Number.isFinite(manualAmount) || manualAmount < 0) {
    redirect("/admin/payroll?error=earning");
  }
  const { data: agreement } = await supabase.from("payroll_agreements")
    .select("id,teacher_id,compensation_model,per_lecture_rate_inr,revenue_share_percent,status,effective_from,effective_to")
    .eq("id", agreementId).maybeSingle();
  if (!agreement || agreement.status !== "active" || new Date(Date.UTC(Number(periodStart.slice(0, 4)), Number(periodStart.slice(5, 7)), 0)).toISOString().slice(0, 10) < agreement.effective_from ||
      (agreement.effective_to && periodStart > agreement.effective_to)) redirect("/admin/payroll?error=agreement");
  let amount = manualAmount;
  let unitRate: number | null = null;
  let base: number | null = null;
  if (earningType === "lecture") {
    if (agreement.compensation_model !== "per_lecture" || !agreement.per_lecture_rate_inr) redirect("/admin/payroll?error=earning-model");
    unitRate = Number(agreement.per_lecture_rate_inr);
    amount = Math.round(units * unitRate * 100) / 100;
  } else if (earningType === "revenue") {
    if (agreement.compensation_model !== "revenue_share" || !agreement.revenue_share_percent || revenueBase <= 0) redirect("/admin/payroll?error=earning-model");
    base = revenueBase;
    unitRate = Number(agreement.revenue_share_percent);
    amount = Math.round(base * unitRate / 100 * 100) / 100;
  } else if (manualAmount <= 0) redirect("/admin/payroll?error=earning-amount");
  const { error } = await supabase.from("payroll_earnings").insert({
    teacher_id: agreement.teacher_id, agreement_id: agreement.id, earning_type: earningType,
    description, pay_period_start: periodStart, units, unit_rate_inr: unitRate,
    revenue_base_inr: base, amount_inr: amount, approval_status: "approved", created_by: userId,
  });
  if (error) redirect("/admin/payroll?error=earning-save");
  revalidatePath("/admin/payroll");
  revalidatePath("/teach/payroll");
  redirect("/admin/payroll?saved=earning");
}

export async function generateTeacherPayslip(formData: FormData) {
  const { supabase } = await requirePayrollAdmin();
  const teacherId = field(formData, "teacherId");
  const periodInput = field(formData, "periodStart");
  const periodStart = /^\d{4}-\d{2}$/.test(periodInput) ? periodInput + "-01" : periodInput;
  if (!validId(teacherId) || !validDate(periodStart) || !periodStart.endsWith("-01")) redirect("/admin/payroll?error=period");
  const end = new Date(Date.UTC(Number(periodStart.slice(0, 4)), Number(periodStart.slice(5, 7)), 0)).toISOString().slice(0, 10);
  const { error } = await supabase.rpc("generate_teacher_payslip", {
    p_teacher_id: teacherId, p_period_start: periodStart, p_period_end: end,
  });
  if (error) redirect("/admin/payroll?error=generate");
  revalidatePath("/admin/payroll");
  revalidatePath("/teach/payroll");
  redirect("/admin/payroll?saved=payslip");
}

export async function markTeacherPayslipPaid(formData: FormData) {
  const { supabase, userId } = await requirePayrollAdmin();
  const payslipId = field(formData, "payslipId");
  const reference = field(formData, "paymentReference").slice(0, 180);
  const method = field(formData, "paymentMethod").slice(0, 40);
  if (!validId(payslipId) || reference.length < 3 || !["UPI", "Bank transfer", "Cash", "Other"].includes(method)) {
    redirect("/admin/payroll?error=payment");
  }
  const { error } = await supabase.from("teacher_payslips").update({
    status: "paid", payment_reference: reference, payment_method: method,
    paid_at: new Date().toISOString(), paid_by: userId,
  }).eq("id", payslipId).eq("status", "issued");
  if (error) redirect("/admin/payroll?error=payment-save");
  revalidatePath("/admin/payroll");
  revalidatePath("/teach/payroll");
  redirect("/admin/payroll?saved=paid");
}
