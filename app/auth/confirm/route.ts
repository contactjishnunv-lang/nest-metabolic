import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { safeAuthDestination } from "@/lib/auth-destination";

function safeNext(value: string | null) {
  return safeAuthDestination(value);
}

export async function GET(request: NextRequest) {
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type") as EmailOtpType | null;
  const destination = type === "recovery" ? "/reset-password" : safeNext(request.nextUrl.searchParams.get("next"));
  const code = request.nextUrl.searchParams.get("code");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(destination, request.url));
  }

  if (tokenHash && type) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) return NextResponse.redirect(new URL(destination, request.url));
  }

  const recovery = destination === "/reset-password";
  const errorUrl = new URL(recovery ? "/forgot-password" : "/login", request.url);
  errorUrl.searchParams.set("error", recovery ? "That reset link is invalid or has expired. Request a new link below." : "That confirmation link is invalid or has expired.");
  return NextResponse.redirect(errorUrl);
}
