import { notificationChangeSchema } from "@/lib/portal/notifications";
import { databaseError } from "@/lib/portal/demo-store";
import { PortalAccessError } from "@/lib/portal/permissions";
import { intakeFailure, readIntakeBody, requireIntakeIdentity } from "@/lib/server/intake-http";
import { createClient } from "@/lib/supabase/server";

async function requestInbox(request?: Request) {
  try {
    await requireIntakeIdentity();
    const change = request ? await readIntakeBody(request, notificationChangeSchema) : undefined;
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("portal_notification_inbox",
      change?.action === "read" ? { p_read_id: change.id } : change ? { p_read_all: true } : {});
    if (error?.code === "P0002") throw new PortalAccessError("Notification not found.", 404);
    if (error) databaseError(error);
    return Response.json(data, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    return intakeFailure(error);
  }
}

export async function GET() {
  return requestInbox();
}

export async function POST(request: Request) {
  return requestInbox(request);
}
