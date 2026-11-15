import { NextResponse, type NextRequest } from "next/server";
import { DEMO_ROLE_COOKIE } from "@/lib/portal/demo-session";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  await supabase.auth.signOut();
  const response = NextResponse.redirect(new URL("/login", request.url), 303);
  response.cookies.set(DEMO_ROLE_COOKIE, "", { maxAge: 0, path: "/" });
  return response;
}
