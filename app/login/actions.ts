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

function authFeedback(path: "/login" | "/signup", next: string, key: "error" | "checkEmail", value: string): never {
  const params = new URLSearchParams({ next, [key]: value });
  redirect(`${path}?${params}`);
}

async function publicOrigin() {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
  const protocol = requestHeaders.get("x-forwarded-proto") ?? "http";
  return host ? `${protocol}://${host}` : null;
}

export async function login(formData: FormData) {
  const next = safeAuthDestination(formData.get("next"));
  const parsed = credentialsSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) authFeedback("/login", next, "error", "Enter a valid email and a password of 8–72 characters.");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) authFeedback("/login", next, "error", "We could not sign you in with those details.");
  redirect(next);
}

export async function signup(formData: FormData) {
  const next = safeAuthDestination(formData.get("next"));
  const parsed = credentialsSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) authFeedback("/signup", next, "error", "Enter a valid email and a password of 8–72 characters.");
  if (parsed.data.password !== formData.get("confirmPassword")) authFeedback("/signup", next, "error", "Make sure both passwords match.");

  const origin = await publicOrigin();
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    ...parsed.data,
    options: origin ? { emailRedirectTo: `${origin}/auth/confirm?next=${encodeURIComponent(next)}` } : undefined,
  });
  if (error?.status === 429) authFeedback("/signup", next, "error", "Too many account signup or email requests. Please wait before trying again.");
  if (error) authFeedback("/signup", next, "error", "We could not create your account. Please try again.");
  if (data.session) redirect(next);
  authFeedback("/signup", next, "checkEmail", "1");
}
