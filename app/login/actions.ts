"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { safeAuthDestination } from "@/lib/auth-destination";

const credentialsSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(8).max(72),
});

function loginPath(kind: "error" | "message", value: string) {
  return `/login?${kind}=${encodeURIComponent(value)}`;
}

function safeNext(value: FormDataEntryValue | null) {
  return safeAuthDestination(value);
}

async function publicOrigin() {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
  const protocol = requestHeaders.get("x-forwarded-proto") ?? "http";
  return host ? `${protocol}://${host}` : null;
}

export async function login(formData: FormData) {
  const parsed = credentialsSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) redirect(loginPath("error", "Enter a valid email and a password of at least 8 characters."));

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) redirect(loginPath("error", "We could not sign you in with those details."));
  redirect(safeNext(formData.get("next")));
}

export async function signup(formData: FormData) {
  const parsed = credentialsSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) redirect(loginPath("error", "Enter a valid email and a password of at least 8 characters."));

  const origin = await publicOrigin();
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    ...parsed.data,
    options: origin ? { emailRedirectTo: `${origin}/auth/confirm?next=${encodeURIComponent(safeNext(formData.get("next")))}` } : undefined,
  });
  if (error) redirect(loginPath("error", "We could not create your account. Please try again."));
  if (data.session) redirect(safeNext(formData.get("next")));
  redirect(loginPath("message", "Check your email to confirm your account, then sign in."));
}
