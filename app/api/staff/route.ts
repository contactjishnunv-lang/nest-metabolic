import { staffChangeSchema } from "@/lib/staff";
import { createClient } from "@/lib/supabase/server";
import { databaseError, readPortalSnapshot } from "@/lib/portal/demo-store";
import { getPortalSession } from "@/lib/portal/demo-session";
import { PortalAccessError } from "@/lib/portal/permissions";
import { intakeFailure, readIntakeBody, requireIntakeIdentity } from "@/lib/server/intake-http";

async function staffRequest(request?: Request) {
  try {
    await requireIntakeIdentity();
    const session = await getPortalSession();
    if (session?.role !== "admin" || session.canSwitchDemoRoles) {
      throw new PortalAccessError("Staff management requires an authorized administrator.", 403);
    }
    const change = request ? await readIntakeBody(request, staffChangeSchema) : undefined;
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("portal_manage_staff", change ? { change } : {});
    if (error) databaseError(error);
    const snapshot = change ? await readPortalSnapshot(session) : undefined;
    return Response.json({ staff: data, snapshot }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return intakeFailure(error);
  }
}

export async function GET() {
  return staffRequest();
}

export async function POST(request: Request) {
  return staffRequest(request);
}
