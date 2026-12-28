import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const protectedPrefixes = [
  "/dashboard",
  "/admin",
  "/account",
  "/teach",
  "/teacher",
  "/passport",
  "/roadmap",
  "/coaching/dashboard",
  "/coaching/student",
  "/coaching/staff",
  "/messages",
  "/notifications",
  "/assignments",
  "/classroom",
  "/settings/notifications",
  "/saved-courses",
];

export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const path = request.nextUrl.pathname;
  const protectedRoute = protectedPrefixes.some(
    (prefix) => path === prefix || path.startsWith(prefix + "/"),
  );

  if (!url || !key) {
    if (protectedRoute) {
      const login = request.nextUrl.clone();
      login.pathname = "/login";
      login.searchParams.set("setup", "1");
      return NextResponse.redirect(login);
    }
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers).forEach(([name, value]) => response.headers.set(name, value));
      },
    },
  });

  const { data, error } = await supabase.auth.getClaims();
  if (protectedRoute && (error || !data?.claims)) {
    const login = request.nextUrl.clone();
    login.pathname = "/login";
    login.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(login);
  }
  return response;
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/admin/:path*",
    "/account/:path*",
    "/teach/:path*",
    "/teacher/:path*",
    "/passport/:path*",
    "/roadmap/:path*",
    "/coaching/dashboard/:path*",
    "/coaching/student/:path*",
    "/coaching/staff/:path*",
    "/messages/:path*",
    "/notifications/:path*",
    "/assignments/:path*",
    "/classroom/:path*",
    "/settings/notifications/:path*",
    "/saved-courses/:path*",
    "/login",
    "/auth/:path*",
    "/api/passport",
    "/api/progress",
  ],
};
