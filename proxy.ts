import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: ["/login", "/signup", "/reset-password", "/portal/:path*", "/api/portal/:path*", "/assessment", "/onboarding", "/api/onboarding", "/api/assessments", "/know-your-numbers", "/api/know-your-numbers/:path*"],
};
