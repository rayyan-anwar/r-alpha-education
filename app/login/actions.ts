"use server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function safeNext(value: FormDataEntryValue | string | null) {
  const candidate = String(value ?? "");
  const allowed = ["/dashboard", "/account", "/passport", "/roadmap", "/practice", "/courses", "/opportunities", "/scholarships", "/calendar", "/teach", "/teacher", "/teachers", "/teach/apply", "/assignments", "/classroom", "/messages", "/notifications", "/library", "/student", "/certificates", "/coaching", "/coaching/register", "/coaching/dashboard", "/coaching/student", "/coaching/staff", "/admin", "/admin/coaching"];
  return allowed.some((path) => candidate === path || candidate.startsWith(path + "/")) ? candidate : "/dashboard";
}
function selectedRole(value: FormDataEntryValue | null) { return ["teacher", "coaching_owner", "coaching_staff", "admin"].includes(String(value)) ? String(value) : "student"; }
function callbackUrl(next: string) {
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://r-alpha-education.vercel.app";
  return site + "/auth/callback?next=" + encodeURIComponent(next);
}

export async function signUpWithEmail(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim().slice(0, 80);
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const role = selectedRole(formData.get("role"));
  const next = role === "teacher" ? "/teach/apply" : role === "coaching_owner" ? "/coaching/register" : role === "coaching_staff" ? "/coaching/staff" : role === "admin" ? "/admin" : "/dashboard";
  if (role === "admin" || name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8) redirect("/login?mode=signup&role=" + role + "&error=signup");
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: callbackUrl(next), data: { full_name: name, name } } });
  if (error) redirect("/login?mode=signup&role=" + role + "&error=signup");
  if (data.session) redirect(next);
  redirect("/login?verify=1&role=" + role);
}

export async function signInWithPassword(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const role = selectedRole(formData.get("role"));
  const next = safeNext(formData.get("next"));
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password) redirect("/login?role=" + role + "&error=credentials");
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect("/login?role=" + role + "&error=credentials");
  if (role === "admin") {
    const { data: claims } = await supabase.auth.getClaims();
    const userId = String(claims?.claims?.sub ?? "");
    const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", userId);
    if ((roles ?? []).some((item) => (item.role === "admin" || item.role === "editor"))) redirect("/admin");
    await supabase.auth.signOut();
    redirect("/login?role=admin&error=credentials");
  }
  if (role === "coaching_staff") {
    const { data: claims } = await supabase.auth.getClaims();
    const emailAddress = String(claims?.claims?.email ?? email).toLowerCase();
    const { data: staff } = await supabase.from("coaching_staff").select("id").eq("email", emailAddress).eq("status", "active").limit(1).maybeSingle();
    if (staff) redirect("/coaching/staff");
    await supabase.auth.signOut();
    redirect("/login?role=coaching_staff&error=credentials");
  }
  if (role === "coaching_owner") {
    const { data: claims } = await supabase.auth.getClaims();
    const userId = String(claims?.claims?.sub ?? "");
    const { data: centre } = await supabase.from("coaching_centres").select("id").eq("owner_id", userId).limit(1).maybeSingle();
    redirect(centre ? "/coaching/dashboard" : "/coaching/register");
  }
  if (role === "teacher") {
    const { data: claims } = await supabase.auth.getClaims();
    const userId = String(claims?.claims?.sub ?? "");
    const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", userId);
    if ((roles ?? []).some((item) => item.role === "teacher")) {
      const { data: profile } = await supabase.from("teacher_profiles").select("user_id").eq("user_id", userId).eq("approved", true).maybeSingle();
      if (profile) redirect("/teach");
    }
    redirect("/teach/apply");
  }
  redirect(next);
}

export async function sendMagicLink(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const role = selectedRole(formData.get("role"));
  const next = role === "teacher" ? "/teach/apply" : role === "coaching_owner" ? "/coaching/register" : role === "coaching_staff" ? "/coaching/staff" : role === "admin" ? "/admin" : safeNext(formData.get("next"));
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) redirect("/login?role=" + role + "&error=email");
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: callbackUrl(next), shouldCreateUser: true } });
  if (error) redirect("/login?role=" + role + "&error=send");
  redirect("/login?role=" + role + "&sent=1");
}
async function signInWithProvider(provider: "google" | "facebook", formData: FormData) {
  const role = selectedRole(formData.get("role"));
  const next = role === "teacher" ? "/teach/apply" : safeNext(formData.get("next"));
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo: callbackUrl(next) } });
  if (error || !data.url) redirect("/login?role=" + role + "&error=" + provider);
  redirect(data.url);
}
export async function signInWithGoogle(formData: FormData) { await signInWithProvider("google", formData); }
export async function signInWithFacebook(formData: FormData) { await signInWithProvider("facebook", formData); }
