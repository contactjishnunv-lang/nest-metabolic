"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { DEMO_ROLE_COOKIE } from "@/lib/portal/demo-session";

function feedback(path: string, kind: "error" | "message", message: string): never {
  redirect(`${path}?${kind}=${encodeURIComponent(message)}`);
}

export async function requestPasswordReset(formData: FormData) {
  const email = z.string().trim().email().safeParse(formData.get("email"));
  if (!email.success) feedback("/forgot-password", "error", "Enter a valid email address.");
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
  const protocol = requestHeaders.get("x-forwarded-proto") ?? "http";
  if (!host) feedback("/forgot-password", "error", "Unable to create a reset link. Please try again.");
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email.data, {
    redirectTo: `${protocol}://${host}/auth/confirm?next=/reset-password`,
  });
  if (error?.code === "over_email_send_rate_limit") {
    feedback("/forgot-password", "error", "The email service has reached its hourly sending limit. Wait for the quota to reset before requesting another link. If this keeps happening, contact the administrator to configure the email service.");
  }
  if (error?.status === 429) {
    feedback("/forgot-password", "error", "Too many reset requests. Please wait before requesting another link.");
  }
  if (error) feedback("/forgot-password", "error", "Unable to send a reset email right now. Please try again later or contact the administrator.");
  feedback("/forgot-password", "message", "If an account exists for that email, a reset link has been requested. Check your inbox and spam folder. Open the link in this browser.");
}

export async function resetPassword(formData: FormData) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) feedback("/forgot-password", "error", "Open a valid reset link from your email before choosing a new password.");
  const parsed = z.object({
    password: z.string().min(8).max(72),
    confirmPassword: z.string(),
  }).refine(value => value.password === value.confirmPassword).safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) feedback("/reset-password", "error", "Use 8–72 characters and make sure both passwords match.");
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) feedback("/reset-password", "error", "Unable to update your password. Choose a different password or request a fresh reset link.");
  await supabase.auth.signOut();
  (await cookies()).delete(DEMO_ROLE_COOKIE);
  feedback("/login", "message", "Your password has been updated. Sign in with your new password.");
}
