import { createClient as createAdminClient } from "@supabase/supabase-js";
import { databaseError } from "@/lib/portal/demo-store";
import { getPortalAccount } from "@/lib/portal/demo-session";
import { PortalAccessError } from "@/lib/portal/permissions";
import { intakeFailure, readIntakeBody, requireIntakeIdentity } from "@/lib/server/intake-http";
import { staffInvitationSchema } from "@/lib/staff";
import type { Database } from "@/lib/supabase/database.types";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

function getInvitationDelivery() {
  const key = process.env.SUPABASE_STAFF_INVITES_SERVER_KEY?.trim();
  const origin = process.env.STAFF_INVITE_APP_ORIGIN?.trim();
  const url = origin ? URL.parse(origin) : null;
  const local = process.env.NODE_ENV === "development" && ["localhost", "127.0.0.1"].includes(url?.hostname ?? "");
  if (!key || !url || url.username || url.password || url.pathname !== "/" || url.search || url.hash ||
      (url.protocol !== "https:" && !(local && url.protocol === "http:"))) {
    throw new PortalAccessError("Staff invitation email is unavailable. Ask the project administrator to configure invitation delivery.", 503);
  }
  const admin = createAdminClient<Database>(getSupabaseEnv().url, key, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });
  return { admin, redirectTo: new URL("/staff-invite", url).href };
}

async function staffInvitations(request?: Request) {
  try {
    await requireIntakeIdentity();
    const account = await getPortalAccount();
    if (account?.role !== "admin" || account.canSwitchDemoRoles) {
      throw new PortalAccessError("Staff invitations require an authorized administrator.", 403);
    }
    const change = request ? await readIntakeBody(request, staffInvitationSchema) : undefined;
    const supabase = await createClient();

    if (change?.action === "invite") {
      const { admin, redirectTo } = getInvitationDelivery();
      const { data, error } = await supabase.rpc("portal_staff_invitations", { change: { ...change, action: "reserve" } });
      if (error) databaseError(error);
      if (!data || typeof data !== "object" || !("id" in data) || typeof data.id !== "string") {
        throw new PortalAccessError("We could not create the invitation.", 503);
      }
      const id = data.id;
      const { data: recipient, error: sendError } = await admin.auth.admin.inviteUserByEmail(change.email.toLowerCase(), { redirectTo });
      if (sendError || !recipient.user) {
        const { error: cancelError } = await supabase.rpc("portal_staff_invitations", { change: { action: "cancel", id } });
        if (cancelError) databaseError(cancelError);
        if (sendError?.status === 429) throw new PortalAccessError("The email service has reached its sending limit. Try again later.", 429);
        throw new PortalAccessError("We could not send the invitation. Check invitation delivery and the recipient email.", 503);
      }
      const { data: recorded, error: deliveryError } = await admin.rpc("portal_record_staff_invite_delivery", {
        invitation_id: id, recipient_id: recipient.user.id,
      });
      if (deliveryError || !recorded) {
        throw new PortalAccessError("The email was requested, but invitation setup could not be recorded. Refresh the list and cancel the incomplete invitation before retrying.", 503);
      }
    }

    const { data, error } = await supabase.rpc("portal_staff_invitations", change?.action === "cancel" ? { change } : {});
    if (error) databaseError(error);
    return Response.json({ invitations: data }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return intakeFailure(error);
  }
}

export async function GET() {
  return staffInvitations();
}

export async function POST(request: Request) {
  return staffInvitations(request);
}
