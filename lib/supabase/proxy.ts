import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseEnv } from "@/lib/supabase/env";
import type { Database } from "@/lib/supabase/database.types";
import { safeAuthDestination } from "@/lib/auth-destination";

function copyCookies(source: NextResponse, target: NextResponse) {
  source.cookies.getAll().forEach((cookie) => target.cookies.set(cookie));
  return target;
}

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const { url, publishableKey } = getSupabaseEnv();
  const supabase = createServerClient<Database>(url, publishableKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  // Keep this call immediately after client creation so token refresh stays atomic.
  const { data, error } = await supabase.auth.getClaims();
  const authenticated = !error && Boolean(data?.claims);
  const pathname = request.nextUrl.pathname;
  const protectedRoute = pathname === "/portal" || pathname.startsWith("/portal/") || pathname === "/assessment" || pathname === "/onboarding";
  const protectedApi = pathname === "/api/portal" || pathname.startsWith("/api/portal/") || pathname === "/api/onboarding" || pathname === "/api/assessments";

  if (!authenticated && protectedApi) {
    return copyCookies(
      response,
      NextResponse.json({ error: "Authentication required." }, { status: 401 }),
    );
  }

  if (!authenticated && protectedRoute) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    loginUrl.searchParams.set("next", `${pathname}${request.nextUrl.search}`);
    return copyCookies(response, NextResponse.redirect(loginUrl));
  }

  if (authenticated && (pathname === "/login" || pathname === "/signup")) {
    return copyCookies(response, NextResponse.redirect(new URL(safeAuthDestination(request.nextUrl.searchParams.get("next")), request.url)));
  }

  return response;
}
