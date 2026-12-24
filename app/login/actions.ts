"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function safeNext(value: FormDataEntryValue | string | null) {
  const candidate = String(value ?? "");
  const allowed = ["/dashboard", "/account", "/passport", "/roadmap", "/practice", "/courses", "/opportunities", "/scholarships", "/calendar", "/teach", "/teach/apply", "/assignments", "/classroom", "/messages", "/notifications", "/library", "/student", "/certificates"];
  return allowed.some((path) => candidate === path || candidate.startsWith(`${path}/`))
    ? candidate
    : "/dashboard";
}

function siteUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL ?? "https://r-alpha-education.vercel.app";
}

export async function signUpWithEmail(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim().slice(0, 80);
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8) {
    redirect("/login?mode=signup&error=signup");
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${siteUrl()}/auth/callback?next=/dashboard`,
      data: { full_name: name, name },
    },
  });

  if (error) redirect("/login?mode=signup&error=signup");
  if (data.session) redirect("/dashboard");
  redirect("/login?verify=1");
}

export async function signInWithPassword(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = safeNext(formData.get("next"));
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password) {
    redirect("/login?error=credentials");
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect("/login?error=credentials");
  redirect(next);
}

export async function sendMagicLink(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) redirect("/login?error=email");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${siteUrl()}/auth/callback?next=/dashboard`,
      shouldCreateUser: true,
    },
  });

  if (error) redirect("/login?error=send");
  redirect("/login?sent=1");
}

async function signInWithProvider(provider: "google" | "facebook", formData: FormData) {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo: `${siteUrl()}/auth/callback?next=${encodeURIComponent(safeNext(formData.get("next")))}` },
  });

  if (error || !data.url) redirect(`/login?error=${provider}`);
  redirect(data.url);
}

export async function signInWithGoogle(formData: FormData) {
  await signInWithProvider("google", formData);
}

export async function signInWithFacebook(formData: FormData) {
  await signInWithProvider("facebook", formData);
}
