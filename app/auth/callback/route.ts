import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

function safeNext(value: string | null) {
  const allowedPaths = ["/dashboard", "/account", "/passport", "/roadmap", "/practice", "/admin", "/messages", "/classroom", "/assignments", "/notifications", "/library", "/student", "/teach", "/teach/apply", "/teacher", "/teachers", "/courses", "/certificates", "/coaching", "/coaching/register", "/coaching/dashboard", "/coaching/student", "/coaching/staff", "/admin/coaching"];
  return value && allowedPaths.some((path) => value === path || value.startsWith(path + "/")) ? value : "/dashboard";
}

export async function GET(request: NextRequest) {
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type") as EmailOtpType | null;
  const code = request.nextUrl.searchParams.get("code");
  const next = safeNext(request.nextUrl.searchParams.get("next"));
  const supabase = await createClient();

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, request.url));
  }

  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    if (!error) return NextResponse.redirect(new URL(next, request.url));
  }

  return NextResponse.redirect(new URL("/login?error=callback", request.url));
}
