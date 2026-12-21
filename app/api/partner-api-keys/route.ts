import { createHash, randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

async function adminClient() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub ? String(data.claims.sub) : null;
  if (error || !userId) return { supabase, error: NextResponse.json({ error: "Sign in required." }, { status: 401 }) };
  const { data: roles, error: roleError } = await supabase.from("user_roles").select("role").eq("user_id", userId);
  if (roleError || !roles?.some((item) => item.role === "admin")) return { supabase, error: NextResponse.json({ error: "Administrator access required." }, { status: 403 }) };
  return { supabase, error: null };
}

export async function GET() {
  const { supabase, error: denied } = await adminClient();
  if (denied) return denied;
  const { data, error } = await supabase.rpc("list_partner_api_keys");
  if (error) return NextResponse.json({ error: "Could not load partner API keys." }, { status: 503 });
  return NextResponse.json({ keys: data ?? [] });
}

export async function POST(request: NextRequest) {
  const { supabase, error: denied } = await adminClient();
  if (denied) return denied;
  let body: Record<string, unknown>;
  try { const parsed: unknown = await request.json(); if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error(); body = parsed as Record<string, unknown>; }
  catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }
  const providerName = String(body.providerName ?? "").trim();
  const providerWebsite = String(body.providerWebsite ?? "");
  const contactEmail = String(body.contactEmail ?? "").trim();
  if (providerName.length < 2 || providerName.length > 120 || !/^https:\/\//i.test(providerWebsite) || providerWebsite.length > 2048 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) return NextResponse.json({ error: "Enter a provider name, HTTPS website and valid contact email." }, { status: 400 });
  const secret = "rap_" + randomBytes(36).toString("base64url");
  const keyHash = createHash("sha256").update(secret).digest("hex");
  const { data, error } = await supabase.rpc("create_partner_api_key", { p_key_hash: keyHash, p_provider_name: providerName, p_provider_website: providerWebsite, p_contact_email: contactEmail });
  if (error) return NextResponse.json({ error: "Could not create partner API key." }, { status: 403 });
  return NextResponse.json({ id: data, apiKey: secret, warning: "Copy this key now. It will not be shown again." }, { status: 201 });
}

export async function DELETE(request: NextRequest) {
  const { supabase, error: denied } = await adminClient();
  if (denied) return denied;
  let body: Record<string, unknown>;
  try { const parsed: unknown = await request.json(); if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error(); body = parsed as Record<string, unknown>; }
  catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }
  const id = String(body.id ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "Invalid key id." }, { status: 400 });
  const { data, error } = await supabase.rpc("revoke_partner_api_key", { p_key_id: id });
  if (error || !data) return NextResponse.json({ error: "Could not revoke partner API key." }, { status: 400 });
  return NextResponse.json({ revoked: true });
}