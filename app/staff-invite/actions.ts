"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

function inviteError(message: string): never {
  redirect(`/staff-invite?error=${encodeURIComponent(message)}`);
}

export async function openStaffInvitation(formData: FormData) {
  const token = z.string().regex(/^[a-zA-Z0-9_-]{32,256}$/).safeParse(formData.get("token"));
  if (!token.success) inviteError("This invitation link is invalid. Ask ObeNext operations to send a new one.");
  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({ token_hash: token.data, type: "invite" });
  if (error) inviteError("This invitation link is invalid or has expired. Ask ObeNext operations for help.");
  redirect("/staff-invite");
}

export async function setStaffPassword(formData: FormData) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) inviteError("Open your staff invitation email to continue.");

  const { data: role, error: invitationError } = await supabase.rpc("portal_accept_staff_invite");
  if (invitationError) inviteError("We could not check your invitation. Try again shortly.");
  if (!role) inviteError("There is no active staff invitation for this account.");

  const password = z.string().min(8).max(72).safeParse(formData.get("password"));
  if (!password.success || password.data !== formData.get("confirmPassword")) inviteError("Use 8–72 characters and make sure both passwords match.");

  const { error: passwordError } = await supabase.auth.updateUser({ password: password.data });
  if (passwordError && passwordError.code !== "same_password") inviteError("We could not save that password. Choose a different password and try again.");

  const { data: activatedRole, error } = await supabase.rpc("portal_accept_staff_invite", { activate: true });
  if (error) inviteError("Your password is set. Open this page again to finish activating your access.");
  if (!activatedRole) inviteError("Your invitation is no longer available. Contact ObeNext operations for help.");
  redirect("/portal");
}
