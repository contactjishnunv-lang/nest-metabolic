import { scheduleChangeSchema } from "@/lib/portal/scheduling";
import { databaseError } from "@/lib/portal/demo-store";
import { PortalAccessError } from "@/lib/portal/permissions";
import { intakeFailure, readIntakeBody, requireIntakeIdentity } from "@/lib/server/intake-http";
import { createClient } from "@/lib/supabase/server";

async function schedulingRequest(request?: Request) {
  try {
    await requireIntakeIdentity();
    const change = request ? await readIntakeBody(request, scheduleChangeSchema) : undefined;
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("portal_schedule", change ? { p_change: change } : {});
    if (error?.code === "P0001") throw new PortalAccessError(error.message, 409);
    if (error?.code === "23505") throw new PortalAccessError("This slot or time is no longer available.", 409);
    if (error) databaseError(error);
    return Response.json(data, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    return intakeFailure(error);
  }
}

export async function GET() {
  return schedulingRequest();
}

export async function POST(request: Request) {
  return schedulingRequest(request);
}
