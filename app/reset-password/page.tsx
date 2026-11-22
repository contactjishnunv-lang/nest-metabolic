import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PasswordRecovery } from "@/components/password-recovery";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect(`/forgot-password?error=${encodeURIComponent("Open a valid reset link from your email before choosing a new password.")}`);
  const { error: message } = await searchParams;
  return <PasswordRecovery reset error={message}/>;
}
