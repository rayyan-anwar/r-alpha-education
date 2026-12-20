import { NextRequest, NextResponse } from "next/server";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type IncomingAttendance = {
  record_id: string;
  college_id: string;
  student_id: string;
  student_email: string;
  student_name: string;
  student_roll_number?: string | null;
  teacher_id?: string | null;
  teacher_email?: string | null;
  teacher_name?: string | null;
  class_name: string;
  section?: string | null;
  subject: string;
  status: "present" | "absent" | "late" | "excused";
  session_started_at: string;
  checked_in_at?: string | null;
  source_updated_at: string;
};

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isDate(value: unknown): value is string {
  return typeof value === "string" && Number.isFinite(Date.parse(value));
}

function safeEqual(left: string, right: string) {
  const a = new TextEncoder().encode(left);
  const b = new TextEncoder().encode(right);
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let index = 0; index < a.length; index += 1) mismatch |= a[index] ^ b[index];
  return mismatch === 0;
}

function validRecord(value: unknown): value is IncomingAttendance {
  if (!value || typeof value !== "object") return false;
  const row = value as Record<string, unknown>;
  return typeof row.record_id === "string" && uuidPattern.test(row.record_id)
    && typeof row.college_id === "string" && uuidPattern.test(row.college_id)
    && typeof row.student_id === "string" && uuidPattern.test(row.student_id)
    && typeof row.student_email === "string" && emailPattern.test(row.student_email)
    && typeof row.student_name === "string" && row.student_name.trim().length > 0 && row.student_name.length <= 160
    && (row.student_roll_number == null || (typeof row.student_roll_number === "string" && row.student_roll_number.length <= 60))
    && (row.teacher_id == null || (typeof row.teacher_id === "string" && uuidPattern.test(row.teacher_id)))
    && (row.teacher_email == null || (typeof row.teacher_email === "string" && emailPattern.test(row.teacher_email)))
    && (row.teacher_name == null || (typeof row.teacher_name === "string" && row.teacher_name.length <= 160))
    && typeof row.class_name === "string" && row.class_name.trim().length > 0 && row.class_name.length <= 160
    && (row.section == null || (typeof row.section === "string" && row.section.length <= 80))
    && typeof row.subject === "string" && row.subject.trim().length > 0 && row.subject.length <= 160
    && ["present", "absent", "late", "excused"].includes(String(row.status))
    && isDate(row.session_started_at)
    && (row.checked_in_at == null || isDate(row.checked_in_at))
    && isDate(row.source_updated_at);
}

export async function POST(request: NextRequest) {
  const secret = process.env.CAMPUSPULSE_SYNC_SECRET;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!secret || secret.length < 32 || !serviceRoleKey || !supabaseUrl) {
    return NextResponse.json({ error: "Attendance integration is not configured." }, { status: 503 });
  }

  const authorization = request.headers.get("authorization") ?? "";
  const supplied = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!supplied || !safeEqual(supplied, secret)) {
    return NextResponse.json({ error: "Unauthorized integration request." }, { status: 401 });
  }

  let body: { events?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }
  if (!Array.isArray(body.events) || body.events.length < 1 || body.events.length > 100
      || !body.events.every(validRecord)) {
    return NextResponse.json({ error: "Send between 1 and 100 valid attendance events." }, { status: 400 });
  }

  const events = body.events as IncomingAttendance[];
  const duplicateIds = new Set<string>();
  for (const event of events) {
    if (duplicateIds.has(event.record_id)) {
      return NextResponse.json({ error: "Duplicate attendance record IDs are not allowed in one batch." }, { status: 400 });
    }
    duplicateIds.add(event.record_id);
    if ((event.status === "present" || event.status === "late") && !event.checked_in_at) {
      return NextResponse.json({ error: "Present or late records must include a check-in timestamp." }, { status: 400 });
    }
  }

  const admin = createSupabaseClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: usersPage, error: usersError } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
  if (usersError) {
    return NextResponse.json({ error: "Unable to verify linked accounts." }, { status: 502 });
  }

  const usersByEmail = new Map(
    usersPage.users
      .filter((user) => user.email && user.email_confirmed_at)
      .map((user) => [user.email!.trim().toLowerCase(), user.id]),
  );
  const teacherIds = [...new Set(events.map((event) => event.teacher_email
    ? usersByEmail.get(event.teacher_email.trim().toLowerCase()) : undefined).filter((id): id is string => Boolean(id)))];
  let approvedTeacherIds = new Set<string>();
  if (teacherIds.length) {
    const { data: teacherRoles, error: rolesError } = await admin.from("user_roles")
      .select("user_id").eq("role", "teacher").in("user_id", teacherIds);
    if (rolesError) return NextResponse.json({ error: "Unable to verify teacher accounts." }, { status: 502 });
    approvedTeacherIds = new Set((teacherRoles ?? []).map((row) => row.user_id));
  }

  const rows = events.map((event) => {
    const studentUserId = usersByEmail.get(event.student_email.trim().toLowerCase()) ?? null;
    const teacherCandidate = event.teacher_email
      ? usersByEmail.get(event.teacher_email.trim().toLowerCase()) ?? null
      : null;
    return {
      external_record_id: event.record_id,
      campuspulse_college_id: event.college_id,
      external_student_id: event.student_id,
      external_teacher_id: event.teacher_id ?? null,
      student_user_id: studentUserId,
      teacher_user_id: teacherCandidate && approvedTeacherIds.has(teacherCandidate) ? teacherCandidate : null,
      student_name: event.student_name.trim(),
      student_roll_number: event.student_roll_number?.trim() || null,
      teacher_name: event.teacher_name?.trim() || null,
      class_name: event.class_name.trim(),
      section: event.section?.trim() || null,
      subject: event.subject.trim(),
      status: event.status,
      session_started_at: event.session_started_at,
      checked_in_at: event.checked_in_at ?? null,
      source_updated_at: event.source_updated_at,
      synced_at: new Date().toISOString(),
    };
  });

  const { error } = await admin.from("campuspulse_attendance_records")
    .upsert(rows, { onConflict: "external_record_id" });
  if (error) {
    return NextResponse.json({ error: "Attendance records could not be synchronized." }, { status: 502 });
  }

  return NextResponse.json({
    accepted: rows.length,
    linked_students: rows.filter((row) => row.student_user_id).length,
    linked_teachers: rows.filter((row) => row.teacher_user_id).length,
  });
}
